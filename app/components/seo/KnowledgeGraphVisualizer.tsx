// app/components/seo/KnowledgeGraphVisualizer.tsx
"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ConceptEntity } from "@/app/lib/types/knowledge";
import { ALL_CONCEPTS, CONCEPTS_BY_ID } from "@/app/lib/knowledge/concepts";
import { getConceptFormulas } from "@/app/lib/knowledge/graph";
import { Network, Sparkles, BookOpen, ExternalLink, Search, ArrowRight, ArrowLeft } from "lucide-react";

interface KnowledgeGraphVisualizerProps {
  initialSubject?: string;
}

const SUBJECT_TABS = [
  { id: "all", label: "All Subjects" },
  { id: "physics", label: "Physics" },
  { id: "chemistry", label: "Chemistry" },
  { id: "biology", label: "Biology" },
  { id: "mathematics", label: "Mathematics" },
  { id: "computerScience", label: "Computer Science" },
];

export default function KnowledgeGraphVisualizer({ initialSubject }: KnowledgeGraphVisualizerProps) {
  const [selectedSubject, setSelectedSubject] = useState<string>(initialSubject || "all");
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [activeId, setActiveId] = useState<string>(ALL_CONCEPTS[0]?.id || "");

  const filteredConcepts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return ALL_CONCEPTS.filter((c) => {
      if (selectedSubject !== "all" && c.subject !== selectedSubject) return false;
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.domain.toLowerCase().includes(q) ||
        c.topic.toLowerCase().includes(q) ||
        c.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [selectedSubject, searchTerm]);

  const activeConcept: ConceptEntity | null = useMemo(() => {
    const found = CONCEPTS_BY_ID.get(activeId);
    if (found && (selectedSubject === "all" || found.subject === selectedSubject)) {
      return found;
    }
    return filteredConcepts[0] || ALL_CONCEPTS[0] || null;
  }, [activeId, filteredConcepts, selectedSubject]);

  const activeFormulas = useMemo(
    () => (activeConcept ? getConceptFormulas(activeConcept.id) : []),
    [activeConcept]
  );

  const prereqConcepts = useMemo(
    () =>
      (activeConcept?.prerequisites || [])
        .map((id) => CONCEPTS_BY_ID.get(id))
        .filter(Boolean) as ConceptEntity[],
    [activeConcept]
  );

  const nextConcepts = useMemo(
    () =>
      (activeConcept?.nextTopics || [])
        .map((id) => CONCEPTS_BY_ID.get(id))
        .filter(Boolean) as ConceptEntity[],
    [activeConcept]
  );

  return (
    <div className="w-full bg-card/90 backdrop-blur-md border border-border/70 rounded-3xl p-5 sm:p-6 shadow-xs space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-border pb-4">
        <div>
          <h2 className="text-lg font-black flex items-center gap-2 text-foreground">
            <Network className="text-primary" size={20} />
            <span>Interactive Concept &amp; SEO Knowledge Graph ({ALL_CONCEPTS.length} Nodes)</span>
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Inspect prerequisite chains, next-step progression links, governing formulas, and sitemap hubs live.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter concepts or tags..."
              className="w-full sm:w-52 rounded-xl border border-border bg-background pl-8 pr-3 py-1.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>

          <div className="flex flex-wrap gap-1.5 text-xs">
            {SUBJECT_TABS.map((subj) => (
              <button
                key={subj.id}
                type="button"
                onClick={() => {
                  setSelectedSubject(subj.id);
                  const first = ALL_CONCEPTS.find((c) => subj.id === "all" || c.subject === subj.id);
                  if (first) setActiveId(first.id);
                }}
                className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-all cursor-pointer ${
                  selectedSubject === subj.id
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-muted/40 hover:bg-muted text-muted-foreground border-border/40"
                }`}
              >
                {subj.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Node-Edge Visual Topology Diagram */}
      {activeConcept && (
        <div className="rounded-2xl border border-border bg-muted/20 p-4 space-y-3">
          <div className="text-[10px] font-black uppercase tracking-wider text-muted-foreground">
            Active Node Graph Topology (Click any connected node to traverse)
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center">
            {/* Prerequisites */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase text-blue-500 flex items-center gap-1">
                <ArrowLeft className="w-3 h-3" /> Prerequisites ({prereqConcepts.length})
              </div>
              {prereqConcepts.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border px-3 py-2 text-[11px] text-muted-foreground">
                  Foundational entry node
                </div>
              ) : (
                prereqConcepts.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveId(p.id)}
                    className="w-full text-left rounded-xl border border-blue-500/30 bg-blue-500/10 hover:bg-blue-500/20 px-3 py-2 text-xs font-bold text-foreground transition cursor-pointer"
                  >
                    {p.title}
                  </button>
                ))
              )}
            </div>

            {/* Active Center Node */}
            <div className="rounded-2xl border-2 border-primary bg-primary/10 p-4 text-center space-y-1 shadow-xs">
              <span className="text-[10px] font-black uppercase tracking-wider text-primary">
                Selected Node · {activeConcept.subject}
              </span>
              <div className="text-sm font-black text-foreground">{activeConcept.title}</div>
              <div className="text-[11px] font-mono text-muted-foreground">{activeConcept.slug}</div>
            </div>

            {/* Next Topics */}
            <div className="space-y-1.5">
              <div className="text-[10px] font-bold uppercase text-emerald-500 flex items-center justify-end gap-1">
                Next Topics ({nextConcepts.length}) <ArrowRight className="w-3 h-3" />
              </div>
              {nextConcepts.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border px-3 py-2 text-[11px] text-muted-foreground text-right">
                  Capstone mastery node
                </div>
              ) : (
                nextConcepts.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => setActiveId(n.id)}
                    className="w-full text-left rounded-xl border border-emerald-500/30 bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-2 text-xs font-bold text-foreground transition cursor-pointer"
                  >
                    {n.title}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Concept Nodes Grid */}
        <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
          {filteredConcepts.map((concept) => {
            const isSelected = activeConcept?.id === concept.id;
            return (
              <div
                key={concept.id}
                onClick={() => setActiveId(concept.id)}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all flex flex-col justify-between ${
                  isSelected
                    ? "bg-primary/10 border-primary shadow-sm"
                    : "bg-background/60 hover:bg-accent/40 border-border/50"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-muted text-muted-foreground">
                      {concept.domain}
                    </span>
                    <span className="text-[10px] text-muted-foreground capitalize">{concept.difficulty}</span>
                  </div>
                  <h3 className="font-bold text-sm line-clamp-1 text-foreground">{concept.title}</h3>
                </div>
                <div className="text-xs text-muted-foreground line-clamp-2 mt-1.5">
                  {concept.description}
                </div>
              </div>
            );
          })}
        </div>

        {/* Right: Active Concept Details Panel */}
        {activeConcept ? (
          <div className="p-5 rounded-2xl bg-muted/25 border border-border/70 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 text-xs text-primary font-bold uppercase tracking-wider">
                <Sparkles size={14} /> {activeConcept.subject} • {activeConcept.domain}
              </div>
              <h3 className="font-black text-base text-foreground">{activeConcept.title}</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                {activeConcept.quickAnswer || activeConcept.description}
              </p>

              {activeFormulas.length > 0 && (
                <div className="space-y-1">
                  <div className="text-[10px] font-black uppercase text-muted-foreground">
                    Governing Equations ({activeFormulas.length})
                  </div>
                  {activeFormulas.map((f) => (
                    <div
                      key={f.id}
                      className="rounded-lg border border-border bg-background/80 px-2.5 py-1.5 text-[11px] font-mono text-primary font-bold"
                    >
                      {f.expression}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Link
              href={activeConcept.slug}
              className="flex items-center justify-center gap-2 w-full text-xs font-bold bg-primary text-primary-foreground py-2.5 rounded-xl hover:bg-primary/90 transition-colors"
            >
              <BookOpen size={14} /> Open Public SEO Page <ExternalLink size={12} />
            </Link>
          </div>
        ) : (
          <div className="p-6 text-center text-xs text-muted-foreground flex items-center justify-center border border-dashed rounded-xl">
            No matching concept nodes
          </div>
        )}
      </div>
    </div>
  );
}
