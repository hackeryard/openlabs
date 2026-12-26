"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Award, CheckCircle2, Copy, Check, GraduationCap, Download } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { downloadPracticalPdf } from "@/app/lib/practicalPdf";
import { hasActiveSubscription } from "@/app/lib/subscriptionPlans";
import {
  SCHOOL_CLASS_NUMBERS,
  SCHOOL_CURRICULUM,
  SCHOOL_SUBJECT_IDS,
  SchoolClassNumber,
  getAllCurriculumLabEntries,
} from "@/app/lib/schoolCurriculum";

interface GradeMasteryAndProgressProps {
  compact?: boolean;
  completedLabIds?: string[];
  streak?: number;
}

export default function GradeMasteryAndProgress({
  compact = false,
  completedLabIds,
  streak,
}: GradeMasteryAndProgressProps) {
  const { user } = useAuth();
  const [copied, setCopied] = useState(false);

  const completedSet = useMemo(() => {
    if (completedLabIds && completedLabIds.length > 0) {
      return new Set(completedLabIds.map(String));
    }
    const rawUser = user as { completedExperiments?: Array<{ experimentId?: string }> } | null;
    const list = (rawUser?.completedExperiments || []).map((e) => String(e.experimentId || ""));
    return new Set(list);
  }, [completedLabIds, user]);

  const classStats = useMemo(() => {
    const allEntries = getAllCurriculumLabEntries();
    return SCHOOL_CLASS_NUMBERS.map((clsNum) => {
      const clsEntries = allEntries.filter((e) => e.classNumber === clsNum);
      const uniqueIds = Array.from(new Set(clsEntries.map((e) => e.labId)));
      const completedCount = uniqueIds.filter((id) => completedSet.has(id)).length;
      const pct = uniqueIds.length ? Math.round((completedCount / uniqueIds.length) * 100) : 0;
      const badgeName =
        clsNum <= 8
          ? `Class ${clsNum} STEM Explorer`
          : clsNum <= 10
          ? `Class ${clsNum} Board Practical Star`
          : `Class ${clsNum} Senior Scholar`;
      const unlocked = completedCount >= Math.min(3, uniqueIds.length);
      return {
        clsNum,
        label: SCHOOL_CURRICULUM[clsNum].label,
        totalUnique: uniqueIds.length,
        completedCount,
        pct,
        badgeName,
        unlocked,
      };
    });
  }, [completedSet]);

  const earnedBadges = classStats.filter((s) => s.unlocked);

  const handleCopyParentSummary = async () => {
    const rawUser = user as { dailyStreak?: number; streak?: number } | null;
    const activeStreak = streak ?? rawUser?.dailyStreak ?? rawUser?.streak ?? 0;
    const studentName = user?.username || user?.name || "Student";
    const lines = [
      `OpenLabs Progress Summary — ${studentName}`,
      `XP: ${user?.xp ?? 0} | Level: ${user?.level ?? 1} | Streak: ${activeStreak} days`,
      `Completed Labs: ${completedSet.size}`,
      "",
      "Classes 6–12 Progress:",
      ...classStats.map((s) => `- ${s.label}: ${s.completedCount}/${s.totalUnique} unique labs (${s.pct}%)`),
      "",
      `Earned Grade Milestones: ${earnedBadges.length > 0 ? earnedBadges.map((b) => b.badgeName).join(", ") : "Keep practicing to unlock your first grade milestone!"}`,
    ];
    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  };

  const handleDownloadProgressPdf = () => {
    const rawUser = user as { dailyStreak?: number; streak?: number } | null;
    const activeStreak = streak ?? rawUser?.dailyStreak ?? rawUser?.streak ?? 0;
    const studentName = user?.name || user?.username || "Student";
    const isScholarPro =
      hasActiveSubscription(user) ||
      user?.role === "admin" ||
      user?.role === "moderator";

    downloadPracticalPdf({
      labId: "classes-progress-summary",
      title: "Classes 6-12 Grade Mastery & Lab Progress Report",
      subject: "All STEM & CS Subjects",
      studentName,
      aim: "Track completed virtual practicals, XP level, learning streak, and curriculum mastery across Classes 6-12.",
      metadataGrid: [
        { label: "Student", value: studentName },
        { label: "Total XP / Level", value: `${user?.xp ?? 0} XP (Level ${user?.level ?? 1})` },
        { label: "Active Streak", value: `${activeStreak} days` },
        { label: "Completed Labs", value: `${completedSet.size} total` },
      ],
      tables: [
        {
          title: "Grade-by-Grade Curriculum Completion Matrix",
          headers: ["Class", "Completed", "Unique Labs", "Completion", "Milestone Status"],
          colWidths: [90, 80, 85, 85, 159],
          rows: classStats.map((s) => [
            s.label,
            String(s.completedCount),
            String(s.totalUnique),
            `${s.pct}%`,
            s.unlocked ? s.badgeName : "In Progress",
          ]),
        },
      ],
      conclusion:
        earnedBadges.length > 0
          ? `Unlocked grade milestones: ${earnedBadges.map((b) => b.badgeName).join(", ")}.`
          : "Complete 3 unique labs in any grade level to unlock its STEM Milestone Badge.",
      isCleanPro: isScholarPro,
      canvasJpegDataUrl: null,
    });
  };

  return (
    <section
      aria-labelledby="grade-mastery-heading"
      className="rounded-2xl border border-border bg-card p-5 space-y-4 shadow-xs"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h2
            id="grade-mastery-heading"
            className="text-sm sm:text-base font-black text-foreground flex items-center gap-2"
          >
            <GraduationCap className="w-4 h-4 text-primary" />
            <span>Classes 6–12 Grade Mastery &amp; Parent Progress Summary</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {user
              ? `${completedSet.size} completed labs tracked across 5 STEM & CS subjects · ${earnedBadges.length} grade milestone badges unlocked.`
              : "Sign in and complete interactive labs to track your Class 6–12 mastery bars and unlock grade milestones."}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCopyParentSummary}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-muted/50 hover:bg-accent px-3 py-1.5 text-xs font-bold text-foreground transition cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? "Copied Report" : "Copy Parent Summary"}</span>
          </button>
          {!compact && (
            <button
              type="button"
              onClick={handleDownloadProgressPdf}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-muted/50 hover:bg-accent px-3 py-1.5 text-xs font-bold text-foreground transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export PDF</span>
            </button>
          )}
        </div>
      </div>

      {/* 7-Grade Progress Bars */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {classStats.map((stat) => (
          <Link
            key={stat.clsNum}
            href={`/classes/class-${stat.clsNum}`}
            className="rounded-xl border border-border/80 bg-muted/30 p-3 space-y-2 hover:border-primary/40 transition"
          >
            <div className="flex items-center justify-between gap-1 text-xs font-black text-foreground">
              <span>Cl {stat.clsNum}</span>
              <span className="text-[11px] font-bold text-primary">{stat.pct}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${stat.pct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[10px] font-semibold text-muted-foreground">
              <span>
                {stat.completedCount}/{stat.totalUnique} labs
              </span>
              {stat.unlocked && <Award className="w-3 h-3 text-amber-500" />}
            </div>
          </Link>
        ))}
      </div>

      {!compact && (
        <div className="pt-2 border-t border-border/60 space-y-2">
          <div className="text-[11px] font-black uppercase tracking-wider text-muted-foreground">
            Grade Mastery Milestone Badges (Complete 3+ Unique Labs per Grade)
          </div>
          <div className="flex flex-wrap gap-2">
            {classStats.map((s) => (
              <span
                key={s.badgeName}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${
                  s.unlocked
                    ? "border-amber-500/40 bg-amber-500/15 text-amber-600 dark:text-amber-300"
                    : "border-border bg-muted/40 text-muted-foreground"
                }`}
              >
                <CheckCircle2 className={`w-3.5 h-3.5 ${s.unlocked ? "text-amber-500" : "opacity-40"}`} />
                <span>{s.badgeName}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
