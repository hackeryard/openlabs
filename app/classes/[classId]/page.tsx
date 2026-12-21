import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Atom,
  FlaskConical,
  Dna,
  Calculator,
  Binary,
  ArrowRight,
  ArrowLeft,
  Play,
  BookOpen,
  GraduationCap,
  HelpCircle,
} from "lucide-react";
import Breadcrumbs from "@/app/components/seo/Breadcrumbs";
import StructuredData from "@/app/components/seo/StructuredData";
import { createFAQSchema } from "@/app/lib/seo/schema";
import {
  SCHOOL_CLASS_NUMBERS,
  SCHOOL_CURRICULUM,
  SCHOOL_SUBJECT_IDS,
  SchoolClassNumber,
  SchoolSubjectId,
  getClassLabCounts,
  parseClassSlug,
} from "@/app/lib/schoolCurriculum";

export const revalidate = 86400;

const SITE_URL = "https://www.openlabs.org.in";

const SUBJECT_STYLES: Record<
  SchoolSubjectId,
  { label: string; icon: React.ElementType; badge: string }
> = {
  physics: {
    label: "Physics",
    icon: Atom,
    badge: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
  },
  chemistry: {
    label: "Chemistry",
    icon: FlaskConical,
    badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
  },
  biology: {
    label: "Biology",
    icon: Dna,
    badge: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  },
  mathematics: {
    label: "Mathematics",
    icon: Calculator,
    badge: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
  },
  "computer-science": {
    label: "Computer Science",
    icon: Binary,
    badge: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
  },
};

export async function generateStaticParams() {
  return SCHOOL_CLASS_NUMBERS.map((n) => ({ classId: `class-${n}` }));
}

