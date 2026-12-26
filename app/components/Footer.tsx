"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Atom,
  Dna,
  Calculator,
  Binary,
  Mail,
  ShieldCheck,
  ArrowRight,
  FlaskConical,
  CreditCard,
  Compass,
  FileText,
} from "lucide-react";

import AdminFooter from "./AdminFooter";
import AdBanner from "./AdsterraBanner";
import CurrencySelector from "./CurrencySelector";
import { useCurrency } from "./CurrencyProvider";
import { useAuth } from "@/components/AuthProvider";
import { isAdminContext } from "@/app/lib/ads";
import { hasActiveSubscription } from "@/app/lib/subscriptionPlans";

const disciplineLinks = [
  { label: "Physics Suite", count: "23", url: "/physics", icon: Atom, color: "text-blue-500", bg: "bg-blue-500/10" },
  { label: "Chemistry Studio", count: "14", url: "/chemistry", icon: FlaskConical, color: "text-emerald-500", bg: "bg-emerald-500/10" },
  { label: "Biology Explorer", count: "19", url: "/biology", icon: Dna, color: "text-rose-500", bg: "bg-rose-500/10" },
  { label: "Mathematics Lab", count: "16", url: "/mathematics", icon: Calculator, color: "text-amber-500", bg: "bg-amber-500/10" },
  { label: "Computer Science", count: "44", url: "/computer-science", icon: Binary, color: "text-purple-500", bg: "bg-purple-500/10" },
];

const learningLinks = [
  { label: "Explore All 116 Labs", url: "/#labs" },
  { label: "School Labs (Classes 6–12)", url: "/classes" },
  { label: "Teacher Assign Builder", url: "/classes/assign" },
  { label: "17 Guided Tracks", url: "/tracks" },
  { label: "Global XP Leaderboard", url: "/leaderboard" },
  { label: "Scholar Pass & Pricing", url: "/pricing" },
  { label: "Research & Blog", url: "/blog" },
];

const companyPolicyLinks = [
  { label: "About OpenLabs", url: "/about" },
  { label: "Contact & Billing Help", url: "/contact" },
  { label: "Refund & Delivery Policy", url: "/refund-policy" },
  { label: "Privacy Policy", url: "/privacy" },
  { label: "Terms of Service", url: "/terms" },
];

