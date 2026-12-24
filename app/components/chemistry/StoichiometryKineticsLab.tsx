"use client";

import React, { useState, useMemo } from "react";
import SchoolLabShell, { SchoolClassLevel } from "@/app/components/school/SchoolLabShell";

export default function StoichiometryKineticsLab() {
  const [modeOverride, setModeOverride] = useState<"balancer" | "equilibrium_kinetics" | null>(null);

  // Equation: a H2 + b O2 -> c H2O  (target 2, 1, 2)
  const [cA, setCA] = useState(1);
  const [cB, setCB] = useState(1);
  const [cC, setCC] = useState(1);
  const [molesH2, setMolesH2] = useState(4);
  const [molesO2, setMolesO2] = useState(3);

  // Equilibrium & Beer-Lambert
  const [tempKelvin, setTempKelvin] = useState(500);
  const [pressureAtm, setPressureAtm] = useState(100);
  const [catalystActive, setCatalystActive] = useState(false);
  const [concMm, setConcMm] = useState(0.5);

  const isBalanced = cA * 2 === cC * 2 && cB * 2 === cC && cA > 0 && cB > 0 && cC > 0;
  const maxWaterFromH2 = molesH2; // 1:1
  const maxWaterFromO2 = molesO2 * 2; // 1:2
  const waterYieldMol = Math.min(maxWaterFromH2, maxWaterFromO2);
  const limitingReagent = maxWaterFromH2 < maxWaterFromO2 ? "H₂" : maxWaterFromO2 < maxWaterFromH2 ? "O₂" : "None (Exact Stoichiometric)";

  // Le Chatelier Haber Process: N2 + 3H2 <-> 2NH3 (exothermic)
  const nh3YieldPct = useMemo(() => {
    const pFactor = Math.min(45, (pressureAtm / 200) * 35);
    const tPenalty = ((tempKelvin - 300) / 500) * 30;
    return Math.max(5, Math.min(85, 45 + pFactor - tPenalty));
  }, [pressureAtm, tempKelvin]);

  const activationEnergyKj = catalystActive ? 45 : 85;
  const absorbance = 1.6 * 1.0 * concMm; // A = epsilon * b * c

  const handleReset = () => {
    setModeOverride(null);
    setCA(1);
    setCB(1);
    setCC(1);
    setMolesH2(4);
    setMolesO2(3);
    setTempKelvin(500);
    setPressureAtm(100);
    setCatalystActive(false);
    setConcMm(0.5);
  };

  return (
    <SchoolLabShell
      labId="chemistry/stoichiometry-kinetics"
      title="Stoichiometry, Balancing, Equilibrium & Kinetics Studio"
      subject="chemistry"
      type="simulation"
      topic="Equation Balancing, Limiting Reagents, Equilibrium & Kinetics"
      supportedClasses={[8, 9, 10, 11, 12]}
      defaultClass={9}
      estimatedMinutes={17}
      materials={["Molecular Atom Counter", "Haber Reactor Chamber", "UV-Vis Spectrophotometer"]}
      variables={{
        independent: "Stoichiometric coefficients, reactant moles, temperature, pressure, or concentration",
        dependent: "Atom conservation, limiting reagent yield, equilibrium % NH₃, or absorbance A",
        controlled: "1.0 cm cuvette path length, closed reactor volume",
      }}
      safetyNote="Virtual simulation only: industrial Haber ammonia synthesis operates under extreme high-pressure engineering controls."
      challengeParams={{
        isBalanced,
        waterYieldMol,
        nh3YieldPct: Number(nh3YieldPct.toFixed(1)),
      }}
      onReset={handleReset}
      classContent={{
        8: {
          focusSummary: "Balance chemical equations while verifying conservation of every atom.",
          objectives: ["Adjust integer coefficients so reactant atoms equal product atoms."],
          procedureSteps: ["Adjust H₂, O₂, and H₂O coefficients until Left Atoms = Right Atoms."],
          explanation: "Matter is neither created nor destroyed in chemical reactions; balanced equations enforce equal atom counts on both sides.",
          realWorldApps: ["Rocket hydrogen combustion", "Combustion air-fuel tuning"],
          formulas: ["2H₂ + O₂ → 2H₂O"],
          quiz: [
            {
              question: "In the balanced equation aH₂ + bO₂ → cH₂O, what are (a, b, c)?",
              options: ["(2, 1, 2)", "(1, 1, 1)", "(2, 2, 2)", "(1, 2, 2)"],
              correctIndex: 0,
              explanation: "2 H₂ + 1 O₂ produces 2 H₂O (4 H atoms and 2 O atoms on each side).",
            },
          ],
        },
        9: {
          focusSummary: "Calculate molecular masses, mole ratios, and conservation of mass.",
          objectives: ["Verify total reactant mass in grams equals total product mass."],
          procedureSteps: ["Balance the equation and compute product yield in moles and grams (M_H2O = 18 g/mol)."],
          explanation: "1 mole equals 6.022 × 10²³ entities; balancing gives exact mole ratios.",
          realWorldApps: ["Pharmaceutical pill formulation"],
          formulas: ["n = m / M", "Total Mass_reactants = Total Mass_products"],
          quiz: [
            {
              question: "What is the molar mass of H₂O (H = 1 g/mol, O = 16 g/mol)?",
              options: ["18 g/mol", "17 g/mol", "20 g/mol", "34 g/mol"],
              correctIndex: 0,
              explanation: "2(1) + 16 = 18 g/mol.",
            },
          ],
        },
        10: {
          focusSummary: "Master balancing combination, decomposition, and redox equations.",
          objectives: ["Verify atom balance across combination reactions."],
          procedureSteps: ["Balance the hydrogen-oxygen synthesis equation and test excess vs stoichiometric mixtures."],
          explanation: "Combination reactions unite simpler reactants into a compound with conserved atoms.",
          realWorldApps: ["Hydrogen fuel cells"],
          formulas: ["2H₂ + O₂ → 2H₂O"],
          quiz: [
            {
              question: "2H₂ + O₂ → 2H₂O is an example of which reaction type?",
              options: ["Combination (Synthesis) & Redox", "Decomposition", "Double displacement", "Precipitation"],
              correctIndex: 0,
              explanation: "Two reactants combine to form one product while hydrogen is oxidized and oxygen is reduced.",
            },
          ],
        },
        11: {
          focusSummary: "Identify limiting reagents and shift chemical equilibrium via Le Chatelier's Principle.",
          objectives: [
            "Determine the limiting reagent and compute theoretical yield.",
            "Predict equilibrium shifts for N₂ + 3H₂ ⇌ 2NH₃ (ΔH < 0) under pressure and temperature.",
          ],
          procedureSteps: [
            "Vary H₂ and O₂ moles to identify which reactant runs out first.",
            "Switch to Equilibrium & Kinetics and raise pressure / lower temperature to maximize NH₃ yield.",
          ],
          explanation:
            "The limiting reagent stops the reaction first and bounds product yield. In exothermic Haber equilibrium (4 gas moles → 2 gas moles), higher pressure and lower temperature shift equilibrium toward NH₃.",
          realWorldApps: ["Industrial fertilizer ammonia synthesis"],
          formulas: ["Theoretical Yield = min(moles_A / a, moles_B / b) × c"],
          quiz: [
            {
              question: "In N₂ + 3H₂ ⇌ 2NH₃ (ΔH = −92 kJ), increasing total pressure shifts equilibrium:",
              options: ["Right, toward fewer gas moles (NH₃)", "Left, toward more gas moles", "No change", "Destroys catalyst"],
              correctIndex: 0,
              explanation: "Higher pressure favors the side with fewer gaseous molecules (2 moles vs 4 moles).",
            },
          ],
        },
        12: {
          focusSummary: "Analyze catalyst activation energy Ea and UV-Vis Beer-Lambert calibration (A = εbc).",
          objectives: [
            "Observe how catalysts lower activation energy Ea without changing equilibrium yield.",
            "Apply Beer-Lambert Law A = εbc in UV-Vis spectroscopy.",
          ],
          procedureSteps: [
            "Toggle the Catalyst switch and vary analyte concentration in Beer-Lambert mode.",
          ],
          explanation:
            "A catalyst provides an alternative pathway with lower activation energy Ea, speeding up both forward and reverse rates equally. Absorbance scales linearly with concentration: A = εbc.",
          realWorldApps: ["Catalytic converters", "Clinical blood spectrophotometry"],
          formulas: ["k = A e^(−Ea/RT)", "A = ε b c"],
          quiz: [
            {
              question: "How does adding a catalyst affect the activation energy Ea and final equilibrium yield?",
              options: [
                "Lowers Ea to speed up equilibrium arrival, leaves final yield unchanged",
                "Increases Ea and boosts equilibrium yield",
                "Eliminates ΔH completely",
                "Stops reverse reaction",
              ],
              correctIndex: 0,
              explanation: "Catalysts accelerate rate by lowering Ea for both directions without shifting K_eq.",
            },
          ],
        },
      }}
    >
      {({ activeClass }) => {
        const mode = modeOverride || (activeClass >= 11 ? "equilibrium_kinetics" : "balancer");
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "balancer", label: "Balancer & Limiting Reagent (Cl 8–11)" },
                { id: "equilibrium_kinetics", label: "Le Chatelier, Kinetics & UV-Vis (Cl 11–12)" },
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

            {mode === "balancer" ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Reaction Equation &amp; Limiting Reagent Reactor
                  </h2>
                  <div className="rounded-xl border border-border bg-muted/30 p-5 text-center space-y-3">
                    <p className="text-xl sm:text-2xl font-black font-mono">
                      {cA} H₂ + {cB} O₂ → {cC} H₂O
                    </p>
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-black ${isBalanced ? "bg-emerald-500/15 text-emerald-500" : "bg-amber-500/15 text-amber-500"}`}>
                      {isBalanced ? "✓ Balanced (Conservation of Mass Satisfied)" : `Left: ${cA * 2} H, ${cB * 2} O | Right: ${cC * 2} H, ${cC} O`}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Limiting Reagent</div>
                      <div className="font-black text-primary">{limitingReagent}</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">H₂O Yield</div>
                      <div className="font-black text-emerald-500">{waterYieldMol} mol ({waterYieldMol * 18} g)</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Total Mass Conserved</div>
                      <div className="font-black">{waterYieldMol * 18} g</div>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                  <h3 className="text-sm font-black text-foreground">Coefficients &amp; Moles</h3>
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <label className="space-y-1">
                      <span className="font-bold">a (H₂): {cA}</span>
                      <input type="range" min={1} max={4} step={1} value={cA} onChange={(e) => setCA(Number(e.target.value))} className="w-full" />
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold">b (O₂): {cB}</span>
                      <input type="range" min={1} max={4} step={1} value={cB} onChange={(e) => setCB(Number(e.target.value))} className="w-full" />
                    </label>
                    <label className="space-y-1">
                      <span className="font-bold">c (H₂O): {cC}</span>
                      <input type="range" min={1} max={4} step={1} value={cC} onChange={(e) => setCC(Number(e.target.value))} className="w-full" />
                    </label>
                  </div>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Available H₂ ({molesH2} mol)</span>
                    <input type="range" min={1} max={10} step={1} value={molesH2} onChange={(e) => setMolesH2(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Available O₂ ({molesO2} mol)</span>
                    <input type="range" min={1} max={10} step={1} value={molesO2} onChange={(e) => setMolesO2(Number(e.target.value))} className="w-full" />
                  </label>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Haber Equilibrium, Catalyst Ea &amp; Beer-Lambert UV-Vis
                  </h2>
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">NH₃ Equilibrium Yield</div>
                      <div className="font-black text-emerald-500 text-lg">{nh3YieldPct.toFixed(1)}%</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Activation Barrier Ea</div>
                      <div className="font-black text-primary text-lg">{activationEnergyKj} kJ/mol</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">UV-Vis Absorbance A</div>
                      <div className="font-black text-lg">{absorbance.toFixed(2)}</div>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Reactor Temperature ({tempKelvin} K)</span>
                    <input type="range" min={350} max={800} step={25} value={tempKelvin} onChange={(e) => setTempKelvin(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Reactor Pressure ({pressureAtm} atm)</span>
                    <input type="range" min={20} max={250} step={10} value={pressureAtm} onChange={(e) => setPressureAtm(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input type="checkbox" checked={catalystActive} onChange={(e) => setCatalystActive(e.target.checked)} />
                    <span>Add Iron Catalyst (Lowers Ea)</span>
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Analyte Concentration c ({concMm.toFixed(2)} mM)</span>
                    <input type="range" min={0.1} max={1.5} step={0.1} value={concMm} onChange={(e) => setConcMm(Number(e.target.value))} className="w-full" />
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
