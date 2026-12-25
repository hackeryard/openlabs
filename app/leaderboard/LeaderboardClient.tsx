"use client";

import React, { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Trophy,
  Flame,
  Medal,
  Calculator,
  Binary,
  Atom,
  Dna,
  Sparkles,
  ArrowRight,
  Crown,
  ChevronRight,
  Search,
  FlaskConical,
  X,
  TrendingUp,
} from "lucide-react";

type Subject =
  | "all"
  | "physics"
  | "chemistry"
  | "biology"
  | "computerScience"
  | "mathematics";

interface LeaderboardUser {
  _id: string;
  username?: string;
  name?: string;
  avatar?: string;
  level?: number;
  xp?: number;
  streak?: number;
  subjectProgress?:
    | Array<{ subject: string; xp: number; level?: number }>
    | { subject: string; xp: number; level?: number };
}

const SUBJECTS: {
  id: Subject;
  label: string;
  shortLabel: string;
  icon: React.ElementType;
  accent: string;
  pillBg: string;
}[] = [
  {
    id: "all",
    label: "All Disciplines",
    shortLabel: "Overall",
    icon: Trophy,
    accent: "text-amber-500",
    pillBg: "bg-amber-500/10 border-amber-500/25 text-amber-600 dark:text-amber-400",
  },
  {
    id: "physics",
    label: "Physics",
    shortLabel: "Physics",
    icon: Atom,
    accent: "text-blue-500",
    pillBg: "bg-blue-500/10 border-blue-500/25 text-blue-600 dark:text-blue-400",
  },
  {
    id: "chemistry",
    label: "Chemistry",
    shortLabel: "Chemistry",
    icon: FlaskConical,
    accent: "text-emerald-500",
    pillBg: "bg-emerald-500/10 border-emerald-500/25 text-emerald-600 dark:text-emerald-400",
  },
  {
    id: "biology",
    label: "Biology",
    shortLabel: "Biology",
    icon: Dna,
    accent: "text-rose-500",
    pillBg: "bg-rose-500/10 border-rose-500/25 text-rose-600 dark:text-rose-400",
  },
  {
    id: "mathematics",
    label: "Mathematics",
    shortLabel: "Maths",
    icon: Calculator,
    accent: "text-amber-500",
    pillBg: "bg-amber-500/10 border-amber-500/25 text-amber-600 dark:text-amber-400",
  },
  {
    id: "computerScience",
    label: "Computer Science",
    shortLabel: "CS",
    icon: Binary,
    accent: "text-purple-500",
    pillBg: "bg-purple-500/10 border-purple-500/25 text-purple-600 dark:text-purple-400",
  },
];

function getRankTitle(xp: number): string {
  if (xp < 500) return "Junior Apprentice";
  if (xp < 1500) return "Research Assistant";
  if (xp < 3000) return "Lab Fellow";
  if (xp < 6000) return "Senior Investigator";
  return "Chief Scientist";
}