export default function Footer() {
  const pathname = usePathname() || "";
  const { user } = useAuth();
  const [isAdminHost, setIsAdminHost] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setIsAdminHost(window.location.hostname.startsWith("admin."));
    }
  }, []);

  const inAdmin = isAdminContext(pathname);
  const hasAdminOrModRole = user?.role === "admin" || user?.role === "moderator";

  if (inAdmin || isAdminHost) {
    if (pathname === "/403" || !hasAdminOrModRole) {
      return null;
    }
    return <AdminFooter />;
  }

  // Hide footer on focused auth & partner embed screens
  if (pathname === "/login" || pathname === "/signup" || pathname.startsWith("/embed")) {
    return null;
  }

  const currentYear = new Date().getFullYear();
  const isPlanUser = hasActiveSubscription(user);
  const { summary } = useCurrency();

  return (
    <footer className="border-t border-border bg-card/95 backdrop-blur-md text-foreground transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-8 sm:pt-12 sm:pb-10">
        {!isPlanUser && (
          <AdBanner format="responsive-leaderboard" showBadge className="mb-10" />
        )}

        {/* Main 4-Column Directory */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 pb-10 border-b border-border/70">
          {/* COL 1: BRAND & ACCESS SUMMARY (4 COLS) */}
          <div className="sm:col-span-2 lg:col-span-4 space-y-4">
            <Link href="/" className="inline-flex items-center gap-3 group">
              <Image
                src="/images/logo.png"
                alt="OpenLabs logo"
                width={38}
                height={38}
                className="w-9 h-9 rounded-xl object-contain shadow-xs group-hover:scale-105 transition-transform"
              />
              <div>
                <span className="text-xl font-black tracking-tight text-foreground block leading-none">
                  OpenLabs
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
                  Interactive STEM Cloud
                </span>
              </div>
            </Link>

            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-sm">
              116+ browser-based virtual science and math laboratories. Start with 10 always-free Starter Labs + 2 Daily Lab Cards every day, or unlock unlimited access with Scholar Pass.
            </p>

            {/* Status & Plan Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>116 Labs Operational</span>
              </span>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold bg-primary/10 text-primary border border-primary/20 hover:bg-primary/15 transition-colors"
              >
                <ShieldCheck size={12} />
                <span>
                  {isPlanUser ? "Scholar Pass • Ad-Free" : `2 Daily Cards • From ${summary.intro}`}
                </span>
              </Link>
              <CurrencySelector compact />
            </div>

            {/* Direct Support & Payment Notice */}
            <div className="pt-1 flex flex-wrap items-center gap-4 text-xs text-muted-foreground">
              <a
                href="mailto:support@openlabs.org.in"
                className="inline-flex items-center gap-1.5 font-semibold hover:text-primary transition-colors"
              >
                <Mail size={13} className="text-primary" />
                <span>support@openlabs.org.in</span>
              </a>
              <span className="inline-flex items-center gap-1.5 text-[11px]">
                <CreditCard size={12} className="text-emerald-500" />
                <span>Razorpay Verified</span>
              </span>
            </div>
          </div>

          {/* COL 2: STEM DISCIPLINES (3 COLS) */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-foreground flex items-center gap-1.5">
              <Atom size={13} className="text-primary" />
              <span>STEM Laboratories</span>
            </h3>
            <ul className="space-y-2">
              {disciplineLinks.map((item) => (
                <li key={item.url}>
                  <Link
                    href={item.url}
                    className="group flex items-center justify-between rounded-xl px-2.5 py-1.5 -mx-2.5 hover:bg-muted/60 transition-colors text-xs font-semibold text-muted-foreground hover:text-foreground"
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <span
                        className={`w-6 h-6 rounded-lg ${item.bg} ${item.color} flex items-center justify-center group-hover:scale-105 transition-transform`}
                      >
                        <item.icon size={13} />
                      </span>
                      <span>{item.label}</span>
                    </span>
                    <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-muted text-muted-foreground group-hover:text-foreground">
                      {item.count}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* COL 3: LEARNING & PLATFORM (3 COLS) */}
          <div className="lg:col-span-3 space-y-3.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-foreground flex items-center gap-1.5">
              <Compass size={13} className="text-primary" />
              <span>Explore &amp; Curriculum</span>
            </h3>
            <ul className="space-y-2 text-xs">
              {learningLinks.map((item) => (
                <li key={item.url}>
                  <Link
                    href={item.url}
                    className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors font-medium group"
                  >
                    <ArrowRight
                      size={11}
                      className="opacity-0 -ml-3 group-hover:opacity-100 group-hover:ml-0 transition-all text-primary"
                    />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* COL 4: POLICIES & SUPPORT (2 COLS) */}
          <div className="lg:col-span-2 space-y-3.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-foreground flex items-center gap-1.5">
              <FileText size={13} className="text-primary" />
              <span>Legal &amp; Support</span>
            </h3>
            <ul className="space-y-2 text-xs">
              {companyPolicyLinks.map((item) => (
                <li key={item.url}>
                  <Link
                    href={item.url}
                    className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-primary transition-colors font-medium group"
                  >
                    <ArrowRight
                      size={11}
                      className="opacity-0 -ml-3 group-hover:opacity-100 group-hover:ml-0 transition-all text-primary"
                    />
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Policy Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p className="text-center sm:text-left">
            &copy; {currentYear} OpenLabs (openlabs.org.in). Built for hands-on STEM education.
          </p>

          <nav aria-label="Footer legal links" className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5 text-[11px] font-semibold">
            <Link href="/pricing" className="hover:text-foreground transition-colors">
              Pricing
            </Link>
            <Link href="/about" className="hover:text-foreground transition-colors">
              About
            </Link>
            <Link href="/privacy" className="hover:text-foreground transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-foreground transition-colors">
              Terms
            </Link>
            <Link href="/refund-policy" className="hover:text-foreground transition-colors">
              Refund Policy
            </Link>
            <Link href="/contact" className="hover:text-foreground transition-colors">
              Support
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
