"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Atom,
  Flame,
  Dna,
  Calculator,
  Binary,
  Search,
  Sparkles,
  Ticket,
  Crown,
  ArrowRight,
  FlaskConical,
  BookOpen,
  Play,
  Trophy,
  CheckCircle2,
  X,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useCurrency } from "./CurrencyProvider";
import { LABS, Lab } from "@/app/lib/labs";
import {
  DAILY_TRIAL_CARD_LIMIT,
  FREE_STARTER_LAB_IDS,
  getDailyTrialCardState,
  hasActiveSubscription,
  isFreeStarterLab,
  normalizeLabId,
} from "@/app/lib/subscriptionPlans";

type SubjectFilter =
  | "all"
  | "physics"
  | "chemistry"
  | "biology"
  | "mathematics"
  | "computerScience";

type AccessFilter = "all" | "starter" | "challenge";

interface SubjectMeta {
  id: Exclude<SubjectFilter, "all">;
  label: string;
  tagline: string;
  gradient: string;
  badge: string;
  icon: React.ElementType;
  hubPath: string;
}

const SUBJECT_META: SubjectMeta[] = [
  {
    id: "physics",
    label: "Physics",
    tagline: "Relativity, orbits, circuits, optics & wave mechanics",
    gradient: "from-blue-600 to-cyan-500",
    badge: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20",
    icon: Atom,
    hubPath: "/physics",
  },
  {
    id: "chemistry",
    label: "Chemistry",
    tagline: "Periodic table, bonding, titration & reaction kinetics",
    gradient: "from-emerald-600 to-teal-400",
    badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    icon: Flame,
    hubPath: "/chemistry",
  },
  {
    id: "biology",
    label: "Biology",
    tagline: "3D cells, cardiac cycle, genetics & enzyme kinetics",
    gradient: "from-rose-600 to-pink-500",
    badge: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
    icon: Dna,
    hubPath: "/biology",
  },
  {
    id: "mathematics",
    label: "Mathematics",
    tagline: "Graphing, calculus, linear algebra & 3D geometry",
    gradient: "from-amber-600 to-orange-500",
    badge: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    icon: Calculator,
    hubPath: "/mathematics",
  },
  {
    id: "computerScience",
    label: "Computer Science",
    tagline: "Code sandbox, sorting, DSA, networking, AI & logic gates",
    gradient: "from-purple-600 to-indigo-500",
    badge: "bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20",
    icon: Binary,
    hubPath: "/computer-science",
  },
];

const SUBJECT_BY_ID: Record<Lab["subject"], SubjectMeta> = SUBJECT_BY_ID_INIT();
function SUBJECT_BY_ID_INIT(): Record<Lab["subject"], SubjectMeta> {
  return {
    physics: SUBJECT_META[0],
    chemistry: SUBJECT_META[1],
    biology: SUBJECT_META[2],
    mathematics: SUBJECT_META[3],
    computerScience: SUBJECT_META[4],
  };
}

