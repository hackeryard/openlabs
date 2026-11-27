"use client";

import React, { useState, useCallback } from "react";
import Script from "next/script";
import { usePathname, useRouter } from "next/navigation";
import { CheckCircle2, Sparkles, ShieldCheck, Loader2, AlertCircle, Crown } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import {
  SUBSCRIPTION_PLANS,
  SubscriptionPlan,
  getEffectivePlanPricing,
  hasActiveSubscription,
  hasUsedIntroOffer,
} from "@/app/lib/subscriptionPlans";

declare global {
  interface Window {
    Razorpay?: any;
  }
}

interface SubscriptionCheckoutGridProps {
  onSuccess?: () => void;
  compact?: boolean;
}

export default function SubscriptionCheckoutGrid({
  onSuccess,
  compact = false,
}: SubscriptionCheckoutGridProps) {
  const { user, checkAuth } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const [loadingPlanId, setLoadingPlanId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);

  const isSubscribed = hasActiveSubscription(user);
  const activePlanId = user?.subscription?.planId;
  const introOfferUsed = hasUsedIntroOffer(user);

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

  const handleCheckout = async (plan: SubscriptionPlan) => {
    setErrorMsg(null);
    setStatusMsg(null);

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

    const pricing = getEffectivePlanPricing(plan, user);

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
          amount: pricing.amountPaise,
          currency: plan.currency,
          receipt: `ol_${plan.id}_${Date.now().toString(36)}`,
        }),
      });

      const orderData = await orderRes.json().catch(() => ({}));
      if (!orderRes.ok || !orderData.order_id) {
        throw new Error(orderData.error || "Failed to initiate payment order.");
      }

      const options = {
        key: razorpayKeyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "OpenLabs",
        description: `${plan.name} (${plan.durationDays} Days Unlimited Labs)`,
        order_id: orderData.order_id,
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
          },
        },
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          try {
            const verifyRes = await fetch("/api/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                planId: plan.id,
              }),
            });

            const verifyData = await verifyRes.json().catch(() => ({}));
            if (!verifyRes.ok || !verifyData.verified) {
              throw new Error(verifyData.error || "Payment verification failed.");
            }

            await checkAuth(true);
            setStatusMsg(`Payment verified! ${plan.name} is now active on your account.`);
            setLoadingPlanId(null);
            if (onSuccess) {
              onSuccess();
            }
          } catch (verifyErr: any) {
            setErrorMsg(verifyErr?.message || "Payment verification failed.");
            setLoadingPlanId(null);
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (failEvent: any) => {
        const description =
          failEvent?.error?.description ||
          failEvent?.error?.reason ||
          "Payment failed. Please try again.";
        setErrorMsg(description);
        setLoadingPlanId(null);
      });

      rzp.open();
    } catch (err: any) {
      setErrorMsg(err?.message || "Something went wrong while starting checkout.");
      setLoadingPlanId(null);
    }
  };

  return (
    <div className="space-y-4">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
        onLoad={() => setScriptLoaded(true)}
      />

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs sm:text-sm text-rose-600 dark:text-rose-400"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {statusMsg && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-xs sm:text-sm text-emerald-600 dark:text-emerald-400"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{statusMsg}</span>
        </div>
      )}

      {!introOfferUsed ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-foreground">
          <span className="flex items-center gap-2 font-bold">
            <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
            <span>
              One-Time Monthly Offer: Start your 1st month for just <strong>₹19</strong> (regular ₹49/month). Valid once per account on the Monthly plan.
            </span>
          </span>
          <span className="rounded-full bg-amber-500/20 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Valid Once
          </span>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-muted/40 px-4 py-2.5 text-xs text-muted-foreground">
          Your ₹19 first-month introductory offer has already been redeemed. Standard pricing is shown below.
        </div>
      )}

      <div className={`grid grid-cols-1 md:grid-cols-3 gap-4 ${compact ? "" : "lg:gap-6"}`}>
        {SUBSCRIPTION_PLANS.map((plan) => {
          const isPopular = plan.id === "semester";
          const isCurrentActive = isSubscribed && activePlanId === plan.id;
          const isBusy = loadingPlanId === plan.id;
          const pricing = getEffectivePlanPricing(plan, user);

          return (
            <div
              key={plan.id}
              className={`relative flex flex-col justify-between rounded-2xl border p-5 sm:p-6 transition-all ${
                isPopular
                  ? "border-primary bg-card shadow-lg ring-1 ring-primary/20"
                  : "border-border bg-card hover:border-primary/40 shadow-xs"
              }`}
            >
              {plan.badge && (plan.id !== "monthly" || pricing.isOfferApplied) && (
                <div className="absolute -top-3 left-5 inline-flex items-center gap-1 rounded-full bg-primary px-3 py-0.5 text-[10px] font-black uppercase tracking-wider text-primary-foreground shadow-xs">
                  <Sparkles className="w-3 h-3" />
                  <span>{plan.badge}</span>
                </div>
              )}

              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base sm:text-lg font-black text-foreground">{plan.name}</h3>
                  {isCurrentActive && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                      <Crown className="w-3 h-3" />
                      Active
                    </span>
                  )}
                </div>

                <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{plan.tagline}</p>

                <div className="mt-4 flex flex-wrap items-baseline gap-2">
                  {pricing.isOfferApplied && (
                    <span className="text-base sm:text-lg font-bold text-muted-foreground line-through">
                      ₹{pricing.regularPriceInr}
                    </span>
                  )}
                  <span className="text-3xl sm:text-4xl font-black tracking-tight text-foreground">
                    ₹{pricing.priceInr}
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground">
                    {pricing.billingLabel}
                  </span>
                </div>
                {pricing.isOfferApplied ? (
                  <p className="mt-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                    One-time offer price &bull; Standard ₹{pricing.regularPriceInr}{plan.billingLabel} after
                  </p>
                ) : (
                  <p className="mt-1 text-[11px] font-semibold text-muted-foreground">
                    {plan.id === "semester"
                      ? "~₹33/month • 0 Ads & 50 AI Queries/day"
                      : plan.id === "annual"
                      ? "~₹29/month • Best value + All Scholar perks"
                      : "0 Ads • 50 AI Queries/day • Clean PDFs"}
                  </p>
                )}

                <ul className="mt-5 space-y-2.5 text-xs text-foreground/90">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                disabled={Boolean(loadingPlanId)}
                onClick={() => handleCheckout(plan)}
                className={`mt-6 w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
                  isPopular
                    ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm"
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
                    {pricing.isOfferApplied ? `Sign In for ₹${pricing.priceInr} Offer` : `Sign In to Subscribe (₹${pricing.priceInr})`}
                  </span>
                ) : isCurrentActive ? (
                  <span>Extend Plan (₹{pricing.priceInr})</span>
                ) : (
                  <span>Pay ₹{pricing.priceInr} with Razorpay</span>
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-center gap-2 text-[11px] text-muted-foreground pt-1">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
        <span>Secured by Razorpay Standard Checkout &bull; Instant activation upon signature verification</span>
      </div>
    </div>
  );
}
