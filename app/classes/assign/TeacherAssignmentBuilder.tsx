"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Copy, Check, ExternalLink, Code2, Link2, Sparkles } from "lucide-react";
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

export default function TeacherAssignmentBuilder() {
  const [classNum, setClassNum] = useState<SchoolClassNumber>(10);
  const [subject, setSubject] = useState<SchoolSubjectId>("physics");
  const [assignmentTitle, setAssignmentTitle] = useState("Section A — Weekly Practical Submission");
  const [dueNote, setDueNote] = useState("Complete quiz & export Lab Journal PDF");

  const labsForSelection = useMemo(() => {
    const subjData = SCHOOL_CURRICULUM[classNum].subjects[subject];
    return subjData.modules.flatMap((m) => m.labs);
  }, [classNum, subject]);

  const [selectedLabId, setSelectedLabId] = useState<string>(labsForSelection[0]?.labId || "");

  const effectiveLab = useMemo(() => {
    return labsForSelection.find((l) => l.labId === selectedLabId) || labsForSelection[0];
  }, [labsForSelection, selectedLabId]);

  const [copiedType, setCopiedType] = useState<"student" | "embed" | null>(null);

  const studentLink = useMemo(() => {
    if (!effectiveLab) return "https://www.openlabs.org.in/classes";
    const note = [assignmentTitle.trim(), dueNote.trim()].filter(Boolean).join(" · ");
    const qs = new URLSearchParams({ class: String(classNum) });
    if (note) qs.set("assignment", note);
    return `https://www.openlabs.org.in/labs/${effectiveLab.labId}?${qs.toString()}`;
  }, [assignmentTitle, classNum, dueNote, effectiveLab]);

  const relativeStudentHref = useMemo(() => {
    if (!effectiveLab) return "/classes";
    const note = [assignmentTitle.trim(), dueNote.trim()].filter(Boolean).join(" · ");
    const qs = new URLSearchParams({ class: String(classNum) });
    if (note) qs.set("assignment", note);
    return `/labs/${effectiveLab.labId}?${qs.toString()}`;
  }, [assignmentTitle, classNum, dueNote, effectiveLab]);

  const embedSnippet = useMemo(() => {
    if (!effectiveLab) return "";
    const slug = effectiveLab.labId.replace(/\//g, "--");
    return `<iframe src="https://www.openlabs.org.in/embed/${slug}?class=${classNum}" width="100%" height="680" title="${effectiveLab.title} (Class ${classNum})" allow="clipboard-write" style="border:0;border-radius:16px;"></iframe>`;
  }, [classNum, effectiveLab]);

  const handleCopy = async (value: string, type: "student" | "embed") => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-primary">
            <Sparkles className="w-3.5 h-3.5" />
            Classroom Link &amp; LMS Embed Generator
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
            onChange={(e) => setSelectedLabId(e.target.value)}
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
            onChange={(e) => setAssignmentTitle(e.target.value)}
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
            onChange={(e) => setDueNote(e.target.value)}
            placeholder="e.g. Export observation table & complete viva quiz by Friday"
            className="w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm text-foreground"
          />
        </div>
      </div>

      <div className="space-y-4 pt-2">
        <div className="rounded-2xl border border-border bg-muted/40 p-4 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-black text-foreground">
              <Link2 className="w-3.5 h-3.5 text-primary" />
              Shareable Student Practical Link
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleCopy(studentLink, "student")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary text-primary-foreground px-3 py-1.5 text-xs font-bold hover:bg-primary/90 transition cursor-pointer"
              >
                {copiedType === "student" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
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
              {copiedType === "embed" ? <Check className="w-3.5 h-3.5 text-emerald-500" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedType === "embed" ? "Copied Iframe" : "Copy Embed HTML"}</span>
            </button>
          </div>
          <code className="block text-xs font-mono text-muted-foreground break-all bg-background/80 rounded-xl p-2.5 border border-border/60">
            {embedSnippet}
          </code>
        </div>
      </div>
    </div>
  );
}
