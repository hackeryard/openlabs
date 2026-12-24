"use client";

import React, { useState, useMemo } from "react";
import SchoolLabShell, { SchoolClassLevel } from "@/app/components/school/SchoolLabShell";

const SUBSTANCES: Record<
  string,
  { name: string; ph: number; type: "Acid" | "Neutral" | "Base" }
> = {
  lemon: { name: "Lemon Juice", ph: 2.2, type: "Acid" },
  vinegar: { name: "Vinegar (Acetic Acid)", ph: 2.9, type: "Acid" },
  water: { name: "Distilled Water", ph: 7.0, type: "Neutral" },
  baking_soda: { name: "Baking Soda Solution", ph: 8.4, type: "Base" },
  soap: { name: "Soap Solution", ph: 10.2, type: "Base" },
  antacid: { name: "Milk of Magnesia", ph: 10.5, type: "Base" },
};

function getIndicatorColors(ph: number) {
  return {
    litmus: ph < 4.5 ? "Red" : ph > 8.3 ? "Blue" : "Purple (Neutral)",
    turmeric: ph > 8.2 ? "Reddish-Brown (Basic)" : "Yellow",
    cabbage: ph < 4 ? "Pink / Red" : ph < 6.5 ? "Violet" : ph < 7.8 ? "Blue-Violet" : ph < 10 ? "Blue-Green" : "Yellow-Green",
  };
}

