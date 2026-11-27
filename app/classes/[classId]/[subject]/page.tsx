import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Atom,
  FlaskConical,
  Dna,
  Calculator,
  Binary,
  Play,
  BookOpen,
  Clock,
  CheckCircle2,
  ArrowLeft,
  ArrowRight,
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
  getSubjectCurriculum,
  parseClassSlug,
} from "@/app/lib/schoolCurriculum";

export const revalidate = 86400;

const SITE_URL = "https://www.openlabs.org.in";

const SUBJECT_META: Record<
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
  const params: Array<{ classId: string; subject: string }> = [];
  for (const n of SCHOOL_CLASS_NUMBERS) {
    for (const s of SCHOOL_SUBJECT_IDS) {
      params.push({ classId: `class-${n}`, subject: s });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: { classId: string; subject: string };
}): Promise<Metadata> {
  const clsNum = parseClassSlug(params.classId);
  const subj = params.subject as SchoolSubjectId;
  if (!clsNum || !SCHOOL_SUBJECT_IDS.includes(subj)) {
    return { title: "Curriculum Not Found | OpenLabs" };
  }
  const cls = SCHOOL_CURRICULUM[clsNum];
  const subjectData = getSubjectCurriculum(clsNum, subj);
  const canonicalUrl = `${SITE_URL}/classes/${cls.slug}/${subj}`;
  const ogImg = `${SITE_URL}/api/og?title=${encodeURIComponent(
    `${cls.label} ${subjectData.subjectLabel} Virtual Labs`
  )}&subject=${subj}`;
  const allLabs = subjectData.modules.flatMap((m) => m.labs);

  return {
    title: `${cls.label} ${subjectData.subjectLabel} Virtual Labs & Practicals | OpenLabs`,
    description: `${allLabs.length} interactive ${cls.label} ${subjectData.subjectLabel} virtual experiments across ${subjectData.modules.length} curriculum modules on OpenLabs. ${subjectData.overview}`,
    keywords: [
      `${cls.label.toLowerCase()} ${subjectData.subjectLabel.toLowerCase()} virtual labs`,
      `${cls.label.toLowerCase()} ${subjectData.subjectLabel.toLowerCase()} practicals online`,
      `ncert ${cls.label.toLowerCase()} ${subjectData.subjectLabel.toLowerCase()} experiments`,
      ...subjectData.modules.map((m) => m.name.toLowerCase()),
      ...allLabs.slice(0, 6).flatMap((l) => l.topics.slice(0, 2).map((t) => t.toLowerCase())),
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
      title: `${cls.label} ${subjectData.subjectLabel} Virtual Labs | OpenLabs`,
      description: `${subjectData.overview} (${allLabs.length} interactive labs across ${subjectData.modules.length} syllabus modules).`,
      images: [
        {
          url: ogImg,
          width: 1200,
          height: 630,
          alt: `${cls.label} ${subjectData.subjectLabel} Interactive Experiments`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${cls.label} ${subjectData.subjectLabel} Virtual Labs | OpenLabs`,
      description: subjectData.overview,
      images: [ogImg],
    },
  };
}

export default function ClassSubjectPage({
  params,
}: {
  params: { classId: string; subject: string };
}) {
  const clsNum = parseClassSlug(params.classId);
  const subj = params.subject as SchoolSubjectId;
  if (!clsNum || !SCHOOL_SUBJECT_IDS.includes(subj)) {
    notFound();
  }

  const cls = SCHOOL_CURRICULUM[clsNum];
  const subjectData = getSubjectCurriculum(clsNum, subj);
  const meta = SUBJECT_META[subj];
  const Icon = meta.icon;
  const canonicalUrl = `${SITE_URL}/classes/${cls.slug}/${subj}`;

  const allLabs = subjectData.modules.flatMap((m) => m.labs);
  const prevClass = clsNum > 6 ? ((clsNum - 1) as SchoolClassNumber) : null;
  const nextClass = clsNum < 12 ? ((clsNum + 1) as SchoolClassNumber) : null;

  const subjectSteps = [
    {
      step: 1,
      title: "Select a Syllabus Module",
      desc: `Choose any ${cls.label} ${subjectData.subjectLabel} chapter card or jump straight from the reference matrix.`,
    },
    {
      step: 2,
      title: "Inspect Grade Learning Objectives",
      desc: `Read the pre-lab theory guide and review Class ${clsNum} focus variables inside SchoolLabShell.`,
    },
    {
      step: 3,
      title: "Manipulate Controls & Collect Data",
      desc: "Run live visual simulations, vary parameters interactively, and verify quantitative equations.",
    },
    {
      step: 4,
      title: "Complete Quiz & Next-Class Mastery",
      desc: "Check your answers in the integrated Assessment Quiz tab to build practical mastery.",
    },
  ];

  const subjectFaqs = [
    {
      question: `What topics are covered in ${cls.label} ${subjectData.subjectLabel} on OpenLabs?`,
      answer: `${cls.label} ${subjectData.subjectLabel} spans ${subjectData.modules.length} curriculum modules and ${allLabs.length} interactive experiments: ${subjectData.modules.map((m) => `${m.name} (${m.labs.map((l) => l.title).join(", ")})`).join("; ")}.`,
    },
    {
      question: `How does OpenLabs tailor simulations specifically for ${cls.label} ${subjectData.subjectLabel}?`,
      answer: `Launching a simulation from this syllabus passes ?class=${clsNum} so the lab configures Class ${clsNum} objectives, age-appropriate procedure steps, relevant variables, and a Grade ${clsNum} self-check quiz automatically.`,
    },
    {
      question: `Can students run ${cls.label} ${subjectData.subjectLabel} labs and read theory for free?`,
      answer: `Yes. All interactive simulations under /labs/* as well as theory guides, governing formulas, and FAQs are 100% free for signed-in students. Optional Scholar Pass adds zero-ads mode, 50 AI Tutor questions/day, and clean printable Practical PDFs.`,
    },
  ];

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${canonicalUrl}#webpage`,
    name: `${cls.label} ${subjectData.subjectLabel} Virtual Labs`,
    url: canonicalUrl,
    inLanguage: "en",
    about: {
      "@type": "Thing",
      name: `${cls.label} ${subjectData.subjectLabel}`,
    },
    description: subjectData.overview,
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
    itemListElement: allLabs.map((l, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: l.title,
      url: `${SITE_URL}${l.landingRoute}`,
    })),
  };

  const courseSchema = {
    "@context": "https://schema.org",
    "@type": "Course",
    name: `${cls.label} ${subjectData.subjectLabel} Practical Lab Curriculum`,
    description: subjectData.overview,
    educationalLevel: `${cls.label} (${cls.stage})`,
    provider: {
      "@type": "EducationalOrganization",
      name: "OpenLabs",
      url: SITE_URL,
    },
  };

  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: `How to Perform ${cls.label} ${subjectData.subjectLabel} Virtual Experiments`,
    description: `Step-by-step protocol for completing ${cls.label} ${subjectData.subjectLabel} virtual labs on OpenLabs.`,
    step: subjectSteps.map((s) => ({
      "@type": "HowToStep",
      position: s.step,
      name: s.title,
      text: s.desc,
    })),
  };

  const faqSchema = createFAQSchema(subjectFaqs);

  return (
    <>
      <StructuredData
        data={[collectionSchema, itemListSchema, courseSchema, howToSchema, faqSchema].filter(
          Boolean
        ) as any}
      />

      <main className="min-h-screen text-foreground pb-24 pt-6 sm:pt-8 bg-[radial-gradient(hsl(var(--border))_1.5px,transparent_1.5px)] bg-[size:24px_24px]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <Breadcrumbs
            items={[
              { name: "School Labs", url: "/classes" },
              { name: cls.label, url: `/classes/${cls.slug}` },
              { name: subjectData.subjectLabel, url: `/classes/${cls.slug}/${subj}` },
            ]}
          />

          <header className="space-y-4 max-w-4xl">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={`/classes/${cls.slug}`}
                className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-primary transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to {cls.label}</span>
              </Link>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-black uppercase tracking-wider ${meta.badge}`}
              >
                <Icon className="w-3.5 h-3.5" />
                {cls.label} &bull; {subjectData.subjectLabel}
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground">
              {cls.label} {subjectData.subjectLabel} Virtual Labs
            </h1>

            {/* AEO Quick Summary */}
            <div className="rounded-2xl border border-primary/25 bg-card/90 p-4 text-xs sm:text-sm text-muted-foreground leading-relaxed">
              <strong className="text-foreground">
                {cls.label} {subjectData.subjectLabel} Overview:
              </strong>{" "}
              {subjectData.overview} Includes{" "}
              <strong className="text-foreground">
                {allLabs.length} interactive experiments
              </strong>{" "}
              across{" "}
              <strong className="text-foreground">
                {subjectData.modules.length} curriculum modules
              </strong>
              .
            </div>

            {/* Subject Switcher within Class */}
            <div className="flex flex-wrap gap-2 pt-1">
              {SCHOOL_SUBJECT_IDS.map((s) => (
                <Link
                  key={s}
                  href={`/classes/${cls.slug}/${s}`}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition ${
                    s === subj
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card text-muted-foreground border-border hover:text-foreground"
                  }`}
                >
                  {SUBJECT_META[s].label}
                </Link>
              ))}
            </div>
          </header>

          {/* Modules & Interactive Labs */}
          <div className="space-y-8">
            {subjectData.modules.map((mod, modIdx) => (
              <section
                key={mod.name}
                className="rounded-3xl border border-border bg-card/95 p-6 sm:p-7 space-y-5 shadow-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border/70 pb-4">
                  <div className="space-y-1">
                    <span className="text-[11px] font-black uppercase tracking-wider text-primary">
                      Module {modIdx + 1}
                    </span>
                    <h2 className="text-xl font-black text-foreground">{mod.name}</h2>
                    <p className="text-xs sm:text-sm text-muted-foreground">{mod.summary}</p>
                  </div>
                  <span className="text-xs font-bold text-muted-foreground shrink-0">
                    {mod.labs.length} {mod.labs.length === 1 ? "Experiment" : "Experiments"}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {mod.labs.map((lab) => (
                    <div
                      key={`${lab.labId}-${lab.title}`}
                      className="rounded-2xl border border-border bg-background/75 p-5 flex flex-col justify-between space-y-4 hover:border-primary/40 transition"
                    >
                      <div className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold">
                          <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary px-2.5 py-0.5 border border-primary/20">
                            {lab.activityType}
                          </span>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <span>{lab.difficulty}</span>
                            <span>&bull;</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3 h-3" />
                              {lab.estimatedMinutes} min
                            </span>
                          </div>
                        </div>

                        <h3 className="text-base font-black text-foreground">{lab.title}</h3>
                        <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                          {lab.classFocus}
                        </p>

                        <div className="flex flex-wrap gap-1.5">
                          {lab.topics.map((t) => (
                            <span
                              key={t}
                              className="inline-flex items-center gap-1 rounded-lg bg-muted px-2.5 py-1 text-[11px] font-semibold text-foreground/85"
                            >
                              <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-border/60">
                        <Link
                          href={lab.simRoute}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground px-4 py-2.5 text-xs font-bold hover:bg-primary/90 transition"
                        >
                          <Play className="w-3.5 h-3.5 fill-current" />
                          <span>Launch {cls.label} Lab</span>
                        </Link>
                        <Link
                          href={lab.landingRoute}
                          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-bold text-foreground hover:bg-accent transition"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          <span>Theory &amp; Guide</span>
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {/* GEO Structured Experiment Reference Table */}
          <section aria-labelledby="class-subject-table-heading" className="space-y-4">
            <h2 id="class-subject-table-heading" className="text-2xl font-black text-foreground">
              {cls.label} {subjectData.subjectLabel} Experiments Reference Table
            </h2>
            <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-xs">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 font-black text-foreground">
                    <th className="py-3 px-4">Module</th>
                    <th className="py-3 px-4">Experiment / Lab</th>
                    <th className="py-3 px-4">Core Topics</th>
                    <th className="py-3 px-4">Type &amp; Time</th>
                    <th className="py-3 px-4">Guide</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {subjectData.modules.flatMap((mod) =>
                    mod.labs.map((lab) => (
                      <tr key={`${mod.name}-${lab.labId}-${lab.title}`} className="hover:bg-muted/30 transition">
                        <td className="py-3 px-4 font-semibold text-foreground">{mod.name}</td>
                        <td className="py-3 px-4 font-bold text-foreground">{lab.title}</td>
                        <td className="py-3 px-4 text-muted-foreground">{lab.topics.join(", ")}</td>
                        <td className="py-3 px-4 text-muted-foreground whitespace-nowrap">
                          {lab.activityType} &bull; {lab.estimatedMinutes}m
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <Link
                            href={lab.landingRoute}
                            className="font-bold text-primary hover:underline"
                          >
                            Read Guide
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* AEO 4-Step Practical Workflow */}
          <section aria-labelledby="class-subject-howto-heading" className="space-y-4">
            <h2 id="class-subject-howto-heading" className="text-2xl font-black text-foreground">
              How to Complete {cls.label} {subjectData.subjectLabel} Virtual Labs
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {subjectSteps.map((s) => (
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

          {/* AEO Single-Open FAQs */}
          <section aria-labelledby="class-subject-faq-heading" className="space-y-4">
            <h2 id="class-subject-faq-heading" className="text-2xl font-black text-foreground flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-primary" />
              <span>{cls.label} {subjectData.subjectLabel} FAQ</span>
            </h2>
            <div className="space-y-2.5">
              {subjectFaqs.map((faq, idx) => (
                <details
                  key={faq.question}
                  name="class-subject-faq"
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

          {/* Same-Subject Class Progression Links */}
          <nav
            aria-label="Class Progression Navigation"
            className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-border"
          >
            {prevClass ? (
              <Link
                href={`/classes/class-${prevClass}/${subj}`}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-bold text-foreground hover:border-primary/40 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Class {prevClass} {subjectData.subjectLabel}</span>
              </Link>
            ) : (
              <Link
                href={`/${subj}`}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-bold text-foreground hover:border-primary/40 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>All {subjectData.subjectLabel} Labs</span>
              </Link>
            )}

            {nextClass && (
              <Link
                href={`/classes/class-${nextClass}/${subj}`}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs font-bold text-foreground hover:border-primary/40 transition"
              >
                <span>Class {nextClass} {subjectData.subjectLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </nav>
        </div>
      </main>
    </>
  );
}
