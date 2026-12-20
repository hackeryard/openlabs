"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Sparkles, Lock, ArrowRight, Loader2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { hasActiveSubscription } from "@/app/lib/subscriptionPlans";

export default function LabAccessGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "";
  const { authState, user } = useAuth();
  const [dismissedPromo, setDismissedPromo] = useState(false);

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
              Sign In to Launch This Free Lab
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              All <strong>116+ interactive STEM &amp; CS labs are 100% free</strong> for signed-in students. Create a free account to save XP, track Classes 6–12 progress, and use the AI Lab Tutor.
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
              href="/classes"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-muted/50 px-5 py-2.5 text-xs sm:text-sm font-bold text-foreground hover:bg-accent transition"
            >
              <span>Browse Classes 6–12</span>
            </Link>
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
          <span>Labs 100% Free · Ad-Free &amp; 50 AI/day from ₹19</span>
          <Link
            href="/pricing"
            className="ml-1 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-black text-primary-foreground hover:bg-primary/90 transition"
          >
            Scholar Pass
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
    </>
  );
}
