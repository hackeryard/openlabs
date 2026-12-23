"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Crown, FlaskConical, ArrowRight, Sparkles, GraduationCap, Ticket } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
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
    <div className="space-y-8">
      {/* Current Account Status Banner */}
      {user && (
        <section
          aria-label="Current Membership Status"
          className="rounded-2xl border border-border bg-card/95 backdrop-blur-sm p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs"
        >
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isSubscribed
                  ? "bg-emerald-500/15 text-emerald-500"
                  : "bg-primary/10 text-primary"
              }`}
            >
              {isSubscribed ? <Crown className="w-5 h-5" /> : <FlaskConical className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-sm font-black text-foreground">
                {isSubscribed
                  ? `Active Scholar Pass: ${user.subscription?.planName || "OpenLabs Scholar"}`
                  : `Free Student Account (${dailyState.remainingCards}/${DAILY_TRIAL_CARD_LIMIT} Daily Lab Cards Left Today)`}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isSubscribed && expiryText
                  ? `Unlimited daily labs, zero ads, 50 AI Lab Tutor queries/day, and clean Practical PDFs are active until ${expiryText}.`
                  : `You get 10 always-free Starter Labs + ${DAILY_TRIAL_CARD_LIMIT} Daily Lab Cards every day (unused cards do not roll over). Upgrade for unlimited daily labs, 0 ads, and 50 AI/day.`}
              </p>
            </div>
          </div>

          <Link
            href="/classes"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-muted/50 hover:bg-accent px-4 py-2 text-xs font-bold text-foreground transition shrink-0"
          >
            <span>Explore Classes 6–12</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </section>
      )}

      {/* Free Starter Labs & Daily Trial Cards Tier Card */}
      <section
        aria-label="Free Starter Labs and Daily Trial Cards"
        className="rounded-3xl border border-emerald-500/25 bg-card/95 backdrop-blur-sm p-6 sm:p-7 flex flex-col gap-5 shadow-xs relative overflow-hidden"
      >
        <div className="absolute inset-y-0 left-0 w-1.5 bg-emerald-500" />
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-5 pl-2">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                <Sparkles className="w-4 h-4" />
                <span>Free Starter Labs + 2 Daily Trial Cards &mdash; ₹0</span>
              </span>
              {!isSubscribed && (
                <span className="inline-flex items-center gap-1 rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold text-primary">
                  <Ticket className="w-3 h-3" />
                  {dailyState.remainingCards}/{DAILY_TRIAL_CARD_LIMIT} Cards Left Today
                </span>
              )}
            </div>
            <h2 className="text-lg sm:text-xl font-black text-foreground">
              Try 10 Free Starter Labs + 2 Daily Lab Cards Every Day
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
              Every signed-in student gets unlimited access to 10 flagship Starter Labs across all 5 subjects plus 2 fresh Daily Lab Trial Cards every day (unused cards reset daily and do not roll over; revisiting a lab on a new day uses 1 card). Upgrade below to Scholar Pass for unlimited daily access across all 116+ labs.
            </p>
            <div className="flex flex-wrap gap-x-5 gap-y-1.5 pt-1 text-xs font-semibold text-foreground/85">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                10 always-free Starter Labs + 2 Daily Lab Cards/day
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                5 AI Lab Tutor questions/day + MCQs + XP
              </span>
            </div>
          </div>
          <Link
            href="/classes"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-3 text-xs sm:text-sm font-bold transition shadow-sm shrink-0"
          >
            <GraduationCap className="w-4 h-4" />
            <span>Explore Starter &amp; Class Labs</span>
          </Link>
        </div>

        <div className="pl-2 pt-3 border-t border-border/60 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-black uppercase tracking-wider text-muted-foreground mr-1">
            Always-Free Starters:
          </span>
          {FREE_STARTER_LAB_IDS.map((id) => {
            const meta = getLabById(id);
            return (
              <Link
                key={id}
                href={`/labs/${id}`}
                className="rounded-lg border border-border bg-muted/50 hover:border-emerald-500/40 hover:text-emerald-600 dark:hover:text-emerald-400 px-2.5 py-1 text-[11px] font-semibold text-foreground transition"
              >
                {meta?.name || id.split("/").pop()}
              </Link>
            );
          })}
        </div>
      </section>

      {/* Paid Scholar Pass Plans + Razorpay Checkout */}
      <section aria-label="Scholar Pass Membership Plans">
        <SubscriptionCheckoutGrid />
      </section>

      {/* Payment Orders & Auto-Recovery History */}
      <PaymentHistoryPanel />
    </div>
  );
}
