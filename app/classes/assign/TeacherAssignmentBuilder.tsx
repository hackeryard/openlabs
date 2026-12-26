"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Copy,
  Check,
  ExternalLink,
  Code2,
  Link2,
  Sparkles,
  Users,
  ClipboardCheck,
  Download,
  Loader2,
  Trash2,
  CheckCircle2,
  MessageSquare,
  PlusCircle,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import {
  SCHOOL_CLASS_NUMBERS,
  SCHOOL_CURRICULUM,
  SCHOOL_SUBJECT_IDS,
  SchoolClassNumber,
  SchoolSubjectId,
} from "@/app/lib/schoolCurriculum";

const SUBJECT_NAMES: Record<SchoolSubjectId, string> = {
  physics: "Physics",
  chemistry: "Chemistry",
  biology: "Biology",
  mathematics: "Mathematics",
  "computer-science": "Computer Science",
};

interface StudentSubmission {
  studentUserId: string;
  studentName: string;
  studentUsername: string;
  studentEmail: string;
  rollNumber: string;
  quizScore: number | null;
  quizTotal: number | null;
  observations: string;
  conclusion: string;
  telemetrySummary: string;
  status: "submitted" | "reviewed";
  teacherFeedback: string;
  submittedAt: string;
  updatedAt: string;
}

interface TrackedAssignment {
  _id: string;
  code: string;
  title: string;
  dueNote: string;
  classNumber: number;
  subject: string;
  labId: string;
  labTitle: string;
  submissionCount: number;
  reviewedCount: number;
  submissions: StudentSubmission[];
  createdAt: string;
}

function csvEscape(val: unknown): string {
  const str = String(val ?? "");
  return `"${str.replace(/"/g, '""')}"`;
}

