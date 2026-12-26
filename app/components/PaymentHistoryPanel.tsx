"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  CreditCard,
  AlertCircle,
  RefreshCw,
  XCircle,
  HelpCircle,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { formatSubunits } from "@/app/lib/currency";

interface OrderHistoryItem {
  orderId: string;
  paymentId?: string | null;
  planId: string;
  planName: string;
  amountPaise: number;
  currency: string;
  receipt?: string;
  status: "created" | "attempted" | "paid" | "failed" | "cancelled" | "refunded";
  verifiedVia?: string | null;
  paymentMethod?: string | null;
  failureDescription?: string | null;
  createdAt?: string;
  paidAt?: string | null;
}

export default function PaymentHistoryPanel() {
  const { user, checkAuth } = useAuth();
  const [orders, setOrders] = useState<OrderHistoryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [reconcilingOrderId, setReconcilingOrderId] = useState<string | null>(null);
  const [feedbackMsg, setFeedbackMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const loadHistory = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await fetch("/api/payments/history", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setOrders(Array.isArray(data.orders) ? data.orders : []);
      }
    } catch {
      // Ignore silent load errors
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    void loadHistory();

    const handler = () => void loadHistory();
    window.addEventListener("openlabs:payment-updated", handler);
    return () => window.removeEventListener("openlabs:payment-updated", handler);
  }, [user, loadHistory]);

  const handleReconcile = async (orderId?: string) => {
    setReconcilingOrderId(orderId || "__all__");
    setFeedbackMsg(null);
    try {
      const res = await fetch("/api/payments/reconcile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderId ? { orderId } : {}),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.recovered) {
        setFeedbackMsg({
          type: "ok",
          text: data.message || "Payment verified directly with Razorpay!",
        });
        await checkAuth(true);
      } else {
        setFeedbackMsg({
          type: res.ok ? "ok" : "err",
          text:
            data.message ||
            data.error ||
            "No completed payment found for pending order(s).",
        });
      }
      await loadHistory();
    } catch (err: any) {
      setFeedbackMsg({
        type: "err",
        text: err?.message || "Failed to check order status with Razorpay.",
      });
    } finally {
      setReconcilingOrderId(null);
    }
  };

  if (!user || (orders.length === 0 && !loading)) {
    return null;
  }

  const hasPendingOrders = orders.some(
    (o) => o.status === "created" || o.status === "attempted" || o.status === "failed"
  );

  return (
    <section
      id="payment-history"
      aria-label="Payment Orders and Receipt History"
      className="rounded-3xl border border-border bg-card/95 backdrop-blur-sm p-5 sm:p-6 shadow-xs space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/70 pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <CreditCard className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-black text-foreground">
              Your Payment Orders &amp; Receipts
            </h2>
            <p className="text-[11px] text-muted-foreground">
              Every checkout order is audited. If a bank/UPI debit succeeded during a drop, click Verify &amp; Restore.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {hasPendingOrders && (
            <button
              type="button"
              disabled={Boolean(reconcilingOrderId)}
              onClick={() => handleReconcile()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/25 px-3 py-1.5 text-xs font-bold text-primary transition disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  reconcilingOrderId === "__all__" ? "animate-spin" : ""
                }`}
              />
              <span>Sync Pending Payments</span>
            </button>
          )}
          <Link
            href="/contact"
            className="inline-flex items-center gap-1 rounded-xl border border-border bg-muted/40 hover:bg-accent px-3 py-1.5 text-xs font-bold text-foreground transition"
          >
            <HelpCircle className="w-3.5 h-3.5 text-muted-foreground" />
            <span>Payment Support</span>
          </Link>
        </div>
      </div>

      {feedbackMsg && (
        <div
          className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold flex items-center gap-2 ${
            feedbackMsg.type === "ok"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
              : "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400"
          }`}
        >
          {feedbackMsg.type === "ok" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedbackMsg.text}</span>
        </div>
      )}

      <div className="space-y-2.5">
        {orders.map((ord) => {
          const formattedAmount = formatSubunits(ord.amountPaise || 0, ord.currency || "INR");
          const dateLabel = ord.paidAt || ord.createdAt
            ? new Date(ord.paidAt || ord.createdAt || "").toLocaleString(undefined, {
                day: "numeric",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "—";

          const isPaid = ord.status === "paid";
          const isFailed = ord.status === "failed";
          const isCancelled = ord.status === "cancelled";
          const isRefunded = ord.status === "refunded";
          const canReconcile = !isPaid && !isRefunded;

          return (
            <div
              key={ord.orderId}
              className="rounded-2xl border border-border/80 bg-muted/25 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs sm:text-sm font-black text-foreground">
                    {formattedAmount} ({ord.currency || "INR"}) &bull; {ord.planName}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border ${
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
                    <span>{ord.status}</span>
                  </span>
                </div>

                <div className="text-[11px] font-mono text-muted-foreground flex flex-wrap gap-x-3 gap-y-0.5">
                  <span>Order: {ord.orderId}</span>
                  {ord.paymentId && <span>Pay ID: {ord.paymentId}</span>}
                  {ord.paymentMethod && (
                    <span className="uppercase">{ord.paymentMethod}</span>
                  )}
                  <span>{dateLabel}</span>
                </div>

                {ord.failureDescription && !isPaid && (
                  <p className="text-[11px] text-rose-600 dark:text-rose-400 font-medium">
                    Reason: {ord.failureDescription}
                  </p>
                )}
              </div>

              {canReconcile && (
                <button
                  type="button"
                  disabled={Boolean(reconcilingOrderId)}
                  onClick={() => handleReconcile(ord.orderId)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-primary/30 bg-primary/10 hover:bg-primary/20 px-3 py-1.5 text-[11px] font-bold text-primary transition shrink-0 disabled:opacity-60 cursor-pointer"
                >
                  <RefreshCw
                    className={`w-3 h-3 ${
                      reconcilingOrderId === ord.orderId ? "animate-spin" : ""
                    }`}
                  />
                  <span>Verify &amp; Restore</span>
                </button>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
