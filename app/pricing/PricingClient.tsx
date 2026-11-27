"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, Crown, FlaskConical, ArrowRight, Sparkles, GraduationCap } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import SubscriptionCheckoutGrid from "@/app/components/SubscriptionCheckoutGrid";
import { hasActiveSubscription } from "@/app/lib/subscriptionPlans";

export default function PricingClient() {
  const { user } = useAuth();
  const isSubscribed = hasActiveSubscription(user);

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
                  : "Free Student Account (All 116+ Labs Unlocked)"}
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                {isSubscribed && expiryText
                  ? `Zero ads, 50 AI Lab Tutor queries/day, and clean Practical PDFs are active until ${expiryText}.`
                  : "You already have unlimited free access to all 116+ simulations. Upgrade below for an ad-free workspace, 50 AI/day, and clean printable records."}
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

      {/* Always-Free Tier Highlight Card */}
      <section
        aria-label="Free Forever Student Tier"
        className="rounded-3xl border border-emerald-500/25 bg-card/95 backdrop-blur-sm p-6 sm:p-7 flex flex-col md:flex-row items-start md:items-center justify-between gap-5 shadow-xs relative overflow-hidden"
      >
        <div className="absolute inset-y-0 left-0 w-1.5 bg-emerald-500" />
        <div className="space-y-2 pl-2">
          <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
            <Sparkles className="w-4 h-4" />
            <span>Free Forever For Students &mdash; ₹0</span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-foreground">
            All 116+ Interactive Labs &amp; Classes 6–12 Syllabus Are 100% Free
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-2xl leading-relaxed">
            Every student with an OpenLabs account can run every Physics, Chemistry, Biology, Mathematics, and Computer Science simulation unlimited times without paying anything. Scholar Pass funds our servers and keeps labs free.
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-1.5 pt-1 text-xs font-semibold text-foreground/85">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              All 116+ /labs/* simulations unlocked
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
          <span>Start Any Free Lab</span>
        </Link>
      </section>

      {/* Paid Scholar Pass Plans + Razorpay Checkout */}
      <section aria-label="Scholar Pass Membership Plans">
        <SubscriptionCheckoutGrid />
      </section>
    </div>
  );
}
