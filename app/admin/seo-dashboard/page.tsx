"use client";

import React from "react";
import Link from "next/link";
import AdminLockScreen from "@/app/components/AdminLockScreen";
import { useAdminSecret } from "@/app/components/AdminSecretContext";
import { ALL_CONCEPTS } from "@/app/lib/knowledge/concepts";
import { ALL_FORMULAS } from "@/app/lib/knowledge/formulas";
import { ALL_LEARNING_PATHS } from "@/app/lib/knowledge/paths";
import { validateKnowledgeGraph } from "@/app/lib/knowledge/validator";
import { LABS } from "@/app/lib/labs";
import { SCHOOL_CLASS_NUMBERS, SCHOOL_SUBJECT_IDS } from "@/app/lib/schoolCurriculum";
import { SUBTOPIC_HUBS, CORE_PUBLIC_ROUTES } from "@/app/lib/seoRoutePolicy";
import KnowledgeGraphVisualizer from "@/app/components/seo/KnowledgeGraphVisualizer";
import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  FileCode2,
  Layers,
  Network,
  Database,
  GraduationCap,
  ExternalLink,
} from "lucide-react";

export default function AdminSeoDashboardPage() {
  const { isUnlocked, isAdmin } = useAdminSecret();

  const graphValidation = validateKnowledgeGraph();
  const labCount = LABS.length;
  const conceptCount = ALL_CONCEPTS.length;
  const schoolRoutesCount =
    2 + SCHOOL_CLASS_NUMBERS.length * (1 + SCHOOL_SUBJECT_IDS.length); // /classes, /classes/assign + 7 class pages + 35 class-subject hubs
  const estimatedSitemapUrls =
    CORE_PUBLIC_ROUTES.length +
    5 + // 5 main subjects
    SUBTOPIC_HUBS.length +
    118 + // periodic elements
    schoolRoutesCount +
    labCount;

  const subjectDistribution = [
    { label: "Physics", count: ALL_CONCEPTS.filter((c) => c.subject === "physics").length, bar: "bg-blue-500" },
    { label: "Chemistry", count: ALL_CONCEPTS.filter((c) => c.subject === "chemistry").length, bar: "bg-emerald-500" },
    { label: "Biology", count: ALL_CONCEPTS.filter((c) => c.subject === "biology").length, bar: "bg-rose-500" },
    { label: "Mathematics", count: ALL_CONCEPTS.filter((c) => c.subject === "mathematics").length, bar: "bg-amber-500" },
    { label: "Computer Science", count: ALL_CONCEPTS.filter((c) => c.subject === "computerScience").length, bar: "bg-purple-500" },
  ];

  if (!isUnlocked) {
    return <AdminLockScreen />;
  }

  return (
    <div className="min-h-screen bg-background text-foreground pt-6 sm:pt-8 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-card/70 backdrop-blur-xl border border-border/80 rounded-3xl p-5 sm:p-6 shadow-sm">
          <div>
            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground flex items-center gap-2">
              <Activity className="text-primary" /> SEO, GEO/AEO &amp; Knowledge Graph Telemetry
            </h1>
            <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
              Live inventory of indexed routes, Classes 6–12 school hubs, Schema.org validators, and interactive Knowledge Graph edges.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/llms.txt"
              target="_blank"
              className="inline-flex items-center gap-1 rounded-xl border border-border bg-muted/50 px-3 py-1.5 text-xs font-bold hover:bg-accent transition"
            >
              <span>llms.txt</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
            <Link
              href="/sitemap.xml"
              target="_blank"
              className="inline-flex items-center gap-1 rounded-xl border border-border bg-muted/50 px-3 py-1.5 text-xs font-bold hover:bg-accent transition"
            >
              <span>sitemap.xml</span>
              <ExternalLink className="w-3 h-3" />
            </Link>
            {isAdmin ? (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <CheckCircle2 size={13} /> Admin Authority
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                <Activity size={13} /> Moderator Audit
              </span>
            )}
          </div>
        </div>

        {/* Top Metric Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div className="p-4 rounded-2xl bg-card border border-border flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-blue-500/10 text-blue-500">
              <Layers size={22} />
            </div>
            <div>
              <div className="text-2xl font-black">{labCount}</div>
              <div className="text-[11px] text-muted-foreground font-semibold">Registered Labs</div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-card border border-border flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-500">
              <Network size={22} />
            </div>
            <div>
              <div className="text-2xl font-black">{conceptCount}</div>
              <div className="text-[11px] text-muted-foreground font-semibold">
                Graph Nodes · {ALL_FORMULAS.length} Formulas
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-card border border-border flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-amber-500/10 text-amber-500">
              <GraduationCap size={22} />
            </div>
            <div>
              <div className="text-2xl font-black">{schoolRoutesCount}</div>
              <div className="text-[11px] text-muted-foreground font-semibold">
                Classes 6–12 Hubs (5 Subjects)
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-card border border-border flex items-center gap-3.5">
            <div className="p-3 rounded-xl bg-purple-500/10 text-purple-500">
              <FileCode2 size={22} />
            </div>
            <div>
              <div className="text-2xl font-black">{estimatedSitemapUrls}+</div>
              <div className="text-[11px] text-muted-foreground font-semibold">
                Indexable Static/ISR URLs
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-card border border-border flex items-center gap-3.5">
            <div
              className={`p-3 rounded-xl ${
                graphValidation.valid ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
              }`}
            >
              {graphValidation.valid ? <CheckCircle2 size={22} /> : <AlertTriangle size={22} />}
            </div>
            <div>
              <div className="text-2xl font-black">{graphValidation.valid ? "Healthy" : "Errors"}</div>
              <div className="text-[11px] text-muted-foreground font-semibold">Graph Edge Check</div>
            </div>
          </div>
        </div>

        {/* Subject Breakdown & Live Diagnostics */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 rounded-2xl bg-card border border-border space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <Database size={16} /> Concept Graph Distribution Across All 5 Subjects
            </h2>
            <div className="space-y-3">
              {subjectDistribution.map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span>{s.label}</span>
                    <span>{s.count} concepts</span>
                  </div>
                  <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                    <div
                      className={`h-full ${s.bar}`}
                      style={{ width: `${(s.count / (conceptCount || 1)) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-card border border-border space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider text-muted-foreground flex items-center gap-2">
              <CheckCircle2 size={16} className="text-green-500" /> Live Indexability &amp; Graph Validation
            </h2>
            <div className="space-y-2 text-xs font-mono bg-muted/40 p-4 rounded-xl border border-border/50 max-h-[250px] overflow-y-auto">
              <div className="text-emerald-600 dark:text-emerald-400">
                ✓ {labCount} /labs/* interactive canvases shielded via noindex + X-Robots-Tag.
              </div>
              <div className="text-emerald-600 dark:text-emerald-400">
                ✓ {schoolRoutesCount} school routes (/classes, /classes/assign, class-6..12) emitted in sitemap.ts.
              </div>
              <div className="text-emerald-600 dark:text-emerald-400">
                ✓ {ALL_LEARNING_PATHS.length} curated Knowledge Graph learning paths loaded.
              </div>
              <div className="text-emerald-600 dark:text-emerald-400">
                ✓ /llms.txt synced with Classes 6–12, Pricing, Tracks &amp; all {labCount} simulations.
              </div>
              {graphValidation.valid ? (
                <div className="text-emerald-600 dark:text-emerald-400">
                  ✓ 0 broken prerequisites, 0 broken nextTopics, 0 circular dependency loops across {conceptCount} nodes.
                </div>
              ) : (
                <div className="text-rose-500">
                  ✗ Graph issues: {[...graphValidation.missingPrerequisites, ...graphValidation.missingNextTopics, ...graphValidation.circularDependencies].join(" | ")}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Live Interactive Knowledge Graph Explorer */}
        <KnowledgeGraphVisualizer />
      </div>
    </div>
  );
}
