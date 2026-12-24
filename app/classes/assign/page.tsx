import type { Metadata } from "next";
import Link from "next/link";
import { GraduationCap, ArrowLeft, HelpCircle } from "lucide-react";
import Breadcrumbs from "@/app/components/seo/Breadcrumbs";
import StructuredData from "@/app/components/seo/StructuredData";
import { createFAQSchema } from "@/app/lib/seo/schema";
import TeacherAssignmentBuilder from "./TeacherAssignmentBuilder";

export const revalidate = 86400;

const SITE_URL = "https://www.openlabs.org.in";
const PAGE_URL = `${SITE_URL}/classes/assign`;

export const metadata: Metadata = {
  title: "Teacher Lab Assignment & Classroom Link Builder (Classes 6–12) | OpenLabs",
  description:
    "Generate class-tagged virtual practical assignment links and LMS iframe embeds across Physics, Chemistry, Biology, Mathematics, and Computer Science for Classes 6–12.",
  keywords: [
    "assign virtual science labs google classroom",
    "teacher virtual lab assignment builder",
    "class 6 to 12 practical homework links openlabs",
    "lms iframe science lab embed generator",
  ],
  robots: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 },
  alternates: { canonical: PAGE_URL },
  openGraph: {
    type: "website",
    url: PAGE_URL,
    siteName: "OpenLabs",
    title: "Teacher Lab Assignment & Classroom Builder | OpenLabs",
    description:
      "Select any Class 6–12 experiment and share a grade-locked link or Canvas/Moodle embed snippet in seconds.",
    images: [
      {
        url: `${SITE_URL}/api/og?title=${encodeURIComponent("Teacher Classroom Assignment Builder")}&subject=physics`,
        width: 1200,
        height: 630,
        alt: "OpenLabs Teacher Assignment Builder",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Teacher Lab Assignment Builder | OpenLabs",
    description: "Share Class 6–12 STEM and CS practical assignments in 1 click.",
    images: [
      `${SITE_URL}/api/og?title=${encodeURIComponent("Teacher Classroom Assignment Builder")}&subject=physics`,
    ],
  },
};

const assignFaqs = [
  {
    question: "How do class-tagged assignment links help teachers and students?",
    answer:
      "Every generated link appends ?class=N and ?assignment=... so students open directly in their exact class mode inside SchoolLabShell with a pinned banner showing the section task, due instructions, and printable Lab Journal export.",
  },
  {
    question: "Can schools embed OpenLabs inside Google Classroom, Moodle, or Canvas?",
    answer:
      "Yes. Teachers can copy the direct classroom link for Google Classroom or Teams, or use OpenLabs' dedicated /embed/[labSlug] proxy supported for institutional LMS integrations.",
  },
  {
    question: "How do students submit practical observations to teachers?",
    answer:
      "Inside every school lab, students open the Lab Journal tab to enter observations and conclusions, review auto-captured readings and quiz scores, and export a formatted Print/PDF practical sheet.",
  },
];

export default function TeacherAssignPage() {
  const faqSchema = createFAQSchema(assignFaqs);
  const howToSchema = {
    "@context": "https://schema.org",
    "@type": "HowTo",
    name: "How Teachers Assign Virtual Labs to Classes 6–12",
    description: "Three-step workflow to assign an OpenLabs experiment with grade context.",
    step: [
      { "@type": "HowToStep", position: 1, name: "Choose Class & Subject", text: "Pick Class 6–12 and any of the 5 STEM & CS subjects." },
      { "@type": "HowToStep", position: 2, name: "Add Section & Due Note", text: "Enter your class section title and submission instructions." },
      { "@type": "HowToStep", position: 3, name: "Share Classroom Link or Embed", text: "Copy the URL for Google Classroom, WhatsApp, Teams, or Moodle." },
    ],
  };

  return (
    <>
      <StructuredData data={[howToSchema, faqSchema].filter(Boolean) as any} />

      <main className="min-h-screen text-foreground pb-24 pt-6 sm:pt-8 bg-[radial-gradient(hsl(var(--border))_1.5px,transparent_1.5px)] bg-[size:24px_24px]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <Breadcrumbs
            items={[
              { name: "School Labs", url: "/classes" },
              { name: "Teacher Assignment Builder", url: "/classes/assign" },
            ]}
          />

          <header className="space-y-4 max-w-4xl">
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href="/classes"
                className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground hover:text-primary transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Classes 6–12</span>
              </Link>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-black uppercase tracking-wider text-primary border border-primary/20">
                <GraduationCap className="w-3.5 h-3.5" />
                Educator &amp; Classroom Tools
              </span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground">
              Teacher Classroom Assignment Builder
            </h1>

            <div className="rounded-2xl border border-primary/25 bg-card/90 p-4 text-xs sm:text-sm text-muted-foreground leading-relaxed">
              <strong className="text-foreground">Direct Summary:</strong> Configure any Class 6–12 simulation with custom instructions and share a direct grade-locked URL so students launch right into your assigned mode and export their Lab Journal PDF.
            </div>
          </header>

          <TeacherAssignmentBuilder />

          {/* GEO Summary Table */}
          <section className="space-y-3">
            <h2 className="text-xl font-black text-foreground">Supported Delivery Modes for Schools</h2>
            <div className="overflow-x-auto rounded-2xl border border-border bg-card">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/50 font-black">
                    <th className="py-3 px-4">Delivery Channel</th>
                    <th className="py-3 px-4">Context Preserved</th>
                    <th className="py-3 px-4">Student Submission Output</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  <tr>
                    <td className="py-3 px-4 font-bold">Google Classroom / MS Teams Link</td>
                    <td className="py-3 px-4 text-muted-foreground">Class Level (?class=N) &amp; Assignment Banner</td>
                    <td className="py-3 px-4 text-muted-foreground">Printable Lab Journal PDF + Quiz Score</td>
                  </tr>
                  <tr>
                    <td className="py-3 px-4 font-bold">Moodle / Canvas Embed (/embed/*)</td>
                    <td className="py-3 px-4 text-muted-foreground">Distraction-free zero-ad iframe sandbox</td>
                    <td className="py-3 px-4 text-muted-foreground">Interactive observation &amp; XP tracking</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          {/* FAQs */}
          <section className="space-y-4">
            <h2 className="text-xl font-black text-foreground flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-primary" />
              <span>Educator Assignment FAQ</span>
            </h2>
            <div className="space-y-2.5">
              {assignFaqs.map((faq, idx) => (
                <details
                  key={faq.question}
                  name="assign-faq"
                  open={idx === 0}
                  className="group rounded-2xl border border-border bg-card p-4 sm:p-5 open:border-primary/40 transition"
                >
                  <summary className="cursor-pointer list-none flex items-center justify-between gap-4 font-black text-sm text-foreground">
                    <span>{faq.question}</span>
                    <span className="text-xs font-bold text-primary group-open:rotate-180 transition-transform">▼</span>
                  </summary>
                  <p className="mt-3 text-xs sm:text-sm text-muted-foreground leading-relaxed">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
