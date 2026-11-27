"use client";

import React, { useState, useMemo } from "react";
import SchoolLabShell, { SchoolClassLevel } from "@/app/components/school/SchoolLabShell";

const FOODS = [
  { id: "rice", name: "Rice / Chapati", group: "Carbohydrate", kcal: 180 },
  { id: "dal", name: "Lentils / Egg", group: "Protein", kcal: 150 },
  { id: "ghee", name: "Nuts / Olive Oil", group: "Healthy Fat", kcal: 120 },
  { id: "spinach", name: "Spinach & Citrus", group: "Vitamins & Minerals", kcal: 50 },
];

export default function NutritionDigestionRespirationLab() {
  const [modeOverride, setModeOverride] = useState<"nutrition" | "digestion_lung" | null>(null);
  const [selectedFoods, setSelectedFoods] = useState<string[]>(["rice", "dal", "spinach"]);

  // Digestion & Lung & Nephron
  const [enzymeType, setEnzymeType] = useState<"amylase" | "pepsin" | "lipase">("pepsin");
  const [gutPh, setGutPh] = useState(2.0);
  const [diaphragmPull, setDiaphragmPull] = useState(50);

  const hasCarb = selectedFoods.includes("rice");
  const hasProt = selectedFoods.includes("dal");
  const hasFat = selectedFoods.includes("ghee");
  const hasVit = selectedFoods.includes("spinach");
  const isBalanced = hasCarb && hasProt && hasFat && hasVit;

  const enzymeActivityPct = useMemo(() => {
    const optPh = enzymeType === "pepsin" ? 2.0 : enzymeType === "amylase" ? 6.8 : 8.0;
    return Math.max(0, Math.round(100 * Math.exp(-Math.pow((gutPh - optPh) / 1.8, 2))));
  }, [enzymeType, gutPh]);

  const tidalVolMl = 250 + diaphragmPull * 5;

  const toggleFood = (id: string) => {
    setSelectedFoods((prev) => (prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]));
  };

  const handleReset = () => {
    setModeOverride(null);
    setSelectedFoods(["rice", "dal", "spinach"]);
    setEnzymeType("pepsin");
    setGutPh(2.0);
    setDiaphragmPull(50);
  };

  return (
    <SchoolLabShell
      labId="biology/nutrition-digestion-respiration"
      title="Nutrition, Digestive Enzymes, Lung Model & Nephron Lab"
      subject="biology"
      type="simulation"
      topic="Food Nutrients, Digestion, Respiratory Mechanics & Excretion"
      supportedClasses={[6, 7, 8, 9, 10, 11]}
      defaultClass={6}
      estimatedMinutes={15}
      materials={["Balanced Meal Tray", "Enzyme pH Reactor", "Bell-Jar Diaphragm Lung", "Nephron Filtration Model"]}
      variables={{
        independent: "Selected food groups, gut pH, enzyme choice, or diaphragm contraction %",
        dependent: "Nutritional completeness, enzyme activity %, and inhaled lung tidal volume (mL)",
        controlled: "Body temperature 37°C",
      }}
      challengeParams={{
        enzymeActivityPct,
        tidalVolMl,
      }}
      onReset={handleReset}
      classContent={{
        6: {
          focusSummary: "Build a balanced diet across carbohydrates, proteins, fats, and vitamins and identify deficiency diseases.",
          objectives: [
            "Include all major nutrient groups in a balanced daily meal.",
            "Match deficiencies (Vitamin C → Scurvy, Vitamin D → Rickets, Iron → Anemia, Protein → Kwashiorkor).",
          ],
          procedureSteps: [
            "Toggle food items on the meal tray until Balanced Diet Status turns green.",
            "Remove Spinach & Citrus or Lentils to see which deficiency risk appears.",
          ],
          explanation:
            "A balanced diet supplies energy (carbohydrates and fats), body-building amino acids (proteins), and protective micronutrients (vitamins and minerals).",
          realWorldApps: ["School midday meal nutrition", "Preventing anemia & rickets"],
          formulas: ["Balanced Diet = Carbs + Proteins + Fats + Vitamins + Minerals + Water + Roughage"],
          quiz: [
            {
              question: "Lack of Vitamin C in the diet causes which deficiency disease?",
              options: ["Scurvy (bleeding gums)", "Rickets", "Goiter", "Night blindness"],
              correctIndex: 0,
              explanation: "Vitamin C deficiency impairs collagen synthesis, causing scurvy.",
            },
          ],
        },
        7: {
          focusSummary: "Explore human digestion and how diaphragm contraction inflates lungs in a bell-jar model.",
          objectives: ["Explain why pulling the diaphragm downward lowers chest pressure and draws air in."],
          procedureSteps: ["Switch to Digestion & Lung mode and pull the Diaphragm Contraction slider up and down."],
          explanation: "Contracting the diaphragm increases thoracic volume, lowering lung pressure below atmospheric pressure so air rushes in.",
          realWorldApps: ["Spirometry asthma checks", "Heimlich maneuver chest pressure"],
          formulas: ["Inhalation: Diaphragm flattens → Thoracic Volume ↑ → Pressure ↓ → Air enters"],
          quiz: [
            {
              question: "During inhalation, what happens to the diaphragm and chest volume?",
              options: ["Diaphragm moves down and chest volume increases", "Diaphragm moves up and chest shrinks", "Both stay frozen", "Lungs empty completely"],
              correctIndex: 0,
              explanation: "Downward diaphragm contraction expands chest volume and draws air into the lungs.",
            },
          ],
        },
        8: {
          focusSummary: "Compare digestive tract organs and respiratory gas exchange mechanics.",
          objectives: ["Match salivary amylase, gastric pepsin, and intestinal lipase to their organ locations."],
          procedureSteps: ["Test Amylase, Pepsin, and Lipase across pH 1 to pH 10."],
          explanation: "Each digestive enzyme works best at the pH of its organ: stomach pepsin needs acidic pH ~2, while small-intestine lipase prefers alkaline pH ~8.",
          realWorldApps: ["Antacids & gastric pH balance"],
          formulas: ["Starch —(Amylase)→ Maltose | Protein —(Pepsin)→ Peptides"],
          quiz: [
            {
              question: "Stomach pepsin works fastest at which pH?",
              options: ["Strongly acidic (~pH 2)", "Neutral (pH 7)", "Strongly basic (pH 12)", "pH 9"],
              correctIndex: 0,
              explanation: "Gastric HCl maintains pH ~2 to activate pepsin.",
            },
          ],
        },
        9: {
          focusSummary: "Investigate kidney nephron ultrafiltration, digestion, and respiratory exchange.",
          objectives: ["Trace glomerular filtration and selective reabsorption along the kidney nephron."],
          procedureSteps: ["Inspect enzyme specificity and nephron filtration stages in the studio."],
          explanation: "The nephron filters small solutes (water, glucose, urea) at Bowman's capsule and selectively reabsorbs useful glucose and water while excreting urea.",
          realWorldApps: ["Kidney dialysis machines", "Urinalysis diagnostics"],
          formulas: ["Excretion = Filtration − Reabsorption + Secretion"],
          quiz: [
            {
              question: "Which structural unit of the kidney filters blood to form urine?",
              options: ["Nephron", "Alveolus", "Neuron", "Villus"],
              correctIndex: 0,
              explanation: "Millions of nephrons perform ultrafiltration and selective reabsorption in the kidney.",
            },
          ],
        },
        10: {
          focusSummary: "Analyze digestive enzyme pH optima, aerobic vs anaerobic respiration, and kidney osmoregulation.",
          objectives: ["Quantify how extreme pH denatures digestive enzymes."],
          procedureSteps: ["Sweep gut pH away from optimum and measure enzyme activity drop."],
          explanation: "Altering pH disrupts ionic bonds stabilizing an enzyme's 3D active site, reducing catalysis.",
          realWorldApps: ["Lactase supplements", "Pancreatic enzyme therapy"],
          formulas: ["Activity peaks at organ-specific pH (Amylase 6.8, Pepsin 2.0, Lipase 8.0)"],
          quiz: [
            {
              question: "What happens to stomach pepsin when chyme enters the alkaline small intestine (pH 8)?",
              options: ["Pepsin becomes inactive/denatured", "Pepsin speeds up 10×", "Pepsin turns into amylase", "Pepsin creates oxygen"],
              correctIndex: 0,
              explanation: "Pepsin loses its active conformation at pH 8, where pancreatic enzymes take over.",
            },
          ],
        },
        11: {
          focusSummary: "Measure spirometric lung tidal volume and analyze enzymatic & renal physiology.",
          objectives: ["Connect thoracic diaphragm displacement to tidal air volume (mL)."],
          procedureSteps: ["Adjust diaphragm contraction and record tidal volume changes alongside enzyme kinetics."],
          explanation: "Normal resting tidal volume (~500 mL) increases during deep inspiration as diaphragm excursion lowers intrapulmonary pressure.",
          realWorldApps: ["Pulmonary function testing"],
          formulas: ["Minute Ventilation = Tidal Volume × Breathing Rate"],
          quiz: [
            {
              question: "Typical resting adult human tidal volume per breath is approximately:",
              options: ["500 mL", "50 mL", "5000 mL", "10 mL"],
              correctIndex: 0,
              explanation: "Average resting tidal volume is around 500 mL.",
            },
          ],
        },
      }}
    >
      {({ activeClass }) => {
        const mode = modeOverride || (activeClass === 6 ? "nutrition" : "digestion_lung");
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "nutrition", label: "Balanced Diet & Deficiencies (Cl 6)" },
                { id: "digestion_lung", label: "Enzymes, Lung Model & Nephron (Cl 7–11)" },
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

            {mode === "nutrition" ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Balanced Diet Builder &amp; Deficiency Checker
                  </h2>
                  <div className={`rounded-xl border p-4 text-xs space-y-1 ${isBalanced ? "border-emerald-500/40 bg-emerald-500/10" : "border-amber-500/40 bg-amber-500/10"}`}>
                    <p className="font-black text-sm">
                      {isBalanced ? "✓ Complete Balanced Diet!" : "⚠ Missing Essential Nutrient Groups"}
                    </p>
                    {!hasProt && <p>• Missing Protein → Risk of stunted growth / Kwashiorkor</p>}
                    {!hasVit && <p>• Missing Vitamins &amp; Minerals → Risk of Scurvy, Rickets, or Anemia</p>}
                    {!hasCarb && <p>• Missing Carbohydrates → Low quick energy</p>}
                    {!hasFat && <p>• Missing Healthy Fats → Poor fat-soluble vitamin absorption (A, D, E, K)</p>}
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-2.5">
                  <h3 className="text-sm font-black text-foreground">Select Daily Foods</h3>
                  {FOODS.map((f) => {
                    const active = selectedFoods.includes(f.id);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => toggleFood(f.id)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border text-xs font-bold flex justify-between cursor-pointer ${
                          active ? "bg-primary/10 border-primary text-primary" : "bg-muted/30 border-border text-foreground"
                        }`}
                      >
                        <span>{f.name} ({f.group})</span>
                        <span>{active ? "✓ Added" : "+ Add"}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Digestive Enzyme pH &amp; Bell-Jar Lung Spirometer
                  </h2>
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Enzyme Activity</div>
                      <div className="font-black text-emerald-500 text-lg">{enzymeActivityPct}%</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Inhaled Tidal Volume</div>
                      <div className="font-black text-primary text-lg">{tidalVolMl} mL</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Nephron Filtration</div>
                      <div className="font-black">Glucose &amp; Water Reabsorbed</div>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                  <div className="flex gap-1.5">
                    {(["amylase", "pepsin", "lipase"] as const).map((e) => (
                      <button key={e} type="button" onClick={() => setEnzymeType(e)} className={`flex-1 py-1.5 rounded-lg text-xs font-bold border capitalize cursor-pointer ${enzymeType === e ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"}`}>
                        {e}
                      </button>
                    ))}
                  </div>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Digestive Organ pH ({gutPh.toFixed(1)})</span>
                    <input type="range" min={1} max={10} step={0.2} value={gutPh} onChange={(e) => setGutPh(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Diaphragm Contraction ({diaphragmPull}%)</span>
                    <input type="range" min={10} max={100} step={5} value={diaphragmPull} onChange={(e) => setDiaphragmPull(Number(e.target.value))} className="w-full" />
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
