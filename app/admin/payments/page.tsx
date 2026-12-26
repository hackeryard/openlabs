"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import AdminLockScreen from "@/app/components/AdminLockScreen";
import { useAdminSecret } from "@/app/components/AdminSecretContext";
import { getAdminHref } from "@/app/lib/adminUrl";
import { formatSubunits } from "@/app/lib/currency";
import {
  CreditCard,
  RefreshCw,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  ArrowLeft,
  ShieldCheck,
  IndianRupee,
} from "lucide-react";

interface PaymentEventItem {
  type: string;
  message?: string;
  source?: string;
  code?: string | null;
  timestamp?: string;
}

interface PaymentTransactionItem {
  _id: string;
  razorpayOrderId: string;
  razorpayPaymentId?: string | null;
  userId: string;
  userEmail?: string;
  userName?: string;
  planId: string;
  planName?: string;
  amountPaise: number;
  currency?: string;
  receipt?: string;
  status: "created" | "attempted" | "paid" | "failed" | "cancelled" | "refunded";
  verifiedVia?: string | null;
  signatureVerified?: boolean;
  paymentMethod?: string | null;
  failureCode?: string | null;
  failureReason?: string | null;
  failureDescription?: string | null;
  createdAt?: string;
  paidAt?: string | null;
  events?: PaymentEventItem[];
}

interface StatusSummaryItem {
  _id: string;
  count: number;
  totalPaise: number;
}

const STATUS_TABS = [
  { id: "all", label: "All Orders" },
  { id: "paid", label: "Paid" },
  { id: "attempted", label: "Attempted" },
  { id: "created", label: "Created" },
  { id: "failed", label: "Failed" },
  { id: "cancelled", label: "Cancelled" },
  { id: "refunded", label: "Refunded" },
] as const;

