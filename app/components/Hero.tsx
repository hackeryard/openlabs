import React from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Beaker,
  Atom,
  Dna,
  Binary,
  Calculator,
  ArrowRight,
  Sparkles,
  Award,
  Globe,
  Zap,
  Flame,
  CheckCircle2,
} from "lucide-react";
import ExploreLabsDirectory from "@/app/components/ExploreLabsDirectory";

const quickSubjects = [
  { label: "Physics (23)", path: "/physics", bg: "bg-blue-600 hover:bg-blue-500" },
  { label: "Chemistry (14)", path: "/chemistry", bg: "bg-emerald-600 hover:bg-emerald-500" },
  { label: "Biology (19)", path: "/biology", bg: "bg-rose-600 hover:bg-rose-500" },
  { label: "Mathematics (16)", path: "/mathematics", bg: "bg-amber-600 hover:bg-amber-500" },
  { label: "Computer Science (44)", path: "/computer-science", bg: "bg-purple-600 hover:bg-purple-500" },
];

export default function Hero() {
  return (
    <div className="w-full">
      {/* -------- Hero Section -------- */}
      <section
        className="relative px-4 sm:px-6 lg:px-8 pt-8 pb-16 md:pt-14 md:pb-20 overflow-hidden border-b border-border bg-gradient-to-b from-card via-background to-background"
        aria-labelledby="hero-heading"
      >
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_var(--tw-gradient-stops))] from-primary/15 via-transparent to-transparent pointer-events-none" />
        <div className="absolute left-1/2 top-1/4 h-[400px] w-[800px] -translate-x-1/2 rounded-[100%] bg-primary/10 blur-[130px] pointer-events-none" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center relative z-10">
          {/* Left Content (7 Cols) */}
          <div className="text-center lg:text-left order-2 lg:order-1 lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-primary/30 bg-primary/10 text-primary text-xs font-black uppercase tracking-widest shadow-xs">
              <Sparkles size={13} className="text-primary" />
              <span>116+ Interactive STEM Labs &bull; Free Starters &amp; Daily Cards</span>
            </div>

            <h1
              id="hero-heading"
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black tracking-tight text-foreground leading-[1.12]"
            >
              Experience Science <br />
              <span className="bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400 bg-clip-text text-transparent">
                Anywhere, Anytime.
              </span>
            </h1>

            <p className="text-base sm:text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
              Ditch the static textbooks. Explore 116+ high-fidelity, in-browser STEM virtual labs across Physics, Chemistry, Biology, Mathematics, and Computer Science — start with free Starter Labs &amp; 2 Daily Lab Cards with zero installation.
            </p>

            {/* Quick Access Subject Buttons */}
            <div className="pt-2 space-y-3">
              <div className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                Quick Jump by Discipline:
              </div>
              <nav
                className="flex flex-wrap justify-center lg:justify-start gap-2 sm:gap-2.5"
                aria-label="Quick Access Labs"
              >
                {quickSubjects.map((btn) => (
                  <Link
                    key={btn.label}
                    href={btn.path}
                    className={`${btn.bg} text-white px-4 py-2 rounded-xl font-bold text-xs sm:text-sm shadow-sm transition-all hover:scale-105 active:scale-95`}
                  >
                    {btn.label}
                  </Link>
                ))}
              </nav>
            </div>

            {/* Secondary Action CTAs */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-2">
              <Link
                href="/#labs"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-xs sm:text-sm shadow-md hover:bg-primary/90 transition-all hover:scale-[1.02]"
              >
                <Beaker size={16} />
                <span>Explore All 116 Labs</span>
              </Link>
              <Link
                href="/classes"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 text-white font-bold text-xs sm:text-sm shadow-md hover:bg-emerald-500 transition-all hover:scale-[1.02]"
              >
                <Sparkles size={16} />
                <span>School Curriculum (Classes 6–12)</span>
              </Link>
              <Link
                href="/leaderboard"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-border bg-card hover:bg-accent text-foreground font-bold text-xs sm:text-sm transition-all hover:scale-[1.02]"
              >
                <Award size={16} className="text-amber-500" />
                <span>Global XP Leaderboard</span>
              </Link>
            </div>
          </div>

          {/* Right Hero Illustration (5 Cols) */}
          <div className="order-1 lg:order-2 lg:col-span-5 flex justify-center items-center relative">
            <div className="absolute w-72 h-72 bg-primary/20 blur-3xl rounded-full pointer-events-none" />

            <div className="relative z-10 w-full max-w-[280px] sm:max-w-[380px] lg:max-w-full">
              <Image
                src="/images/scientist.png"
                width={550}
                height={550}
                alt="3D Illustration of a scientist interacting with virtual laboratory instruments"
                className="w-full h-auto drop-shadow-2xl animate-in fade-in zoom-in duration-700"
                priority
                sizes="(max-width: 640px) 280px, (max-width: 1024px) 380px, 50vw"
              />
            </div>
          </div>
        </div>
      </section>

      {/* -------- Lab Grid Section (Full Interactive Directory) -------- */}
      <section id="labs" className="scroll-mt-16 px-4 sm:px-6 lg:px-8 py-12 sm:py-16 bg-background" aria-labelledby="labs-heading">
        <div className="max-w-7xl mx-auto">
          <ExploreLabsDirectory />
        </div>
      </section>
    </div>
  );
}