export default function TeacherAssignmentBuilder() {
  const { user, authState } = useAuth();

  const [classNum, setClassNum] = useState<SchoolClassNumber>(10);
  const [subject, setSubject] = useState<SchoolSubjectId>("physics");
  const [assignmentTitle, setAssignmentTitle] = useState("Section A — Weekly Practical Submission");
  const [dueNote, setDueNote] = useState("Complete quiz & submit Lab Journal PDF");

  const labsForSelection = useMemo(() => {
    const subjData = SCHOOL_CURRICULUM[classNum].subjects[subject];
    return subjData.modules.flatMap((m) => m.labs);
  }, [classNum, subject]);

  const [selectedLabId, setSelectedLabId] = useState<string>(labsForSelection[0]?.labId || "");

  const effectiveLab = useMemo(() => {
    return labsForSelection.find((l) => l.labId === selectedLabId) || labsForSelection[0];
  }, [labsForSelection, selectedLabId]);

  const [copiedType, setCopiedType] = useState<string | null>(null);
  const [activeTrackedCode, setActiveTrackedCode] = useState<string>("");
  const [creatingTracked, setCreatingTracked] = useState(false);
  const [trackedError, setTrackedError] = useState<string | null>(null);

  // Teacher's tracked classroom assignments ledger
  const [assignments, setAssignments] = useState<TrackedAssignment[]>([]);
  const [loadingLedger, setLoadingLedger] = useState(false);
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>({});
  const [savingReviewKey, setSavingReviewKey] = useState<string | null>(null);

  const loadAssignments = useCallback(async () => {
    if (!user) return;
    setLoadingLedger(true);
    try {
      const res = await fetch("/api/classes/assignments", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        const list: TrackedAssignment[] = Array.isArray(data.assignments)
          ? data.assignments
          : [];
        setAssignments(list);
        if (list.length > 0 && !selectedCode) {
          setSelectedCode(list[0].code);
        }
      }
    } catch {
      // Ignore silent load failures
    } finally {
      setLoadingLedger(false);
    }
  }, [selectedCode, user]);

  useEffect(() => {
    if (authState === "AUTHENTICATED" && user) {
      void loadAssignments();
    }
  }, [authState, loadAssignments, user]);

  const buildStudentUrl = (labId: string, cls: number, title: string, due: string, code?: string) => {
    const note = [title.trim(), due.trim()].filter(Boolean).join(" · ");
    const qs = new URLSearchParams({ class: String(cls) });
    if (note) qs.set("assignment", note);
    if (code) qs.set("assignmentCode", code);
    return `https://www.openlabs.org.in/labs/${labId}?${qs.toString()}`;
  };

  const studentLink = useMemo(() => {
    if (!effectiveLab) return "https://www.openlabs.org.in/classes";
    return buildStudentUrl(
      effectiveLab.labId,
      classNum,
      assignmentTitle,
      dueNote,
      activeTrackedCode || undefined
    );
  }, [activeTrackedCode, assignmentTitle, classNum, dueNote, effectiveLab]);

  const relativeStudentHref = useMemo(() => {
    if (!effectiveLab) return "/classes";
    const note = [assignmentTitle.trim(), dueNote.trim()].filter(Boolean).join(" · ");
    const qs = new URLSearchParams({ class: String(classNum) });
    if (note) qs.set("assignment", note);
    if (activeTrackedCode) qs.set("assignmentCode", activeTrackedCode);
    return `/labs/${effectiveLab.labId}?${qs.toString()}`;
  }, [activeTrackedCode, assignmentTitle, classNum, dueNote, effectiveLab]);

  const embedSnippet = useMemo(() => {
    if (!effectiveLab) return "";
    const slug = effectiveLab.labId.replace(/\//g, "--");
    const codeParam = activeTrackedCode ? `&assignmentCode=${activeTrackedCode}` : "";
    return `<iframe src="https://www.openlabs.org.in/embed/${slug}?class=${classNum}${codeParam}" width="100%" height="680" title="${effectiveLab.title} (Class ${classNum})" allow="clipboard-write" style="border:0;border-radius:16px;"></iframe>`;
  }, [activeTrackedCode, classNum, effectiveLab]);

  const handleCopy = async (value: string, type: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleCreateTracked = async () => {
    if (!effectiveLab || !user) return;
    setCreatingTracked(true);
    setTrackedError(null);
    try {
      const res = await fetch("/api/classes/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: assignmentTitle,
          dueNote,
          classNumber: classNum,
          subject,
          labId: effectiveLab.labId,
          labTitle: effectiveLab.title,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.assignment?.code) {
        throw new Error(data.error || "Failed to create tracked assignment");
      }
      setActiveTrackedCode(data.assignment.code);
      setSelectedCode(data.assignment.code);
      await loadAssignments();
    } catch (err: any) {
      setTrackedError(err?.message || "Could not create tracked assignment");
    } finally {
      setCreatingTracked(false);
    }
  };

  const handleMarkReviewed = async (code: string, sub: StudentSubmission) => {
    const key = `${code}:${sub.studentUserId}`;
    setSavingReviewKey(key);
    try {
      const nextFeedback =
        feedbackDrafts[key] !== undefined
          ? feedbackDrafts[key]
          : sub.teacherFeedback || "Verified";

      const res = await fetch("/api/classes/assignments", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          studentUserId: sub.studentUserId,
          status: "reviewed",
          teacherFeedback: nextFeedback,
        }),
      });
      if (res.ok) {
        await loadAssignments();
      }
    } catch {
      // Ignore silent failure
    } finally {
      setSavingReviewKey(null);
    }
  };

  const handleDeleteAssignment = async (code: string) => {
    try {
      const res = await fetch(
        `/api/classes/assignments?code=${encodeURIComponent(code)}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        if (selectedCode === code) setSelectedCode(null);
        if (activeTrackedCode === code) setActiveTrackedCode("");
        await loadAssignments();
      }
    } catch {
      // Ignore
    }
  };

  const handleExportCsv = (asmt: TrackedAssignment) => {
    const header = [
      "Assignment Code",
      "Title",
      "Class",
      "Lab",
      "Student Name",
      "Email",
      "Roll/Section",
      "Quiz Score",
      "Quiz Total",
      "Observations",
      "Conclusion",
      "Telemetry Snapshot",
      "Status",
      "Teacher Feedback",
      "Submitted At",
    ];
    const rows = (asmt.submissions || []).map((s) => [
      asmt.code,
      asmt.title,
      asmt.classNumber,
      asmt.labTitle,
      s.studentName || s.studentUsername,
      s.studentEmail,
      s.rollNumber,
      s.quizScore ?? "",
      s.quizTotal ?? "",
      s.observations,
      s.conclusion,
      s.telemetrySummary,
      s.status,
      s.teacherFeedback,
      s.updatedAt || s.submittedAt,
    ]);
    const csv = [header, ...rows].map((r) => r.map(csvEscape).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `OpenLabs-Gradebook-${asmt.code}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 3000);
  };

  const selectedAssignment =
    assignments.find((a) => a.code === selectedCode) || assignments[0] || null;

  return (
    <div className="space-y-8">
      {/* ─── ASSIGNMENT & EMBED LINK GENERATOR ─── */}
      <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-primary">
              <Sparkles className="w-3.5 h-3.5" />
              Classroom Link, Gradebook &amp; LMS Embed Generator
            </span>
            <h2 className="text-xl font-black text-foreground mt-0.5">
              Create Class-Tagged Practical Assignment
            </h2>
          </div>
          <span className="text-xs font-bold text-muted-foreground">
            Works across Class 6–12 · 5 Subjects
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">
              1. Academic Class
            </label>
            <select
              value={classNum}
              onChange={(e) => {
                const next = Number(e.target.value) as SchoolClassNumber;
                setClassNum(next);
                setActiveTrackedCode("");
                const first = SCHOOL_CURRICULUM[next].subjects[subject].modules[0]?.labs[0]?.labId;
                if (first) setSelectedLabId(first);
              }}
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-semibold text-foreground"
            >
              {SCHOOL_CLASS_NUMBERS.map((n) => (
                <option key={n} value={n}>
                  Class {n} ({SCHOOL_CURRICULUM[n].stage})
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">
              2. Subject
            </label>
            <select
              value={subject}
              onChange={(e) => {
                const next = e.target.value as SchoolSubjectId;
                setSubject(next);
                setActiveTrackedCode("");
                const first = SCHOOL_CURRICULUM[classNum].subjects[next].modules[0]?.labs[0]?.labId;
                if (first) setSelectedLabId(first);
              }}
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-semibold text-foreground"
            >
              {SCHOOL_SUBJECT_IDS.map((s) => (
                <option key={s} value={s}>
                  {SUBJECT_NAMES[s]}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">
              3. Lab / Experiment
            </label>
            <select
              value={effectiveLab?.labId || ""}
              onChange={(e) => {
                setSelectedLabId(e.target.value);
                setActiveTrackedCode("");
              }}
              className="w-full rounded-xl border border-border bg-background px-3 py-2.5 text-sm font-semibold text-foreground"
            >
              {labsForSelection.map((l) => (
                <option key={`${l.labId}-${l.title}`} value={l.labId}>
                  {l.title} ({l.module})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">
              Assignment Label / Class Section
            </label>
            <input
              type="text"
              value={assignmentTitle}
              onChange={(e) => {
                setAssignmentTitle(e.target.value);
                setActiveTrackedCode("");
              }}
              placeholder="e.g. Class 10B Physics Practical #3"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-black uppercase tracking-wider text-muted-foreground">
              Student Instructions / Due Note
            </label>
            <input
              type="text"
              value={dueNote}
              onChange={(e) => {
                setDueNote(e.target.value);
                setActiveTrackedCode("");
              }}
              placeholder="e.g. Export observation table & submit viva quiz by Friday"
              className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
            />
          </div>
        </div>

        {/* Tracked Assignment Mint Action */}
        <div className="rounded-2xl border border-primary/25 bg-primary/5 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-0.5 text-xs">
            <div className="font-black text-foreground flex items-center gap-1.5">
              <ClipboardCheck className="w-4 h-4 text-primary" />
              <span>
                {activeTrackedCode
                  ? `Tracked Classroom Code Active: ${activeTrackedCode}`
                  : "Want student scores, observations & telemetry submitted back to your gradebook?"}
              </span>
            </div>
            <p className="text-muted-foreground">
              Create a tracked assignment code so students get a 1-click &ldquo;Submit to Class&rdquo; button right inside the lab.
            </p>
          </div>
          {user ? (
            <button
              type="button"
              disabled={creatingTracked}
              onClick={handleCreateTracked}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground px-4 py-2.5 text-xs font-black hover:bg-primary/90 transition shrink-0 cursor-pointer disabled:opacity-60"
            >
              {creatingTracked ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <PlusCircle className="w-3.5 h-3.5" />
              )}
              <span>
                {activeTrackedCode ? "Create Another Code" : "Create Tracked Assignment"}
              </span>
            </button>
          ) : (
            <Link
              href="/login?next=/classes/assign"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-primary text-primary-foreground px-4 py-2.5 text-xs font-black hover:bg-primary/90 transition shrink-0"
            >
              <span>Sign In to Track Submissions</span>
            </Link>
          )}
        </div>

        {trackedError && (
          <p className="text-xs font-bold text-rose-600 dark:text-rose-400">
            {trackedError}
          </p>
        )}

        <div className="space-y-4 pt-1">
          <div className="rounded-2xl border border-border bg-muted/40 p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-black text-foreground">
                <Link2 className="w-3.5 h-3.5 text-primary" />
                Shareable Student Practical Link
                {activeTrackedCode && (
                  <span className="rounded-md bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 px-2 py-0.5 text-[10px] font-mono">
                    {activeTrackedCode}
                  </span>
                )}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(studentLink, "student")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary text-primary-foreground px-3 py-1.5 text-xs font-bold hover:bg-primary/90 transition cursor-pointer"
                >
                  {copiedType === "student" ? (
                    <Check className="w-3.5 h-3.5" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedType === "student" ? "Copied Link" : "Copy Link"}</span>
                </button>
                <Link
                  href={relativeStudentHref}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-bold text-foreground hover:bg-accent transition"
                >
                  <span>Preview</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
            <code className="block text-xs font-mono text-primary break-all bg-background/80 rounded-xl p-2.5 border border-border/60">
              {studentLink}
            </code>
          </div>

          <div className="rounded-2xl border border-border bg-muted/40 p-4 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-black text-foreground">
                <Code2 className="w-3.5 h-3.5 text-emerald-500" />
                LMS / Classroom Portal Iframe Snippet
              </span>
              <button
                type="button"
                onClick={() => handleCopy(embedSnippet, "embed")}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-bold text-foreground hover:bg-accent transition cursor-pointer"
              >
                {copiedType === "embed" ? (
                  <Check className="w-3.5 h-3.5 text-emerald-500" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                <span>{copiedType === "embed" ? "Copied Iframe" : "Copy Embed HTML"}</span>
              </button>
            </div>
            <code className="block text-xs font-mono text-muted-foreground break-all bg-background/80 rounded-xl p-2.5 border border-border/60">
              {embedSnippet}
            </code>
          </div>
        </div>
      </div>

      {/* ─── TEACHER CLASSROOM SUBMISSIONS GRADEBOOK ─── */}
      {user && (
        <section
          aria-label="Teacher Classroom Gradebook"
          className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xs space-y-6"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-primary">
                <Users className="w-3.5 h-3.5" />
                Educator Submissions &amp; Gradebook
              </span>
              <h2 className="text-xl font-black text-foreground mt-0.5">
                My Tracked Classroom Assignments ({assignments.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={loadAssignments}
              disabled={loadingLedger}
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-muted/50 hover:bg-accent px-3.5 py-2 text-xs font-bold text-foreground transition self-start sm:self-auto cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingLedger ? "animate-spin" : ""}`} />
              <span>Refresh Submissions</span>
            </button>
          </div>

          {assignments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border p-8 text-center space-y-1.5">
              <ClipboardCheck className="w-7 h-7 text-muted-foreground/50 mx-auto" />
              <p className="text-sm font-bold text-foreground">
                No tracked assignments yet
              </p>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                Click &ldquo;Create Tracked Assignment&rdquo; above to generate an assignment code and start collecting student observations, live telemetry, and quiz scores.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Selector Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {assignments.map((asmt) => {
                  const isActive = selectedAssignment?.code === asmt.code;
                  const share = buildStudentUrl(
                    asmt.labId,
                    asmt.classNumber,
                    asmt.title,
                    asmt.dueNote,
                    asmt.code
                  );
                  return (
                    <div
                      key={asmt.code}
                      onClick={() => setSelectedCode(asmt.code)}
                      className={`rounded-2xl border p-4 cursor-pointer transition space-y-2 ${
                        isActive
                          ? "border-primary bg-primary/[0.06] ring-1 ring-primary/25"
                          : "border-border bg-muted/20 hover:border-primary/40"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-md bg-primary/10 text-primary border border-primary/20 px-2 py-0.5 font-mono text-[11px] font-black">
                          {asmt.code}
                        </span>
                        <span className="text-[11px] font-bold text-muted-foreground">
                          Class {asmt.classNumber}
                        </span>
                      </div>
                      <div>
                        <h3 className="text-xs sm:text-sm font-black text-foreground line-clamp-1">
                          {asmt.title}
                        </h3>
                        <p className="text-[11px] text-muted-foreground line-clamp-1">
                          {asmt.labTitle}
                        </p>
                      </div>
                      <div className="flex items-center justify-between pt-1 border-t border-border/60 text-[11px]">
                        <span className="font-bold text-emerald-600 dark:text-emerald-400">
                          {asmt.submissionCount} submitted · {asmt.reviewedCount} reviewed
                        </span>
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => handleCopy(share, `row-${asmt.code}`)}
                            title="Copy tracked student link"
                            className="p-1.5 rounded-lg hover:bg-accent text-muted-foreground hover:text-primary transition cursor-pointer"
                          >
                            {copiedType === `row-${asmt.code}` ? (
                              <Check className="w-3.5 h-3.5 text-emerald-500" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteAssignment(asmt.code)}
                            title="Delete assignment"
                            className="p-1.5 rounded-lg hover:bg-rose-500/10 text-muted-foreground hover:text-rose-500 transition cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Selected Assignment Submissions Detail */}
              {selectedAssignment && (
                <div className="rounded-2xl border border-border bg-muted/20 p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border/70 pb-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-black text-foreground">
                          {selectedAssignment.title}
                        </h3>
                        <span className="font-mono text-xs font-bold text-primary">
                          ({selectedAssignment.code})
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {selectedAssignment.labTitle} · Class {selectedAssignment.classNumber}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={(selectedAssignment.submissions || []).length === 0}
                      onClick={() => handleExportCsv(selectedAssignment)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-card border border-border hover:bg-accent px-3.5 py-2 text-xs font-bold text-foreground transition disabled:opacity-50 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5 text-primary" />
                      <span>Export CSV Gradebook</span>
                    </button>
                  </div>

                  {selectedAssignment.submissions.length === 0 ? (
                    <p className="text-xs text-muted-foreground py-4 text-center">
                      No student submissions received for <strong>{selectedAssignment.code}</strong> yet. Share the tracked link above with your students.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {selectedAssignment.submissions.map((sub) => {
                        const reviewKey = `${selectedAssignment.code}:${sub.studentUserId}`;
                        const draftVal =
                          feedbackDrafts[reviewKey] !== undefined
                            ? feedbackDrafts[reviewKey]
                            : sub.teacherFeedback || "";

                        return (
                          <div
                            key={sub.studentUserId}
                            className="rounded-xl border border-border bg-card p-4 space-y-2.5 text-xs"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <span className="font-black text-foreground text-sm">
                                  {sub.studentName || sub.studentUsername}
                                </span>
                                {sub.rollNumber && (
                                  <span className="ml-2 rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] font-bold text-muted-foreground">
                                    Roll: {sub.rollNumber}
                                  </span>
                                )}
                                {sub.studentEmail && (
                                  <span className="ml-2 text-muted-foreground">
                                    ({sub.studentEmail})
                                  </span>
                                )}
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                {typeof sub.quizScore === "number" && (
                                  <span className="rounded-full bg-primary/10 text-primary border border-primary/20 px-2.5 py-0.5 font-bold">
                                    Quiz: {sub.quizScore}
                                    {sub.quizTotal ? `/${sub.quizTotal}` : ""}
                                  </span>
                                )}
                                <span
                                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase border ${
                                    sub.status === "reviewed"
                                      ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25"
                                      : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/25"
                                  }`}
                                >
                                  <CheckCircle2 className="w-3 h-3" />
                                  <span>{sub.status}</span>
                                </span>
                              </div>
                            </div>

                            {sub.telemetrySummary && (
                              <div className="rounded-lg bg-muted/50 border border-border/70 px-3 py-2 font-mono text-[11px] text-foreground break-words">
                                <strong>Bench Telemetry:</strong> {sub.telemetrySummary}
                              </div>
                            )}

                            {sub.observations && (
                              <p className="text-muted-foreground leading-relaxed">
                                <strong className="text-foreground">Observations:</strong>{" "}
                                {sub.observations}
                              </p>
                            )}

                            {sub.conclusion && (
                              <p className="text-muted-foreground leading-relaxed">
                                <strong className="text-foreground">Conclusion:</strong>{" "}
                                {sub.conclusion}
                              </p>
                            )}

                            <div className="flex flex-col sm:flex-row gap-2 pt-1 border-t border-border/60">
                              <div className="relative flex-1">
                                <MessageSquare className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                                <input
                                  type="text"
                                  value={draftVal}
                                  onChange={(e) =>
                                    setFeedbackDrafts((prev) => ({
                                      ...prev,
                                      [reviewKey]: e.target.value,
                                    }))
                                  }
                                  placeholder="Optional remark / grade note for student..."
                                  className="w-full rounded-lg border border-border bg-background pl-8 pr-3 py-1.5 text-xs text-foreground"
                                />
                              </div>
                              <button
                                type="button"
                                disabled={savingReviewKey === reviewKey}
                                onClick={() =>
                                  handleMarkReviewed(selectedAssignment.code, sub)
                                }
                                className="inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white px-3.5 py-1.5 text-xs font-bold transition shrink-0 cursor-pointer disabled:opacity-60"
                              >
                                {savingReviewKey === reviewKey ? (
                                  <Loader2 className="w-3 h-3 animate-spin" />
                                ) : (
                                  <CheckCircle2 className="w-3 h-3" />
                                )}
                                <span>
                                  {sub.status === "reviewed"
                                    ? "Update Review"
                                    : "Mark Reviewed"}
                                </span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