export default function AcidsBasesPhLab() {
  const [modeOverride, setModeOverride] = useState<"indicators" | "buffers_ksp" | null>(null);
  const [substanceKey, setSubstanceKey] = useState("lemon");
  const [acidDrops, setAcidDrops] = useState(5);
  const [baseDrops, setBaseDrops] = useState(5);

  // Class 11-12 Buffer & Ksp
  const [pka, setPka] = useState(4.76);
  const [saltRatio, setSaltRatio] = useState(1.0);
  const [agIonMm, setAgIonMm] = useState(0.02);
  const [clIonMm, setClIonMm] = useState(0.02);

  const sub = SUBSTANCES[substanceKey];
  const indicators = getIndicatorColors(sub.ph);
  const mixPh = useMemo(() => {
    const diff = baseDrops - acidDrops;
    return Math.max(1, Math.min(13, 7 + diff * 0.6));
  }, [acidDrops, baseDrops]);

  const bufferPh = pka + Math.log10(Math.max(0.05, saltRatio));
  const qspAgCl = (agIonMm / 1000) * (clIonMm / 1000);
  const kspAgCl = 1.8e-10;
  const precipitates = qspAgCl > kspAgCl;

  const handleReset = () => {
    setModeOverride(null);
    setSubstanceKey("lemon");
    setAcidDrops(5);
    setBaseDrops(5);
    setPka(4.76);
    setSaltRatio(1.0);
  };

  return (
    <SchoolLabShell
      labId="chemistry/acids-bases-ph"
      title="Acids, Bases, Natural Indicators, Buffers & Ksp Lab"
      subject="chemistry"
      type="simulation"
      topic="Acids, Bases, Indicators, Buffers & Solubility Product"
      supportedClasses={[7, 8, 10, 11]}
      defaultClass={7}
      estimatedMinutes={15}
      materials={["Litmus Strips", "Turmeric Indicator", "Red Cabbage Extract", "pH Meter", "Buffer Vessels"]}
      variables={{
        independent: "Test substance, acid/base drop balance, or [A⁻]/[HA] buffer ratio",
        dependent: "Indicator color transition, mixture pH, or precipitate Qsp vs Ksp",
        controlled: "25°C aqueous conditions (Kw = 1.0 × 10⁻¹⁴)",
      }}
      safetyNote="Virtual simulation only: always wear goggles and add acid slowly to water in physical laboratories."
      challengeParams={{
        bufferPh: Number(bufferPh.toFixed(2)),
        mixPh: Number(mixPh.toFixed(1)),
      }}
      onReset={handleReset}
      classContent={{
        7: {
          focusSummary: "Test household acids and bases with Litmus, Turmeric, and Red Cabbage indicators and neutralize them.",
          objectives: [
            "Identify acidic vs basic substances using litmus, turmeric, and red cabbage extract.",
            "Achieve pH 7.0 neutralization by balancing acid and base drops.",
          ],
          procedureSteps: [
            "Select Lemon Juice, Baking Soda, and Soap Solution to compare Litmus, Turmeric, and Red Cabbage colors.",
            "Match Acid and Base drops to neutralize the flask to pH 7.0.",
          ],
          explanation:
            "Acids turn blue litmus red and taste sour, while bases turn red litmus blue and turn yellow turmeric reddish-brown. Equal strengths of acid and base neutralize into salt and water.",
          realWorldApps: ["Antacids relieving stomach acidity", "Soil pH treatment with lime", "Bee sting neutralization"],
          formulas: ["Acid + Base → Salt + Water"],
          quiz: [
            {
              question: "What color does yellow turmeric indicator turn when soap solution (a base) is added?",
              options: ["Reddish-brown", "Bright blue", "Colorless", "Deep green"],
              correctIndex: 0,
              explanation: "Curcumin in turmeric shifts from yellow to reddish-brown in alkaline solutions.",
            },
          ],
        },
        8: {
          focusSummary: "Measure pH numbers (0–14) and track salt + water formation during neutralization.",
          objectives: [
            "Relate pH < 7 (acidic), pH = 7 (neutral), and pH > 7 (basic).",
          ],
          procedureSteps: [
            "Adjust acid and base drops until mixture pH reaches 7.0.",
          ],
          explanation: "The pH scale runs from 0 (strongly acidic) to 14 (strongly basic), with pure water neutral at 7.",
          realWorldApps: ["Swimming pool pH balancing", "Aquarium water safety"],
          formulas: ["pH < 7 Acid | pH = 7 Neutral | pH > 7 Base"],
          quiz: [
            {
              question: "A solution has pH 10.2. How is it classified?",
              options: ["Basic (Alkaline)", "Strongly Acidic", "Neutral", "Pure Water"],
              correctIndex: 0,
              explanation: "Values above 7 on the pH scale indicate basic/alkaline solutions.",
            },
          ],
        },
        10: {
          focusSummary: "Quantify hydrogen ion concentration [H⁺] and acid-base salt hydrolysis.",
          objectives: [
            "Connect pH = −log₁₀[H⁺] to indicator ranges and acid strength.",
          ],
          procedureSteps: [
            "Compare weak acetic acid (vinegar) vs strong neutralization and inspect salt behavior.",
          ],
          explanation: "Each 1-unit drop in pH represents a 10× increase in [H⁺] concentration.",
          realWorldApps: ["Acid rain monitoring", "Toothpaste alkalinity neutralizing plaque acid"],
          formulas: ["pH = −log₁₀[H⁺]", "pH + pOH = 14"],
          quiz: [
            {
              question: "How many times more acidic is a pH 3 solution than a pH 5 solution?",
              options: ["100 times", "2 times", "10 times", "20 times"],
              correctIndex: 0,
              explanation: "A 2-unit pH difference corresponds to 10² = 100× higher [H⁺].",
            },
          ],
        },
        11: {
          focusSummary: "Design Henderson-Hasselbalch buffers and test Ksp ionic precipitation thresholds.",
          objectives: [
            "Calculate buffer pH using pH = pKa + log([A⁻]/[HA]).",
            "Predict AgCl precipitation by comparing Qsp against Ksp = 1.8 × 10⁻¹⁰.",
          ],
          procedureSteps: [
            "Open Buffers & Ksp mode, vary [A⁻]/[HA] ratio from 0.1 to 10, and test Ag⁺/Cl⁻ concentrations.",
          ],
          explanation:
            "Buffers resist pH changes when [A⁻] ≈ [HA] (pH ≈ pKa). Precipitation occurs whenever the ionic product Qsp exceeds the solubility product constant Ksp.",
          realWorldApps: ["Blood bicarbonate pH 7.4 buffer", "Kidney stone & mineral precipitation"],
          formulas: ["pH = pKa + log([A⁻]/[HA])", "Qsp = [Ag⁺][Cl⁻]"],
          quiz: [
            {
              question: "When conjugate base concentration equals weak acid concentration ([A⁻] = [HA]), buffer pH equals:",
              options: ["pKa", "7.0 always", "0", "2 × pKa"],
              correctIndex: 0,
              explanation: "Since log₁₀(1) = 0, pH = pKa + 0 = pKa.",
            },
          ],
        },
      }}
    >
      {({ activeClass }) => {
        const mode = modeOverride || (activeClass === 11 ? "buffers_ksp" : "indicators");
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "indicators", label: "Indicators & Neutralization (Cl 7–10)" },
                { id: "buffers_ksp", label: "Buffers & Ksp Solubility (Cl 11)" },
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

            {mode === "indicators" ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    {sub.name} (pH {sub.ph}) &mdash; Natural Indicator Responses
                  </h2>
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Litmus Paper</div>
                      <div className="font-black text-foreground">{indicators.litmus}</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Turmeric Strip</div>
                      <div className="font-black text-foreground">{indicators.turmeric}</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Red Cabbage</div>
                      <div className="font-black text-primary">{indicators.cabbage}</div>
                    </div>
                  </div>
                  <div className="rounded-xl border border-border bg-muted/30 p-4 text-xs space-y-1">
                    <p><strong>Neutralization Flask:</strong> {acidDrops} drops HCl + {baseDrops} drops NaOH → <strong>pH {mixPh.toFixed(1)}</strong></p>
                    <p className="text-emerald-600 dark:text-emerald-400 font-bold">
                      {Math.abs(mixPh - 7) < 0.2 ? "✓ Neutralized (Salt + Water formed!)" : mixPh < 7 ? "Excess Acid present" : "Excess Base present"}
                    </p>
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Sample Solution</span>
                    <select value={substanceKey} onChange={(e) => setSubstanceKey(e.target.value)} className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-bold">
                      {Object.entries(SUBSTANCES).map(([k, s]) => (
                        <option key={k} value={k}>{s.name}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Acid Drops ({acidDrops})</span>
                    <input type="range" min={0} max={10} step={1} value={acidDrops} onChange={(e) => setAcidDrops(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Base Drops ({baseDrops})</span>
                    <input type="range" min={0} max={10} step={1} value={baseDrops} onChange={(e) => setBaseDrops(Number(e.target.value))} className="w-full" />
                  </label>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Henderson-Hasselbalch Buffer &amp; AgCl Ksp Equilibrium
                  </h2>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-1">
                      <div className="text-muted-foreground">Buffer pH</div>
                      <div className="text-2xl font-black text-primary">{bufferPh.toFixed(2)}</div>
                      <p className="text-[11px]">pKa = {pka} | [A⁻]/[HA] = {saltRatio.toFixed(2)}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-1">
                      <div className="text-muted-foreground">AgCl Solubility Check</div>
                      <div className={`text-sm font-black ${precipitates ? "text-rose-500" : "text-emerald-500"}`}>
                        {precipitates ? "White AgCl Precipitate Forms (Qsp > Ksp)" : "Remains Dissolved (Qsp ≤ Ksp)"}
                      </div>
                      <p className="text-[11px]">Qsp = {qspAgCl.toExponential(2)} vs Ksp = 1.80e-10</p>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">[A⁻]/[HA] Molar Ratio ({saltRatio.toFixed(2)})</span>
                    <input type="range" min={0.1} max={10} step={0.1} value={saltRatio} onChange={(e) => setSaltRatio(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">[Ag⁺] ({agIonMm.toFixed(3)} mM)</span>
                    <input type="range" min={0.001} max={0.1} step={0.005} value={agIonMm} onChange={(e) => setAgIonMm(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">[Cl⁻] ({clIonMm.toFixed(3)} mM)</span>
                    <input type="range" min={0.001} max={0.1} step={0.005} value={clIonMm} onChange={(e) => setClIonMm(Number(e.target.value))} className="w-full" />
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
