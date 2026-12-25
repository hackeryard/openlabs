import type { Metadata } from "next";
import Link from "next/link";
import {
  Sparkles,
  CheckCircle2,
  ShieldCheck,
  Atom,
  FlaskConical,
  Dna,
  Calculator,
  Binary,
  Compass,
  ArrowRight,
  Layers,
  CreditCard,
  Zap,
  HelpCircle,
} from "lucide-react";
import Breadcrumbs from "@/app/components/seo/Breadcrumbs";
import StructuredData from "@/app/components/seo/StructuredData";
import { createFAQSchema } from "@/app/lib/seo/schema";
import { SUBSCRIPTION_PLANS } from "@/app/lib/subscriptionPlans";
import PricingClient from "./PricingClient";

export const revalidate = 86400; // 24-hour ISR Edge CDN cache

const SITE_URL = "https://www.openlabs.org.in";

export const metadata: Metadata = {
  title: "OpenLabs Scholar Pass | Free Daily Trial Cards & Unlimited STEM Labs",
  description:
    "Explore 10 free Starter Labs plus 2 Daily Lab Trial Cards every day across 116+ STEM simulations. Upgrade to Scholar Pass (₹19 first month, ₹199 Semester, ₹349 Annual) for unlimited labs, 0 ads & 50 AI/day.",
  keywords: [
    "openlabs pricing",
    "openlabs scholar pass",
    "free virtual science labs india",
    "online physics chemistry biology lab plans",
    "interactive stem simulations pricing",
    "ad free science study tools",
    "cbse ncert virtual labs online",
    "ap ib stem lab simulator",
  ],
  alternates: {
    canonical: `${SITE_URL}/pricing`,
  },
  openGraph: {
    title: "OpenLabs Scholar Pass — Unlimited Virtual STEM Labs",
    description:
      "Start with 10 always-free Starter Labs + 2 Daily Lab Cards/day. Upgrade to Scholar Pass for unlimited daily access to all 116+ labs, 0 ads, and 50 AI Tutor queries/day.",
    url: `${SITE_URL}/pricing`,
    siteName: "OpenLabs",
    type: "website",
    images: [
      {
        url: "/logo.svg",
        width: 1200,
        height: 630,
        alt: "OpenLabs Scholar Pass & Virtual STEM Lab Plans",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "OpenLabs Scholar Pass | Free Daily Labs + Unlimited Plans",
    description:
      "10 Free Starter Labs + 2 Daily Trial Cards/day. Unlock all 116+ labs unlimited with Scholar Pass starting at ₹19 first month via Razorpay.",
    images: ["/logo.svg"],
  },
};

const pricingFaqs = [
  {
    question: "How do Free Starter Labs and the 2 Daily Lab Trial Cards work?",
    answer:
      "Every signed-in student gets unlimited access to 10 always-free Starter Labs (2 flagship labs in each of Physics, Chemistry, Biology, Mathematics, and Computer Science) plus 2 Daily Lab Trial Cards every day to unlock any other simulation for that day. Re-entering a lab on the same day is free, unused cards do not roll over to the next day, and revisiting a gated lab on a future day uses 1 of that day's 2 cards.",
  },
  {
    question: "What do I unlock with OpenLabs Scholar Pass?",
    answer:
      "Scholar Pass unlocks unlimited daily access to all 116+ simulations without waiting on daily cards, removes all ads across the entire platform, increases your AI Lab Tutor quota from 5 to 50 questions/day, unlocks clean unbranded CBSE/ICSE Practical PDF exports, and reveals all Board Viva examiner answer keys.",
  },
  {
    question: "Why is Monthly Scholar Pass ₹19 for the first month and ₹49 afterwards?",
    answer:
      "To keep exam-prep upgrades ultra-affordable for Indian students, Monthly Scholar Pass includes a one-time ₹19 introductory offer for your first 30 days. After your first paid order, future monthly renewals use the standard ₹49/month rate.",
  },
  {
    question: "Do Semester (₹199) and Annual (₹349) Scholar plans offer better value?",
    answer:
      "Yes. Semester Scholar (₹199 for 180 days, ~₹33/month) covers an entire school or college term, while Annual Scholar (₹349 for 365 days, ~₹29/month) gives you ad-free study and 50 AI Tutor queries/day all year.",
  },
  {
    question: "How does purchasing Scholar Pass support free student access?",
    answer:
      "OpenLabs is independently built to democratize STEM education. Scholar Pass subscriptions directly cover our cloud hosting, database, and AI API expenses so students worldwide always get 10 Free Starter Labs plus 2 Daily Lab Cards every day at ₹0.",
  },
  {
    question: "Which payment methods are supported and is checkout secure?",
    answer:
      "Checkout runs through Razorpay Standard Web Checkout supporting UPI (GPay, PhonePe, Paytm, BHIM), debit/credit cards, netbanking, and wallets. Payment verification uses server-side HMAC-SHA256 cryptographic signature checks before activating access.",
  },
  {
    question: "How fast does Scholar Pass activate after paying?",
    answer:
      "Access activates immediately once Razorpay returns the payment callback and OpenLabs verifies the cryptographic signature on the server, typically within 1 to 2 seconds.",
  },
];

const howToSteps = [
  {
    step: "01",
    title: "Start With Free Starters & 2 Daily Cards",
    desc: "Sign in for ₹0 to access 10 always-free Starter Labs plus 2 Daily Lab Trial Cards every day across Classes 6–12.",
  },
  {
    step: "02",
    title: "Upgrade to Scholar Pass Anytime",
    desc: "Need unlimited daily labs, 0 ads, and 50 AI questions/day? Pick Monthly (₹19 1st mo), Semester (₹199), or Annual (₹349).",
  },
  {
    step: "03",
    title: "Pay via UPI or Card",
    desc: "Complete instant checkout through Razorpay with GPay, PhonePe, Paytm, cards, or netbanking.",
  },
  {
    step: "04",
    title: "Instant Study Upgrade",
    desc: "Server-side verification activates your ad-free workspace, expanded AI quota, and Board Viva keys in under 2 seconds.",
  },
];

const comparisonRows = [
  {
    feature: "Price (INR)",
    trial: "₹0 (Free Tier)",
    monthly: "₹19 (1st mo) / ₹49",
    semester: "₹199 flat",
    annual: "₹349 flat",
  },
  {
    feature: "Effective Monthly Cost",
    trial: "₹0",
    monthly: "₹19 intro, ₹49/mo",
    semester: "~₹33/month",
    annual: "~₹29/month",
  },
  {
    feature: "Duration",
    trial: "Daily reset (no rollover)",
    monthly: "30 days",
    semester: "180 days (6 months)",
    annual: "365 days (1 year)",
  },
  {
    feature: "Interactive /labs/* Access",
    trial: "10 Starter Labs + 2 Cards/day",
    monthly: "All 116+ labs unlimited",
    semester: "All 116+ labs unlimited",
    annual: "All 116+ labs + new releases",
  },
  {
    feature: "AI Lab Tutor Quota",
    trial: "5 questions / day",
    monthly: "50 questions / day",
    semester: "50 questions / day",
    annual: "50 questions / day",
  },
  {
    feature: "Ad-Free Workspace",
    trial: "Ad-supported",
    monthly: "0 Ads (100% Ad-Free)",
    semester: "0 Ads (100% Ad-Free)",
    annual: "0 Ads (100% Ad-Free)",
  },
  {
    feature: "Practical PDFs & Viva Keys",
    trial: "Standard export & Q1 preview",
    monthly: "Clean PDFs + All Viva Keys",
    semester: "Clean PDFs + All Viva Keys",
    annual: "Clean PDFs + All Viva Keys",
  },
  {
    feature: "Best For",
    trial: "Free exploration & homework",
    monthly: "Board exams & test prep",
    semester: "School / college term",
    annual: "Full-year focused mastery",
  },
];

const disciplinesIncluded = [
  {
    name: "Physics Labs",
    count: "23 Labs",
    href: "/physics",
    icon: Atom,
    accent: "text-blue-500 bg-blue-500/10 border-blue-500/20",
    topics: "Mechanics, Measurement, Ohm's Law, Optics, Faraday, Relativity",
  },
  {
    name: "Chemistry Labs",
    count: "14 Labs",
    href: "/chemistry",
    icon: FlaskConical,
    accent: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    topics: "Titration, Stoichiometry, 3D Atoms, Periodic Table, Water Quality",
  },
  {
    name: "Biology Labs",
    count: "19 Labs",
    href: "/biology",
    icon: Dna,
    accent: "text-rose-500 bg-rose-500/10 border-rose-500/20",
    topics: "Cardiac Cycle, Mitosis/Meiosis, 3D Cells, Photosynthesis, Genetics",
  },
  {
    name: "Mathematics Labs",
    count: "16 Labs",
    href: "/mathematics",
    icon: Calculator,
    accent: "text-amber-500 bg-amber-500/10 border-amber-500/20",
    topics: "Calculus, Mensuration, Probability, Linear Algebra, Number Theory",
  },
  {
    name: "Computer Science",
    count: "44 Labs",
    href: "/computer-science",
    icon: Binary,
    accent: "text-purple-500 bg-purple-500/10 border-purple-500/20",
    topics: "DSA, Git DAG, JS Event Loop, Logic Gates, AI/ML, OS & SQL",
  },
];

export default function PricingPage() {
  const faqSchema = createFAQSchema(pricingFaqs);

  const webPageSchema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: "OpenLabs Scholar Pass & Free Virtual Labs",
    url: `${SITE_URL}/pricing`,
    description:
      "Start with 10 always-free Starter Labs plus 2 Daily Lab Cards every day. Upgrade to Scholar Pass for unlimited access to all 116+ simulations, 0 ads, and 50 AI questions/day.",
    isPartOf: {
      "@type": "WebSite",
      name: "OpenLabs",
      url: SITE_URL,
    },
    mainEntity: {
      "@type": "OfferCatalog",
      name: "OpenLabs Scholar Pass & Student Membership Plans",
      itemListElement: [
        {
          "@type": "Offer",
          name: "Free Starter + Daily Trial Cards",
          description:
            "10 always-free Starter Labs plus 2 Daily Lab Trial Cards every day (no rollover) and 5 AI Lab Tutor questions/day at ₹0.",
          price: "0",
          priceCurrency: "INR",
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/pricing`,
        },
        ...SUBSCRIPTION_PLANS.map((plan) => ({
          "@type": "Offer",
          name: plan.name,
          description: plan.tagline,
          price: String(plan.offerPriceInr ?? plan.priceInr),
          priceCurrency: plan.currency,
          availability: "https://schema.org/InStock",
          url: `${SITE_URL}/pricing`,
          priceSpecification: {
            "@type": "UnitPriceSpecification",
            price: String(plan.offerPriceInr ?? plan.priceInr),
            priceCurrency: plan.currency,
            billingDuration: plan.durationDays,
            unitCode: "DAY",
          },
        })),
      ],
    },
  };

  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How OpenLabs Daily Lab Cards and Scholar Pass Work",
    description:
      "Step-by-step guide to using Free Starter Labs, 2 Daily Lab Trial Cards, and upgrading to Scholar Pass via Razorpay.",
    step: howToSteps.map((s, idx) => ({
      "@type": "HowToStep",
      position: idx + 1,
      name: s.title,
      text: s.desc,
      url: `${SITE_URL}/pricing`,
    })),
  };

  return (
    <>
      <StructuredData data={[webPageSchema, howToSchema, faqSchema].filter(Boolean) as any} />

      <main
        id="main-content"
        className="min-h-screen text-foreground pb-24 pt-6 sm:pt-8 font-sans relative overflow-hidden bg-[radial-gradient(hsl(var(--border))_1.5px,transparent_1.5px)] bg-[size:24px_24px]"
      >
        {/* Ambient radial accents */}
        <div className="absolute top-0 left-1/4 h-[420px] w-[420px] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
        <div className="absolute top-1/3 right-1/5 h-[380px] w-[380px] rounded-full bg-emerald-500/10 blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-14 sm:space-y-16">
          {/* Breadcrumbs */}
          <Breadcrumbs items={[{ name: "Scholar Pass & Pricing", url: "/pricing" }]} />

          {/* Hero Section */}
          <header className="text-center max-w-4xl mx-auto space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-1.5 text-xs font-black uppercase tracking-wider text-primary border border-primary/20 shadow-xs">
              <Sparkles className="w-3.5 h-3.5" />
              <span>10 Free Starter Labs + 2 Daily Cards &bull; Scholar Pass ₹19 Intro</span>
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-foreground leading-[1.08]">
              Try Labs Free Every Day.{" "}
              <span className="text-primary">Unlock Unlimited With Scholar Pass</span>.
            </h1>

            <p className="text-sm sm:text-base lg:text-lg text-muted-foreground leading-relaxed max-w-3xl mx-auto font-medium">
              Start free with <strong className="text-foreground">10 always-free Starter Labs + 2 Daily Lab Cards every day</strong> across all 116+ STEM simulations (cards reset daily with no rollover). Ready for unlimited daily labs, zero ads, 50 AI questions/day, and clean Practical PDFs? Start Monthly Scholar Pass for <strong className="text-foreground">₹19</strong> (standard ₹49/mo), or save with Semester (₹199) and Annual (₹349).
            </p>

            {/* Quick Trust & Value Pills */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1 text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="w-3.5 h-3.5" />
                10 Free Starters + 2 Cards/Day
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/80 px-3.5 py-1.5 text-foreground">
                <Layers className="w-3.5 h-3.5 text-primary" />
                50 AI Questions/Day on Scholar Pass
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/80 px-3.5 py-1.5 text-foreground">
                <CreditCard className="w-3.5 h-3.5 text-primary" />
                UPI, Cards &amp; Netbanking via Razorpay
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card/80 px-3.5 py-1.5 text-foreground">
                <Zap className="w-3.5 h-3.5 text-amber-500" />
                0 Ads + Clean Practical PDFs
              </span>
            </div>
          </header>

          {/* Interactive Membership & Razorpay Checkout Section */}
          <PricingClient />

          {/* GEO Section: Structured Plan Comparison Matrix */}
          <section
            aria-labelledby="pricing-comparison-heading"
            className="bg-card/95 backdrop-blur-sm border border-border rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm overflow-hidden"
          >
            <div className="space-y-2 mb-7 max-w-3xl">
              <div className="inline-flex items-center gap-2 text-primary font-black uppercase tracking-wider text-xs">
                <ShieldCheck className="w-4 h-4" />
                <span>Side-by-Side Comparison</span>
              </div>
              <h2
                id="pricing-comparison-heading"
                className="text-2xl sm:text-3xl font-black text-foreground tracking-tight"
              >
                Compare Free Student Tier &amp; Scholar Pass Plans
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-medium">
                Clear breakdown of pricing, AI Lab Tutor limits, ad-free study, and practical record exports.
              </p>
            </div>

            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/60 text-foreground font-black uppercase tracking-wider text-[10px] sm:text-[11px]">
                    <th className="py-3.5 px-4 rounded-l-xl">Feature</th>
                    <th className="py-3.5 px-4">Free Student</th>
                    <th className="py-3.5 px-4 text-primary">Monthly Scholar</th>
                    <th className="py-3.5 px-4">Semester Scholar</th>
                    <th className="py-3.5 px-4 rounded-r-xl">Annual Scholar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 font-medium text-muted-foreground">
                  {comparisonRows.map((row) => (
                    <tr key={row.feature} className="hover:bg-muted/30 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-foreground whitespace-nowrap">
                        {row.feature}
                      </td>
                      <td className="py-3.5 px-4">{row.trial}</td>
                      <td className="py-3.5 px-4 font-semibold text-foreground">{row.monthly}</td>
                      <td className="py-3.5 px-4">{row.semester}</td>
                      <td className="py-3.5 px-4">{row.annual}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* AEO Section: How OpenLabs Free Trial & Subscriptions Work */}
          <section
            aria-labelledby="pricing-howto-heading"
            className="bg-card/90 backdrop-blur-sm border border-border rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm"
          >
            <div className="space-y-3 max-w-3xl mb-8">
              <div className="inline-flex items-center gap-2 text-primary font-black uppercase tracking-wider text-xs">
                <Compass className="w-4 h-4" />
                <span>How It Works</span>
              </div>
              <h2
                id="pricing-howto-heading"
                className="text-2xl sm:text-3xl font-black text-foreground tracking-tight"
              >
                From Free Virtual Labs to Distraction-Free Study in 4 Steps
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed font-medium">
                Start with 10 always-free Starter Labs + 2 Daily Lab Cards every day, then upgrade to Scholar Pass for unlimited labs, ad-free study, and 50 AI questions/day.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {howToSteps.map((item) => (
                <div
                  key={item.step}
                  className="bg-muted/45 border border-border/70 rounded-2xl p-5 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2.5">
                    <span className="inline-flex items-center justify-center h-7 px-2.5 rounded-lg bg-primary text-primary-foreground font-black text-xs shadow-xs">
                      Step {item.step}
                    </span>
                    <h3 className="font-extrabold text-foreground text-sm tracking-tight">
                      {item.title}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed font-medium">
                      {item.desc}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 pt-2 border-t border-border/50">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Zero Setup Required</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Disciplines Included Grid (Internal Link Equity & Value Clarity) */}
          <section
            aria-labelledby="pricing-subjects-heading"
            className="space-y-6"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 text-primary font-black uppercase tracking-wider text-xs">
                  <Layers className="w-4 h-4" />
                  <span>Included Across Every Plan</span>
                </div>
                <h2
                  id="pricing-subjects-heading"
                  className="text-2xl sm:text-3xl font-black text-foreground tracking-tight"
                >
                  5 Complete STEM Laboratories Under One Membership
                </h2>
              </div>
              <Link
                href="/tracks"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-primary hover:underline shrink-0"
              >
                <span>Explore all 17 Curriculum Tracks</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {disciplinesIncluded.map((d) => {
                const Icon = d.icon;
                return (
                  <Link
                    key={d.href}
                    href={d.href}
                    className="group rounded-2xl border border-border bg-card p-5 shadow-xs hover:border-primary/40 hover:-translate-y-0.5 transition-all flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <div className={`w-9 h-9 rounded-xl border flex items-center justify-center ${d.accent}`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <span className="text-[11px] font-black text-muted-foreground">
                          {d.count}
                        </span>
                      </div>
                      <h3 className="text-sm font-extrabold text-foreground group-hover:text-primary transition-colors">
                        {d.name}
                      </h3>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {d.topics}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-primary pt-1">
                      <span>Browse labs</span>
                      <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* AEO FAQ Section */}
          <section aria-labelledby="pricing-faq-heading">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-14 items-start">
              <div className="md:col-span-1 md:sticky md:top-24 space-y-4">
                <div className="inline-flex items-center gap-2 text-primary font-black uppercase tracking-wider text-xs">
                  <HelpCircle className="w-4 h-4" />
                  <span>Answers &amp; Billing Policy</span>
                </div>
                <h2
                  id="pricing-faq-heading"
                  className="text-2xl sm:text-3xl font-black text-foreground tracking-tight"
                >
                  Frequently Asked Questions
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Everything you need to know about Free Starter Labs, 2 Daily Lab Trial Cards, the ₹19 first-month Scholar Pass offer, and Razorpay security.
                </p>
                <div className="flex flex-wrap gap-3 text-xs font-bold">
                  <Link href="/refund-policy" className="text-primary hover:underline">
                    Refund &amp; Delivery Policy
                  </Link>
                  <span className="text-muted-foreground">&bull;</span>
                  <Link href="/terms" className="text-primary hover:underline">
                    Terms of Service
                  </Link>
                </div>
                <div>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:underline group"
                  >
                    <span>Need institutional or bulk access? Contact us</span>
                    <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </div>
              </div>

              <div className="md:col-span-2 space-y-3.5">
                {pricingFaqs.map((faq) => (
                  <details
                    key={faq.question}
                    name="pricing-faq"
                    className="group rounded-2xl bg-card border border-border/80 shadow-xs overflow-hidden open:border-primary/40 open:shadow-md transition-all duration-300"
                  >
                    <summary className="flex items-center justify-between px-5 sm:px-6 py-4 sm:py-5 cursor-pointer list-none select-none outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-2xl">
                      <span className="font-bold text-foreground text-sm sm:text-base group-hover:text-primary transition-colors pr-5">
                        {faq.question}
                      </span>
                      <span className="flex-shrink-0 w-8 h-8 rounded-full bg-muted border border-border flex items-center justify-center group-open:bg-primary/10 group-open:border-primary/25 transition-colors">
                        <svg
                          className="w-4 h-4 text-muted-foreground group-open:text-primary group-open:rotate-180 transition-transform duration-300"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                          strokeWidth={2}
                        >
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                      </span>
                    </summary>
                    <div className="px-5 sm:px-6 pb-5 pt-2 text-xs sm:text-sm text-muted-foreground leading-relaxed border-t border-border/60">
                      <p>{faq.answer}</p>
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
