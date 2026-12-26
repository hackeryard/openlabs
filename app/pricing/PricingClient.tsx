"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Crown,
  FlaskConical,
  ArrowRight,
  Sparkles,
  Ticket,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useCurrency } from "@/app/components/CurrencyProvider";
import CurrencySelector from "@/app/components/CurrencySelector";
import SubscriptionCheckoutGrid from "@/app/components/SubscriptionCheckoutGrid";
import PaymentHistoryPanel from "@/app/components/PaymentHistoryPanel";
import { getLabById } from "@/app/lib/labs";
import {
  DAILY_TRIAL_CARD_LIMIT,
  FREE_STARTER_LAB_IDS,
  getDailyTrialCardState,
  hasActiveSubscription,
} from "@/app/lib/subscriptionPlans";

export default function PricingClient() {
  const { user } = useAuth();
  const { summary, currencyCode } = useCurrency();
  const [showStarters, setShowStarters] = useState(false);

  const isSubscribed = hasActiveSubscription(user);
  const dailyState = getDailyTrialCardState(user);

  const expiryText =
    isSubscribed && user?.subscription?.expiresAt
      ? new Date(user.subscription.expiresAt).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : null;

  return (
    <div className="space-y-6">
      {/* Compact Live Account Membership Status */}
      {user && (
        <section
          aria-label="Current Membership Status"
          className="rounded-2xl border border-border bg-card/95 backdrop-blur-sm px-5 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs"
        >
          <div className="flex items-center gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                isSubscribed
                  ? "bg-emerald-500/15 text-emerald-500"
                  : "bg-primary/10 text-primary"
              }`}
            >
              {isSubscribed ? <Crown className="w-4 h-4" /> : <Ticket className="w-4 h-4" />}
            </div>
            <div>
              <h2 className="text-xs sm:text-sm font-black text-foreground">
                {isSubscribed
                  ? `${user.subscription?.planName || "OpenLabs Scholar"} Active`
                  : `Free Account • ${dailyState.remainingCards}/${DAILY_TRIAL_CARD_LIMIT} Daily Lab Cards Left Today`}
              </h2>
              <p className="text-[11px] text-muted-foreground">
                {isSubscribed && expiryText
                  ? `Unlimited labs, 0 ads, 50 AI/day & clean PDFs active until ${expiryText}.`
                  : `You always have 10 Starter Labs free + ${DAILY_TRIAL_CARD_LIMIT} daily cards (no rollover).`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Link
              href="/profile"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-muted/50 hover:bg-accent px-3.5 py-2 text-xs font-bold text-foreground transition"
            >
              <span>My Profile</span>
            </Link>
            <Link
              href="/classes"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary/10 hover:bg-primary/20 border border-primary/25 px-3.5 py-2 text-xs font-bold text-primary transition"
            >
              <span>Classes 6–12</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      )}

      {/* Currency Switcher Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border/80 bg-card/90 backdrop-blur-sm px-4 py-3 shadow-xs">
        <p className="text-xs text-muted-foreground font-medium">
          Showing localized <strong className="text-foreground">{currencyCode}</strong> pricing for your region &amp; Razorpay Checkout:
        </p>
        <CurrencySelector />
      </div>

      {/* Main 4-Column Pricing & Razorpay Checkout Showcase */}
      <section aria-label="Scholar Pass Membership Plans">
        <SubscriptionCheckoutGrid showFreeCard />
      </section>

      {/* Expandable 10 Always-Free Starter Labs Quick Launch Strip */}
      <section
        aria-label="Always-Free Starter Labs Directory"
        className="rounded-2xl border border-emerald-500/25 bg-card/90 px-5 py-4 shadow-xs space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-black text-foreground">
            <Sparkles className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>
              10 Always-Free Starter Labs (Unlimited at {summary.zero} — Never Uses Daily Cards)
            </span>
          </div>
          <button
            type="button"
            onClick={() => setShowStarters((s) => !s)}
            className="inline-flex items-center gap-1 rounded-xl border border-border bg-muted/40 hover:bg-accent px-3 py-1.5 text-xs font-bold text-foreground transition cursor-pointer"
          >
            <FlaskConical className="w-3.5 h-3.5 text-emerald-500" />
            <span>{showStarters ? "Hide Starter Labs" : "View All 10 Starters"}</span>
            {showStarters ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {showStarters && (
          <div className="pt-2 border-t border-border/60 flex flex-wrap items-center gap-2">
            {FREE_STARTER_LAB_IDS.map((id) => {
              const meta = getLabById(id);
              return (
                <Link
                  key={id}
                  href={`/labs/${id}`}
                  className="rounded-xl border border-border bg-muted/40 hover:border-emerald-500/40 hover:text-emerald-600 dark:hover:text-emerald-400 px-3 py-1.5 text-xs font-semibold text-foreground transition"
                >
                  {meta?.name || id.split("/").pop()}
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* Payment Orders & Auto-Recovery History */}
      <PaymentHistoryPanel />
    </div>
  );
}