export async function generateMetadata({
  params,
}: {
  params: { classId: string };
}): Promise<Metadata> {
  const clsNum = parseClassSlug(params.classId);
  if (!clsNum) return { title: "Class Not Found | OpenLabs" };
  const cls = SCHOOL_CURRICULUM[clsNum];
  const counts = getClassLabCounts(clsNum);
  const canonicalUrl = `${SITE_URL}/classes/${cls.slug}`;
  const ogImg = `${SITE_URL}/api/og?title=${encodeURIComponent(`${cls.label} Science & Math Virtual Labs`)}&subject=physics`;

  const moduleKeywords = SCHOOL_SUBJECT_IDS.flatMap((s) =>
    cls.subjects[s].modules.slice(0, 2).map((m) => `${cls.label} ${m.name}`.toLowerCase())
  );

  return {
    title: `${cls.label} Science & Math Virtual Labs (${counts.totalMappings} Practicals) | OpenLabs`,
    description: `${cls.label} (${cls.stage}) interactive Physics, Chemistry, Biology & Mathematics virtual laboratories. ${cls.description}`,
    keywords: [
      `${cls.label.toLowerCase()} virtual science labs`,
      `${cls.label.toLowerCase()} physics chemistry biology maths practicals`,
      `ncert ${cls.label.toLowerCase()} experiments online`,
      `cbse ${cls.label.toLowerCase()} lab simulations`,
      ...moduleKeywords,
    ],
    robots: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: "website",
      url: canonicalUrl,
      siteName: "OpenLabs",
      title: `${cls.label} Science & Math Virtual Labs | OpenLabs`,
      description: `${counts.totalMappings} interactive ${cls.label} labs covering Physics, Chemistry, Biology, and Mathematics.`,
      images: [
        {
          url: ogImg,
          width: 1200,
          height: 630,
          alt: `${cls.label} Virtual Science & Math Laboratories`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${cls.label} Science & Math Virtual Labs | OpenLabs`,
      description: cls.description,
      images: [ogImg],
    },
  };
}

export default function ClassDetailPage({ params }: { params: { classId: string } }) {
  const clsNum = parseClassSlug(params.classId);
  if (!clsNum) notFound();

  const cls = SCHOOL_CURRICULUM[clsNum];
  const counts = getClassLabCounts(clsNum);
  const canonicalUrl = `${SITE_URL}/classes/${cls.slug}`;

  const prevClass = clsNum > 6 ? ((clsNum - 1) as SchoolClassNumber) : null;
  const nextClass = clsNum < 12 ? ((clsNum + 1) as SchoolClassNumber) : null;

  const classSteps = [
    {
      step: 1,
      title: `Pick Your ${cls.label} Subject`,
      desc: "Select Physics, Chemistry, Biology, or Mathematics to open its syllabus modules.",
    },
    {
      step: 2,
      title: "Review Theory & Objectives",
      desc: "Inspect topic summaries, governing formulas, and virtual lab preparation before running.",
    },
    {
      step: 3,
      title: "Run Interactive Simulations",
      desc: `Launch any ${cls.label} workbench with ?class=${clsNum} tuned parameters and live plots.`,
    },
    {
      step: 4,
      title: "Pass Grade Quiz & Earn XP",
      desc: `Verify conceptual understanding in the Assessment Quiz tab and log ${cls.label} mastery.`,
    },
  ];

  const classFaqs = [
    {
      question: `How many virtual labs are available in ${cls.label} on OpenLabs?`,
      answer: `${cls.label} includes ${counts.totalMappings} syllabus-mapped lab investigations across ${counts.uniqueLabIds} unique simulations: ${counts.bySubject.physics} Physics, ${counts.bySubject.chemistry} Chemistry, ${counts.bySubject.biology} Biology, ${counts.bySubject.mathematics} Mathematics, and ${counts.bySubject["computer-science"]} Computer Science.`,
    },
    {
      question: `Which modules does ${cls.label} cover across Science and Mathematics?`,
      answer: `${cls.label} (${cls.stage}) covers ${SCHOOL_SUBJECT_IDS.map((s) => `${SUBJECT_STYLES[s].label} (${cls.subjects[s].modules.map((m) => m.name).join(", ")})`).join("; ")}.`,
    },
    {
      question: `Are ${cls.label} procedures aligned to NCERT and CBSE practical records?`,
      answer: `Yes. Every ${cls.label} lab in SchoolLabShell includes syllabus-aligned learning objectives, structured step checklists, numerical formulas, and concept-check MCQ assessments tailored specifically to Grade ${clsNum}.`,
    },
    {
      question: `How much does it cost to access ${cls.label} virtual simulations?`,
      answer: `All ${cls.label} syllabus pages, theory guides, and Starter Labs are free for signed-in students, and every account gets 2 Daily Lab Trial Cards every day (no rollover) for all other labs. Scholar Pass (₹19 intro / ₹49/mo, ₹199 Semester, ₹349 Annual) unlocks unlimited daily labs, removes ads, increases AI Lab Tutor quota to 50 questions/day, and unlocks clean unbranded Practical PDFs & Viva keys.`,
    },
  ];

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${canonicalUrl}#webpage`,
    name: `${cls.label} Virtual Science & Math Labs`,
    url: canonicalUrl,
    inLanguage: "en",
    description: cls.description,
    isPartOf: {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "OpenLabs",
      url: SITE_URL,
    },
  };

  const courseSchema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: `${cls.label} STEM Virtual Laboratories`,
    description: cls.description,
    educationalLevel: `${cls.label} (${cls.stage})`,
    provider: {
      "@type": "EducationalOrganization",
      name: "OpenLabs",
      url: SITE_URL,
    },
    hasPart: SCHOOL_SUBJECT_IDS.map((subj) => ({
      "@type": "Course",
      name: `${cls.label} ${SUBJECT_STYLES[subj].label}`,
      description: cls.subjects[subj].overview,
      url: `${SITE_URL}/classes/${cls.slug}/${subj}`,
    })),
  };

  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `How to Complete ${cls.label} Science & Math Practicals on OpenLabs`,
    description: `Step-by-step instructions to explore ${cls.label} virtual labs across Physics, Chemistry, Biology, and Maths.`,
    step: classSteps.map((s) => ({
      "@type": "HowToStep",
      position: s.step,
      name: s.title,
      text: s.desc,
    })),
  };

  const faqSchema = createFAQSchema(classFaqs);

  return (
    <>
      <StructuredData data={[collectionSchema, courseSchema, howToSchema, faqSchema].filter(Boolean) as any} />

      <main className="min-h-screen text-foreground pb-24 pt-6 sm:pt-8 bg-[radial-gradient(hsl(var(--border))_1.5px,transparent_1.5px)] bg-[size:24px_24px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <Breadcrumbs
            items={[
              { name: "School Labs", url: "/classes" },
              { name: cls.label, url: `/classes/${cls.slug}` },
            ]}
          />

          {/* Header */}
          <header className="space-y-4 max-w-4xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-black uppercase tracking-wider text-primary border border-primary/20">
                <GraduationCap className="w-3.5 h-3.5" />
                {cls.stage}
              </span>
              <span className="inline-flex items-center rounded-full border border-border bg-card px-3 py-1 text-xs font-bold text-muted-foreground">
                {counts.totalMappings} Practicals &bull; 5 Core Subjects
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground">
              {cls.label} STEM &amp; CS Virtual Laboratories
            </h1>

            {/* AEO Quick Answer Box */}
            <div className="rounded-2xl border border-primary/25 bg-card/90 p-4 text-xs sm:text-sm text-muted-foreground leading-relaxed">
              <strong className="text-foreground">{cls.label} Summary:</strong> {cls.description} Students explore{" "}
              <strong className="text-foreground">{counts.bySubject.physics} Physics</strong>,{" "}
              <strong className="text-foreground">{counts.bySubject.chemistry} Chemistry</strong>,{" "}
              <strong className="text-foreground">{counts.bySubject.biology} Biology</strong>,{" "}
              <strong className="text-foreground">{counts.bySubject.mathematics} Mathematics</strong>, and{" "}
              <strong className="text-foreground">{counts.bySubject["computer-science"]} Computer Science</strong> interactive modules.
            </div>

            {/* Quick Class Switcher */}
            <div className="flex flex-wrap gap-1.5 pt-2">
              {SCHOOL_CLASS_NUMBERS.map((n) => (
                <Link
                  key={n}
                  href={`/classes/class-${n}`}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    n === clsNum
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card text-muted-foreground border-border hover:text-foreground"
                  }`}
                >
                  Class {n}
                </Link>
              ))}
            </div>
          </header>

          {/* 4 Subject Cards */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {SCHOOL_SUBJECT_IDS.map((subj) => {
              const subjData = cls.subjects[subj];
              const style = SUBJECT_STYLES[subj];
              const Icon = style.icon;
              const allLabs = subjData.modules.flatMap((m) => m.labs);

              return (
                <div
                  key={subj}
                  className="rounded-3xl border border-border bg-card p-6 shadow-xs flex flex-col justify-between space-y-5"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className={`w-11 h-11 rounded-2xl border flex items-center justify-center ${style.badge}`}>
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <h2 className="text-xl font-black text-foreground">
                            {cls.label} {style.label}
                          </h2>
                          <p className="text-xs text-muted-foreground">
                            {subjData.modules.length} Modules &bull; {allLabs.length} Interactive Labs
                          </p>
                        </div>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                      {subjData.overview}
                    </p>

                    <div className="space-y-2.5">
                      {subjData.modules.map((mod) => (
                        <div
                          key={mod.name}
                          className="rounded-2xl border border-border/70 bg-muted/35 p-3.5 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-xs font-black text-foreground">{mod.name}</h3>
                            <span className="text-[10px] font-bold text-muted-foreground">
                              {mod.labs.length} {mod.labs.length === 1 ? "lab" : "labs"}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {mod.labs.map((lab) => (
                              <Link
                                key={`${lab.labId}-${lab.title}`}
                                href={lab.simRoute}
                                className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 text-[11px] font-semibold text-foreground hover:border-primary/40 hover:text-primary transition"
                              >
                                <Play className="w-2.5 h-2.5 fill-current text-primary" />
                                <span>{lab.title}</span>
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 pt-2 border-t border-border/60">
                    <Link
                      href={`/classes/${cls.slug}/${subj}`}
                      className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-primary-foreground px-4 py-2.5 text-xs font-bold hover:bg-primary/90 transition"
                    >
                      <span>Open {cls.label} {style.label} Syllabus</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    <Link
                      href={`/${subj}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-muted/50 px-3.5 py-2.5 text-xs font-bold text-foreground hover:bg-accent transition"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>All {style.label}</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </section>

          {/* GEO Structured Class N Subject Matrix Table */}
          <section aria-labelledby="class-matrix-heading" className="space-y-4">
            <h2 id="class-matrix-heading" className="text-2xl font-black text-foreground">
              {cls.label} Curriculum Syllabus Summary Table
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-xs">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 font-black text-foreground">
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Syllabus Modules Covered</th>
                    <th className="py-3 px-4">Labs</th>
                    <th className="py-3 px-4">Direct Link</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {SCHOOL_SUBJECT_IDS.map((subj) => {
                    const subjData = cls.subjects[subj];
                    const total = subjData.modules.reduce((acc, m) => acc + m.labs.length, 0);
                    return (
                      <tr key={subj} className="hover:bg-muted/30 transition">
                        <td className="py-3 px-4 font-black text-foreground whitespace-nowrap">
                          {cls.label} {SUBJECT_STYLES[subj].label}
                        </td>
                        <td className="py-3 px-4 text-muted-foreground">
                          {subjData.modules.map((m) => m.name).join(" • ")}
                        </td>
                        <td className="py-3 px-4 font-bold text-foreground whitespace-nowrap">
                          {total}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <Link
                            href={`/classes/${cls.slug}/${subj}`}
                            className="inline-flex items-center gap-1 font-bold text-primary hover:underline"
                          >
                            <span>View Syllabus</span>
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

          {/* AEO 4-Step Guide */}
          <section aria-labelledby="class-howto-heading" className="space-y-4">
            <h2 id="class-howto-heading" className="text-2xl font-black text-foreground">
              How to Conduct {cls.label} Labs Step by Step
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {classSteps.map((s) => (
                <div key={s.step} className="rounded-2xl border border-border bg-card p-5 space-y-2">
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-primary/10 text-primary text-xs font-black">
                    0{s.step}
                  </span>
                  <h3 className="text-sm font-black text-foreground">{s.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* AEO FAQs */}
          <section aria-labelledby="class-faq-heading" className="space-y-4">
            <h2 id="class-faq-heading" className="text-2xl font-black text-foreground flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-primary" />
              <span>{cls.label} Virtual Labs FAQ</span>
            </h2>
            <div className="space-y-2.5">
              {classFaqs.map((faq, idx) => (
                <details
                  key={faq.question}
                  name="class-detail-faq"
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

          {/* Grade Navigation */}
          <nav
            aria-label="Adjacent Classes Navigation"
            className="flex items-center justify-between gap-4 pt-6 border-t border-border"
          >
            {prevClass ? (
              <Link
                href={`/classes/class-${prevClass}`}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-bold text-foreground hover:border-primary/40 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Class {prevClass} Labs</span>
              </Link>
            ) : (
              <Link
                href="/classes"
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-bold text-foreground hover:border-primary/40 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All Classes (6–12)</span>
              </Link>
            )}

            {nextClass && (
              <Link
                href={`/classes/class-${nextClass}`}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-bold text-foreground hover:border-primary/40 transition"
              >
                <span>Class {nextClass} Labs</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </nav>
        </div>
      </main>
    </>
  );
}
