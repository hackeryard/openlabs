"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Atom,
  FlaskConical,
  Dna,
  Calculator,
  Binary,
  Search,
  ArrowRight,
  Play,
  BookOpen,
  GraduationCap,
  Clock,
  Layers,
  Share2,
} from "lucide-react";
import {
  SCHOOL_CLASS_NUMBERS,
  SCHOOL_CURRICULUM,
  SCHOOL_SUBJECT_IDS,
  SchoolClassNumber,
  SchoolSubjectId,
  getAllCurriculumLabEntries,
  getClassLabCounts,
} from "@/app/lib/schoolCurriculum";
import GradeMasteryAndProgress from "@/app/components/school/GradeMasteryAndProgress";

const SUBJECT_META: Record<
  SchoolSubjectId,
  {
    label: string;
    shortLabel: string;
    icon: React.ElementType;
    badge: string;
    cardHover: string;
  }
> = {
  physics: {
    label: "Physics",
    shortLabel: "Physics",
    icon: Atom,
    badge: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    cardHover: "hover:border-blue-500/40",
  },
  chemistry: {
    label: "Chemistry",
    shortLabel: "Chemistry",
    icon: FlaskConical,
    badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    cardHover: "hover:border-emerald-500/40",
  },
  biology: {
    label: "Biology",
    shortLabel: "Biology",
    icon: Dna,
    badge: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
    cardHover: "hover:border-rose-500/40",
  },
  mathematics: {
    label: "Mathematics",
    shortLabel: "Maths",
    icon: Calculator,
    badge: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    cardHover: "hover:border-amber-500/40",
  },
  "computer-science": {
    label: "Computer Science",
    shortLabel: "CS / AI",
    icon: Binary,
    badge: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
    cardHover: "hover:border-purple-500/40",
  },
};

type BoardFilter = "all" | "middle" | "boards" | "competitive";

