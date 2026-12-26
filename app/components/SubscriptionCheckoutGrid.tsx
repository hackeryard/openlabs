"use client";

import React, { useState, useCallback, useEffect, useRef } from "react";
import Script from "next/script";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Loader2,
  AlertCircle,
  Crown,
  RefreshCw,
  Ticket,
  FlaskConical,
  ArrowRight,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useCurrency } from "./CurrencyProvider";
import {
  DAILY_TRIAL_CARD_LIMIT,
  FREE_STARTER_LAB_IDS,
  SUBSCRIPTION_PLANS,
  SubscriptionPlan,
  getDailyTrialCardState,
  getEffectivePlanPricing,
  hasActiveSubscription,
  hasUsedIntroOffer,
} from "@/app/lib/subscriptionPlans";

declare global {
  interface Window {
    Razorpay?: any;
  }
}

interface PendingCheckoutStorage {
  orderId: string;
  planId: string;
  amountPaise?: number;
  paymentId?: string;
  signature?: string;
  createdAt: number;
}

const PENDING_STORAGE_KEY = "openlabs_pending_payment";

interface SubscriptionCheckoutGridProps {
  onSuccess?: () => void;
  compact?: boolean;
  showFreeCard?: boolean;
}

function notifyHistoryRefresh() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("openlabs:payment-updated"));
  }
}

async function logClientPaymentEvent(payload: {
  orderId: string;
  paymentId?: string | null;
  eventType:
    | "modal_opened"
    | "modal_dismissed"
    | "payment_failed"
    | "verify_retry"
    | "verify_client_error";
  message: string;
  failureDetails?: Record<string, any>;
  metadata?: Record<string, any>;
}) {
  try {
    await fetch("/api/payments/log-event", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      keepalive: true,
      body: JSON.stringify(payload),
    });
  } catch {
    // Non-blocking telemetry
  }
}