export default function ExploreLabsDirectory() {
  const { user } = useAuth();
  const { summary } = useCurrency();
  const [selectedSubject, setSelectedSubject] = useState<SubjectFilter>("all");
  const [accessFilter, setAccessFilter] = useState<AccessFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showAll, setShowAll] = useState(false);

  const isSubscribed = hasActiveSubscription(user);
  const dailyState = getDailyTrialCardState(user);
  const unlockedTodaySet = useMemo(
    () => new Set(dailyState.usedLabIds.map((id) => normalizeLabId(id))),
    [dailyState.usedLabIds]
  );

  const countsBySubject = useMemo(() => {
    const counts: Record<Lab["subject"], number> = {
      physics: 0,
      chemistry: 0,
      biology: 0,
      mathematics: 0,
      computerScience: 0,
    };
    for (const lab of LABS) {
      counts[lab.subject] += 1;
    }
    return counts;
  }, []);

  const filteredLabs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return LABS.filter((lab) => {
      if (selectedSubject !== "all" && lab.subject !== selectedSubject) return false;
      if (accessFilter === "starter" && !isFreeStarterLab(lab.id)) return false;
      if (accessFilter === "challenge" && !lab.challengeEnabled) return false;
      if (q) {
        const hay = `${lab.name} ${lab.description} ${lab.id} ${lab.subject} ${lab.type}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedSubject, accessFilter, searchQuery]);

  const defaultVisibleLimit = selectedSubject === "all" && !searchQuery.trim() && accessFilter === "all" ? 12 : 24;
  const visibleLabs = showAll ? filteredLabs : filteredLabs.slice(0, defaultVisibleLimit);
  const hasMore = filteredLabs.length > visibleLabs.length;

  const handleSubjectCardSelect = (subjectId: SubjectFilter) => {
    setSelectedSubject(subjectId);
    setShowAll(false);
    const dirEl = document.getElementById("labs-catalog-controls");
    if (dirEl) {
      dirEl.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  };

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* ─── SECTION HEADER + TRANSPARENT ACCESS EXPLAINER ─── */}
      <div className="space-y-5">
        <div className="text-center space-y-2.5 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-xs font-black uppercase tracking-widest text-primary">
            <FlaskConical size={13} />
            <span>Interactive Learning Suites &bull; {LABS.length} Simulations</span>
          </div>
          <h2
            id="labs-heading"
            className="text-2xl sm:text-4xl font-black text-foreground tracking-tight"
          >
            Explore All {LABS.length} Virtual Labs
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            Every simulation runs directly in your browser with interactive controls, real-time physics/math plots, structured theory guides, and XP challenges. Search below, filter by subject, or try an always-free Starter Lab immediately.
          </p>
        </div>

        {/* Access Model Banner (Crystal clear for students & reviewers) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            type="button"
            onClick={() => {
              setAccessFilter(accessFilter === "starter" ? "all" : "starter");
              setShowAll(true);
            }}
            className={`text-left rounded-2xl border p-4 transition-all flex items-start gap-3 cursor-pointer ${
              accessFilter === "starter"
                ? "border-emerald-500 bg-emerald-500/10 ring-1 ring-emerald-500/30"
                : "border-emerald-500/25 bg-card hover:border-emerald-500/50"
            }`}
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div className="space-y-0.5">
              <div className="text-xs font-black text-foreground flex items-center gap-1.5">
                <span>{FREE_STARTER_LAB_IDS.length} Always-Free Starter Labs</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 text-[10px]">
                  {summary.zero} Forever
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground leading-snug">
                2 flagship labs in every subject — unlimited runs without using daily cards. Click to filter starters.
              </p>
            </div>
          </button>

          <div className="rounded-2xl border border-primary/25 bg-card p-4 flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/15 text-primary flex items-center justify-center shrink-0">
              <Ticket className="w-4 h-4" />
            </div>
            <div className="space-y-0.5">
              <div className="text-xs font-black text-foreground flex items-center gap-1.5">
                <span>{DAILY_TRIAL_CARD_LIMIT} Daily Lab Trial Cards</span>
                {user && !isSubscribed && (
                  <span className="px-1.5 py-0.5 rounded bg-primary/15 text-primary text-[10px]">
                    {dailyState.remainingCards}/{DAILY_TRIAL_CARD_LIMIT} Left Today
                  </span>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground leading-snug">
                Signed-in free users get 2 fresh cards every day (no rollover) to unlock any lab for that day.
              </p>
            </div>
          </div>

          <Link
            href="/pricing"
            className="rounded-2xl border border-amber-500/30 bg-card hover:border-amber-500/60 p-4 transition-all flex items-start gap-3 group"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
              <Crown className="w-4 h-4" />
            </div>
            <div className="space-y-0.5 flex-1">
              <div className="text-xs font-black text-foreground flex items-center justify-between gap-1.5">
                <span>
                  {isSubscribed ? "Scholar Pass Active" : "Scholar Pass Unlimited"}
                </span>
                <span className="px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 text-[10px] font-bold">
                  {isSubscribed ? "Active" : `From ${summary.intro}`}
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground leading-snug">
                Unlimited daily labs across all {LABS.length} simulations, 0 ads, 50 AI/day &amp; clean PDFs &rarr;
              </p>
            </div>
          </Link>
        </div>
      </div>

      {/* ─── 5 DISCIPLINE SUMMARY CARDS ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        {SUBJECT_META.map((subj) => {
          const Icon = subj.icon;
          const count = countsBySubject[subj.id];
          const isSelected = selectedSubject === subj.id;
          return (
            <div
              key={subj.id}
              className={`flex flex-col overflow-hidden rounded-2xl border bg-card shadow-xs transition-all duration-200 ${
                isSelected
                  ? "border-primary ring-2 ring-primary/20 shadow-md"
                  : "border-border hover:border-primary/40 hover:shadow-md"
              }`}
            >
              <button
                type="button"
                onClick={() => handleSubjectCardSelect(isSelected ? "all" : subj.id)}
                className={`bg-gradient-to-r ${subj.gradient} p-4 text-white text-left space-y-2.5 cursor-pointer`}
              >
                <div className="flex items-center justify-between">
                  <div className="bg-white/20 w-9 h-9 rounded-xl flex items-center justify-center backdrop-blur-md">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <span className="text-[11px] font-mono font-bold bg-black/25 px-2 py-0.5 rounded-md">
                    {count} Labs
                  </span>
                </div>
                <div>
                  <h3 className="text-base font-black tracking-tight">{subj.label}</h3>
                  <p className="text-[11px] text-white/85 leading-snug line-clamp-2 mt-0.5">
                    {subj.tagline}
                  </p>
                </div>
              </button>

              <div className="p-3 bg-card flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => handleSubjectCardSelect(isSelected ? "all" : subj.id)}
                  className="font-bold text-foreground hover:text-primary transition-colors cursor-pointer"
                >
                  {isSelected ? "Showing in catalog ✓" : `Filter ${count} labs`}
                </button>
                <Link
                  href={subj.hubPath}
                  className="font-bold text-primary hover:underline inline-flex items-center gap-1"
                >
                  <span>Subject Hub</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* ─── INTERACTIVE CATALOG SEARCH & FILTER BAR ─── */}
      <div
        id="labs-catalog-controls"
        className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs space-y-4"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Search Input */}
          <div className="relative flex-1 max-w-xl">
            <Search className="w-4 h-4 text-muted-foreground absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowAll(false);
              }}
              placeholder="Search all 116 labs by name or topic (e.g. Titration, Kepler, Sorting, DNA, Calculus)..."
              aria-label="Search virtual labs"
              className="w-full rounded-xl border border-border bg-muted/40 pl-10 pr-9 py-2.5 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Access Tier Quick Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: "all", label: `All Labs (${LABS.length})` },
              { id: "starter", label: `Free Starters (${FREE_STARTER_LAB_IDS.length})` },
              { id: "challenge", label: "XP Challenges" },
            ].map((pill) => (
              <button
                key={pill.id}
                type="button"
                onClick={() => {
                  setAccessFilter(pill.id as AccessFilter);
                  setShowAll(false);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  accessFilter === pill.id
                    ? "bg-primary text-primary-foreground border-primary shadow-xs"
                    : "bg-muted/40 text-muted-foreground border-border hover:text-foreground"
                }`}
              >
                {pill.label}
              </button>
            ))}
          </div>
        </div>

        {/* Subject Tabs */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-border/60">
          <button
            type="button"
            onClick={() => {
              setSelectedSubject("all");
              setShowAll(false);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
              selectedSubject === "all"
                ? "bg-foreground text-background border-foreground"
                : "bg-muted/30 text-muted-foreground border-border hover:text-foreground"
            }`}
          >
            All Disciplines ({LABS.length})
          </button>

          {SUBJECT_META.map((subj) => (
            <button
              key={subj.id}
              type="button"
              onClick={() => {
                setSelectedSubject(subj.id);
                setShowAll(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                selectedSubject === subj.id
                  ? "bg-foreground text-background border-foreground"
                  : "bg-muted/30 text-muted-foreground border-border hover:text-foreground"
              }`}
            >
              {subj.label} ({countsBySubject[subj.id]})
            </button>
          ))}

          <span className="ml-auto text-[11px] font-semibold text-muted-foreground">
            Showing {visibleLabs.length} of {filteredLabs.length} labs
          </span>
        </div>
      </div>

      {/* ─── LAB CARDS GRID ─── */}
      {filteredLabs.length === 0 ? (
        <div className="rounded-2xl border border-border bg-card p-10 text-center space-y-3">
          <p className="text-sm font-bold text-foreground">No Labs Match Your Filter</p>
          <p className="text-xs text-muted-foreground">
            Try clearing your search query or switching back to All Disciplines.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedSubject("all");
              setAccessFilter("all");
              setSearchQuery("");
            }}
            className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {visibleLabs.map((lab) => {
              const subjMeta = SUBJECT_BY_ID[lab.subject];
              const isStarter = isFreeStarterLab(lab.id);
              const isUnlockedToday = unlockedTodaySet.has(normalizeLabId(lab.id));

              return (
                <article
                  key={lab.id}
                  className="rounded-2xl border border-border bg-card p-5 shadow-xs hover:border-primary/40 hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold border ${subjMeta.badge}`}
                      >
                        {subjMeta.label}
                      </span>

                      {isStarter ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 px-2.5 py-0.5 text-[10px] font-black">
                          <Sparkles className="w-3 h-3" />
                          <span>Free Starter</span>
                        </span>
                      ) : isSubscribed ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25 px-2.5 py-0.5 text-[10px] font-bold">
                          <Crown className="w-3 h-3" />
                          <span>Scholar Unlimited</span>
                        </span>
                      ) : isUnlockedToday ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 px-2.5 py-0.5 text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Unlocked Today</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary border border-primary/20 px-2.5 py-0.5 text-[10px] font-bold">
                          <Ticket className="w-3 h-3" />
                          <span>Daily Card / Scholar</span>
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-sm sm:text-base font-black text-foreground leading-snug">
                        {lab.name}
                      </h3>
                      <p className="mt-1 text-xs text-muted-foreground leading-relaxed line-clamp-2">
                        {lab.description}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground font-semibold">
                      <span className="px-2 py-0.5 rounded-md bg-muted border border-border/60 capitalize">
                        {lab.type}
                      </span>
                      {lab.challengeEnabled && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                          <Trophy className="w-2.5 h-2.5" />
                          <span>XP Challenge</span>
                        </span>
                      )}
                      {lab.challengeParams?.slice(0, 2).map((param) => (
                        <span
                          key={param}
                          className="px-2 py-0.5 rounded-md bg-muted/60 border border-border/50 font-mono"
                        >
                          {param}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-border/60 flex items-center gap-2">
                    <Link
                      href={`/labs/${lab.id}`}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 px-3 py-2 text-xs font-bold transition shadow-xs"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Launch Lab</span>
                    </Link>
                    <Link
                      href={`/${lab.id}`}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border bg-muted/40 hover:bg-accent px-3 py-2 text-xs font-bold text-foreground transition"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-muted-foreground" />
                      <span>Theory</span>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {hasMore && (
              <button
                type="button"
                onClick={() => setShowAll(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-card hover:bg-accent border border-border px-6 py-3 text-xs sm:text-sm font-black text-foreground shadow-xs transition cursor-pointer"
              >
                <span>Show All {filteredLabs.length} Virtual Labs</span>
                <ArrowRight className="w-4 h-4 text-primary" />
              </button>
            )}
            {showAll && filteredLabs.length > defaultVisibleLimit && (
              <button
                type="button"
                onClick={() => setShowAll(false)}
                className="inline-flex items-center gap-2 rounded-xl border border-border bg-muted/40 hover:bg-accent px-5 py-2.5 text-xs font-bold text-muted-foreground hover:text-foreground transition cursor-pointer"
              >
                <span>Show Compact View</span>
              </button>
            )}
            <Link
              href="/pricing"
              className="inline-flex items-center gap-2 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 px-5 py-3 text-xs sm:text-sm font-bold text-amber-600 dark:text-amber-400 transition"
            >
              <Crown className="w-4 h-4" />
              <span>Compare Free Tier &amp; Scholar Pass Plans</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
