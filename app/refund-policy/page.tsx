import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  RefreshCw,
  ShieldCheck,
  Zap,
  CheckCircle2,
  XCircle,
  CreditCard,
  Clock,
  Mail,
} from "lucide-react";
import { LocalizedText } from "@/app/components/LocalizedCopy";

export const revalidate = 86400; // 24 hours ISR Edge CDN cache

const SITE_URL = "https://www.openlabs.org.in";

export const metadata: Metadata = {
  title: "Refund, Cancellation & Digital Delivery Policy | OpenLabs",
  description:
    "OpenLabs Refund, Cancellation, and Digital Service Delivery Policy for Scholar Pass memberships processed via Razorpay.",
  alternates: {
    canonical: `${SITE_URL}/refund-policy`,
  },
  openGraph: {
    title: "Refund, Cancellation & Digital Delivery Policy | OpenLabs",
    description:
      "Review instant digital activation guarantees, one-time pass cancellation rules, duplicate-charge protection, and 7-day refund eligibility on OpenLabs.",
    url: `${SITE_URL}/refund-policy`,
    type: "website",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RefundPolicyPage() {
  const lastUpdated = "December 25, 2026";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "Refund, Cancellation & Digital Delivery Policy | OpenLabs",
    url: `${SITE_URL}/refund-policy`,
    description:
      "OpenLabs digital service delivery, cancellation, and refund policy for Scholar Pass memberships.",
    publisher: {
      "@type": "EducationalOrganization",
      name: "OpenLabs",
      url: SITE_URL,
      email: "support@openlabs.org.in",
    },
  };

  return (
    <main className="min-h-screen bg-background text-foreground py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="max-w-4xl mx-auto space-y-10">
        {/* Header */}
        <div className="space-y-4 border-b border-border pb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-primary/10 text-primary border border-primary/20">
            <RefreshCw size={14} />
            <span>Billing &amp; Delivery Transparency</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground">
            Refund, Cancellation &amp; Digital Delivery Policy
          </h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Effective &amp; Last Updated:{" "}
            <span className="font-semibold text-foreground">{lastUpdated}</span>
          </p>
          <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
            OpenLabs provides digital interactive STEM software and Scholar Pass memberships. No physical goods are shipped. Please review how instant digital delivery, pass cancellation, payment failure recovery, and refunds work on OpenLabs.
          </p>
        </div>

        {/* 1. Digital Service Delivery Policy */}
        <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 space-y-4 shadow-xs">
          <div className="flex items-center gap-2.5 text-foreground font-black text-lg">
            <Zap className="text-emerald-500 h-5 w-5" />
            <h2>1. Instant Digital Service Delivery (No Physical Shipping)</h2>
          </div>
          <ul className="space-y-2.5 text-xs sm:text-sm text-muted-foreground">
            <li className="flex items-start gap-2">
              <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
              <span>
                <strong className="text-foreground">Immediate Activation (1–2 Seconds):</strong> Upon successful checkout via Razorpay and server-side HMAC-SHA256 signature verification, Scholar Pass benefits (unlimited daily labs across all 116+ simulations, ad-free mode, 50 AI Lab Tutor questions/day, and clean Practical PDFs) activate immediately in your browser account.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
              <span>
                <strong className="text-foreground">Automatic Network-Drop Protection:</strong> If your UPI app or internet disconnects after bank debit before activation finishes, visit{" "}
                <Link href="/pricing#payment-history" className="text-primary hover:underline font-semibold">
                  Your Payment Orders &amp; Receipts
                </Link>{" "}
                and click <strong>Verify &amp; Restore</strong> (or rely on our automated Razorpay webhook verification) to activate your pass immediately with zero manual wait.
              </span>
            </li>
          </ul>
        </section>

        {/* 2. Cancellation Policy */}
        <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 space-y-4 shadow-xs">
          <div className="flex items-center gap-2.5 text-foreground font-black text-lg">
            <XCircle className="text-primary h-5 w-5" />
            <h2>2. Cancellation Policy (No Surprise Auto-Debits)</h2>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            OpenLabs Scholar Pass plans (<strong><LocalizedText text="Monthly ₹19 first month / ₹49 standard for 30 days" /></strong>, <strong><LocalizedText text="Semester ₹199 for 180 days" /></strong>, and <strong><LocalizedText text="Annual ₹349 for 365 days" /></strong>) operate as <strong>one-time prepaid passes</strong>. We do not store cards or auto-charge your UPI/card without your explicit checkout action.
          </p>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Because there is no recurring mandate, you can stop at any time simply by choosing not to purchase a renewal when your current term ends — your account smoothly reverts to our Free Tier (10 always-free Starter Labs + 2 Daily Trial Cards every day).
          </p>
        </section>

        {/* 3. Refund Eligibility & Duplicate Charge Protection */}
        <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 space-y-4 shadow-xs">
          <div className="flex items-center gap-2.5 text-foreground font-black text-lg">
            <ShieldCheck className="text-primary h-5 w-5" />
            <h2>3. Refund Eligibility &amp; Processing Timeline</h2>
          </div>
          <div className="space-y-3 text-xs sm:text-sm text-muted-foreground">
            <p className="leading-relaxed">
              Full refunds are granted under the following circumstances:
            </p>
            <ul className="space-y-2">
              <li className="flex items-start gap-2">
                <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-foreground">Failed / Debited Payment Without Activation:</strong> If your bank/UPI account was debited for an order that was not captured or activated even after reconciliation.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-foreground">Duplicate Payment:</strong> If two payments were accidentally captured for the same account billing window.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={16} className="text-emerald-500 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-foreground">7-Day Satisfaction / Technical Issue Guarantee:</strong> Within <strong>7 calendar days</strong> of purchasing a Scholar Pass if simulations fail to run properly on a supported modern browser and our engineering team cannot resolve the issue.
                </span>
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-border/70 bg-muted/35 p-4 flex items-start gap-3 text-xs text-muted-foreground">
            <Clock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
            <span>
              <strong className="text-foreground">Refund Timeline:</strong> Approved refunds are initiated within <strong>24–48 business hours</strong> and credited back to your original payment method (UPI, card, or bank account) within <strong>5–7 business days</strong> as per Razorpay and issuing bank settlement cycles.
            </span>
          </div>
        </section>

        {/* 4. How to Request a Refund or Support */}
        <section className="rounded-2xl border border-border bg-card p-6 sm:p-8 space-y-4 shadow-xs">
          <div className="flex items-center gap-2.5 text-foreground font-black text-lg">
            <CreditCard className="text-primary h-5 w-5" />
            <h2>4. How to Request a Refund or Payment Check</h2>
          </div>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Include your registered email address and your Razorpay <strong>Order ID</strong> / <strong>Payment ID</strong> (visible on{" "}
            <Link href="/pricing#payment-history" className="text-primary hover:underline font-semibold">
              Pricing &rarr; Payment Orders &amp; Receipts
            </Link>
            ) when contacting us:
          </p>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 pt-1">
            <a
              href="mailto:support@openlabs.org.in"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs sm:text-sm shadow-md hover:bg-primary/90 transition-all"
            >
              <Mail size={14} />
              <span>Email: support@openlabs.org.in</span>
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-card hover:bg-muted font-bold text-xs sm:text-sm transition-all"
            >
              <span>Open Support Form</span>
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
