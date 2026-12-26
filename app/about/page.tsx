import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import {
  Beaker,
  Atom,
  Dna,
  Binary,
  Calculator,
  Sparkles,
  GraduationCap,
  Heart,
  Globe,
  Zap,
  Target,
  Users,
  Award,
  ArrowRight,
  Compass,
  ShieldCheck,
  Layers,
  Flame,
  CreditCard,
  School,
  CheckCircle2,
  Rocket,
  Cpu,
} from "lucide-react";
import Breadcrumbs from "@/app/components/seo/Breadcrumbs";
import FaqSection from "@/app/components/FaqSection";
import { LocalizedIntroPrice, LocalizedText } from "@/app/components/LocalizedCopy";

export const revalidate = 86400; // 24 hours ISR Edge CDN cache

const SITE_URL = "https://www.openlabs.org.in";

export const metadata: Metadata = {
  title: "About OpenLabs — 117+ Interactive Virtual STEM Labs & Simulations",
  description:
    "Discover OpenLabs, an in-browser virtual STEM laboratory platform with 117+ interactive simulations across Physics, Chemistry, Biology, Mathematics, and Computer Science for Classes 6–12 and universities.",
  alternates: {
    canonical: `${SITE_URL}/about`,
  },
  openGraph: {
    title: "About OpenLabs — Democratizing Hands-On STEM Education",
    description:
      "Learn about the OpenLabs mission, 117+ virtual science simulations, Classes 6–12 school hubs, 10 Starter Labs + 2 Daily Cards model, and our engineering team.",
    url: `${SITE_URL}/about`,
    siteName: "OpenLabs",
    type: "website",
    images: [
      {
        url: "/images/og-image.svg",
        width: 1200,
        height: 630,
        alt: "OpenLabs Virtual Lab Platform Overview",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "About OpenLabs — Interactive Virtual STEM Labs",
    description:
      "117+ browser-based STEM labs across Physics, Chemistry, Biology, Maths & Computer Science — no installation required.",
    images: ["/images/twitter-image.svg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const stats = [
  {
    value: "117+",
    label: "Interactive Labs",
    description: "Real-time STEM simulations ready in browser",
    icon: Beaker,
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-500/10 border-blue-500/20",
  },
  {
    value: "5",
    label: "STEM Disciplines",
    description: "Physics, Chem, Bio, Maths & CS",
    icon: Layers,
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-500/10 border-emerald-500/20",
  },
  {
    value: "6–12+",
    label: "Classes & Tracks",
    description: "NCERT, CBSE, ICSE, AP, IB & college",
    icon: GraduationCap,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-500/10 border-amber-500/20",
  },
  {
    value: "10 + 2/d",
    label: "Free Starter + Daily",
    description: "10 Starter Labs + 2 Daily Cards every day",
    icon: Heart,
    color: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-500/10 border-rose-500/20",
  },
];

const subjects = [
  {
    name: "Physics",
    count: "24 Labs",
    description:
      "Kinematics, Hooke's law, Ohm's law, Faraday's induction, optics, thermodynamics, fluids & wave mechanics.",
    icon: Atom,
    color: "text-blue-600 dark:text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
    href: "/physics",
  },
  {
    name: "Chemistry",
    count: "14 Labs",
    description:
      "Interactive periodic table, acid-base titration, kinetics, Le Chatelier equilibrium, stoichiometry & flame tests.",
    icon: Flame,
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    href: "/chemistry",
  },
  {
    name: "Biology",
    count: "19 Labs",
    description:
      "3D cell structures, mitosis & meiosis, DNA replication, photosynthesis, enzyme kinetics, osmosis & neurons.",
    icon: Dna,
    color: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-500/10",
    border: "border-rose-500/20",
    href: "/biology",
  },
  {
    name: "Mathematics",
    count: "16 Labs",
    description:
      "2D/3D calculus integration, differential equations, linear algebra matrices, Fourier series & probability.",
    icon: Calculator,
    color: "text-amber-600 dark:text-amber-400",
    bg: "bg-amber-500/10",
    border: "border-amber-500/20",
    href: "/mathematics",
  },
  {
    name: "Computer Science",
    count: "44 Labs",
    description:
      "Digital logic gates, sorting & graph algorithms, AI problem solvers, networking, data science & Git visualizer.",
    icon: Binary,
    color: "text-purple-600 dark:text-purple-400",
    bg: "bg-purple-500/10",
    border: "border-purple-500/20",
    href: "/computer-science",
  },
];

const pillars = [
  {
    icon: Target,
    title: "Accessible Without Hardware Limits",
    description:
      "Every curious learner deserves hands-on experimentation regardless of physical lab budgets or school infrastructure. OpenLabs runs smoothly on everyday phones, tablets, Chromebooks, and laptops.",
    gradient: "from-blue-500/12 via-cyan-500/5 to-transparent",
    iconColor: "text-blue-600 dark:text-blue-400",
    iconBg: "bg-blue-500/10 border-blue-500/20",
  },
  {
    icon: Zap,
    title: "Tactile, Numerically Accurate Physics",
    description:
      "Passive reading never replaces active discovery. Drag instruments, tune circuit voltage, inject reagents, observe transient response charts, and see real differential equations come alive.",
    gradient: "from-amber-500/12 via-orange-500/5 to-transparent",
    iconColor: "text-amber-600 dark:text-amber-400",
    iconBg: "bg-amber-500/10 border-amber-500/20",
  },
  {
    icon: Sparkles,
    title: "Built-In OpenLabs AI Lab Tutor",
    description:
      "Every workspace includes an on-demand AI mentor tuned to STEM practicals — guiding derivations, checking experimental steps, and explaining unexpected readings in real time.",
    gradient: "from-purple-500/12 via-pink-500/5 to-transparent",
    iconColor: "text-purple-600 dark:text-purple-400",
    iconBg: "bg-purple-500/10 border-purple-500/20",
  },
  {
    icon: Award,
    title: "Guided Tracks, XP & Global Leaderboard",
    description:
      "Earn XP as you complete experiments, unlock subject milestones across structured Curriculum Tracks, keep daily learning streaks alive, and benchmark progress on the leaderboard.",
    gradient: "from-emerald-500/12 via-teal-500/5 to-transparent",
    iconColor: "text-emerald-600 dark:text-emerald-400",
    iconBg: "bg-emerald-500/10 border-emerald-500/20",
  },
];

const accessTiers = [
  {
    badge: "Always Free Access",
    title: "10 Free Starter Labs + 2 Daily Cards",
    description:
      "All theory articles, formulas, and 10 flagship Starter Labs (2 per discipline) are unlimited and free forever. Plus, signed-in students receive 2 Daily Lab Cards every day to explore any simulation across the catalog.",
    highlights: [
      "10 Starter Labs open 24/7 with zero card usage",
      "2 Daily Trial Cards every day (revisits that day stay free)",
      "5 AI Lab Tutor questions/day included",
    ],
    href: "/#labs",
    cta: "Explore Free Starter Labs",
    icon: Globe,
    accent: "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  },
  {
    badge: "Scholar Pass",
    title: "Unlimited Labs From ₹19 (1st Month)",
    description:
      "Unlock unlimited daily launches across all 117+ labs, 100% ad-free study mode, clean submission-ready Practical Record PDFs, and 50 AI Tutor queries/day via verified Razorpay checkout.",
    highlights: [
      "₹19 first-month intro offer (then ₹49/mo), ₹199 Semester, ₹349 Annual",
      "Zero display or native ads anywhere on OpenLabs",
      "Server-verified Razorpay checkout with 7-day refund policy",
    ],
    href: "/pricing",
    cta: "View Scholar Pass Plans",
    icon: CreditCard,
    accent: "text-primary bg-primary/10 border-primary/20",
  },
  {
    badge: "For Schools & Educators",
    title: "Classes 6–12 Hubs & LMS Embeds",
    description:
      "Mapped directly to NCERT, CBSE, ICSE, AP, and IB syllabi from Class 6 to Class 12. Generate grade-tagged assignment links or distraction-free iframe embeds for Google Classroom, Moodle, and Canvas.",
    highlights: [
      "Dedicated grade-by-grade hubs at /classes",
      "Instant link & iframe builder at /classes/assign",
      "Institutional API keys & white-label embed support",
    ],
    href: "/classes",
    cta: "Browse Classes 6–12",
    icon: School,
    accent: "text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 border-indigo-500/20",
  },
];

const roadmapItems = [
  {
    icon: Cpu,
    title: "LMS Embeds & Class 6–12 Assignments",
    description:
      "Grade-level curriculum hubs, teacher assignment link generator, and signed iframe embeds for Canvas, Moodle, and Google Classroom.",
    badge: "Live Now",
    cardClass: "border-emerald-500/30 bg-emerald-500/5",
    badgeClass: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
  },
  {
    icon: Beaker,
    title: "Quantum & Spectrometry Lab Expansions",
    description:
      "Expanding advanced undergraduate labs with quantum wave packets, UV-Vis spectrometry, and CPU pipelining visualizers.",
    badge: "In Development",
    cardClass: "border-blue-500/25 bg-blue-500/5",
    badgeClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
  },
  {
    icon: Users,
    title: "Real-Time Collaborative Lab Sessions",
    description:
      "Run synchronized virtual experiments with lab partners — share dials, observe live traces, and record joint lab notebooks together.",
    badge: "Planned",
    cardClass: "border-purple-500/25 bg-purple-500/5",
    badgeClass: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
  },
];

const team = [
  {
    name: "Rahul Rajput",
    role: "Founder & Lead Developer",
    bio: "\"Technology should not just deliver information; it should deliver experiences. OpenLabs is my attempt to ensure that the thrill of scientific discovery is never gated by geography or funding.\"",
    initials: "RR",
    gradient: "from-indigo-600 to-cyan-500",
  },
  {
    name: "Aditya Kumar",
    role: "Core Team Member",
    bio: "\"Design is not just how it looks. It is how it works. Every interaction on OpenLabs is crafted to feel effortless, so students focus on the science, not the interface.\"",
    initials: "AK",
    gradient: "from-blue-600 to-teal-500",
  },
  {
    name: "Md Azharuddin Khan",
    role: "Core Team Member",
    bio: "\"Performance is a feature. Whether you are on a flagship phone or a budget laptop in a school lab, the simulations should run without compromise.\"",
    initials: "AK",
    gradient: "from-emerald-600 to-emerald-400",
  },
  {
    name: "Anshika Gaur",
    role: "Core Team Member",
    bio: "\"Science education fails when accuracy fails. Every virtual experiment on OpenLabs is grounded in real principles. If the numbers do not match the textbook, we fix it.\"",
    initials: "AG",
    gradient: "from-purple-600 to-pink-500",
  },
];

const aboutFaqs = [
  {
    q: "What devices and browsers support OpenLabs simulations?",
    a: "OpenLabs runs directly in any modern browser on desktop, Chromebook, tablet, or smartphone (Chrome, Safari, Firefox, Edge). No downloads, plugins, or local software installations are required.",
  },
  {
    q: "Are OpenLabs experiments scientifically accurate for school & college prep?",
    a: "Yes. Every Physics, Chemistry, Biology, Mathematics, and Computer Science lab is backed by numerical solvers, textbook laws, and curriculum mappings aligned with CBSE, NCERT, ICSE, AP, and IB standards.",
  },
  {
    q: "How do the 10 Free Starter Labs and 2 Daily Lab Cards work?",
    a: "10 flagship Starter Labs (2 in each subject) are free with unlimited runs every day. On top of that, signed-in students receive 2 Daily Lab Cards every day to unlock any other simulation — revisiting the same lab later that same day stays free, and cards reset cleanly each day without rollover.",
  },
  {
    q: "How can schools or teachers use OpenLabs with students?",
    a: "Educators can share syllabus hubs from /classes, create grade-tagged assignment links or Canvas/Moodle iframe embeds at /classes/assign, or contact us at support@openlabs.org.in for campus integration.",
  },
];

const aboutSchema = {
  "@context": "https://schema.org",
  "@type": "AboutPage",
  "@id": `${SITE_URL}/about#webpage`,
  url: `${SITE_URL}/about`,
  name: "About OpenLabs",
  description: metadata.description,
  isPartOf: {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: "OpenLabs",
    url: `${SITE_URL}/`,
  },
  mainEntity: {
    "@type": "EducationalOrganization",
    name: "OpenLabs",
    url: `${SITE_URL}/`,
    email: "support@openlabs.org.in",
    description:
      "Browser-based virtual STEM laboratories featuring 117+ interactive Physics, Chemistry, Biology, Mathematics, and Computer Science simulations for Classes 6–12 and universities.",
    founder: {
      "@type": "Person",
      name: "Rahul Rajput",
    },
    knowsAbout: [
      "Physics Virtual Labs",
      "Chemistry Virtual Labs",
      "Biology Virtual Labs",
      "Mathematics Virtual Labs",
      "Computer Science Virtual Labs",
      "STEM Education",
      "Interactive Science Simulations",
    ],
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: aboutFaqs.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-background text-foreground selection:bg-primary/20 selection:text-primary pb-20 pt-6 sm:pt-8 relative overflow-hidden bg-[radial-gradient(hsl(var(--border))_1.5px,transparent_1.5px)] bg-[size:24px_24px]">
      {/* Schema.org Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />

      {/* Ambient Glows */}
      <div className="absolute top-0 left-1/4 h-[380px] w-[380px] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/5 h-[320px] w-[320px] rounded-full bg-cyan-500/10 blur-[120px] pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 sm:space-y-16 relative z-10">
        <Breadcrumbs items={[{ name: "About OpenLabs", url: "/about" }]} />

        {/* ─── HERO SECTION ─── */}
        <header className="text-center max-w-4xl mx-auto space-y-5">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-primary/25 bg-primary/10 text-primary text-[11px] font-black uppercase tracking-widest shadow-xs">
            <Sparkles size={13} />
            <span>Democratizing Hands-On STEM Education</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-foreground leading-[1.1]">
            Brilliant Minds Should Never Be{" "}
            <span className="bg-gradient-to-r from-indigo-500 via-primary to-cyan-500 bg-clip-text text-transparent">
              Limited By Hardware
            </span>
          </h1>

          <p className="mx-auto max-w-3xl text-sm sm:text-base md:text-lg text-muted-foreground leading-relaxed font-medium">
            OpenLabs brings 117+ interactive, numerically rigorous virtual labs across Physics, Chemistry, Biology, Mathematics, and Computer Science directly into your browser — for Classes 6–12, competitive exam prep, and college learning.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/#labs"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs sm:text-sm shadow-sm hover:bg-primary/90 transition"
            >
              <Beaker size={15} />
              <span>Explore 117+ Virtual Labs</span>
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-card hover:bg-accent text-foreground font-bold text-xs sm:text-sm transition shadow-xs"
            >
              <Sparkles size={15} className="text-primary" />
              <span>Starter Labs &amp; Scholar Pass</span>
            </Link>
            <Link
              href="/classes"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-card hover:bg-accent text-foreground font-bold text-xs sm:text-sm transition shadow-xs"
            >
              <GraduationCap size={15} className="text-emerald-500" />
              <span>Classes 6–12 Curriculum</span>
            </Link>
          </div>
        </header>

        {/* ─── PLATFORM STATS BENTO ─── */}
        <section aria-label="OpenLabs platform statistics" className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-border bg-card/95 backdrop-blur-sm p-4 sm:p-5 text-center shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40 space-y-1.5"
            >
              <div className={`mx-auto flex h-10 w-10 items-center justify-center rounded-xl border ${stat.bg}`}>
                <stat.icon className={`h-5 w-5 ${stat.color}`} aria-hidden="true" />
              </div>
              <div className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
                {stat.value}
              </div>
              <div className="text-[11px] font-black uppercase tracking-wider text-foreground">
                {stat.label}
              </div>
              <p className="text-[11px] text-muted-foreground leading-snug">{stat.description}</p>
            </div>
          ))}
        </section>

        {/* ─── ORIGIN STORY & SUBJECT MATRIX ─── */}
        <section className="rounded-3xl border border-border bg-card/95 backdrop-blur-sm p-6 sm:p-8 lg:p-10 shadow-sm">
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6 space-y-4">
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-primary">
                  <Compass size={13} />
                  <span>The Origin &amp; Mission</span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
                  Transforming Abstract Formulas Into Real Scientific Intuition
                </h2>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                <p>
                  OpenLabs started from a simple observation: millions of bright students study advanced science solely from static diagrams and memorized formulas without ever handling laboratory apparatus.
                </p>
                <p>
                  Physical labs are costly to maintain, limited by school schedules, and sometimes hazardous. That shouldn&apos;t decide who gets to develop deep scientific intuition.
                </p>
                <p>
                  When you study Ohm&apos;s law on OpenLabs, you don&apos;t just solve{" "}
                  <span className="font-mono text-foreground font-bold">V = IR</span> on paper — you vary circuit resistance, inspect real-time drift velocity, trace transient response curves, and verify deviations interactively in your browser.
                </p>
              </div>

              <div className="flex flex-wrap gap-2.5 pt-2">
                <Link
                  href="/tracks"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-muted/70 hover:bg-muted px-3.5 py-2 text-xs font-bold text-foreground border border-border transition"
                >
                  <span>Guided Learning Tracks</span>
                  <ArrowRight size={13} />
                </Link>
                <Link
                  href="/leaderboard"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-muted/70 hover:bg-muted px-3.5 py-2 text-xs font-bold text-foreground border border-border transition"
                >
                  <Award size={13} className="text-amber-500" />
                  <span>Global Leaderboard</span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6 space-y-3">
              <div className="flex items-center justify-between px-1">
                <h3 className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                  5 STEM Disciplines · 117 Simulations
                </h3>
                <Link href="/#labs" className="text-xs font-bold text-primary hover:underline">
                  Browse Directory &rarr;
                </Link>
              </div>
              <div className="space-y-2.5">
                {subjects.map((sub) => {
                  const Icon = sub.icon;
                  return (
                    <Link
                      key={sub.name}
                      href={sub.href}
                      className="group flex items-center gap-3.5 p-3.5 rounded-2xl border border-border bg-background/70 hover:border-primary/40 hover:bg-accent/40 transition-all shadow-xs"
                    >
                      <div className={`p-2.5 rounded-xl border ${sub.bg} ${sub.border} shrink-0`}>
                        <Icon size={18} className={sub.color} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="font-bold text-foreground text-xs sm:text-sm group-hover:text-primary transition-colors">
                            {sub.name}
                          </h4>
                          <span className="text-[11px] font-mono font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full border border-primary/15">
                            {sub.count}
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5 leading-snug">
                          {sub.description}
                        </p>
                      </div>
                      <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition shrink-0" />
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* ─── HOW ACCESS WORKS (STUDENTS, SCHOLAR PASS & SCHOOLS) ─── */}
        <section className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-primary">
              <ShieldCheck size={13} />
              <span>Student-First Access Model</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
              Built for Free Exploration, Deep Study &amp; Classrooms
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Flexible access paths whether you are revising a single practical tonight or rolling out virtual labs across an entire school.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
            {accessTiers.map((tier) => {
              const Icon = tier.icon;
              return (
                <div
                  key={tier.title}
                  className="rounded-3xl border border-border bg-card/95 p-6 shadow-xs flex flex-col justify-between space-y-5 hover:border-primary/40 transition"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-black uppercase tracking-wider text-primary">
                        {tier.badge}
                      </span>
                      <div className={`h-9 w-9 rounded-xl border flex items-center justify-center ${tier.accent}`}>
                        <Icon size={16} />
                      </div>
                    </div>
                    <h3 className="text-base sm:text-lg font-black text-foreground">
                      <LocalizedText text={tier.title} />
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">{tier.description}</p>
                    <ul className="space-y-2 pt-1">
                      {tier.highlights.map((h) => (
                        <li key={h} className="flex items-start gap-2 text-xs text-muted-foreground">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span>
                            <LocalizedText text={h} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={tier.href}
                    className="inline-flex items-center justify-center gap-1.5 w-full rounded-xl border border-border bg-muted/50 hover:bg-primary hover:text-primary-foreground hover:border-primary px-4 py-2.5 text-xs font-bold text-foreground transition"
                  >
                    <span>{tier.cta}</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>

        {/* ─── CORE ARCHITECTURAL PILLARS ─── */}
        <section className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-primary">
              <Layers size={13} />
              <span>Core Engineering Pillars</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
              Engineered for Genuine Scientific Mastery
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Backed by deterministic numerical solvers, responsive telemetry, and interactive feedback loops.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
            {pillars.map((v) => {
              const Icon = v.icon;
              return (
                <div
                  key={v.title}
                  className="group relative overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40"
                >
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${v.gradient} opacity-0 transition-opacity duration-200 group-hover:opacity-100 pointer-events-none`}
                  />
                  <div className="relative z-10 space-y-2.5">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl border ${v.iconBg} shadow-xs transition-transform duration-200 group-hover:scale-105`}
                    >
                      <Icon className={`h-5 w-5 ${v.iconColor}`} />
                    </div>
                    <h3 className="text-base sm:text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                      {v.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      {v.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ─── PLATFORM ROADMAP ─── */}
        <section className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-primary">
              <Rocket size={13} />
              <span>Platform Roadmap</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
              Built Today &amp; Coming Next
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Continuous upgrades across curriculum coverage, visual physics fidelity, and classroom collaboration.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {roadmapItems.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className={`rounded-3xl border p-6 shadow-xs transition-all duration-150 hover:-translate-y-0.5 ${item.cardClass} space-y-3`}
                >
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-card border border-border flex items-center justify-center text-primary shadow-xs">
                      <Icon size={18} />
                    </div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border font-mono ${item.badgeClass}`}>
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-foreground">{item.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* ─── MEET THE TEAM ─── */}
        <section className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-1.5">
            <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-primary">
              <Users size={13} />
              <span>The Builders</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-foreground">
              Meet the Team
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              The engineers, designers, and science advocates behind OpenLabs.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {team.map((member) => (
              <article
                key={member.name}
                className="group flex h-full flex-col rounded-3xl border border-border bg-card/95 p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-primary/40"
              >
                <div className="relative mx-auto mb-3.5 inline-block transition-transform duration-200 group-hover:scale-105">
                  <div className="relative mx-auto flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-border bg-muted shadow-xs">
                    <span
                      className={`bg-gradient-to-br ${member.gradient} bg-clip-text text-xl font-black text-transparent`}
                    >
                      {member.initials}
                    </span>
                  </div>
                </div>

                <div className="text-center space-y-0.5">
                  <h3 className="text-base font-bold text-foreground group-hover:text-primary transition-colors">
                    {member.name}
                  </h3>
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-primary">
                    {member.role}
                  </p>
                </div>

                <p className="mt-3 flex-grow text-xs italic leading-relaxed text-muted-foreground text-center">
                  {member.bio}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* ─── HOME-STYLE FAQ SECTION ─── */}
        <FaqSection
          items={aboutFaqs}
          eyebrow="About OpenLabs"
          description="Common questions on device support, numerical accuracy, Daily Lab Cards, and institutional partnerships."
          accordionName="about-faq"
          className="rounded-3xl border border-border/80"
        />

        {/* ─── READY TO EXPERIMENT CTA ─── */}
        <section className="rounded-3xl border border-primary/25 bg-gradient-to-br from-primary/10 via-card to-card p-7 sm:p-10 text-center shadow-sm space-y-4">
          <div className="max-w-2xl mx-auto space-y-3">
            <h2 className="text-2xl sm:text-3xl font-black text-foreground tracking-tight">
              Ready to Start Experimenting?
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
              Launch any of our 10 always-free Starter Labs right away, explore 117+ STEM simulations with 2 Daily Lab Cards every day, or upgrade to Scholar Pass starting at <LocalizedIntroPrice /> for your first month.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/#labs"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-bold text-xs sm:text-sm shadow-sm hover:bg-primary/90 transition"
              >
                <Beaker size={15} />
                <span>Explore All Labs</span>
              </Link>
              <Link
                href="/pricing"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-card hover:bg-accent text-foreground font-bold text-xs sm:text-sm transition"
              >
                <span>View Scholar Pass</span>
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-border bg-card hover:bg-accent text-foreground font-bold text-xs sm:text-sm transition"
              >
                <span>Get In Touch</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