export default function AdminPaymentsLedgerPage() {
  const { isUnlocked, isHydrated } = useAdminSecret();

  const [transactions, setTransactions] = useState<PaymentTransactionItem[]>([]);
  const [summary, setSummary] = useState<StatusSummaryItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reconcilingId, setReconcilingId] = useState<string | null>(null);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [bannerMsg, setBannerMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const fetchPayments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (searchQuery.trim()) params.set("query", searchQuery.trim());

      const res = await fetch(`/api/admin/payments?${params.toString()}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load payment ledger");

      setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
      setSummary(Array.isArray(data.summary) ? data.summary : []);
    } catch (err: any) {
      setError(err?.message || "Failed to load payment audit data");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery]);

  useEffect(() => {
    if (isUnlocked) {
      void fetchPayments();
    }
  }, [isUnlocked, fetchPayments]);

  const summaryStats = useMemo(() => {
    const byStatus: Record<string, { count: number; inr: number }> = {};
    let totalOrders = 0;
    for (const s of summary) {
      totalOrders += s.count || 0;
      byStatus[s._id] = {
        count: s.count || 0,
        inr: Math.round((s.totalPaise || 0) / 100),
      };
    }
    return {
      totalOrders,
      paidCount: byStatus.paid?.count || 0,
      paidRevenueInr: byStatus.paid?.inr || 0,
      pendingCount: (byStatus.created?.count || 0) + (byStatus.attempted?.count || 0),
      failedCount: (byStatus.failed?.count || 0) + (byStatus.cancelled?.count || 0),
    };
  }, [summary]);

  const handleReconcile = async (tx: PaymentTransactionItem) => {
    setReconcilingId(tx.razorpayOrderId);
    setBannerMsg(null);
    try {
      const res = await fetch("/api/admin/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: tx.razorpayOrderId,
          userId: tx.userId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Reconciliation failed");

      setBannerMsg({
        type: data.recovered ? "ok" : "err",
        text: `${tx.razorpayOrderId}: ${data.message || "Checked with Razorpay"}`,
      });
      await fetchPayments();
    } catch (err: any) {
      setBannerMsg({
        type: "err",
        text: err?.message || "Failed to reconcile order with Razorpay",
      });
    } finally {
      setReconcilingId(null);
    }
  };

  if (!isHydrated) return null;
  if (!isUnlocked) return <AdminLockScreen />;

  return (
    <div className="min-h-screen bg-background text-foreground pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <Link
                href={getAdminHref("/admin")}
                className="inline-flex items-center gap-1 hover:text-foreground transition font-semibold"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Admin Overview</span>
              </Link>
              <span>/</span>
              <span className="text-foreground font-bold">Payment Ledger</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight flex items-center gap-2.5">
              <CreditCard className="w-6 h-6 text-primary" />
              <span>Razorpay Payment Audit Ledger</span>
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Immutable transaction history, failure diagnostics, webhook verification source, and 1-click Razorpay order reconciliation.
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchPayments()}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-card hover:bg-accent border border-border text-xs font-bold transition shadow-xs self-start sm:self-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh Ledger</span>
          </button>
        </div>

        {/* Summary KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-2xl border border-border bg-card p-4 shadow-xs space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
              Verified Revenue
            </span>
            <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <IndianRupee className="w-5 h-5" />
              <span>{summaryStats.paidRevenueInr.toLocaleString("en-IN")}</span>
            </div>
            <p className="text-[11px] text-muted-foreground">
              {summaryStats.paidCount} verified paid orders
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-card p-4 shadow-xs space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
              Total Tracked Orders
            </span>
            <div className="text-2xl font-black text-foreground">
              {summaryStats.totalOrders}
            </div>
            <p className="text-[11px] text-muted-foreground">
              Full immutable audit trail
            </p>
          </div>

          <div className="rounded-2xl border border-amber-500/25 bg-card p-4 shadow-xs space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
              Pending / Unverified
            </span>
            <div className="text-2xl font-black text-amber-500">
              {summaryStats.pendingCount}
            </div>
            <p className="text-[11px] text-muted-foreground">
              Created or awaiting capture check
            </p>
          </div>

          <div className="rounded-2xl border border-rose-500/25 bg-card p-4 shadow-xs space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
              Failed / Cancelled
            </span>
            <div className="text-2xl font-black text-rose-500">
              {summaryStats.failedCount}
            </div>
            <p className="text-[11px] text-muted-foreground">
              Gateway declines &amp; dismissed modals
            </p>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="rounded-2xl border border-border bg-card p-4 space-y-3 shadow-xs">
          <div className="flex flex-col md:flex-row gap-3 md:items-center justify-between">
            <div className="flex flex-wrap gap-1.5">
              {STATUS_TABS.map((tab) => {
                const active = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
                      active
                        ? "bg-primary text-primary-foreground border-primary shadow-xs"
                        : "bg-muted/50 text-muted-foreground border-border hover:text-foreground hover:bg-accent"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search order ID, payment ID, email..."
                className="w-full rounded-xl border border-border bg-muted/40 pl-9 pr-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </div>
        </div>

        {bannerMsg && (
          <div
            className={`rounded-2xl border px-4 py-3 text-xs font-semibold flex items-center gap-2 ${
              bannerMsg.type === "ok"
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                : "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400"
            }`}
          >
            {bannerMsg.type === "ok" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{bannerMsg.text}</span>
          </div>
        )}

        {error && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Transactions List */}
        <div className="space-y-3">
          {loading ? (
            <div className="rounded-3xl border border-border bg-card p-12 text-center text-xs text-muted-foreground">
              Loading payment transactions...
            </div>
          ) : transactions.length === 0 ? (
            <div className="rounded-3xl border border-border bg-card p-12 text-center space-y-2">
              <CreditCard className="w-8 h-8 text-muted-foreground mx-auto opacity-40" />
              <p className="text-sm font-bold text-foreground">No Matching Payment Orders</p>
              <p className="text-xs text-muted-foreground">
                Orders created via Razorpay Checkout will appear here with full audit timelines.
              </p>
            </div>
          ) : (
            transactions.map((tx) => {
              const formattedTxAmount = formatSubunits(tx.amountPaise || 0, tx.currency || "INR");
              const isPaid = tx.status === "paid";
              const isFailed = tx.status === "failed";
              const isCancelled = tx.status === "cancelled";
              const isRefunded = tx.status === "refunded";
              const canReconcile = !isPaid && !isRefunded;
              const isExpanded = expandedOrderId === tx.razorpayOrderId;
              const events = Array.isArray(tx.events) ? tx.events : [];

              return (
                <div
                  key={tx._id || tx.razorpayOrderId}
                  className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs space-y-3"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-black text-foreground">
                          {formattedTxAmount} ({tx.currency || "INR"}) &bull; {tx.planName || tx.planId}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${
                            isPaid
                              ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25"
                              : isFailed
                              ? "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25"
                              : isRefunded
                              ? "bg-sky-500/10 text-sky-600 dark:text-sky-400 border-sky-500/25"
                              : isCancelled
                              ? "bg-muted text-muted-foreground border-border"
                              : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25"
                          }`}
                        >
                          {isPaid ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : isFailed || isCancelled ? (
                            <XCircle className="w-3 h-3" />
                          ) : (
                            <Clock className="w-3 h-3" />
                          )}
                          <span>{tx.status}</span>
                        </span>

                        {tx.verifiedVia && (
                          <span className="inline-flex items-center gap-1 rounded-md bg-muted px-2 py-0.5 text-[10px] font-mono text-muted-foreground border border-border">
                            <ShieldCheck className="w-3 h-3 text-emerald-500" />
                            <span>via {tx.verifiedVia}</span>
                          </span>
                        )}

                        {tx.paymentMethod && (
                          <span className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-bold uppercase text-foreground border border-border">
                            {tx.paymentMethod}
                          </span>
                        )}
                      </div>

                      <div className="text-xs text-muted-foreground flex flex-wrap gap-x-3 gap-y-0.5">
                        <span className="font-semibold text-foreground">
                          {tx.userName || "Unknown Student"} ({tx.userEmail || tx.userId})
                        </span>
                        <span>&bull;</span>
                        <span>
                          {tx.paidAt || tx.createdAt
                            ? new Date(tx.paidAt || tx.createdAt || "").toLocaleString("en-IN")
                            : "—"}
                        </span>
                      </div>

                      <div className="text-[11px] font-mono text-muted-foreground flex flex-wrap gap-x-3 gap-y-0.5">
                        <span>Order: {tx.razorpayOrderId}</span>
                        {tx.razorpayPaymentId && <span>Pay: {tx.razorpayPaymentId}</span>}
                        {tx.receipt && <span>Receipt: {tx.receipt}</span>}
                      </div>

                      {(tx.failureDescription || tx.failureReason || tx.failureCode) && !isPaid && (
                        <p className="text-xs text-rose-600 dark:text-rose-400 font-medium pt-0.5">
                          Gateway Failure: {tx.failureDescription || tx.failureReason}
                          {tx.failureCode ? ` [${tx.failureCode}]` : ""}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedOrderId(isExpanded ? null : tx.razorpayOrderId)
                        }
                        className="inline-flex items-center gap-1 rounded-xl border border-border bg-muted/40 hover:bg-accent px-3 py-1.5 text-xs font-bold text-foreground transition"
                      >
                        <span>Timeline ({events.length})</span>
                        {isExpanded ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>

                      {canReconcile && (
                        <button
                          type="button"
                          disabled={reconcilingId === tx.razorpayOrderId}
                          onClick={() => handleReconcile(tx)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/30 px-3 py-1.5 text-xs font-bold text-primary transition disabled:opacity-60"
                        >
                          <RefreshCw
                            className={`w-3.5 h-3.5 ${
                              reconcilingId === tx.razorpayOrderId ? "animate-spin" : ""
                            }`}
                          />
                          <span>Reconcile with Razorpay</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="pt-3 border-t border-border/60 space-y-1.5">
                      <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground block">
                        Event Audit Log
                      </span>
                      {events.length === 0 ? (
                        <p className="text-xs text-muted-foreground">No events logged yet.</p>
                      ) : (
                        <div className="space-y-1.5">
                          {events
                            .slice()
                            .reverse()
                            .map((ev, idx) => (
                              <div
                                key={idx}
                                className="rounded-xl bg-muted/35 border border-border/60 px-3 py-2 text-[11px] flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                              >
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className="font-mono font-bold text-primary">
                                    {ev.type}
                                  </span>
                                  {ev.source && (
                                    <span className="px-1.5 py-0.5 rounded bg-muted text-[10px] font-mono text-muted-foreground">
                                      {ev.source}
                                    </span>
                                  )}
                                  {ev.code && (
                                    <span className="px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-500 text-[10px] font-mono">
                                      {ev.code}
                                    </span>
                                  )}
                                  <span className="text-foreground/90">{ev.message}</span>
                                </div>
                                <span className="font-mono text-muted-foreground shrink-0">
                                  {ev.timestamp
                                    ? new Date(ev.timestamp).toLocaleString("en-IN")
                                    : ""}
                                </span>
                              </div>
                            ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
