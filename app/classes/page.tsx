import type { Metadata } from "next";
import Link from "next/link";
import {
  GraduationCap,
  Sparkles,
  CheckCircle2,
  Layers,
  ArrowRight,
  HelpCircle,
  BookOpen,
} from "lucide-react";
import Breadcrumbs from "@/app/components/seo/Breadcrumbs";
import StructuredData from "@/app/components/seo/StructuredData";
import { createFAQSchema } from "@/app/lib/seo/schema";
import {
  SCHOOL_CLASS_NUMBERS,
  SCHOOL_CURRICULUM,
  getClassLabCounts,
} from "@/app/lib/schoolCurriculum";
import SchoolClassesExplorer from "./SchoolClassesExplorer";

export const revalidate = 86400; // 24 hours ISR Edge CDN cache

const SITE_URL = "https://www.openlabs.org.in";

export const metadata: Metadata = {
  title: "School Virtual Labs for Classes 6–12 | Physics, Chemistry, Biology & Maths | OpenLabs",
  description:
    "Explore CBSE, NCERT, ICSE, AP & IB aligned interactive virtual science and mathematics laboratories organized grade-by-grade from Class 6 to Class 12 across Physics, Chemistry, Biology, and Mathematics.",
  keywords: [
    "school virtual labs class 6 to 12",
    "ncert cbse virtual science labs online",
    "class 6 7 8 9 10 11 12 science practicals",
    "interactive physics chemistry biology mathematics simulations",
    "middle school and senior secondary virtual experiments",
    "openlabs school curriculum labs",
  ],
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
  },
  alternates: {
    canonical: `${SITE_URL}/classes`,
  },
  openGraph: {
    type: "website",
    url: `${SITE_URL}/classes`,
    siteName: "OpenLabs",
    title: "School Virtual Labs for Classes 6–12 | OpenLabs",
    description:
      "71 unique interactive STEM simulations mapped across 157 curriculum modules for Classes 6 to 12 in Physics, Chemistry, Biology, and Mathematics.",
    images: [
      {
        url: `${SITE_URL}/api/og?title=${encodeURIComponent("School Virtual Labs (Classes 6-12)")}&subject=physics`,
        width: 1200,
        height: 630,
        alt: "OpenLabs School Virtual Labs for Classes 6 to 12",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "School Virtual Labs for Classes 6–12 | OpenLabs",
    description:
      "Curriculum-aligned virtual laboratories for Class 6 through Class 12 in Physics, Chemistry, Biology, and Mathematics.",
    images: [
      `${SITE_URL}/api/og?title=${encodeURIComponent("School Virtual Labs (Classes 6-12)")}&subject=physics`,
    ],
  },
};

const howToSteps = [
  {
    step: 1,
    title: "Select Your Class (Class 6 to Class 12)",
    desc: "Pick your grade level to filter Middle School (6–8), Secondary (9–10), or Senior Secondary (11–12) modules.",
  },
  {
    step: 2,
    title: "Choose Physics, Chemistry, Biology, or Maths",
    desc: "Open a subject hub within your class to inspect curriculum units, key formulas, and learning outcomes.",
  },
  {
    step: 3,
    title: "Follow Grade-Adapted Procedures & Controls",
    desc: "Launch any simulation with ?class=N context to view tailored instructions, virtual safety notes, and sliders.",
  },
  {
    step: 4,
    title: "Complete Quizzes, Daily Challenges & XP",
    desc: "Test conceptual mastery with built-in grade-specific MCQ assessments and earn XP toward subject mastery.",
  },
];

const schoolFaqs = [
  {
    question: "How are OpenLabs experiments organized for Classes 6 to 12?",
    answer:
      "Each grade from Class 6 through Class 12 is structured into four core academic subjects—Physics, Chemistry, Biology, and Mathematics—grouped by syllabus modules. Every module provides grade-adapted objectives, step-by-step interactive procedures, live telemetry visualizations, and concept-check quizzes.",
  },
  {
    question: "Does OpenLabs match NCERT, CBSE, ICSE, and international school curricula?",
    answer:
      "Yes. Modules cover NCERT and CBSE foundational topics in Classes 6–8 (measurement, shadows, magnets, separation, diets, fractions, mensuration), board practicals in Classes 9–10 (Newton's laws, Ohm's law, mirrors, pH indicators, stoichiometry, trigonometry), and senior secondary investigations in Classes 11–12 (quantum, semiconductors, organic mechanisms, PCR, calculus, linear programming).",
  },
  {
    question: "Do shared concepts adapt in complexity across different classes?",
    answer:
      "Yes. Rather than duplicating interfaces, OpenLabs uses URL-aware SchoolLabShell adaptation (?class=6..12) so foundational and advanced classes share high-precision simulation engines while adapting instructions, active variables, safety guidance, and assessment questions to the selected grade.",
  },
  {
    question: "Are interactive simulations free to explore or is a subscription required?",
    answer:
      "All school syllabus pages, theory guides, formula references, learning tracks, and 10 flagship Starter Labs are 100% free, and every signed-in student receives 2 Daily Lab Trial Cards each day (resetting daily with no rollover) for all other labs. Scholar Pass (Monthly ₹19 1st mo / ₹49, Semester ₹199, Annual ₹349) unlocks unlimited daily labs, removes ads, boosts AI Lab Tutor to 50 queries/day, and unlocks clean unbranded Practical PDFs & Viva Examiner keys.",
  },
  {
    question: "Do OpenLabs school simulations require installation or special hardware?",
    answer:
      "No. All Physics, Chemistry, Biology, and Mathematics simulations run directly inside modern desktop and mobile browsers using HTML5 Canvas, SVG, and WebGL with zero downloads or external plugins.",
  },
];

export default function SchoolClassesHubPage() {
  const faqSchema = createFAQSchema(schoolFaqs);

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${SITE_URL}/classes#webpage`,
    name: "OpenLabs School Virtual Labs (Classes 6–12)",
    url: `${SITE_URL}/classes`,
    inLanguage: "en",
    description:
      "Structured virtual Physics, Chemistry, Biology, and Mathematics laboratories for Classes 6 through 12.",
    audience: {
      "@type": "EducationalAudience",
      educationalRole: "student",
      audienceType: "School Students (Classes 6–12)",
    },
    isPartOf: {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "OpenLabs",
      url: SITE_URL,
    },
  };

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: SCHOOL_CLASS_NUMBERS.map((n, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: `${SCHOOL_CURRICULUM[n].label} Science & Maths Labs`,
      url: `${SITE_URL}/classes/class-${n}`,
    })),
  };

  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How to Use OpenLabs Virtual Science & Math Labs by Class (6–12)",
    description:
      "Four-step workflow for students and teachers to launch grade-specific virtual labs on OpenLabs.",
    step: howToSteps.map((s) => ({
      "@type": "HowToStep",
      position: s.step,
      name: s.title,
      text: s.desc,
    })),
  };

  return (
    <>
      <StructuredData
        data={[collectionSchema, itemListSchema, howToSchema, faqSchema].filter(Boolean) as any}
      />

      <main
        id="main-content"
        className="min-h-screen text-foreground pb-24 pt-6 sm:pt-8 font-sans relative overflow-hidden bg-[radial-gradient(hsl(var(--border))_1.5px,transparent_1.5px)] bg-[size:24px_24px]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-12">
          <Breadcrumbs items={[{ name: "School Labs (Classes 6–12)", url: "/classes" }]} />

          <header className="max-w-4xl space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-primary border border-primary/20">
              <GraduationCap className="w-4 h-4" />
              <span>School Curriculum &bull; Classes 6 to 12</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground">
              Interactive Science, Maths &amp; CS Labs for Classes 6–12
            </h1>

            {/* AEO Direct Answer Summary */}
            <div className="rounded-2xl border border-primary/25 bg-card/90 p-4 sm:p-5 text-xs sm:text-sm text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Direct Overview:</strong> OpenLabs organizes{" "}
              <strong className="text-foreground">all 5 core STEM subjects</strong> across Classes 6 through 12 in{" "}
              <strong className="text-foreground">Physics</strong>,{" "}
              <strong className="text-foreground">Chemistry</strong>,{" "}
              <strong className="text-foreground">Biology</strong>,{" "}
              <strong className="text-foreground">Mathematics</strong>, and{" "}
              <strong className="text-foreground">Computer Science</strong>—aligned with NCERT, CBSE, ICSE, AP, and IB practical skills.
            </div>

            <div className="flex flex-wrap gap-2.5 text-xs font-bold pt-1">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1">
                <Layers className="w-3.5 h-3.5 text-primary" />
                7 Academic Classes (6–12)
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                157 Grade-Adapted Lab Modules
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 px-3 py-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                NCERT / CBSE / AP / IB Aligned
              </span>
            </div>
          </header>

          <SchoolClassesExplorer />

          {/* GEO Structured Class-by-Grade Curriculum Comparison Matrix */}
          <section aria-labelledby="classes-matrix-heading" className="space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-black uppercase tracking-wider text-primary">
                Curriculum Matrix
              </p>
              <h2 id="classes-matrix-heading" className="text-2xl font-black text-foreground">
                Classes 6–12 Lab Coverage by Grade &amp; Stage
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Structured comparison across Middle School, Secondary, and Senior Secondary grades.
              </p>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-xs">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 text-foreground font-black">
                    <th className="py-3.5 px-4">Class</th>
                    <th className="py-3.5 px-4">Stage</th>
                    <th className="py-3.5 px-4">Core STEM Focus Areas</th>
                    <th className="py-3.5 px-4">Phys / Chem / Bio / Math / CS</th>
                    <th className="py-3.5 px-4">Explore Syllabus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {SCHOOL_CLASS_NUMBERS.map((n) => {
                    const cls = SCHOOL_CURRICULUM[n];
                    const counts = getClassLabCounts(n);
                    return (
                      <tr key={n} className="hover:bg-muted/30 transition">
                        <td className="py-3.5 px-4 font-black text-foreground whitespace-nowrap">
                          {cls.label}
                        </td>
                        <td className="py-3.5 px-4 text-muted-foreground whitespace-nowrap">
                          {cls.stage}
                        </td>
                        <td className="py-3.5 px-4 text-muted-foreground">{cls.tagline}</td>
                        <td className="py-3.5 px-4 font-semibold text-foreground whitespace-nowrap">
                          {counts.bySubject.physics} / {counts.bySubject.chemistry} /{" "}
                          {counts.bySubject.biology} / {counts.bySubject.mathematics} /{" "}
                          {counts.bySubject["computer-science"]} ({counts.totalMappings} total)
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <Link
                            href={`/classes/${cls.slug}`}
                            className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
                          >
                            <span>Open {cls.label}</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* AEO 4-Step HowTo Investigation Guide */}
          <section aria-labelledby="classes-howto-heading" className="space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-black uppercase tracking-wider text-primary">
                Quick-Start Protocol
              </p>
              <h2 id="classes-howto-heading" className="text-2xl font-black text-foreground">
                How to Run Grade-Level Experiments on OpenLabs
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {howToSteps.map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-border bg-card p-5 space-y-2 shadow-xs"
                >
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-xl bg-primary/10 text-primary font-black text-xs border border-primary/20">
                    0{item.step}
                  </span>
                  <h3 className="text-sm font-black text-foreground">{item.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* AEO Accordion FAQ Section */}
          <section aria-labelledby="classes-faq-heading" className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <h2 id="classes-faq-heading" className="text-2xl font-black text-foreground flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-primary" />
                <span>Frequently Asked Questions</span>
              </h2>
              <Link
                href="/tracks"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>Browse Guided Tracks</span>
              </Link>
            </div>

            <div className="space-y-2.5">
              {schoolFaqs.map((faq, idx) => (
                <details
                  key={faq.question}
                  name="classes-faq"
                  open={idx === 0}
                  className="group rounded-2xl border border-border bg-card p-4 sm:p-5 open:border-primary/40 transition"
                >
                  <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-black text-sm sm:text-base text-foreground">
                    <span>{faq.question}</span>
                    <span className="text-xs font-bold text-primary group-open:rotate-180 transition-transform">
                      ▼
                    </span>
                  </summary>
                  <p className="mt-3 text-xs sm:text-sm text-muted-foreground leading-relaxed">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
