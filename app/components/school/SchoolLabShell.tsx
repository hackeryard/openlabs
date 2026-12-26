"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  FlaskConical,
  BookOpen,
  ClipboardCheck,
  Lightbulb,
  CheckCircle2,
  XCircle,
  Sparkles,
  Award,
  ArrowLeft,
  ShieldAlert,
  GraduationCap,
  Clock,
  RotateCcw,
  FileText,
  Printer,
  Copy,
  Check,
  MessageSquareQuote,
  Compass,
  BookmarkCheck,
  Download,
  Send,
  Loader2,
} from "lucide-react";
import { useChat } from "@/app/components/ChatContext";
import { useLab } from "@/app/hooks/useXP";
import { useAuth } from "@/components/AuthProvider";
import { hasActiveSubscription } from "@/app/lib/subscriptionPlans";
import { downloadPracticalPdf } from "@/app/lib/practicalPdf";
import DailyChallengeCard from "@/app/components/DailyChallengeCard";

export type SchoolClassLevel = 6 | 7 | 8 | 9 | 10 | 11 | 12;
export type SchoolSubjectKey = "physics" | "chemistry" | "biology" | "mathematics";

export interface ClassAdaptedQuizItem {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ClassAdaptedContent {
  focusSummary: string;
  objectives: string[];
  procedureSteps: string[];
  explanation: string;
  realWorldApps: string[];
  formulas?: string[];
  quiz: ClassAdaptedQuizItem[];
}

export interface SchoolLabShellProps {
  labId: string;
  title: string;
  subject: SchoolSubjectKey;
  type: "simulation" | "exploration";
  topic: string;
  supportedClasses: SchoolClassLevel[];
  defaultClass: SchoolClassLevel;
  estimatedMinutes?: number;
  materials?: string[];
  variables?: {
    independent: string;
    dependent: string;
    controlled: string;
  };
  safetyNote?: string;
  challengeParams?: Record<string, number | string | boolean | undefined>;
  classContent: Partial<Record<SchoolClassLevel, ClassAdaptedContent>>;
  onReset?: () => void;
  children: (ctx: {
    activeClass: SchoolClassLevel;
    markCompleted: () => void;
  }) => React.ReactNode;
}

const SUBJECT_STYLES: Record<
  SchoolSubjectKey,
  { label: string; badge: string; hubHref: string }
> = {
  physics: {
    label: "Physics",
    badge: "bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/25",
    hubHref: "/physics",
  },
  chemistry: {
    label: "Chemistry",
    badge: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
    hubHref: "/chemistry",
  },
  biology: {
    label: "Biology",
    badge: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25",
    hubHref: "/biology",
  },
  mathematics: {
    label: "Mathematics",
    badge: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25",
    hubHref: "/mathematics",
  },
};

export default function SchoolLabShell({
  labId,
  title,
  subject,
  type,
  topic,
  supportedClasses,
  defaultClass,
  estimatedMinutes = 15,
  materials = [],
  variables,
  safetyNote,
  challengeParams = {},
  classContent,
  onReset,
  children,
}: SchoolLabShellProps) {
  const searchParams = useSearchParams();
  const requestedClassParam = Number(searchParams?.get("class"));
  const initialClass = supportedClasses.includes(requestedClassParam as SchoolClassLevel)
    ? (requestedClassParam as SchoolClassLevel)
    : defaultClass;

  const { user } = useAuth();
  const isScholarPro =
    hasActiveSubscription(user) ||
    user?.role === "admin" ||
    user?.role === "moderator";

  const [activeClass, setActiveClass] = useState<SchoolClassLevel>(initialClass);
  const [activeTab, setActiveTab] = useState<"lab" | "procedure" | "quiz" | "theory" | "journal">("lab");
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [revealedViva, setRevealedViva] = useState<Record<number, boolean>>({});
  const [journalObservations, setJournalObservations] = useState("");
  const [journalConclusion, setJournalConclusion] = useState("");
  const [studentRollName, setStudentRollName] = useState("");
  const [journalCopied, setJournalCopied] = useState(false);
  const [submittingAssignment, setSubmittingAssignment] = useState(false);
  const [assignmentSubmitMsg, setAssignmentSubmitMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const assignmentNote = searchParams?.get("assignment")?.trim() || "";
  const assignmentCode = searchParams?.get("assignmentCode")?.trim().toUpperCase() || "";
  const foundationClass: SchoolClassLevel | null =
    activeClass >= 11 ? 9 : activeClass >= 8 ? 6 : null;

  const { experimentData, setExperimentData } = useChat();
  const { completeExperiment, xpResult } = useLab(
    labId,
    subject,
    type
  );

  useEffect(() => {
    if (supportedClasses.includes(requestedClassParam as SchoolClassLevel)) {
      setActiveClass(requestedClassParam as SchoolClassLevel);
      setSelectedAnswers({});
      setQuizSubmitted(false);
    }
  }, [requestedClassParam, supportedClasses]);

  const adapted = useMemo<ClassAdaptedContent>(() => {
    if (classContent[activeClass]) return classContent[activeClass]!;
    for (const c of supportedClasses) {
      if (classContent[c]) return classContent[c]!;
    }
    return {
      focusSummary: title,
      objectives: [],
      procedureSteps: [],
      explanation: title,
      realWorldApps: [],
      quiz: [],
    };
  }, [activeClass, classContent, supportedClasses, title]);

  const vivaQuestions = useMemo(() => {
    return [
      {
        q: `State the primary scientific aim and principle verified in ${title} for Class ${activeClass}.`,
        a: adapted.focusSummary || adapted.explanation,
      },
      {
        q: variables
          ? `Identify the independent and dependent variables measured in this ${topic} experiment.`
          : `Which core experimental parameters govern ${topic}?`,
        a: variables
          ? `Independent variable: ${variables.independent}. Dependent variable: ${variables.dependent}. Controlled condition: ${variables.controlled}.`
          : adapted.objectives.slice(0, 2).join(" "),
      },
      {
        q:
          adapted.formulas && adapted.formulas.length > 0
            ? `State the governing mathematical relationship or equation used to validate readings.`
            : `Name one practical real-world application of ${topic}.`,
        a:
          adapted.formulas && adapted.formulas.length > 0
            ? `${adapted.formulas.join("  |  ")}. ${adapted.realWorldApps[0] || ""}`
            : adapted.realWorldApps.join("; ") || adapted.explanation,
      },
    ];
  }, [activeClass, adapted, title, topic, variables]);

  const quizScore = useMemo(() => {
    if (!adapted.quiz.length) return 0;
    return adapted.quiz.reduce((acc, q, idx) => {
      return acc + (selectedAnswers[idx] === q.correctIndex ? 1 : 0);
    }, 0);
  }, [adapted.quiz, selectedAnswers]);

  const handleCopyJournalReport = async () => {
    const paramLines = Object.entries(challengeParams)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => `  - ${k}: ${String(v)}`);
    const report = [
      `OPENLABS VIRTUAL PRACTICAL RECORD — CLASS ${activeClass} (${style.label.toUpperCase()})`,
      `Student / Roll: ${studentRollName || "OpenLabs Learner"}`,
      assignmentNote ? `Assignment: ${assignmentNote}` : null,
      `Experiment: ${title} (${topic})`,
      `Aim / Focus: ${adapted.focusSummary}`,
      materials.length ? `Apparatus / Virtual Tools: ${materials.join(", ")}` : null,
      variables ? `Variables: Independent=${variables.independent}; Dependent=${variables.dependent}; Controlled=${variables.controlled}` : null,
      adapted.formulas?.length ? `Key Equations: ${adapted.formulas.join(" | ")}` : null,
      paramLines.length ? `Live Telemetry Snapshot:\n${paramLines.join("\n")}` : null,
      `Recorded Observations:\n${journalObservations || "(Student observations logged interactively in simulation)"}`,
      `Inference / Conclusion:\n${journalConclusion || adapted.explanation}`,
      `Assessment Quiz Score: ${quizSubmitted ? `${quizScore}/${adapted.quiz.length}` : "Not submitted yet"}`,
    ]
      .filter(Boolean)
      .join("\n\n");
    try {
      await navigator.clipboard.writeText(report);
      setJournalCopied(true);
      setTimeout(() => setJournalCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  useEffect(() => {
    const paramPairs = Object.entries(challengeParams)
      .filter(([, v]) => v !== undefined)
      .map(([k, v]) => `${k}=${String(v)}`)
      .join(", ");

    setExperimentData({
      title: `${title} (Class ${activeClass})`,
      theory: adapted.explanation,
      extraContext: `Subject: ${subject}, Class: ${activeClass}, Topic: ${topic}, Tab: ${activeTab}, Quiz: ${
        quizSubmitted ? `${quizScore}/${adapted.quiz.length}` : "not submitted"
      }, JournalWritten: ${Boolean(journalObservations.trim())}. Focus: ${adapted.focusSummary}${
        paramPairs ? `. LiveParams: ${paramPairs}` : ""
      }`,
    });
  }, [
    activeClass,
    activeTab,
    adapted,
    challengeParams,
    journalObservations,
    quizScore,
    quizSubmitted,
    setExperimentData,
    subject,
    title,
    topic,
  ]);

  const handleClassSwitch = (cls: SchoolClassLevel) => {
    setActiveClass(cls);
    setSelectedAnswers({});
    setQuizSubmitted(false);
  };

  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
    if (adapted.quiz.length > 0 && quizScore >= Math.ceil(adapted.quiz.length / 2)) {
      completeExperiment();
    }
  };

  const style = SUBJECT_STYLES[subject];

  const handleDownloadPracticalPdf = () => {
    const mergedTelemetry: Record<string, unknown> = {
      ...Object.fromEntries(
        Object.entries(challengeParams).filter(([, v]) => v !== undefined)
      ),
    };
    if (experimentData?.liveTelemetry) {
      mergedTelemetry["Live Simulation Telemetry"] = experimentData.liveTelemetry;
    }

    downloadPracticalPdf({
      labId,
      title,
      subject: style.label,
      classLevel: activeClass,
      studentName: user?.name || user?.username || studentRollName || "OpenLabs Learner",
      rollNumber: studentRollName,
      assignmentTitle: assignmentNote,
      assignmentCode,
      aim: adapted.focusSummary,
      theory: adapted.explanation,
      apparatus: materials,
      formulas: adapted.formulas,
      telemetry: mergedTelemetry,
      observations: journalObservations,
      conclusion: journalConclusion,
      quizScoreText: quizSubmitted
        ? `${quizScore}/${adapted.quiz.length}`
        : `0/${adapted.quiz.length} (not submitted)`,
      vivaQuestions,
      includeExaminerKeys: isScholarPro,
      isCleanPro: isScholarPro,
    });
  };

  const handleSubmitAssignment = async () => {
    if (!assignmentCode) return;
    setSubmittingAssignment(true);
    setAssignmentSubmitMsg(null);
    try {
      const telemetrySummary = [
        ...Object.entries(challengeParams)
          .filter(([, v]) => v !== undefined)
          .map(([k, v]) => `${k}=${String(v)}`),
        experimentData?.liveTelemetry ? `telemetry=${experimentData.liveTelemetry}` : "",
      ]
        .filter(Boolean)
        .join(" | ");

      const res = await fetch("/api/classes/assignments/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignmentCode,
          rollNumber: studentRollName || user?.username || "",
          observations: journalObservations,
          conclusion: journalConclusion,
          quizScore: quizSubmitted ? quizScore : null,
          quizTotal: adapted.quiz.length || null,
          telemetrySummary,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to submit practical report");
      }
      setAssignmentSubmitMsg({
        type: "ok",
        text: data.updated
          ? `Updated submission for ${data.assignmentTitle} (${assignmentCode})!`
          : `Submitted practical report & score to ${data.assignmentTitle} (${assignmentCode})!`,
      });
    } catch (err: any) {
      setAssignmentSubmitMsg({
        type: "err",
        text: err?.message || "Failed to submit practical assignment.",
      });
    } finally {
      setSubmittingAssignment(false);
    }
  };

  return (
    <div data-ol-school-shell="1" className="min-h-[calc(100vh-4rem)] bg-background text-foreground pb-14">
      {/* Top Studio Header Bar */}
      <div className="border-b border-border bg-card/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Link
                href={`/classes/class-${activeClass}/${subject}`}
                className="inline-flex items-center gap-1 text-muted-foreground hover:text-primary font-semibold transition"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Class {activeClass} {style.label}</span>
              </Link>
              <span className="text-muted-foreground/40">/</span>
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black border ${style.badge}`}>
                {style.label}
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-muted text-muted-foreground border border-border">
                <Clock className="w-3 h-3" />
                {estimatedMinutes} min
              </span>
              <span className="text-[11px] font-semibold text-muted-foreground">
                {topic}
              </span>
            </div>

            <h1 className="text-lg sm:text-xl font-black tracking-tight text-foreground">
              {title}
            </h1>
            <p className="text-xs text-muted-foreground max-w-3xl">
              {adapted.focusSummary}
            </p>
          </div>

          {/* Class Level Switcher + Actions */}
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {supportedClasses.length > 1 && (
              <div className="flex items-center gap-1 rounded-xl border border-border bg-muted/50 p-1">
                <span className="px-2 text-[10px] font-black uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                  <GraduationCap className="w-3 h-3 text-primary" />
                  Level
                </span>
                {supportedClasses.map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => handleClassSwitch(cls)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                      activeClass === cls
                        ? "bg-primary text-primary-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground hover:bg-accent"
                    }`}
                  >
                    Cl {cls}
                  </button>
                ))}
              </div>
            )}

            {onReset && (
              <button
                type="button"
                onClick={onReset}
                className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card hover:bg-accent px-3 py-1.5 text-xs font-bold text-foreground transition cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => completeExperiment()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1.5 text-xs font-bold shadow-xs transition cursor-pointer"
            >
              <Award className="w-3.5 h-3.5" />
              <span>{xpResult ? `+${xpResult.xpEarned} XP Earned` : "Complete Lab"}</span>
            </button>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto pb-2">
          {[
            { id: "lab", label: "Interactive Lab", icon: FlaskConical },
            { id: "procedure", label: "Procedure & Objectives", icon: BookOpen },
            { id: "quiz", label: `Assessment & Viva (${adapted.quiz.length})`, icon: ClipboardCheck },
            { id: "theory", label: "Scientific Explanation", icon: Lightbulb },
            { id: "journal", label: "Lab Journal / PDF", icon: FileText },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as any)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                  active
                    ? "bg-primary/10 text-primary border border-primary/25"
                    : "text-muted-foreground hover:text-foreground hover:bg-accent/60 border border-transparent"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 space-y-5">
        {assignmentNote && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-primary/35 bg-primary/10 px-4 py-2.5 text-xs text-foreground">
            <span className="flex items-center gap-2">
              <BookmarkCheck className="w-4 h-4 text-primary shrink-0" />
              <span>
                <strong>Assigned Practical:</strong> {assignmentNote}
              </span>
            </span>
            <button
              type="button"
              onClick={() => setActiveTab("journal")}
              className="rounded-lg bg-primary text-primary-foreground px-3 py-1 font-bold text-[11px] hover:bg-primary/90 transition cursor-pointer"
            >
              Open Practical Report
            </button>
          </div>
        )}

        {foundationClass && (
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-card/85 px-4 py-2 text-xs text-muted-foreground">
            <span className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>
                <strong>Prerequisite Check:</strong> Reviewing from an earlier grade? Refresh Class {foundationClass}{" "}
                {style.label} fundamentals before recording observations.
              </span>
            </span>
            <Link
              href={`/classes/class-${foundationClass}/${subject}`}
              className="font-bold text-primary hover:underline whitespace-nowrap"
            >
              Class {foundationClass} {style.label} Recap →
            </Link>
          </div>
        )}

        {safetyNote && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-2.5 text-xs text-foreground">
            <ShieldAlert className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <span>
              <strong>Virtual Lab Safety Note:</strong> {safetyNote}
            </span>
          </div>
        )}

        {activeTab === "lab" && (
          <div>{children({ activeClass, markCompleted: completeExperiment })}</div>
        )}

        {activeTab === "procedure" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 space-y-4">
              <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
                <h2 className="text-sm font-black uppercase tracking-wider text-primary flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>Class {activeClass} Learning Objectives</span>
                </h2>
                <ul className="space-y-2 text-xs sm:text-sm text-foreground/90">
                  {adapted.objectives.map((obj) => (
                    <li key={obj} className="flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                      <span>{obj}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {(materials.length > 0 || variables) && (
                <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
                  {materials.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                        Simulated Apparatus &amp; Tools
                      </h3>
                      <div className="flex flex-wrap gap-1.5">
                        {materials.map((m) => (
                          <span
                            key={m}
                            className="px-2.5 py-1 rounded-lg bg-muted border border-border text-xs font-semibold text-foreground"
                          >
                            {m}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {variables && (
                    <div className="space-y-2 pt-2 border-t border-border/60 text-xs">
                      <h3 className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                        Experimental Variables
                      </h3>
                      <p><strong>Independent:</strong> {variables.independent}</p>
                      <p><strong>Dependent:</strong> {variables.dependent}</p>
                      <p><strong>Controlled:</strong> {variables.controlled}</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-4">
              <h2 className="text-base font-black text-foreground">
                Step-by-Step Investigation Procedure (Class {activeClass})
              </h2>
              <ol className="space-y-3">
                {adapted.procedureSteps.map((step, i) => (
                  <li
                    key={step}
                    className="flex items-start gap-3 rounded-xl border border-border/70 bg-muted/35 p-3.5 text-xs sm:text-sm"
                  >
                    <span className="w-6 h-6 rounded-lg bg-primary text-primary-foreground font-black text-xs flex items-center justify-center shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-foreground/90 leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
              <button
                type="button"
                onClick={() => setActiveTab("lab")}
                className="inline-flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-4 py-2 text-xs font-bold hover:bg-primary/90 transition cursor-pointer"
              >
                <FlaskConical className="w-3.5 h-3.5" />
                <span>Return to Interactive Simulation</span>
              </button>
            </div>
          </div>
        )}

        {activeTab === "quiz" && (
          <div className="max-w-3xl mx-auto rounded-2xl border border-border bg-card p-5 sm:p-7 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2 className="text-base sm:text-lg font-black text-foreground">
                  Class {activeClass} Concept &amp; Observation Check
                </h2>
                <p className="text-xs text-muted-foreground">
                  Use measurements from the interactive lab to answer these questions.
                </p>
              </div>
              {quizSubmitted && (
                <span className="px-3 py-1 rounded-full text-xs font-black bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25">
                  Score: {quizScore} / {adapted.quiz.length}
                </span>
              )}
            </div>

            <div className="space-y-5">
              {adapted.quiz.map((q, qIdx) => {
                const chosen = selectedAnswers[qIdx];
                return (
                  <div
                    key={q.question}
                    className="rounded-xl border border-border/70 bg-muted/25 p-4 space-y-3"
                  >
                    <p className="text-xs sm:text-sm font-bold text-foreground">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {q.options.map((opt, optIdx) => {
                        const isSelected = chosen === optIdx;
                        const isRight = q.correctIndex === optIdx;
                        let cls =
                          "border-border bg-card text-foreground hover:border-primary/40";
                        if (quizSubmitted) {
                          if (isRight) {
                            cls =
                              "border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300";
                          } else if (isSelected) {
                            cls =
                              "border-rose-500/50 bg-rose-500/15 text-rose-700 dark:text-rose-300";
                          }
                        } else if (isSelected) {
                          cls = "border-primary bg-primary/10 text-primary";
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={quizSubmitted}
                            onClick={() =>
                              setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }))
                            }
                            className={`text-left px-3.5 py-2.5 rounded-xl border text-xs font-semibold transition flex items-center justify-between gap-2 cursor-pointer ${cls}`}
                          >
                            <span>{opt}</span>
                            {quizSubmitted && isRight && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                            )}
                            {quizSubmitted && isSelected && !isRight && (
                              <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    {quizSubmitted && (
                      <p className="text-xs text-muted-foreground bg-card/80 rounded-lg px-3 py-2 border border-border/60">
                        <strong>Explanation:</strong> {q.explanation}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {!quizSubmitted ? (
                <button
                  type="button"
                  onClick={handleSubmitQuiz}
                  className="rounded-xl bg-primary text-primary-foreground px-5 py-2.5 text-xs font-bold hover:bg-primary/90 transition cursor-pointer"
                >
                  Check Answers &amp; Record Progress
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAnswers({});
                    setQuizSubmitted(false);
                  }}
                  className="rounded-xl border border-border bg-muted/60 text-foreground px-4 py-2 text-xs font-bold hover:bg-accent transition cursor-pointer"
                >
                  Retake Quiz
                </button>
              )}
            </div>

            {/* CBSE / ICSE Board Viva Voce Practice */}
            <div className="pt-5 border-t border-border space-y-4">
              <div>
                <h3 className="text-sm sm:text-base font-black text-foreground flex items-center gap-2">
                  <MessageSquareQuote className="w-4 h-4 text-primary" />
                  <span>Board &amp; Oral Viva Voce Questions (Class {activeClass})</span>
                </h3>
                <p className="text-xs text-muted-foreground">
                  Practice answering practical examiner questions aloud before revealing model answers.
                </p>
              </div>
              <div className="space-y-3">
                {vivaQuestions.map((vq, idx) => {
                  const isUnlocked = idx === 0 || isScholarPro;
                  const open = !!revealedViva[idx] && isUnlocked;
                  return (
                    <div
                      key={vq.q}
                      className="rounded-xl border border-border/80 bg-muted/25 p-4 space-y-2"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <p className="text-xs sm:text-sm font-bold text-foreground">
                          Q{idx + 1}. {vq.q}
                        </p>
                        {isUnlocked ? (
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedViva((prev) => ({ ...prev, [idx]: !prev[idx] }))
                            }
                            className="text-xs font-bold text-primary hover:underline shrink-0 self-start sm:self-center cursor-pointer"
                          >
                            {open ? "Hide Examiner Answer" : "Reveal Model Answer"}
                          </button>
                        ) : (
                          <Link
                            href="/pricing"
                            className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:bg-amber-500/25 transition shrink-0 self-start sm:self-center"
                          >
                            Scholar Pass Key &rarr;
                          </Link>
                        )}
                      </div>
                      {open && (
                        <p className="text-xs text-muted-foreground bg-card/85 rounded-lg p-3 border border-border/60 leading-relaxed">
                          <strong className="text-foreground">Model Answer:</strong> {vq.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {activeTab === "theory" && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 rounded-2xl border border-border bg-card p-5 sm:p-6 space-y-4">
              <h2 className="text-base sm:text-lg font-black text-foreground">
                Scientific Principles &amp; Explanation (Class {activeClass})
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {adapted.explanation}
              </p>

              {adapted.formulas && adapted.formulas.length > 0 && (
                <div className="space-y-2 pt-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-primary">
                    Key Equations &amp; Relationships
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {adapted.formulas.map((f) => (
                      <code
                        key={f}
                        className="px-3 py-1.5 rounded-xl bg-muted border border-border font-mono text-xs font-bold text-foreground"
                      >
                        {f}
                      </code>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="lg:col-span-4 rounded-2xl border border-border bg-card p-5 space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-primary">
                Real-World Applications
              </h3>
              <ul className="space-y-2 text-xs text-muted-foreground">
                {adapted.realWorldApps.map((app) => (
                  <li key={app} className="flex items-start gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
                    <span>{app}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {activeTab === "journal" && (
          <div className="max-w-4xl mx-auto rounded-2xl border border-border bg-card p-5 sm:p-7 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2 className="text-base sm:text-lg font-black text-foreground flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  <span>Practical Lab Journal &amp; Printable Record (Class {activeClass})</span>
                </h2>
                <p className="text-xs text-muted-foreground">
                  Record your experimental observations and print/save a formatted CBSE/ICSE practical record PDF.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyJournalReport}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-muted/60 hover:bg-accent px-3.5 py-2 text-xs font-bold text-foreground transition cursor-pointer"
                >
                  {journalCopied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{journalCopied ? "Copied Report" : "Copy Report"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPracticalPdf}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-primary text-primary-foreground px-4 py-2 text-xs font-bold hover:bg-primary/90 transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{isScholarPro ? "Download Clean PDF" : "Download Practical PDF"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-muted/60 hover:bg-accent px-3.5 py-2 text-xs font-bold text-foreground transition cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
                {assignmentCode && (
                  <button
                    type="button"
                    disabled={submittingAssignment}
                    onClick={handleSubmitAssignment}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 text-xs font-bold transition cursor-pointer disabled:opacity-60"
                  >
                    {submittingAssignment ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" />
                    )}
                    <span>Submit to Class ({assignmentCode})</span>
                  </button>
                )}
                {assignmentSubmitMsg && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold flex items-center gap-2 ${
                  assignmentSubmitMsg.type === "ok"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                }`}
              >
                {assignmentSubmitMsg.type === "ok" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                )}
                <span>{assignmentSubmitMsg.text}</span>
              </div>
            )}
            {!isScholarPro && (
                  <Link
                    href="/pricing"
                    className="inline-flex items-center gap-1 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:bg-amber-500/20 transition"
                  >
                    Clean Unbranded PDF (Scholar Pass)
                  </Link>
                )}
              </div>
            </div>
            {assignmentSubmitMsg && (
              <div
                className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold flex items-center gap-2 ${
                  assignmentSubmitMsg.type === "ok"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                }`}
              >
                {assignmentSubmitMsg.type === "ok" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                ) : (
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                )}
                <span>{assignmentSubmitMsg.text}</span>
              </div>
            )}
            {!isScholarPro && (
              <div className="hidden print:block text-[10px] text-muted-foreground border-b border-border pb-2">
                Generated on OpenLabs Free Virtual Lab (www.openlabs.org.in) &mdash; Upgrade to Scholar Pass for unbranded practical records.
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                  Student Name / Roll Number
                </label>
                <input
                  type="text"
                  value={studentRollName}
                  onChange={(e) => setStudentRollName(e.target.value)}
                  placeholder="e.g. Aarav Sharma · Roll 14 (Class 10A)"
                  className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-xs sm:text-sm text-foreground"
                />
              </div>
              <div className="rounded-xl border border-border bg-muted/35 p-3 text-xs space-y-1">
                <div className="font-black uppercase tracking-wider text-muted-foreground text-[10px]">
                  Experiment &amp; Quiz Status
                </div>
                <div className="font-bold text-foreground">
                  {title} · {style.label} Class {activeClass}
                </div>
                <div className="text-muted-foreground">
                  Quiz Score: {quizSubmitted ? `${quizScore}/${adapted.quiz.length}` : "Complete Assessment tab to record score"}
                </div>
              </div>
            </div>

            {/* Structured Aim & Telemetry Summary */}
            <div className="rounded-2xl border border-border/80 bg-muted/25 p-4 space-y-3 text-xs">
              <div>
                <strong className="text-foreground">Aim / Objective:</strong>{" "}
                <span className="text-muted-foreground">{adapted.focusSummary}</span>
              </div>
              {materials.length > 0 && (
                <div>
                  <strong className="text-foreground">Virtual Apparatus:</strong>{" "}
                  <span className="text-muted-foreground">{materials.join(", ")}</span>
                </div>
              )}
              {Object.entries(challengeParams).some(([, v]) => v !== undefined) && (
                <div>
                  <strong className="text-foreground">Captured Live Simulation Parameters:</strong>
                  <div className="flex flex-wrap gap-2 mt-1.5">
                    {Object.entries(challengeParams)
                      .filter(([, v]) => v !== undefined)
                      .map(([k, v]) => (
                        <span
                          key={k}
                          className="rounded-lg border border-border bg-card px-2.5 py-1 font-mono text-[11px] font-semibold text-foreground"
                        >
                          {k}: {String(v)}
                        </span>
                      ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                  Observations &amp; Readings Table Notes
                </label>
                <textarea
                  rows={4}
                  value={journalObservations}
                  onChange={(e) => setJournalObservations(e.target.value)}
                  placeholder="Record 2–3 trials of measurements you tested in the simulation (inputs, observed output, calculated error)..."
                  className="w-full rounded-xl border border-border bg-background p-3.5 text-xs sm:text-sm text-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">
                  Result &amp; Scientific Conclusion
                </label>
                <textarea
                  rows={3}
                  value={journalConclusion}
                  onChange={(e) => setJournalConclusion(e.target.value)}
                  placeholder="Summarize how your experimental observations verified the governing principle or formula..."
                  className="w-full rounded-xl border border-border bg-background p-3.5 text-xs sm:text-sm text-foreground"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      <DailyChallengeCard labId={labId} currentParams={challengeParams} />
    </div>
  );
}
