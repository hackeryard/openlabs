"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  FileText,
  Download,
  X,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  BookmarkCheck,
  Copy,
  Check,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useChat } from "@/app/components/ChatContext";
import { getLabById } from "@/app/lib/labs";
import {
  extractLabIdFromPathname,
  hasActiveSubscription,
} from "@/app/lib/subscriptionPlans";
import { downloadPracticalPdf } from "@/app/lib/practicalPdf";

interface AssignmentMeta {
  code: string;
  title: string;
  dueNote?: string;
  teacherName?: string;
  classNumber?: number;
}

export default function LabPracticalDrawer() {
  const pathname = usePathname() || "";
  const searchParams = useSearchParams();
  const { user } = useAuth();
  const { experimentData } = useChat();

  const [hasSchoolShell, setHasSchoolShell] = useState(false);
  const [open, setOpen] = useState(false);
  const [rollNumber, setRollNumber] = useState("");
  const [observations, setObservations] = useState("");
  const [conclusion, setConclusion] = useState("");
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);
  const [assignmentMeta, setAssignmentMeta] = useState<AssignmentMeta | null>(null);

  const labId = extractLabIdFromPathname(pathname);
  const labMeta = labId ? getLabById(labId) : undefined;
  const labTitle =
    (experimentData?.path === pathname ? experimentData.title : "") ||
    labMeta?.name ||
    labId.split("/").pop() ||
    "Virtual Lab";
  const subjectLabel = labMeta?.subject || pathname.split("/")[2] || "STEM";
  const assignmentCode =
    searchParams?.get("assignmentCode")?.trim().toUpperCase() || "";
  const assignmentNote = searchParams?.get("assignment")?.trim() || "";
  const classLevelParam = searchParams?.get("class") || "";

  const isScholarPro =
    hasActiveSubscription(user) ||
    user?.role === "admin" ||
    user?.role === "moderator";

  // Yield cleanly when the active page already mounts SchoolLabShell
  useEffect(() => {
    if (typeof document === "undefined") return;
    const check = () =>
      setHasSchoolShell(Boolean(document.querySelector('[data-ol-school-shell="1"]')));
    check();
    const timer = window.setTimeout(check, 250);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  // Restore saved notes locally per lab
  useEffect(() => {
    if (!labId || typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(`ol_practical_${labId}`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (typeof parsed.rollNumber === "string") setRollNumber(parsed.rollNumber);
        if (typeof parsed.observations === "string") setObservations(parsed.observations);
        if (typeof parsed.conclusion === "string") setConclusion(parsed.conclusion);
      } else {
        setObservations("");
        setConclusion("");
      }
    } catch {
      // Ignore storage errors
    }
  }, [labId]);

  useEffect(() => {
    if (!labId || typeof window === "undefined") return;
    try {
      window.localStorage.setItem(
        `ol_practical_${labId}`,
        JSON.stringify({ rollNumber, observations, conclusion })
      );
    } catch {
      // Ignore storage errors
    }
  }, [conclusion, labId, observations, rollNumber]);

  // Load classroom assignment info if assignmentCode is present
  useEffect(() => {
    if (!assignmentCode || !user) return;
    let active = true;
    fetch(`/api/classes/assignments/submit?code=${encodeURIComponent(assignmentCode)}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.assignment) return;
        setAssignmentMeta(data.assignment);
        if (data.mySubmission) {
          if (data.mySubmission.rollNumber && !rollNumber) {
            setRollNumber(data.mySubmission.rollNumber);
          }
          if (data.mySubmission.observations && !observations) {
            setObservations(data.mySubmission.observations);
          }
          if (data.mySubmission.conclusion && !conclusion) {
            setConclusion(data.mySubmission.conclusion);
          }
          if (data.mySubmission.status === "reviewed") {
            setSubmitStatus({
              type: "ok",
              text: `Reviewed by teacher${
                data.mySubmission.teacherFeedback
                  ? `: "${data.mySubmission.teacherFeedback}"`
                  : ""
              }`,
            });
          }
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [assignmentCode, user]);

  if (!pathname.startsWith("/labs/") || hasSchoolShell) {
    return null;
  }

  const telemetryRaw =
    experimentData?.path === pathname
      ? [experimentData.liveTelemetry, experimentData.extraContext]
          .filter(Boolean)
          .join("\n")
      : "";

  let parsedTelemetry: Record<string, unknown> = {};
  if (experimentData?.path === pathname && experimentData.liveTelemetry) {
    try {
      const parsed = JSON.parse(experimentData.liveTelemetry);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        parsedTelemetry = parsed as Record<string, unknown>;
      } else {
        parsedTelemetry = { State: experimentData.liveTelemetry };
      }
    } catch {
      parsedTelemetry = { BenchReadings: experimentData.liveTelemetry };
    }
  } else if (experimentData?.path === pathname && experimentData.extraContext) {
    parsedTelemetry = { BenchState: experimentData.extraContext };
  }

  const handleDownloadPdf = () => {
    downloadPracticalPdf({
      labId,
      title: labTitle,
      subject: String(subjectLabel),
      classLevel: assignmentMeta?.classNumber || classLevelParam || undefined,
      studentName: user?.name || user?.username || rollNumber || "OpenLabs Student",
      rollNumber,
      assignmentTitle: assignmentMeta?.title || assignmentNote,
      assignmentCode,
      aim:
        labMeta?.description ||
        `Interactive investigation and verification for ${labTitle}.`,
      theory:
        (experimentData?.path === pathname ? experimentData.theory : "") ||
        labMeta?.description ||
        "",
      telemetry: parsedTelemetry,
      observations,
      conclusion,
      isCleanPro: isScholarPro,
      includeExaminerKeys: isScholarPro,
    });
  };

  const handleCopySummary = async () => {
    const lines = [
      `OPENLABS PRACTICAL RECORD — ${labTitle.toUpperCase()}`,
      `Student: ${user?.name || user?.username || "Student"}${
        rollNumber ? ` | Roll/Section: ${rollNumber}` : ""
      }`,
      assignmentCode ? `Assignment Code: ${assignmentCode}` : "",
      telemetryRaw ? `Live Bench Readings:\n${telemetryRaw}` : "",
      `Observations:\n${observations || "(recorded interactively)"}`,
      `Conclusion:\n${conclusion || "-"}`,
    ]
      .filter(Boolean)
      .join("\n\n");
    try {
      await navigator.clipboard.writeText(lines);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const handleSubmitAssignment = async () => {
    if (!assignmentCode) return;
    setSubmitting(true);
    setSubmitStatus(null);
    try {
      const res = await fetch("/api/classes/assignments/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assignmentCode,
          rollNumber,
          observations,
          conclusion,
          telemetrySummary: telemetryRaw.slice(0, 1800),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to submit practical report.");
      }
      setSubmitStatus({
        type: "ok",
        text: data.updated
          ? `Updated submission for ${data.assignmentTitle}!`
          : `Submitted report to ${data.assignmentTitle}!`,
      });
    } catch (err: any) {
      setSubmitStatus({
        type: "err",
        text: err?.message || "Submission failed.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      {/* Trigger Pill positioned neatly above OpenLabsAI FAB (no corner collisions) */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`fixed bottom-[4.75rem] right-4 sm:right-6 z-40 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-black shadow-lg backdrop-blur-md transition-all cursor-pointer ${
          assignmentCode
            ? "border-emerald-500/40 bg-emerald-600 text-white hover:bg-emerald-500"
            : "border-border bg-card/95 text-foreground hover:border-primary/50 hover:text-primary"
        }`}
      >
        <FileText className="w-3.5 h-3.5 shrink-0" />
        <span>{assignmentCode ? `Practical PDF & Submit (${assignmentCode})` : "Practical PDF"}</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-xs"
          onClick={() => setOpen(false)}
        >
          <aside
            aria-label="Practical Lab Report Drawer"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg h-full bg-card text-foreground border-l border-border shadow-2xl flex flex-col"
          >
            <div className="px-5 py-4 border-b border-border flex items-center justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-primary">
                  <Sparkles className="w-3 h-3" />
                  <span>Practical Record &amp; PDF Builder</span>
                </div>
                <h2 className="text-base font-black text-foreground leading-tight mt-0.5">
                  {labTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-2 rounded-xl hover:bg-accent text-muted-foreground hover:text-foreground transition cursor-pointer"
                aria-label="Close practical drawer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
              {(assignmentMeta || assignmentCode || assignmentNote) && (
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 space-y-1">
                  <div className="font-black text-emerald-700 dark:text-emerald-300 flex items-center gap-1.5">
                    <BookmarkCheck className="w-4 h-4 shrink-0" />
                    <span>
                      Classroom Assignment{assignmentCode ? `: ${assignmentCode}` : ""}
                    </span>
                  </div>
                  <p className="text-foreground font-semibold">
                    {assignmentMeta?.title || assignmentNote || "Assigned Practical"}
                  </p>
                  {assignmentMeta?.dueNote && (
                    <p className="text-muted-foreground">{assignmentMeta.dueNote}</p>
                  )}
                </div>
              )}

              {submitStatus && (
                <div
                  className={`rounded-xl border px-3.5 py-2.5 font-semibold flex items-center gap-2 ${
                    submitStatus.type === "ok"
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                      : "border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                  }`}
                >
                  {submitStatus.type === "ok" ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{submitStatus.text}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[11px] font-black uppercase tracking-wider text-muted-foreground">
                  Student Name / Roll No. &amp; Section
                </label>
                <input
                  type="text"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  placeholder="e.g. Riya Verma · Roll 21 (Class 11B)"
                  className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs text-foreground"
                />
              </div>

              {Object.keys(parsedTelemetry).length > 0 && (
                <div className="rounded-2xl border border-border bg-muted/35 p-3.5 space-y-2">
                  <div className="font-black uppercase tracking-wider text-[10px] text-primary">
                    Captured Live Simulation Readings
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {Object.entries(parsedTelemetry).map(([k, v]) => (
                      <span
                        key={k}
                        className="rounded-lg border border-border bg-card px-2 py-1 font-mono text-[10px] text-foreground"
                      >
                        {k}: {typeof v === "object" ? JSON.stringify(v) : String(v)}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="text-[11px] font-black uppercase tracking-wider text-muted-foreground">
                  Observations &amp; Measurements
                </label>
                <textarea
                  rows={4}
                  value={observations}
                  onChange={(e) => setObservations(e.target.value)}
                  placeholder="Note your readings, graphs, equivalence point, or circuit checks..."
                  className="w-full rounded-xl border border-border bg-background p-3 text-xs text-foreground"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-black uppercase tracking-wider text-muted-foreground">
                  Conclusion / Result
                </label>
                <textarea
                  rows={3}
                  value={conclusion}
                  onChange={(e) => setConclusion(e.target.value)}
                  placeholder="Summarize what your experiment verified..."
                  className="w-full rounded-xl border border-border bg-background p-3 text-xs text-foreground"
                />
              </div>

              {!isScholarPro && (
                <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 flex items-center justify-between gap-2 text-[11px]">
                  <span className="text-foreground font-medium">
                    Free PDFs include an OpenLabs footer badge.
                  </span>
                  <Link
                    href="/pricing"
                    className="font-black text-amber-600 dark:text-amber-400 hover:underline shrink-0"
                  >
                    Clean PDF &rarr;
                  </Link>
                </div>
              )}
            </div>

            <div className="p-4 border-t border-border bg-muted/20 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadPdf}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground px-4 py-2.5 text-xs font-bold hover:bg-primary/90 transition cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>{isScholarPro ? "Download Clean PDF" : "Download Practical PDF"}</span>
              </button>

              <button
                type="button"
                onClick={handleCopySummary}
                className="inline-flex items-center gap-1 rounded-xl border border-border bg-card hover:bg-accent px-3 py-2.5 text-xs font-bold text-foreground transition cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>

              {assignmentCode && (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleSubmitAssignment}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 text-xs font-bold transition cursor-pointer disabled:opacity-60"
                >
                  {submitting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  <span>Submit Practical Report to Teacher ({assignmentCode})</span>
                </button>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