export default function SubscriptionCheckoutGrid({
  onSuccess,
  compact = false,
  showFreeCard = false,
}: SubscriptionCheckoutGridProps) {
  const { user, checkAuth } = useAuth();
  const { currencyCode, summary } = useCurrency();
  const router = useRouter();
  const pathname = usePathname();

  const [loadingPlanId, setLoadingPlanId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [lastOrderRef, setLastOrderRef] = useState<{
    orderId: string;
    paymentId?: string | null;
  } | null>(null);
  const [reconciling, setReconciling] = useState(false);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const recoveryRanRef = useRef(false);

  const isSubscribed = hasActiveSubscription(user);
  const activePlanId = user?.subscription?.planId;
  const introOfferUsed = hasUsedIntroOffer(user);
  const dailyState = getDailyTrialCardState(user);

  const verifyWithRetry = useCallback(
    async (payload: {
      razorpay_payment_id: string;
      razorpay_order_id: string;
      razorpay_signature: string;
      planId?: string;
    }) => {
      const delays = [0, 700, 1600];
      let lastErr: any = null;

      for (let attempt = 0; attempt < delays.length; attempt++) {
        if (delays[attempt] > 0) {
          await new Promise((r) => setTimeout(r, delays[attempt]));
          await logClientPaymentEvent({
            orderId: payload.razorpay_order_id,
            paymentId: payload.razorpay_payment_id,
            eventType: "verify_retry",
            message: `Retrying payment verification (attempt ${attempt + 1})`,
          });
        }

        try {
          const verifyRes = await fetch("/api/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          const verifyData = await verifyRes.json().catch(() => ({}));

          if (verifyRes.ok && verifyData.verified) {
            return verifyData;
          }

          if (verifyRes.status >= 400 && verifyRes.status < 500) {
            throw new Error(verifyData.error || "Payment verification failed.");
          }

          lastErr = new Error(verifyData.error || `Server error (${verifyRes.status})`);
        } catch (err: any) {
          lastErr = err;
          if (
            err?.message &&
            (err.message.includes("signature") ||
              err.message.includes("Missing required") ||
              err.message.includes("does not belong"))
          ) {
            throw err;
          }
        }
      }

      const reconcileRes = await fetch("/api/payments/reconcile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: payload.razorpay_order_id }),
      });
      const reconcileData = await reconcileRes.json().catch(() => ({}));
      if (reconcileRes.ok && reconcileData.recovered) {
        return { verified: true, subscription: reconcileData.subscription };
      }

      throw lastErr || new Error("Payment verification failed after retries.");
    },
    []
  );

  // Automatic pending-payment recovery across page reloads or interrupted UPI redirects
  useEffect(() => {
    if (!user || recoveryRanRef.current || typeof window === "undefined") return;
    recoveryRanRef.current = true;

    let pending: PendingCheckoutStorage | null = null;
    try {
      const raw = localStorage.getItem(PENDING_STORAGE_KEY);
      if (raw) {
        pending = JSON.parse(raw);
      }
    } catch {
      localStorage.removeItem(PENDING_STORAGE_KEY);
    }

    if (!pending?.orderId) return;
    const isFresh = Date.now() - Number(pending.createdAt || 0) < 24 * 60 * 60 * 1000;
    if (!isFresh) {
      localStorage.removeItem(PENDING_STORAGE_KEY);
      return;
    }

    (async () => {
      try {
        if (pending.paymentId && pending.signature) {
          const verified = await verifyWithRetry({
            razorpay_order_id: pending.orderId,
            razorpay_payment_id: pending.paymentId,
            razorpay_signature: pending.signature,
            planId: pending.planId,
          });
          if (verified?.verified) {
            localStorage.removeItem(PENDING_STORAGE_KEY);
            await checkAuth(true);
            setStatusMsg("Recovered and activated your completed Scholar Pass payment!");
            notifyHistoryRefresh();
          }
        } else {
          const res = await fetch("/api/payments/reconcile", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId: pending.orderId }),
          });
          const data = await res.json().catch(() => ({}));
          if (res.ok && data.recovered) {
            localStorage.removeItem(PENDING_STORAGE_KEY);
            await checkAuth(true);
            setStatusMsg(data.message || "Recovered your completed payment automatically!");
            notifyHistoryRefresh();
          } else if (res.ok && (data.status === "failed" || data.status === "paid")) {
            localStorage.removeItem(PENDING_STORAGE_KEY);
          }
        }
      } catch {
        // Leave pending reference intact for manual reconcile button if offline
      }
    })();
  }, [user, checkAuth, verifyWithRetry]);

  const ensureRazorpayLoaded = useCallback(async (): Promise<boolean> => {
    if (typeof window === "undefined") return false;
    if (window.Razorpay) return true;

    return new Promise((resolve) => {
      const existing = document.querySelector<HTMLScriptElement>(
        'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
      );
      if (existing) {
        existing.addEventListener("load", () => resolve(Boolean(window.Razorpay)), { once: true });
        existing.addEventListener("error", () => resolve(false), { once: true });
        setTimeout(() => resolve(Boolean(window.Razorpay)), 2500);
        return;
      }

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      script.onload = () => resolve(Boolean(window.Razorpay));
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  }, []);

  const handleManualReconcile = async (orderId: string) => {
    setReconciling(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/payments/reconcile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.recovered) {
        if (typeof window !== "undefined") {
          localStorage.removeItem(PENDING_STORAGE_KEY);
        }
        await checkAuth(true);
        setStatusMsg(data.message || "Payment verified and Scholar Pass activated!");
        setLastOrderRef(null);
        notifyHistoryRefresh();
      } else {
        setErrorMsg(
          data.message ||
            data.error ||
            "No captured payment found for this order on Razorpay yet."
        );
      }
    } catch (err: any) {
      setErrorMsg(err?.message || "Failed to check order status with Razorpay.");
    } finally {
      setReconciling(false);
    }
  };

  const handleCheckout = async (plan: SubscriptionPlan) => {
    setErrorMsg(null);
    setStatusMsg(null);
    setLastOrderRef(null);

    if (!user) {
      const nextUrl = pathname || "/pricing";
      router.push(`/login?next=${encodeURIComponent(nextUrl)}`);
      return;
    }

    const razorpayKeyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    if (!razorpayKeyId) {
      setErrorMsg("Payment gateway key is not configured. Please contact support.");
      return;
    }

    setLoadingPlanId(plan.id);

    try {
      const sdkReady = scriptLoaded || (await ensureRazorpayLoaded());
      if (!sdkReady || !window.Razorpay) {
        throw new Error("Unable to load Razorpay Checkout. Please check your internet connection.");
      }

      const orderRes = await fetch("/api/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: plan.id,
          currency: currencyCode,
          receipt: `ol_${plan.id}_${Date.now().toString(36)}`,
        }),
      });

      const orderData = await orderRes.json().catch(() => ({}));

      if (orderRes.ok && orderData.already_paid && orderData.verified) {
        if (typeof window !== "undefined") {
          localStorage.removeItem(PENDING_STORAGE_KEY);
        }
        await checkAuth(true);
        setStatusMsg(
          orderData.message ||
            `Your recent ${plan.name} payment was already captured — Scholar Pass is now active!`
        );
        setLoadingPlanId(null);
        notifyHistoryRefresh();
        if (onSuccess) onSuccess();
        return;
      }

      if (!orderRes.ok || !orderData.order_id) {
        throw new Error(orderData.error || "Failed to initiate payment order.");
      }

      const createdOrderId: string = orderData.order_id;
      setLastOrderRef({ orderId: createdOrderId });

      if (typeof window !== "undefined") {
        const pendingData: PendingCheckoutStorage = {
          orderId: createdOrderId,
          planId: plan.id,
          amountPaise: orderData.amount,
          createdAt: Date.now(),
        };
        localStorage.setItem(PENDING_STORAGE_KEY, JSON.stringify(pendingData));
      }

      notifyHistoryRefresh();
      void logClientPaymentEvent({
        orderId: createdOrderId,
        eventType: "modal_opened",
        message: `Opened Razorpay modal for ${plan.name}`,
        metadata: { planId: plan.id, amountPaise: orderData.amount },
      });

      const options = {
        key: razorpayKeyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "OpenLabs",
        description: `${plan.name} (${plan.durationDays} Days Unlimited Labs)`,
        order_id: createdOrderId,
        prefill: {
          name: user.name || "",
          email: user.email || "",
        },
        notes: {
          planId: plan.id,
          userId: user._id,
        },
        theme: {
          color: "#4f46e5",
        },
        modal: {
          ondismiss: () => {
            setLoadingPlanId(null);
            setStatusMsg("Payment cancelled. No charge was made.");
            if (typeof window !== "undefined") {
              localStorage.removeItem(PENDING_STORAGE_KEY);
            }
            void logClientPaymentEvent({
              orderId: createdOrderId,
              eventType: "modal_dismissed",
              message: "User closed Razorpay checkout modal before completing payment",
            });
            notifyHistoryRefresh();
          },
        },
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          setLastOrderRef({
            orderId: response.razorpay_order_id,
            paymentId: response.razorpay_payment_id,
          });

          if (typeof window !== "undefined") {
            const updatedPending: PendingCheckoutStorage = {
              orderId: response.razorpay_order_id,
              planId: plan.id,
              amountPaise: orderData.amount,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature,
              createdAt: Date.now(),
            };
            localStorage.setItem(PENDING_STORAGE_KEY, JSON.stringify(updatedPending));
          }

          try {
            await verifyWithRetry({
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
              planId: plan.id,
            });

            if (typeof window !== "undefined") {
              localStorage.removeItem(PENDING_STORAGE_KEY);
            }

            await checkAuth(true);
            setStatusMsg(`Payment verified! ${plan.name} is now active on your account.`);
            setErrorMsg(null);
            setLastOrderRef(null);
            setLoadingPlanId(null);
            notifyHistoryRefresh();
            if (onSuccess) {
              onSuccess();
            }
          } catch (verifyErr: any) {
            const errMessage =
              verifyErr?.message ||
              "Payment verification encountered a network delay. Use Verify Order below to restore access.";
            setErrorMsg(errMessage);
            setLoadingPlanId(null);
            void logClientPaymentEvent({
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              eventType: "verify_client_error",
              message: errMessage,
            });
            notifyHistoryRefresh();
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (failEvent: any) => {
        const failErr = failEvent?.error || {};
        const description =
          failErr.description ||
          failErr.reason ||
          "Payment failed. Please try again.";
        const failedPaymentId = failErr?.metadata?.payment_id || null;
        const failedOrderId = failErr?.metadata?.order_id || createdOrderId;

        setLastOrderRef({
          orderId: failedOrderId,
          paymentId: failedPaymentId,
        });
        setErrorMsg(description);
        setLoadingPlanId(null);

        if (typeof window !== "undefined") {
          localStorage.removeItem(PENDING_STORAGE_KEY);
        }

        void logClientPaymentEvent({
          orderId: failedOrderId,
          paymentId: failedPaymentId,
          eventType: "payment_failed",
          message: description,
          failureDetails: {
            code: failErr.code || null,
            reason: failErr.reason || null,
            description: failErr.description || null,
            step: failErr.step || null,
            source: failErr.source || null,
          },
          metadata: failErr.metadata || null,
        });
        notifyHistoryRefresh();
      });

      rzp.open();
    } catch (err: any) {
      setErrorMsg(err?.message || "Something went wrong while starting checkout.");
      setLoadingPlanId(null);
    }
  };

  return (
    <div className="space-y-5">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setScriptLoaded(true)}
      />

      {errorMsg && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-600 dark:text-rose-400 space-y-2"
        >
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">{errorMsg}</p>
              {lastOrderRef?.orderId && (
                <p className="text-[11px] font-mono opacity-90">
                  Order Ref: {lastOrderRef.orderId}
                  {lastOrderRef.paymentId ? ` • Payment Ref: ${lastOrderRef.paymentId}` : ""}
                </p>
              )}
            </div>
          </div>
          {lastOrderRef?.orderId && (
            <div className="flex flex-wrap items-center gap-2 pl-6">
              <button
                type="button"
                disabled={reconciling}
                onClick={() => handleManualReconcile(lastOrderRef.orderId)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white px-3 py-1 text-[11px] font-bold transition disabled:opacity-60 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${reconciling ? "animate-spin" : ""}`} />
                <span>{reconciling ? "Checking Razorpay..." : "Check & Verify Order Status"}</span>
              </button>
              <Link
                href="/contact"
                className="inline-flex items-center rounded-lg border border-rose-500/30 px-3 py-1 text-[11px] font-bold hover:bg-rose-500/10 transition"
              >
                Report Issue to Support
              </Link>
            </div>
          )}
        </div>
      )}

      {statusMsg && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm text-emerald-600 dark:text-emerald-400"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Intro offer status ribbon */}
      {!introOfferUsed ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-primary/10 px-4 py-3 text-xs text-foreground">
          <span className="flex items-center gap-2 font-bold">
            <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
            <span>
              Student Welcome Offer: Unlock your 1st month of Scholar Pass for just{" "}
              <strong>{summary.intro}</strong> (then {summary.monthly}/mo — one-time pass, no auto-debit).
            </span>
          </span>
          <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Save {summary.introSavePercent}% First Month
          </span>
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
          Your {summary.intro} first-month introductory offer has already been redeemed. Standard one-time pass pricing is shown below.
        </div>
      )}

      {/* Unified Responsive Pricing Cards Grid */}
      <div
        className={`grid grid-cols-1 md:grid-cols-2 ${
          showFreeCard ? "xl:grid-cols-4" : "lg:grid-cols-3"
        } gap-4 ${compact ? "" : "lg:gap-5"}`}
      >
        {/* Optional Integrated Free Student Tier Card */}
        {showFreeCard && (
          <div className="relative flex flex-col justify-between rounded-3xl border border-emerald-500/25 bg-card/95 p-6 shadow-xs transition-all hover:border-emerald-500/50">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                  <FlaskConical className="w-3 h-3" />
                  Free Student Tier
                </span>
                {user && !isSubscribed && (
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-primary">
                    <Ticket className="w-3 h-3" />
                    {dailyState.remainingCards}/{DAILY_TRIAL_CARD_LIMIT} left
                  </span>
                )}
              </div>

              <h3 className="mt-3 text-lg font-black text-foreground">Starter &amp; Daily Cards</h3>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                Explore interactive STEM labs every day without a credit card.
              </p>

              <div className="mt-5 flex items-baseline gap-1.5">
                <span className="text-4xl font-black tracking-tight text-foreground">
                  {summary.zero}
                </span>
                <span className="text-xs font-semibold text-muted-foreground">/forever</span>
              </div>
              <p className="mt-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                Resets daily at midnight IST (no rollover)
              </p>

              <ul className="mt-5 space-y-2.5 text-xs text-foreground/90">
                {[
                  `${FREE_STARTER_LAB_IDS.length} flagship Starter Labs always free`,
                  `${DAILY_TRIAL_CARD_LIMIT} Daily Lab Trial Cards every day`,
                  "All syllabus pages, Classes 6–12 & Tracks",
                  "5 AI Lab Tutor queries/day + MCQs + XP",
                  "Ad-supported public discovery pages",
                ].map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <Link
              href={user ? "/#labs" : "/signup"}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 hover:bg-emerald-500/20 px-4 py-2.5 text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-300 transition-all"
            >
              <span>{user ? "Browse Starter Labs" : "Create Free Account"}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

        {/* Paid Scholar Pass Cards */}
        {SUBSCRIPTION_PLANS.map((plan) => {
          const isPopular = plan.id === "semester";
          const isAnnual = plan.id === "annual";
          const isCurrentActive = isSubscribed && activePlanId === plan.id;
          const isBusy = loadingPlanId === plan.id;
          const pricing = getEffectivePlanPricing(plan, user, currencyCode);
          const localizedBadge =
            plan.id === "monthly" ? `${summary.intro} Intro Offer` : plan.badge;
          const localizedTagline =
            plan.id === "monthly"
              ? `Unlimited daily labs, 0 ads & 50 AI/day — ${summary.intro} for your 1st month`
              : plan.tagline;

          return (
            <div
              key={plan.id}
              className={`relative flex flex-col justify-between rounded-3xl border p-6 transition-all ${
                isPopular
                  ? "border-primary bg-gradient-to-b from-primary/[0.06] via-card to-card shadow-xl ring-2 ring-primary/25"
                  : isAnnual
                  ? "border-amber-500/35 bg-card hover:border-amber-500/60 shadow-xs"
                  : "border-border bg-card hover:border-primary/40 shadow-xs"
              }`}
            >
              {localizedBadge && (plan.id !== "monthly" || pricing.isOfferApplied) && (
                <div
                  className={`absolute -top-3 left-6 inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[10px] font-black uppercase tracking-wider shadow-xs ${
                    isPopular
                      ? "bg-primary text-primary-foreground"
                      : isAnnual
                      ? "bg-amber-500 text-slate-950"
                      : "bg-emerald-600 text-white"
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{localizedBadge}</span>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <h3 className="text-lg font-black text-foreground">{plan.name}</h3>
                  {isCurrentActive && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                      <Crown className="w-3 h-3" />
                      Active
                    </span>
                  )}
                </div>

                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{localizedTagline}</p>

                <div className="mt-5 flex flex-wrap items-baseline gap-2">
                  {pricing.isOfferApplied && (
                    <span className="text-lg font-bold text-muted-foreground line-through">
                      {pricing.formattedRegularPrice}
                    </span>
                  )}
                  <span className="text-4xl font-black tracking-tight text-foreground">
                    {pricing.formattedPrice}
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground">
                    {pricing.billingLabel}
                  </span>
                </div>
                {pricing.isOfferApplied ? (
                  <p className="mt-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    One-time 1st month intro &bull; Standard {pricing.formattedRegularPrice}/mo after
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] font-semibold text-muted-foreground">
                    {plan.id === "semester"
                      ? `~${summary.semesterPerMonth}/mo • Save ${summary.semesterSavePercent}% vs monthly`
                      : plan.id === "annual"
                      ? `~${summary.annualPerMonth}/mo • Save ${summary.annualSavePercent}% vs monthly`
                      : "One-time 30-day pass • No auto-debit"}
                  </p>
                )}

                <ul className="mt-5 space-y-2.5 text-xs text-foreground/90">
                  {plan.features.map((feat) => {
                    const localizedFeat = feat
                      .replace(/32%/g, `${summary.semesterSavePercent}%`)
                      .replace(/41%/g, `${summary.annualSavePercent}%`)
                      .replace(/₹49/g, summary.monthly)
                      .replace(/₹19/g, summary.intro);
                    return (
                      <li key={feat} className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span>{localizedFeat}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <button
                type="button"
                disabled={Boolean(loadingPlanId)}
                onClick={() => handleCheckout(plan)}
                className={`mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                  isPopular
                    ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-md"
                    : "bg-accent text-foreground hover:bg-primary hover:text-primary-foreground border border-border"
                }`}
              >
                {isBusy ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Opening Razorpay...</span>
                  </>
                ) : !user ? (
                  <span>
                    {pricing.isOfferApplied
                      ? `Sign In for ${pricing.formattedPrice} Offer`
                      : `Sign In to Subscribe (${pricing.formattedPrice})`}
                  </span>
                ) : isCurrentActive ? (
                  <span>Extend Plan ({pricing.formattedPrice})</span>
                ) : (
                  <span>Pay {pricing.formattedPrice} with Razorpay</span>
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] text-muted-foreground pt-1">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
          <span>Secured by Razorpay Standard Checkout</span>
        </span>
        <span>&bull;</span>
        <span>
          {currencyCode === "INR"
            ? "UPI, Cards, Netbanking"
            : `International Cards & Wallets (${currencyCode})`}
        </span>
        <span>&bull;</span>
        <span>No Recurring Auto-Debit</span>
        <span>&bull;</span>
        <Link href="/refund-policy" className="text-primary hover:underline font-semibold">
          7-Day Refund &amp; Delivery Policy
        </Link>
      </div>
    </div>
  );
}