export default function SchoolClassesExplorer() {
  const [selectedClass, setSelectedClass] = useState<SchoolClassNumber | "all">("all");
  const [selectedSubject, setSelectedSubject] = useState<SchoolSubjectId | "all">("all");
  const [boardFilter, setBoardFilter] = useState<BoardFilter>("all");
  const [query, setQuery] = useState("");

  const allEntries = useMemo(() => getAllCurriculumLabEntries(), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allEntries.filter((item) => {
      if (selectedClass !== "all" && item.classNumber !== selectedClass) return false;
      if (selectedSubject !== "all" && item.subject !== selectedSubject) return false;
      if (boardFilter === "middle" && item.classNumber > 8) return false;
      if (boardFilter === "boards" && (item.classNumber < 9 || item.classNumber > 12)) return false;
      if (boardFilter === "competitive" && item.classNumber < 11) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.module.toLowerCase().includes(q) ||
        item.classFocus.toLowerCase().includes(q) ||
        item.topics.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [allEntries, boardFilter, query, selectedClass, selectedSubject]);

  return (
    <div className="space-y-12">
      {/* Compact Classroom Assignment & Mastery Tools Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8">
          <GradeMasteryAndProgress compact />
        </div>
        <div className="lg:col-span-4 rounded-2xl border border-primary/25 bg-card p-5 flex flex-col justify-between space-y-3 shadow-xs">
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-primary">
              <Share2 className="w-3.5 h-3.5" />
              For Teachers &amp; Schools
            </span>
            <h2 className="text-base font-black text-foreground">
              Assign Any Lab to Your Class
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Generate class-tagged assignment links or iframe embeds with custom practical instructions for Class 6–12 sections.
            </p>
          </div>
          <Link
            href="/classes/assign"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground px-4 py-2 text-xs font-bold hover:bg-primary/90 transition"
          >
            <span>Open Teacher Assignment Builder</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Class Selector Cards (Classes 6-12) */}
      <section aria-labelledby="select-class-heading" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 id="select-class-heading" className="text-xl sm:text-2xl font-black text-foreground">
              Select Your Class (6–12)
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Jump directly to your grade&apos;s Physics, Chemistry, Biology, and Mathematics curriculum.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SCHOOL_CLASS_NUMBERS.map((clsNum) => {
            const cls = SCHOOL_CURRICULUM[clsNum];
            const counts = getClassLabCounts(clsNum);
            return (
              <div
                key={cls.slug}
                className="rounded-2xl border border-border bg-card p-5 shadow-xs hover:border-primary/40 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-primary border border-primary/20">
                      <GraduationCap className="w-3 h-3" />
                      {cls.stage}
                    </span>
                    <span className="text-[11px] font-bold text-muted-foreground">
                      {counts.totalMappings} Labs
                    </span>
                  </div>

                  <Link href={`/classes/${cls.slug}`} className="block group">
                    <h3 className="text-lg font-black text-foreground group-hover:text-primary transition-colors">
                      {cls.label}
                    </h3>
                  </Link>
                  <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                    {cls.tagline}
                  </p>
                </div>

                <div className="space-y-3 pt-2 border-t border-border/60">
                  <div className="grid grid-cols-2 gap-1.5">
                    {SCHOOL_SUBJECT_IDS.map((subj) => {
                      const meta = SUBJECT_META[subj];
                      const Icon = meta.icon;
                      return (
                        <Link
                          key={subj}
                          href={`/classes/${cls.slug}/${subj}`}
                          className={`flex items-center justify-between gap-1 rounded-lg border border-border/70 bg-muted/40 px-2.5 py-1.5 text-[11px] font-bold text-foreground hover:bg-accent transition ${meta.cardHover}`}
                        >
                          <span className="flex items-center gap-1 truncate">
                            <Icon className="w-3 h-3 shrink-0 text-primary" />
                            <span className="truncate">{meta.label}</span>
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {counts.bySubject[subj]}
                          </span>
                        </Link>
                      );
                    })}
                  </div>

                  <Link
                    href={`/classes/${cls.slug}`}
                    className="inline-flex items-center justify-center gap-1.5 w-full rounded-xl bg-primary/10 hover:bg-primary hover:text-primary-foreground text-primary py-2 text-xs font-bold transition"
                  >
                    <span>Explore {cls.label}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Interactive Cross-Class Lab Finder */}
      <section aria-labelledby="lab-finder-heading" className="rounded-3xl border border-border bg-card/95 p-5 sm:p-7 space-y-6 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 id="lab-finder-heading" className="text-lg sm:text-xl font-black text-foreground flex items-center gap-2">
              <Layers className="w-5 h-5 text-primary" />
              <span>Interactive Curriculum Explorer ({filtered.length} Experiments)</span>
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Filter by class, subject, or topic keyword across all 7 school grades.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search topic (e.g. friction, pH, osmosis, nets)..."
              className="w-full rounded-xl border border-border bg-background pl-10 pr-3.5 py-2 text-xs font-medium text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>
        </div>

        {/* Filter Chips */}
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-wider text-muted-foreground mr-1">
              Exam / Board Track:
            </span>
            {[
              { id: "all", label: "All Curricula" },
              { id: "middle", label: "NCERT / ICSE Middle (6–8)" },
              { id: "boards", label: "CBSE / ICSE Boards (9–12)" },
              { id: "competitive", label: "JEE / NEET / AP Prep (11–12)" },
            ].map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBoardFilter(b.id as BoardFilter)}
                className={`px-3 py-1 rounded-xl text-[11px] font-bold border transition cursor-pointer ${
                  boardFilter === b.id
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-muted/40 text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedClass("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
              selectedClass === "all"
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-muted/50 text-muted-foreground border-border hover:text-foreground"
            }`}
          >
            All Classes
          </button>
          {SCHOOL_CLASS_NUMBERS.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => setSelectedClass(n)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                selectedClass === n
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-muted/50 text-muted-foreground border-border hover:text-foreground"
              }`}
            >
              Class {n}
            </button>
          ))}

          <span className="mx-1 text-border">|</span>

          <button
            type="button"
            onClick={() => setSelectedSubject("all")}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
              selectedSubject === "all"
                ? "bg-foreground text-background border-foreground"
                : "bg-muted/50 text-muted-foreground border-border hover:text-foreground"
            }`}
          >
            All Subjects
          </button>
          {SCHOOL_SUBJECT_IDS.map((subj) => {
            const meta = SUBJECT_META[subj];
            return (
              <button
                key={subj}
                type="button"
                onClick={() => setSelectedSubject(subj)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  selectedSubject === subj
                    ? "bg-foreground text-background border-foreground"
                    : "bg-muted/50 text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                {meta.label}
              </button>
            );
          })}
          </div>
        </div>

        {/* Results Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-12 text-xs sm:text-sm text-muted-foreground">
            No matching experiments found. Try clearing a filter or searching another keyword.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.slice(0, 36).map((item) => {
              const meta = SUBJECT_META[item.subject];
              const Icon = meta.icon;
              return (
                <div
                  key={`${item.classNumber}-${item.subject}-${item.labId}-${item.title}`}
                  className="rounded-2xl border border-border bg-background/70 p-4 flex flex-col justify-between space-y-3 hover:border-primary/40 transition"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[10px] font-black uppercase tracking-wider">
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 ${meta.badge}`}>
                        <Icon className="w-3 h-3" />
                        Class {item.classNumber} &bull; {meta.label}
                      </span>
                      <span className="text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {item.estimatedMinutes}m
                      </span>
                    </div>

                    <h3 className="text-sm font-black text-foreground leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
                      {item.classFocus}
                    </p>

                    <div className="flex flex-wrap gap-1 pt-1">
                      {item.topics.slice(0, 3).map((t) => (
                        <span
                          key={t}
                          className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-semibold text-muted-foreground"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-border/60">
                    <Link
                      href={item.simRoute}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground px-3 py-1.5 text-xs font-bold hover:bg-primary/90 transition"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>Launch Lab</span>
                    </Link>
                    <Link
                      href={item.landingRoute}
                      className="inline-flex items-center justify-center gap-1 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-bold text-foreground hover:bg-accent transition"
                    >
                      <BookOpen className="w-3 h-3" />
                      <span>Theory</span>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {filtered.length > 36 && (
          <p className="text-center text-xs text-muted-foreground">
            Showing 36 of {filtered.length} matching modules. Select a specific Class or Subject card above to browse every experiment in that grade.
          </p>
        )}
      </section>
    </div>
  );
}