export default function LeaderboardClient() {
  const [activeTab, setActiveTab] = useState<Subject>("all");
  const [leaderboard, setLeaderboard] = useState<LeaderboardUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [myRank, setMyRank] = useState<{
    globalRank?: number;
    subjectRanks?: Record<string, number>;
  } | null>(null);
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.user) setCurrentUser(data.user);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!currentUser) return;
    fetch("/api/leaderboard/me")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setMyRank({
            globalRank: data.globalRank,
            subjectRanks: data.subjectRanks,
          });
        }
      })
      .catch(() => {});
  }, [currentUser]);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/leaderboard?subject=${activeTab}&limit=50`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) setLeaderboard(Array.isArray(data.users) ? data.users : []);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [activeTab]);

  const currentRankInfo =
    activeTab === "all" ? myRank?.globalRank : myRank?.subjectRanks?.[activeTab];
  const activeSubjectInfo =
    SUBJECTS.find((s) => s.id === activeTab) || SUBJECTS[0];

  const getUserDisplayXp = (u: LeaderboardUser | null | undefined): number => {
    if (!u) return 0;
    if (activeTab === "all") return u.xp || 0;
    if (Array.isArray(u.subjectProgress)) {
      const match = u.subjectProgress.find((s) => s.subject === activeTab);
      return match?.xp || 0;
    }
    if (u.subjectProgress?.subject === activeTab) {
      return u.subjectProgress.xp || 0;
    }
    return 0;
  };

  const getMySubjectXp = (): number => {
    if (!currentUser) return 0;
    return getUserDisplayXp(currentUser);
  };

  const rankedRows = useMemo(() => {
    return leaderboard.map((u, idx) => ({
      user: u,
      rank: idx + 1,
      displayXp: getUserDisplayXp(u),
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaderboard, activeTab]);

  const top1 = rankedRows[0];
  const top2 = rankedRows[1];
  const top3 = rankedRows[2];
  const topXpReference = Math.max(1, top1?.displayXp || 1);

  const showPodium =
    !loading && rankedRows.length >= 3 && searchQuery.trim() === "";

  const visibleTableRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base = showPodium ? rankedRows.slice(3) : rankedRows;
    if (!q) return base;
    return base.filter(({ user: u }) => {
      return (
        (u.name && u.name.toLowerCase().includes(q)) ||
        (u.username && u.username.toLowerCase().includes(q))
      );
    });
  }, [rankedRows, showPodium, searchQuery]);

  return (
    <main className="min-h-screen bg-background text-foreground pb-24 pt-6 sm:pt-8 selection:bg-primary/20 selection:text-primary relative overflow-hidden bg-[radial-gradient(hsl(var(--border))_1.5px,transparent_1.5px)] bg-[size:24px_24px]">
      {/* Subtle Ambient Glows */}
      <div className="absolute top-0 left-1/4 h-[360px] w-[360px] rounded-full bg-amber-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute top-1/4 right-1/5 h-[340px] w-[340px] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8 relative z-10">
        {/* ─── HERO HEADER ─── */}
        <header className="text-center space-y-3 pt-1">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-600 dark:text-amber-400 text-[11px] font-black uppercase tracking-wider shadow-xs">
            <Flame size={13} className="text-orange-500" />
            <span>Live Global &amp; Subject Rankings</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-foreground leading-[1.08]">
            STEM{" "}
            <span className="bg-gradient-to-r from-amber-500 via-orange-500 to-primary bg-clip-text text-transparent">
              Leaderboard
            </span>
          </h1>

          <p className="text-xs sm:text-sm text-muted-foreground font-medium max-w-xl mx-auto leading-relaxed">
            Compete with student scientists across 116+ simulations. Complete lab experiments, daily challenges, and quizzes to climb your discipline leaderboard.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <Link
              href="/#labs"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 text-xs font-bold shadow-xs transition"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Earn XP in Labs</span>
            </Link>
            <Link
              href="/tracks"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card/90 hover:bg-accent px-4 py-2 text-xs font-bold text-foreground transition"
            >
              <TrendingUp className="w-3.5 h-3.5 text-primary" />
              <span>Explore Guided Tracks</span>
            </Link>
          </div>
        </header>

        {/* ─── PERSONAL STANDING OR CTA CARD ─── */}
        {currentUser ? (
          <section
            aria-label="Your Leaderboard Standing"
            className="rounded-3xl border border-primary/25 bg-card/95 backdrop-blur-sm p-4 sm:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="relative w-12 h-12 rounded-2xl border-2 border-primary/40 overflow-hidden shrink-0 bg-muted shadow-xs">
                <Image
                  src={currentUser.avatar || "/images/avatars/avatar-01.png"}
                  alt={currentUser.name || "Your Avatar"}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm sm:text-base font-black text-foreground truncate">
                    {currentUser.name}
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-primary/10 text-primary border border-primary/20">
                    You
                  </span>
                </div>
                <p className="text-xs text-muted-foreground font-semibold flex flex-wrap items-center gap-1.5 mt-0.5">
                  <span className="text-primary font-bold">
                    @{currentUser.username || "set-username"}
                  </span>
                  <span className="opacity-40">&bull;</span>
                  <span>Lvl {currentUser.level || 1}</span>
                  <span className="opacity-40">&bull;</span>
                  <span>{getRankTitle(currentUser.xp || 0)}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-5 pt-2 sm:pt-0 border-t sm:border-t-0 border-border/60">
              <div className="text-left sm:text-right">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
                  {activeSubjectInfo.shortLabel} Rank
                </span>
                <span className="text-lg sm:text-xl font-black text-foreground">
                  {currentRankInfo ? `#${currentRankInfo}` : "Unranked"}
                </span>
              </div>

              <div className="text-right pl-4 border-l border-border">
                <span className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider block">
                  {activeSubjectInfo.shortLabel} XP
                </span>
                <span className="text-lg sm:text-xl font-black text-primary">
                  {getMySubjectXp().toLocaleString()}{" "}
                  <span className="text-xs font-semibold text-muted-foreground">XP</span>
                </span>
              </div>

              {!currentUser.username ? (
                <Link
                  href="/profile"
                  className="inline-flex items-center gap-1 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground hover:bg-primary/90 transition shrink-0"
                >
                  <span>Claim Handle</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              ) : (
                <Link
                  href="/profile"
                  className="hidden sm:inline-flex items-center gap-1 rounded-xl border border-border bg-muted/50 hover:bg-accent px-3 py-2 text-xs font-bold text-foreground transition shrink-0"
                >
                  <span>My Profile</span>
                </Link>
              )}
            </div>
          </section>
        ) : (
          <section
            aria-label="Join the Leaderboard"
            className="rounded-3xl border border-border bg-card/90 backdrop-blur-sm p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs"
          >
            <div className="space-y-0.5">
              <h2 className="text-xs sm:text-sm font-black text-foreground">
                Want to appear on the OpenLabs STEM Leaderboard?
              </h2>
              <p className="text-[11px] sm:text-xs text-muted-foreground">
                Sign in with a free student account, set your public researcher @handle, and earn XP from simulations &amp; quizzes.
              </p>
            </div>
            <Link
              href="/login?next=/leaderboard"
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 text-xs font-bold shadow-xs transition shrink-0"
            >
              <span>Sign In to Compete</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </section>
        )}

        {/* ─── SUBJECT FILTER TABS ─── */}
        <div
          role="tablist"
          aria-label="Filter leaderboard by STEM discipline"
          className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-card/90 border border-border overflow-x-auto no-scrollbar shadow-xs"
        >
          {SUBJECTS.map((sub) => {
            const Icon = sub.icon;
            const isActive = activeTab === sub.id;

            return (
              <button
                key={sub.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(sub.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                }`}
              >
                <Icon size={14} className={isActive ? "text-primary-foreground" : sub.accent} />
                <span>{sub.label}</span>
              </button>
            );
          })}
        </div>

        {/* ─── OLYMPIC PODIUM (TOP 3 CHAMPIONS) ─── */}
        {showPodium && top1 && top2 && top3 && (
          <section aria-label="Top 3 Scientists" className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end pt-2">
            {/* #2 Silver */}
            <Link
              href={`/profile/${top2.user.username || top2.user._id}`}
              className="order-2 sm:order-1 rounded-3xl border border-cyan-500/35 bg-gradient-to-b from-cyan-500/15 via-card to-card p-5 shadow-md flex flex-col items-center text-center hover:-translate-y-1 hover:border-cyan-500/60 transition-all group"
            >
              <div className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-cyan-600 dark:text-cyan-400 mb-3">
                <Medal size={13} />
                <span>#2 Silver</span>
              </div>

              <div className="relative mb-3">
                <div className="w-16 h-16 rounded-2xl border-2 border-cyan-400 overflow-hidden bg-muted relative shadow-sm ring-2 ring-cyan-400/25">
                  <Image
                    src={top2.user.avatar || "/images/avatars/avatar-02.png"}
                    alt={top2.user.name || "Second Place"}
                    fill
                    className="object-cover"
                  />
                </div>
                <span className="absolute -bottom-2 -right-1 w-6 h-6 rounded-full bg-cyan-500 text-white border-2 border-card flex items-center justify-center text-xs font-black">
                  2
                </span>
              </div>

              <h3 className="text-sm font-black text-foreground truncate w-full group-hover:text-cyan-500 transition-colors">
                {top2.user.name}
              </h3>
              <p className="text-[11px] text-muted-foreground font-semibold">
                @{top2.user.username || "scientist"} &bull; Lvl {top2.user.level || 1}
              </p>

              <div className="mt-3 flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-cyan-500 text-white text-xs font-black shadow-xs">
                  {top2.displayXp.toLocaleString()} XP
                </span>
                {(top2.user.streak || 0) > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-orange-500">
                    <Flame className="w-3 h-3" />
                    {top2.user.streak}d
                  </span>
                )}
              </div>
            </Link>

            {/* #1 Champion (Elevated) */}
            <Link
              href={`/profile/${top1.user.username || top1.user._id}`}
              className="order-1 sm:order-2 rounded-3xl border-2 border-amber-500 bg-gradient-to-b from-amber-500/25 via-amber-500/5 to-card p-6 sm:pb-8 shadow-xl shadow-amber-500/15 flex flex-col items-center text-center hover:-translate-y-1 transition-all group ring-4 ring-amber-500/15"
            >
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-[10px] font-black uppercase tracking-wider text-amber-500 mb-3">
                <Crown size={13} />
                <span>#1 Champion</span>
              </div>

              <div className="relative mb-3">
                <div className="w-20 h-20 rounded-2xl border-2 border-amber-500 overflow-hidden bg-muted relative shadow-md ring-4 ring-amber-500/25">
                  <Image
                    src={top1.user.avatar || "/images/avatars/avatar-01.png"}
                    alt={top1.user.name || "Champion"}
                    fill
                    className="object-cover"
                  />
                </div>
                <span className="absolute -bottom-2 -right-1 w-7 h-7 rounded-full bg-amber-500 text-white border-2 border-card flex items-center justify-center text-xs font-black shadow-md">
                  1
                </span>
              </div>

              <h3 className="text-base sm:text-lg font-black text-foreground truncate w-full group-hover:text-amber-500 transition-colors">
                {top1.user.name}
              </h3>
              <p className="text-xs text-muted-foreground font-semibold">
                @{top1.user.username || "scientist"} &bull; {getRankTitle(top1.displayXp)}
              </p>

              <div className="mt-3.5 flex items-center gap-2">
                <span className="px-4 py-1.5 rounded-full bg-amber-500 text-white font-black text-sm shadow-md">
                  {top1.displayXp.toLocaleString()} XP
                </span>
                {(top1.user.streak || 0) > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-xs font-bold text-orange-500">
                    <Flame className="w-3.5 h-3.5" />
                    {top1.user.streak}d
                  </span>
                )}
              </div>
            </Link>

            {/* #3 Bronze */}
            <Link
              href={`/profile/${top3.user.username || top3.user._id}`}
              className="order-3 rounded-3xl border border-orange-500/35 bg-gradient-to-b from-orange-500/15 via-card to-card p-5 shadow-md flex flex-col items-center text-center hover:-translate-y-1 hover:border-orange-500/60 transition-all group"
            >
              <div className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-orange-600 dark:text-orange-400 mb-3">
                <Medal size={13} />
                <span>#3 Bronze</span>
              </div>

              <div className="relative mb-3">
                <div className="w-16 h-16 rounded-2xl border-2 border-orange-500 overflow-hidden bg-muted relative shadow-sm ring-2 ring-orange-500/25">
                  <Image
                    src={top3.user.avatar || "/images/avatars/avatar-03.png"}
                    alt={top3.user.name || "Third Place"}
                    fill
                    className="object-cover"
                  />
                </div>
                <span className="absolute -bottom-2 -right-1 w-6 h-6 rounded-full bg-orange-500 text-white border-2 border-card flex items-center justify-center text-xs font-black">
                  3
                </span>
              </div>

              <h3 className="text-sm font-black text-foreground truncate w-full group-hover:text-orange-500 transition-colors">
                {top3.user.name}
              </h3>
              <p className="text-[11px] text-muted-foreground font-semibold">
                @{top3.user.username || "scientist"} &bull; Lvl {top3.user.level || 1}
              </p>

              <div className="mt-3 flex items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-orange-500 text-white text-xs font-black shadow-xs">
                  {top3.displayXp.toLocaleString()} XP
                </span>
                {(top3.user.streak || 0) > 0 && (
                  <span className="inline-flex items-center gap-0.5 text-[11px] font-bold text-orange-500">
                    <Flame className="w-3 h-3" />
                    {top3.user.streak}d
                  </span>
                )}
              </div>
            </Link>
          </section>
        )}

        {/* ─── FULL RANKINGS TABLE ─── */}
        <section
          aria-label="Full Leaderboard Rankings"
          className="rounded-3xl border border-border bg-card/95 backdrop-blur-sm shadow-sm overflow-hidden"
        >
          {/* Toolbar */}
          <div className="p-4 sm:p-5 border-b border-border flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Trophy size={16} className="text-primary" />
              <h2 className="text-xs sm:text-sm font-black uppercase tracking-wider text-foreground">
                {activeSubjectInfo.label} Rankings
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-muted text-[11px] font-bold text-muted-foreground">
                {leaderboard.length} Ranked
              </span>
            </div>

            <div className="relative w-full sm:w-72">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by name or @username..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search leaderboard researchers"
                className="w-full pl-8 pr-8 py-2 text-xs font-medium border border-border rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none bg-muted/30 text-foreground transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear leaderboard search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  <X size={14} />
                </button>
              )}
            </div>
          </div>

          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-2 text-muted-foreground">
              <div className="w-7 h-7 rounded-full border-2 border-primary border-t-transparent animate-spin" />
              <p className="text-xs font-bold uppercase tracking-wider">Loading rankings...</p>
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="py-16 text-center space-y-2.5 px-4">
              <Trophy size={32} className="mx-auto text-muted-foreground opacity-30" />
              <p className="text-sm font-bold text-foreground">No Ranked Scientists Yet</p>
              <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                Be the first to complete a simulation in {activeSubjectInfo.label} and claim #1!
              </p>
              <div className="pt-2">
                <Link
                  href="/#labs"
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-xs hover:bg-primary/90 transition-all"
                >
                  <span>Launch Simulation</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </div>
          ) : visibleTableRows.length === 0 ? (
            <div className="py-12 text-center space-y-2 px-4">
              <p className="text-sm font-bold text-foreground">
                No researcher matches &ldquo;{searchQuery}&rdquo;
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="px-4 py-1.5 rounded-xl bg-muted hover:bg-accent border border-border text-xs font-bold text-foreground cursor-pointer"
              >
                Clear Search
              </button>
            </div>
          ) : (
            <div className="divide-y divide-border/60">
              {visibleTableRows.map(({ user: u, rank, displayXp }) => {
                const isMe =
                  Boolean(currentUser) &&
                  (u._id === currentUser._id ||
                    u._id === currentUser.id ||
                    (Boolean(u.username) && u.username === currentUser.username));

                const pctOfTop = Math.min(
                  100,
                  Math.max(4, Math.round((displayXp / topXpReference) * 100))
                );

                let rankBadgeClass = "bg-muted text-muted-foreground font-bold";
                if (rank === 1) rankBadgeClass = "bg-amber-500 text-white font-black shadow-xs";
                else if (rank === 2) rankBadgeClass = "bg-cyan-500 text-white font-black shadow-xs";
                else if (rank === 3) rankBadgeClass = "bg-orange-500 text-white font-black shadow-xs";

                return (
                  <Link
                    key={u._id || rank}
                    href={`/profile/${u.username || u._id}`}
                    className={`p-3.5 sm:p-4 flex items-center justify-between gap-3 sm:gap-4 transition-colors ${
                      isMe ? "bg-primary/10 hover:bg-primary/15" : "hover:bg-muted/35"
                    }`}
                  >
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs shrink-0 ${rankBadgeClass}`}
                      >
                        #{rank}
                      </div>

                      <div className="w-10 h-10 rounded-xl bg-muted overflow-hidden border border-border shrink-0 relative">
                        <Image
                          src={u.avatar || "/images/avatars/avatar-01.png"}
                          alt={u.name || "Researcher"}
                          fill
                          className="object-cover"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-xs sm:text-sm text-foreground truncate">
                            {u.name || "Anonymous Researcher"}
                          </span>
                          {isMe && (
                            <span className="px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-primary text-primary-foreground shrink-0">
                              You
                            </span>
                          )}
                          {(u.streak || 0) > 0 && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-orange-500">
                              <Flame className="w-3 h-3" />
                              {u.streak}d
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-muted-foreground flex items-center gap-1.5 mt-0.5">
                          <span className="text-primary font-semibold">
                            @{u.username || "scientist"}
                          </span>
                          <span>&bull;</span>
                          <span>Lvl {u.level || 1}</span>
                          <span className="hidden sm:inline">&bull;</span>
                          <span className="hidden sm:inline">{getRankTitle(displayXp)}</span>
                        </p>
                      </div>
                    </div>

                    {/* Relative XP Bar + Total XP */}
                    <div className="shrink-0 flex items-center gap-3 sm:gap-4">
                      <div className="hidden md:block w-24 h-1.5 rounded-full bg-muted overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-primary to-amber-500"
                          style={{ width: `${pctOfTop}%` }}
                        />
                      </div>
                      <div className="text-right min-w-[72px]">
                        <span className="text-sm sm:text-base font-black text-foreground">
                          {displayXp.toLocaleString()}
                        </span>
                        <span className="text-[10px] font-bold text-muted-foreground uppercase pl-1">
                          XP
                        </span>
                      </div>
                      <ChevronRight
                        size={14}
                        className="text-muted-foreground opacity-40 hidden sm:inline-block"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
