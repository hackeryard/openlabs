import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Clock,
  Mail,
  MapPin,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  GraduationCap,
  Beaker,
  Radio,
  CreditCard,
  ArrowRight,
  ChevronDown,
  HelpCircle,
} from "lucide-react";
import Breadcrumbs from "@/app/components/seo/Breadcrumbs";
import ContactForm from "./ContactForm";

export const revalidate = 86400; // 24 hours ISR Edge CDN cache

export const metadata: Metadata = {
  title: "Contact OpenLabs - Support, Billing & Partnerships",
  description:
    "Contact the OpenLabs team for student support, Scholar Pass billing help, bug reports, simulation requests, and school partnerships.",
  alternates: {
    canonical: "https://www.openlabs.org.in/contact",
  },
  openGraph: {
    title: "Contact OpenLabs - Support, Billing & Partnerships",
    description:
      "Reach the OpenLabs engineering and education team for questions, Razorpay order help, bug reports, and institutional partnerships.",
    url: "/contact",
    type: "website",
    images: [
      {
        url: "/images/og-image.svg",
        width: 1200,
        height: 630,
        alt: "Contact OpenLabs support and engineering team",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Contact OpenLabs - Support, Billing & Partnerships",
    description:
      "Reach the OpenLabs engineering and education team for questions, feedback, and collaborations on 116+ interactive STEM simulations.",
    images: ["/images/twitter-image.svg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const contactChannels = [
  {
    icon: Mail,
    title: "Email & Billing Desk",
    detail: "support@openlabs.org.in",
    subtitle: "24h response SLA (Mon–Sat) — include Razorpay Order ID for billing help",
    iconColor: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-500/10 border-blue-500/20",
    href: "mailto:support@openlabs.org.in",
  },
  {
    icon: Beaker,
    title: "Simulation Feedback & Bugs",
    detail: "116+ Interactive Labs",
    subtitle: "Report simulation issues or request new Physics, Chem, Bio, Math & CS labs",
    iconColor: "text-purple-600 dark:text-purple-400",
    bg: "bg-purple-500/10 border-purple-500/20",
    href: "#contact-form",
  },
  {
    icon: GraduationCap,
    title: "Schools & Institutions",
    detail: "Classes 6–12 & Colleges",
    subtitle: "Classroom curriculum assignments, LMS embeds & campus licensing",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-500/10 border-emerald-500/20",
    href: "#contact-form",
  },
];

const contactSchema = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  "@id": "https://www.openlabs.org.in/contact#webpage",
  url: "https://www.openlabs.org.in/contact",
  name: "Contact OpenLabs",
  description: metadata.description,
  isPartOf: {
    "@type": "WebSite",
    "@id": "https://www.openlabs.org.in/#website",
    name: "OpenLabs",
    url: "https://www.openlabs.org.in/",
  },
  mainEntity: {
    "@type": "EducationalOrganization",
    name: "OpenLabs",
    url: "https://www.openlabs.org.in/",
    email: "support@openlabs.org.in",
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer support",
      email: "support@openlabs.org.in",
      availableLanguage: ["en"],
    },
  },
};

const breadcrumbSchema = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    {
      "@type": "ListItem",
      position: 1,
      name: "Home",
      item: "https://www.openlabs.org.in/",
    },
    {
      "@type": "ListItem",
      position: 2,
      name: "Contact",
      item: "https://www.openlabs.org.in/contact",
    },
  ],
};

