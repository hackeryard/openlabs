"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sparkles,
  Lock,
  ArrowRight,
  Loader2,
  Ticket,
  Crown,
  CheckCircle2,
  AlertCircle,
  Clock,
  FlaskConical,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useCurrency } from "./CurrencyProvider";
import LabPracticalDrawer from "./LabPracticalDrawer";
import { getLabById } from "@/app/lib/labs";
import {
  DAILY_TRIAL_CARD_LIMIT,
  FREE_STARTER_LAB_IDS,
  canAccessLab,
  extractLabIdFromPathname,
  hasActiveSubscription,
} from "@/app/lib/subscriptionPlans";

export default function LabAccessGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "";
  const { authState, user, checkAuth } = useAuth();
  const { summary } = useCurrency();
  const [dismissedPromo, setDismissedPromo] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);

  const labId = extractLabIdFromPathname(pathname);
  const labMeta = labId ? getLabById(labId) : undefined;
  const labTitle = labMeta?.name || labId.split("/").pop() || "this interactive lab";

  if (authState === "LOADING") {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center gap-3 bg-background text-foreground">
        <Loader2 className="w-7 h-7 animate-spin text-primary" />
        <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Preparing Lab Workspace...
        </p>
      </div>
    );
  }

  if (authState !== "AUTHENTICATED" || !user) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 bg-background text-foreground">
        <div className="max-w-lg w-full rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xl text-center space-y-5">
          <div className="mx-auto w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center border border-primary/20">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h1 className="text-xl sm:text-2xl font-black text-foreground">
              Sign In to Launch This Virtual Lab
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Create a free account to access <strong>10 always-free Starter Labs</strong> plus{" "}
              <strong>{DAILY_TRIAL_CARD_LIMIT} Daily Lab Trial Cards every day</strong> (no rollover),
              save XP, and use the AI Lab Tutor.
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
            <Link
              href={`/login?next=${encodeURIComponent(pathname)}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs sm:text-sm font-bold text-primary-foreground hover:bg-primary/90 transition"
            >
              <span>Log In / Sign Up Free</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-muted/50 px-5 py-2.5 text-xs sm:text-sm font-bold text-foreground hover:bg-accent transition"
            >
              <Crown className="w-4 h-4 text-amber-500" />
              <span>Scholar Pass ({summary.intro})</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const access = canAccessLab(user, labId);

  const handleUseDailyCard = async () => {
    setClaiming(true);
    setClaimError(null);
    try {
      const res = await fetch("/api/subscription/claim-trial", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          labId,
          labName: labTitle,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Unable to use a Daily Lab Card.");
      }
      await checkAuth(true);
    } catch (err: any) {
      setClaimError(err?.message || "Failed to unlock lab for today.");
    } finally {
      setClaiming(false);
    }
  };

  if (!access.allowed && access.reason === "daily_card_available") {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 bg-background text-foreground">
        <div className="max-w-lg w-full rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xl space-y-5">
          <div className="flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 text-primary border border-primary/20 px-3 py-1 text-[11px] font-black uppercase tracking-wider">
              <Ticket className="w-3.5 h-3.5" />
              <span>
                {access.dailyCardsRemaining}/{access.dailyCardsLimit} Daily Lab Cards Left Today
              </span>
            </span>
            <span className="text-[11px] font-semibold text-muted-foreground flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Resets daily (IST)
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="text-xl sm:text-2xl font-black text-foreground">
              Unlock {labTitle} for Today
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Use <strong>1 of today&apos;s {access.dailyCardsLimit} Daily Lab Cards</strong> to unlock full access to this simulation for today. Re-entering this lab anytime today is free; unused cards do not carry over to tomorrow, and revisiting on a future day uses a new card.
            </p>
          </div>

          {claimError && (
            <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{claimError}</span>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              disabled={claiming}
              onClick={handleUseDailyCard}
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-xs sm:text-sm font-black text-primary-foreground hover:bg-primary/90 transition disabled:opacity-60 cursor-pointer"
            >
              {claiming ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Unlocking Lab...</span>
                </>
              ) : (
                <>
                  <Ticket className="w-4 h-4" />
                  <span>Use 1 Daily Card to Launch</span>
                </>
              )}
            </button>
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-4 py-3 text-xs sm:text-sm font-bold text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 transition"
            >
              <Crown className="w-4 h-4" />
              <span>Unlimited ({summary.intro})</span>
            </Link>
          </div>

          <div className="pt-3 border-t border-border/70 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <span>Want to save your cards? Try an always-free Starter Lab:</span>
            <Link
              href="/labs/physics/ohmslaw"
              className="font-bold text-primary hover:underline inline-flex items-center gap-1"
            >
              <FlaskConical className="w-3 h-3" />
              <span>Ohm&apos;s Law (Free Starter)</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!access.allowed) {
    const starterQuickLinks = FREE_STARTER_LAB_IDS.slice(0, 4).map((id) => ({
      id,
      name: getLabById(id)?.name || id.split("/").pop() || id,
    }));

    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 sm:p-6 bg-background text-foreground">
        <div className="max-w-xl w-full rounded-3xl border border-amber-500/30 bg-card p-6 sm:p-8 shadow-xl space-y-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/25 px-3 py-1 text-[11px] font-black uppercase tracking-wider">
              <Lock className="w-3.5 h-3.5" />
              <span>0 / {DAILY_TRIAL_CARD_LIMIT} Daily Lab Cards Remaining Today</span>
            </span>
            <span className="text-[11px] font-semibold text-muted-foreground">
              Resets tomorrow (IST)
            </span>
          </div>

          <div className="space-y-2">
            <h1 className="text-xl sm:text-2xl font-black text-foreground">
              Today&apos;s 2 Daily Lab Cards Used
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              You have used both of today&apos;s free lab trial cards. Upgrade to{" "}
              <strong>OpenLabs Scholar Pass ({summary.intro} 1st month)</strong> for unlimited daily labs, zero ads, 50 AI Tutor queries/day, and clean Practical PDFs — or come back tomorrow for 2 fresh cards.
            </p>
          </div>

          {access.unlockedTodayLabIds.length > 0 && (
            <div className="rounded-2xl border border-border bg-muted/40 p-4 space-y-2">
              <p className="text-[11px] font-black uppercase tracking-wider text-muted-foreground">
                Unlocked for You Today (Re-enter Free Today)
              </p>
              <div className="flex flex-wrap gap-2">
                {access.unlockedTodayLabIds.map((unlockedId) => {
                  const meta = getLabById(unlockedId);
                  return (
                    <Link
                      key={unlockedId}
                      href={`/labs/${unlockedId}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500/20 transition"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{meta?.name || unlockedId}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <Link
              href="/pricing"
              className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3 text-xs sm:text-sm font-black text-primary-foreground hover:bg-primary/90 transition"
            >
              <Crown className="w-4 h-4 text-amber-300" />
              <span>Unlock Unlimited Labs — Scholar Pass {summary.intro}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={`/${labId}`}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-muted/50 px-4 py-3 text-xs sm:text-sm font-bold text-foreground hover:bg-accent transition"
            >
              <span>Read Theory Guide</span>
            </Link>
          </div>

          <div className="pt-3 border-t border-border/70 space-y-2">
            <p className="text-[11px] font-bold text-muted-foreground">
              Always-Free Starter Labs (0 Daily Cards Needed):
            </p>
            <div className="flex flex-wrap gap-2">
              {starterQuickLinks.map((item) => (
                <Link
                  key={item.id}
                  href={`/labs/${item.id}`}
                  className="rounded-lg border border-border bg-background px-2.5 py-1 text-[11px] font-semibold text-foreground hover:border-primary/40 hover:text-primary transition"
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const isSubscribed =
    hasActiveSubscription(user) || user.role === "admin" || user.role === "moderator";
  const hasBottomBar = pathname.includes("/code-lab/");

  return (
    <>
      {!isSubscribed && !dismissedPromo && (
        <div
          className={`fixed ${
            hasBottomBar ? "bottom-36 left-6" : "bottom-[4.75rem] left-6"
          } z-30 hidden sm:flex items-center gap-2 rounded-full border border-primary/25 bg-card/95 backdrop-blur-md px-3.5 py-1.5 text-[11px] font-bold text-foreground shadow-lg`}
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          <span>
            {access.reason === "free_starter"
              ? `Free Starter Lab · ${access.dailyCardsRemaining}/${access.dailyCardsLimit} Daily Cards left`
              : `Unlocked Today · ${access.dailyCardsRemaining}/${access.dailyCardsLimit} Daily Cards left`}
          </span>
          <Link
            href="/pricing"
            className="ml-1 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-black text-primary-foreground hover:bg-primary/90 transition"
          >
            Unlimited ({summary.intro})
          </Link>
          <button
            type="button"
            onClick={() => setDismissedPromo(true)}
            aria-label="Dismiss upgrade hint"
            className="ml-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
          >
            ×
          </button>
        </div>
      )}
      {children}
      <LabPracticalDrawer />
    </>
  );
}
