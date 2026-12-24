"use client";

import React, { useState, useMemo } from "react";
import SchoolLabShell, { SchoolClassLevel } from "@/app/components/school/SchoolLabShell";

const SPECIMENS: Record<string, { name: string; domain: string; note: string; sizeUm: string }> = {
  bacteria: { name: "E. coli Bacteria", domain: "Prokaryote", note: "No membrane-bound nucleus; rod-shaped bacilli.", sizeUm: "2 µm" },
  yeast: { name: "Saccharomyces (Yeast)", domain: "Fungi (Eukaryote)", note: "Reproduces by budding and ferments sugar into CO₂ + ethanol.", sizeUm: "6 µm" },
  amoeba: { name: "Amoeba proteus", domain: "Protozoa (Eukaryote)", note: "Moves and engulfs food via pseudopodia.", sizeUm: "250 µm" },
  xylem: { name: "Plant Xylem & Phloem", domain: "Plant Tissue", note: "Thick-walled lignified water vessels and sieve tubes.", sizeUm: "40 µm" },
};

export default function MicrobiologyBiotechLab() {
  const [modeOverride, setModeOverride] = useState<"microscope" | "biotech_immune" | null>(null);

  // Microscopy & Fermentation
  const [specimenKey, setSpecimenKey] = useState("yeast");
  const [magnification, setMagnification] = useState(400);
  const [sugarPct, setSugarPct] = useState(10);

  // Class 12 PCR, Gel Electrophoresis & Immunology
  const [pcrCycles, setPcrCycles] = useState(10);
  const [fragmentBp, setFragmentBp] = useState(600);
  const [vaccinated, setVaccinated] = useState(true);

  const specimen = SPECIMENS[specimenKey];
  const co2BubblesPerMin = Math.round(sugarPct * 4.2);
  const pcrCopies = Math.pow(2, pcrCycles);
  const gelMigrationMm = useMemo(() => Math.max(8, Math.round(75 - Math.log10(fragmentBp) * 18)), [fragmentBp]);
  const antibodyPeak = vaccinated ? 95 : 32;

  const handleReset = () => {
    setModeOverride(null);
    setSpecimenKey("yeast");
    setMagnification(400);
    setSugarPct(10);
    setPcrCycles(10);
    setFragmentBp(600);
    setVaccinated(true);
  };

  return (
    <SchoolLabShell
      labId="biology/microbiology-biotech"
      title="Microscopy, Fermentation, PCR, Gel Electrophoresis & Immunology"
      subject="biology"
      type="simulation"
      topic="Microorganisms, Biotechnology & Immunology"
      supportedClasses={[7, 8, 9, 12]}
      defaultClass={7}
      estimatedMinutes={18}
      materials={["Compound Microscope (40x–1000x)", "Fermentation Flask", "PCR Thermal Cycler", "Agarose Gel Tank"]}
      variables={{
        independent: "Specimen slide, magnification, sugar %, PCR cycle count, DNA fragment bp, or prior vaccination",
        dependent: "Optical detail, CO₂ fermentation rate, 2ⁿ DNA copies, gel migration distance, and antibody titer",
        controlled: "Standard buffered agarose gel & 37°C yeast warmth",
      }}
      safetyNote="Virtual microbiology & biotech simulation only: never culture unknown wild pathogens outside certified biosafety labs."
      challengeParams={{
        pcrCopies,
        gelMigrationMm,
        antibodyPeak,
      }}
      onReset={handleReset}
      classContent={{
        7: {
          focusSummary: "Focus a virtual compound microscope to inspect bacteria, fungi (yeast), protozoa, and plant tissues.",
          objectives: ["Identify key differences between bacteria, yeast, and protozoa under 100x–400x magnification."],
          procedureSteps: ["Switch specimen slides and step magnification from 40x to 1000x."],
          explanation: "Microorganisms include bacteria, fungi, protozoa, and algae, visible through compound microscope objective lenses.",
          realWorldApps: ["Bread & yogurt fermentation", "Water safety microscopy"],
          formulas: ["Total Magnification = Eyepiece (10×) × Objective"],
          quiz: [
            {
              question: "Which microorganism is used in baking bread because it releases CO₂ gas bubbles during fermentation?",
              options: ["Yeast (a unicellular fungus)", "Amoeba", "Viruses", "Earthworm"],
              correctIndex: 0,
              explanation: "Yeast respires anaerobically on sugars, producing CO₂ that makes dough rise.",
            },
          ],
        },
        8: {
          focusSummary: "Measure yeast sugar fermentation and explore microorganisms in food preservation.",
          objectives: ["Relate sugar availability to yeast CO₂ fermentation rate."],
          procedureSteps: ["Increase Yeast Sugar Concentration from 2% to 20% and observe CO₂ bubble rate."],
          explanation: "Yeast converts glucose into ethanol and carbon dioxide; refrigeration, boiling, or salt/sugar pickling slows unwanted microbial spoilage.",
          realWorldApps: ["Pasteurization", "Pickling & food preservation"],
          formulas: ["Glucose → 2 Ethanol + 2 CO₂"],
          quiz: [
            {
              question: "Who discovered fermentation by yeast and pasteurization?",
              options: ["Louis Pasteur", "Isaac Newton", "Gregor Mendel", "Dmitri Mendeleev"],
              correctIndex: 0,
              explanation: "Louis Pasteur proved yeast causes fermentation and developed heat pasteurization.",
            },
          ],
        },
        9: {
          focusSummary: "Compare prokaryotic bacteria against eukaryotic plant/animal tissues under microscopy.",
          objectives: ["Distinguish prokaryotic cells (no membrane-bound nucleus) from eukaryotic cells and plant xylem."],
          procedureSteps: ["Compare E. coli Bacteria vs Plant Xylem & Amoeba slides."],
          explanation: "Prokaryotes lack a nuclear membrane and membrane-bound organelles, while eukaryotic cells and specialized tissues contain defined nuclei and organelles.",
          realWorldApps: ["Pathology tissue biopsy", "Gram staining diagnostics"],
          formulas: ["Prokaryote: nucleoid DNA | Eukaryote: membrane-bound nucleus"],
          quiz: [
            {
              question: "Which feature distinguishes a prokaryotic bacterial cell from a eukaryotic amoeba?",
              options: ["Absence of a membrane-bound nucleus", "Presence of DNA", "Presence of a cell membrane", "Presence of ribosomes"],
              correctIndex: 0,
              explanation: "Prokaryotes lack a true membrane-bound nucleus.",
            },
          ],
        },
        12: {
          focusSummary: "Run PCR amplification (2ⁿ copies), Agarose Gel Electrophoresis, and Vaccine Secondary Immunity.",
          objectives: [
            "Compute exponential DNA amplification (2ⁿ) across PCR cycles.",
            "Predict agarose gel band migration: smaller DNA fragments migrate faster toward the positive anode.",
            "Compare primary vs secondary (anamnestic) memory antibody responses.",
          ],
          procedureSteps: [
            "Open Biotech & Immunology mode and advance PCR cycles from 1 to 20.",
            "Vary DNA fragment size (100–2000 bp) and toggle prior Vaccination.",
          ],
          explanation:
            "PCR doubles target DNA every thermal cycle (Denature 95°C → Anneal 55°C → Extend 72°C). Negatively charged DNA fragments travel toward the anode through agarose pores inversely proportional to log₁₀(bp). Memory B-cells make secondary antibody responses faster and stronger.",
          realWorldApps: ["RT-PCR viral testing", "Forensic DNA fingerprinting", "Childhood vaccination schedules"],
          formulas: ["DNA Copies = 2ⁿ", "Gel Migration Distance ∝ 1 / log₁₀(bp)"],
          quiz: [
            {
              question: "On an agarose gel, which DNA fragment travels FARTHEST toward the positive anode?",
              options: ["200 bp (smallest fragment)", "1500 bp", "5000 bp", "All travel identically"],
              correctIndex: 0,
              explanation: "Smaller DNA fragments experience less gel resistance and migrate farther.",
            },
          ],
        },
      }}
    >
      {({ activeClass }) => {
        const mode = modeOverride || (activeClass === 12 ? "biotech_immune" : "microscope");
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "microscope", label: "Microscopy & Fermentation (Cl 7–9)" },
                { id: "biotech_immune", label: "PCR, Gel Electrophoresis & Immunity (Cl 12)" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setModeOverride(m.id as any)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    mode === m.id
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card text-muted-foreground border-border hover:text-foreground"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {mode === "microscope" ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Compound Microscope ({magnification}×) &mdash; {specimen.name}
                  </h2>
                  <div className="rounded-2xl border border-border bg-slate-950 text-white p-6 flex flex-col items-center justify-center gap-2 text-center">
                    <div className="w-32 h-32 rounded-full border-4 border-emerald-400/60 bg-emerald-950/60 flex flex-col items-center justify-center p-2">
                      <span className="text-xs font-black text-emerald-300">{specimen.name}</span>
                      <span className="text-[10px] text-emerald-200/80">{specimen.sizeUm} @ {magnification}×</span>
                    </div>
                    <p className="text-xs text-slate-300 max-w-md pt-2">
                      <strong>{specimen.domain}:</strong> {specimen.note}
                    </p>
                  </div>
                  <div className="rounded-xl border border-border bg-muted/30 p-3 text-xs">
                    <strong>Yeast Fermentation CO₂ Rate:</strong> {co2BubblesPerMin} bubbles/min (at {sugarPct}% sugar)
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                  <div className="grid grid-cols-2 gap-1.5">
                    {Object.entries(SPECIMENS).map(([k, sp]) => (
                      <button key={k} type="button" onClick={() => setSpecimenKey(k)} className={`py-1.5 px-2 rounded-lg text-xs font-bold border cursor-pointer ${specimenKey === k ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"}`}>
                        {sp.name}
                      </button>
                    ))}
                  </div>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Total Magnification ({magnification}×)</span>
                    <input type="range" min={40} max={1000} step={40} value={magnification} onChange={(e) => setMagnification(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Yeast Sugar Substrate ({sugarPct}%)</span>
                    <input type="range" min={0} max={20} step={2} value={sugarPct} onChange={(e) => setSugarPct(Number(e.target.value))} className="w-full" />
                  </label>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    PCR Thermal Cycler, Agarose Gel &amp; Antibody Memory
                  </h2>
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">PCR Copies (2^{pcrCycles})</div>
                      <div className="font-black text-primary">{pcrCopies.toLocaleString()}</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Gel Band Distance</div>
                      <div className="font-black text-emerald-500">{gelMigrationMm} mm</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Peak Antibody Titer</div>
                      <div className="font-black">{antibodyPeak} U/mL</div>
                    </div>
                  </div>
                  <div className="rounded-xl border border-border bg-slate-900 text-white p-4 space-y-2 text-xs">
                    <div className="flex justify-between font-mono">
                      <span>(-) Cathode Well</span>
                      <span>(+) Anode</span>
                    </div>
                    <div className="relative h-8 rounded bg-slate-800 border border-slate-700 flex items-center">
                      <div className="absolute h-6 w-2 rounded bg-cyan-400 shadow-[0_0_8px_#22d3ee] transition-all" style={{ left: `${gelMigrationMm}%` }} />
                    </div>
                    <p className="text-[11px] text-slate-300">{fragmentBp} bp DNA band migrated {gelMigrationMm} mm toward anode.</p>
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">PCR Thermal Cycles n ({pcrCycles})</span>
                    <input type="range" min={1} max={20} step={1} value={pcrCycles} onChange={(e) => setPcrCycles(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">DNA Fragment Size ({fragmentBp} bp)</span>
                    <input type="range" min={100} max={2000} step={100} value={fragmentBp} onChange={(e) => setFragmentBp(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold cursor-pointer pt-1">
                    <input type="checkbox" checked={vaccinated} onChange={(e) => setVaccinated(e.target.checked)} />
                    <span>Prior Vaccination (Secondary Memory B-Cell Response)</span>
                  </label>
                </div>
              </div>
            )}
          </div>
        );
      }}
    </SchoolLabShell>
  );
}