const contactFaqs = [
  {
    q: "Are OpenLabs virtual science laboratories free for students and schools?",
    a: "All theory guides, syllabus pages, and 10 flagship Starter Labs are always free, and every signed-in student receives 2 Daily Lab Trial Cards every day (resetting daily with no rollover) for all other simulations. For unlimited daily access across all 116+ labs, zero ads, and 50 AI queries/day, students can upgrade to Scholar Pass starting at ₹19 for their first month.",
  },
  {
    q: "What if money was debited during Razorpay checkout before Scholar Pass activated?",
    a: "Visit /pricing#payment-history and click Verify & Restore next to your order ID — OpenLabs checks Razorpay directly and activates your pass immediately. If anything remains unresolved, message us via Payment / Order support with your Order ID or check our 7-day refund policy at /refund-policy.",
  },
  {
    q: "How can educators and academic institutions integrate OpenLabs into their curricula?",
    a: "Teachers can assign grade-specific simulations across Classes 6–12 via /classes/assign, share direct track links from /tracks, or contact us for institutional LMS iframe embed API keys.",
  },
  {
    q: "How should I format a technical bug report or simulation feedback?",
    a: "Please specify the exact experiment URL, your browser and operating system, and what steps reproduced the issue so our engineering team can resolve it quickly.",
  },
  {
    q: "What is the typical response time for support and partnership requests?",
    a: "Our support and engineering desk monitors inquiries Monday through Saturday and typically responds within 24 business hours. Active classroom blockers and payment inquiries receive prioritized triage.",
  },
];

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: contactFaqs.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-background text-foreground selection:bg-primary/20 selection:text-primary pb-20 pt-6 sm:pt-8 relative overflow-hidden bg-[radial-gradient(hsl(var(--border))_1.5px,transparent_1.5px)] bg-[size:24px_24px]">
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Ambient Glows */}
      <div className="absolute top-0 left-1/4 h-[360px] w-[360px] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/5 h-[320px] w-[320px] rounded-full bg-cyan-500/10 blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 sm:space-y-14 relative z-10">
        <Breadcrumbs items={[{ name: "Contact & Support", url: "/contact" }]} />

        {/* ─── HERO HEADER ─── */}
        <header className="text-center max-w-4xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-primary/25 bg-primary/10 text-primary text-[11px] font-black uppercase tracking-widest shadow-xs">
            <Radio size={13} className="animate-pulse" />
            <span>Direct Engineering &amp; Student Support</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-foreground leading-[1.1]">
            How Can We{" "}
            <span className="bg-gradient-to-r from-indigo-500 via-primary to-cyan-500 bg-clip-text text-transparent">
              Help You Today?
            </span>
          </h1>

          <p className="mx-auto max-w-2xl text-sm sm:text-base text-muted-foreground leading-relaxed font-medium">
            Questions about our 116+ interactive labs, Scholar Pass billing, bug reports, or institutional school partnerships? Reach our team directly.
          </p>
        </header>

        {/* ─── 3 SUPPORT CHANNEL CARDS ─── */}
        <section aria-label="Contact channels" className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {contactChannels.map((ci) => (
            <a
              key={ci.title}
              href={ci.href}
              className="group rounded-2xl border border-border bg-card/95 backdrop-blur-sm p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40 flex flex-col justify-between space-y-3"
            >
              <div className="space-y-3">
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl border ${ci.bg}`}>
                  <ci.icon className={`h-5 w-5 ${ci.iconColor}`} aria-hidden="true" />
                </div>
                <div>
                  <h2 className="text-sm font-black text-foreground group-hover:text-primary transition-colors">
                    {ci.title}
                  </h2>
                  <p className="text-xs font-mono font-bold text-primary mt-0.5">{ci.detail}</p>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{ci.subtitle}</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-primary">
                <span>Open channel</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </a>
          ))}
        </section>

        {/* ─── FORM & SIDEBAR ─── */}
        <section id="contact-form" className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Main Interactive Form */}
          <div className="lg:col-span-7 rounded-3xl border border-border bg-card/95 backdrop-blur-sm p-6 sm:p-8 shadow-sm space-y-5">
            <div className="space-y-1 border-b border-border/70 pb-4">
              <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-primary">
                <MessageSquare size={13} />
                <span>Support &amp; Inquiry Form</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-foreground">
                Send a Message
              </h2>
              <p className="text-xs text-muted-foreground">
                Saved immediately to our support queue and dispatched to support@openlabs.org.in.
              </p>
            </div>

            <ContactForm />
          </div>

          {/* Right Sidebar */}
          <aside className="lg:col-span-5 space-y-5" aria-label="Contact details and quick self-service">
            {/* Operational Status & Contact Details */}
            <div className="rounded-3xl border border-border bg-card/95 backdrop-blur-sm p-6 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-border/70 pb-4">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                  </span>
                  <h3 className="text-xs font-black uppercase tracking-wider text-foreground">
                    Platform Status
                  </h3>
                </div>
                <span className="text-[11px] font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20">
                  All Systems Live
                </span>
              </div>

              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-600 dark:text-blue-400">
                    <Mail size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-foreground">Direct Support Email</p>
                    <a
                      href="mailto:support@openlabs.org.in"
                      className="text-xs text-primary font-mono font-semibold hover:underline block mt-0.5"
                    >
                      support@openlabs.org.in
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                    <Clock size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-foreground">Response SLA</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Within 24 business hours (Monday–Saturday, IST)
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400">
                    <MapPin size={16} />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-foreground">Service Region</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      India primary · Global in-browser access
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Self-Service Payment & Billing Help */}
            <div className="rounded-3xl border border-primary/25 bg-gradient-to-br from-primary/10 via-card to-card p-6 space-y-3 shadow-xs">
              <div className="flex items-center gap-2 text-primary text-xs font-black uppercase tracking-wider">
                <CreditCard size={15} />
                <span>Need Instant Payment Help?</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Before waiting for an email reply, you can auto-verify any pending Razorpay order or read our refund timeline directly:
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <Link
                  href="/pricing#payment-history"
                  className="inline-flex items-center gap-1 rounded-xl bg-primary text-primary-foreground px-3.5 py-2 text-xs font-bold hover:bg-primary/90 transition"
                >
                  <span>Verify &amp; Restore Order</span>
                  <ArrowRight size={12} />
                </Link>
                <Link
                  href="/refund-policy"
                  className="inline-flex items-center gap-1 rounded-xl border border-border bg-card hover:bg-accent px-3.5 py-2 text-xs font-bold text-foreground transition"
                >
                  <span>Refund Policy</span>
                </Link>
              </div>
            </div>

            {/* Bug Triage Tip */}
            <div className="rounded-3xl border border-border bg-card/90 p-6 space-y-2 shadow-xs">
              <div className="flex items-center gap-2 text-foreground text-xs font-black uppercase tracking-wider">
                <ShieldCheck size={15} className="text-emerald-500" />
                <span>Faster Bug Resolution Tip</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Include the lab URL (e.g. <span className="font-mono text-foreground">/labs/physics/...</span>), your browser, and steps to reproduce so we can fix it faster.
              </p>
            </div>
          </aside>
        </section>

        {/* ─── STICKY ACCORDION FAQ SECTION ─── */}
        <section
          className="rounded-3xl border border-border bg-card/95 backdrop-blur-sm p-6 sm:p-8 lg:p-10 shadow-sm"
          aria-label="Support and Partnership FAQs"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 items-start">
            <div className="md:col-span-1 space-y-3">
              <div className="inline-flex items-center gap-2 text-primary font-black uppercase tracking-wider text-xs">
                <HelpCircle className="w-4 h-4" />
                <span>Quick Answers</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
                Frequently Asked Questions
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                Answers on Free Starter Labs, Daily Cards, Razorpay order recovery, and institutional school access.
              </p>
            </div>

            <div className="md:col-span-2 space-y-3">
              {contactFaqs.map((faq) => (
                <details
                  key={faq.q}
                  name="contact-faq"
                  className="group rounded-2xl bg-muted/25 border border-border/80 overflow-hidden open:bg-card open:border-primary/40 open:shadow-sm transition-all"
                >
                  <summary className="flex items-center justify-between px-5 py-4 cursor-pointer list-none select-none outline-none">
                    <span className="font-bold text-foreground text-xs sm:text-sm group-hover:text-primary transition-colors pr-4">
                      {faq.q}
                    </span>
                    <span className="flex-shrink-0 w-7 h-7 rounded-full bg-background border border-border flex items-center justify-center group-open:bg-primary/10 group-open:border-primary/25 transition-colors">
                      <ChevronDown className="w-4 h-4 text-muted-foreground group-open:text-primary group-open:rotate-180 transition-transform" />
                    </span>
                  </summary>
                  <div className="px-5 pb-4 pt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed border-t border-border/60">
                    <p>{faq.a}</p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
