// app/llms.txt/route.ts
import { NextResponse } from "next/server";
import { SITE_METADATA, SUBJECTS } from "@/app/lib/constants/subjects";
import { LABS } from "@/app/lib/labs";
import { SCHOOL_CLASS_NUMBERS, SCHOOL_CURRICULUM } from "@/app/lib/schoolCurriculum";

export const revalidate = 86400; // Cache on CDN for 24 hours

export async function GET() {
  const lines: string[] = [];

  lines.push(`# ${SITE_METADATA.siteName}`);
  lines.push(`> ${SITE_METADATA.siteDescription}`);
  lines.push(``);
  lines.push(`## Platform Overview`);
  lines.push(`OpenLabs is an interactive, browser-based virtual laboratory platform for STEM education covering Physics, Chemistry, Biology, Mathematics, and Computer Science for Classes 6–12 and university preparation.`);
  lines.push(`Each lab provides real-time simulations, formula calculations, visual data plots, and step-by-step educational guidance.`);
  lines.push(``);

  lines.push(`## School Curriculum Hubs (Classes 6–12)`);
  lines.push(`- [All Classes Hub (Classes 6–12)](${SITE_METADATA.baseUrl}/classes): Structured Physics, Chemistry, Biology, and Mathematics virtual labs organized by grade level.`);
  SCHOOL_CLASS_NUMBERS.forEach((n) => {
    const cls = SCHOOL_CURRICULUM[n];
    lines.push(`- [${cls.label} (${cls.stage})](${SITE_METADATA.baseUrl}/classes/${cls.slug}): ${cls.description}`);
  });
  lines.push(``);

  lines.push(`## Subject Hubs & Primary Learning Domains`);
  Object.values(SUBJECTS).forEach((subj) => {
    lines.push(`- [${subj.name}](${SITE_METADATA.baseUrl}${subj.slug}): ${subj.description}`);
    lines.push(`  - Core Branches: ${subj.primaryBranches.join(", ")}`);
  });
  lines.push(`- [Guided Learning Tracks](${SITE_METADATA.baseUrl}/tracks): Sequenced curriculum playlists across all 5 STEM disciplines.`);
  lines.push(`- [Free Trial Cards & Scholar Pass Plans](${SITE_METADATA.baseUrl}/pricing): 10 always-free Starter Labs + 2 Daily Lab Trial Cards/day (no rollover); Scholar Pass unlocks unlimited daily labs across all 116+ simulations, ad-free study, 50 AI Tutor queries/day & clean Practical PDFs (Monthly ₹19 1st mo / ₹49, Semester ₹199, Annual ₹349).`);
  lines.push(``);

  lines.push(`## Interactive Virtual Labs & Simulations`);

  const physicsLabs = LABS.filter((l) => l.subject === "physics");
  const chemistryLabs = LABS.filter((l) => l.subject === "chemistry");
  const biologyLabs = LABS.filter((l) => l.subject === "biology");
  const mathLabs = LABS.filter((l) => l.subject === "mathematics");
  const csLabs = LABS.filter((l) => l.subject === "computerScience");

  lines.push(`### Physics Experiments`);
  physicsLabs.forEach((l) => {
    lines.push(`- [${l.name}](${SITE_METADATA.baseUrl}/${l.id}): ${l.description}`);
  });
  lines.push(``);

  lines.push(`### Chemistry Experiments`);
  chemistryLabs.forEach((l) => {
    lines.push(`- [${l.name}](${SITE_METADATA.baseUrl}/${l.id}): ${l.description}`);
  });
  lines.push(``);

  lines.push(`### Biology Experiments`);
  biologyLabs.forEach((l) => {
    lines.push(`- [${l.name}](${SITE_METADATA.baseUrl}/${l.id}): ${l.description}`);
  });
  lines.push(``);

  lines.push(`### Mathematics Experiments`);
  mathLabs.forEach((l) => {
    lines.push(`- [${l.name}](${SITE_METADATA.baseUrl}/${l.id}): ${l.description}`);
  });
  lines.push(``);

  lines.push(`### Computer Science Visualizers & Tools`);
  csLabs.forEach((l) => {
    lines.push(`- [${l.name}](${SITE_METADATA.baseUrl}/${l.id}): ${l.description}`);
  });
  lines.push(``);

  lines.push(`## API & Documentation Options`);
  lines.push(`- [Full Sitemap](${SITE_METADATA.baseUrl}/sitemap.xml)`);
  lines.push(`- [Robots Rules](${SITE_METADATA.baseUrl}/robots.txt)`);

  const content = lines.join("\n");

  return new NextResponse(content, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
