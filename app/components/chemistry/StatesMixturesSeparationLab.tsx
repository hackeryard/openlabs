"use client";

import React, { useState, useMemo } from "react";
import SchoolLabShell, { SchoolClassLevel } from "@/app/components/school/SchoolLabShell";

const MIXTURES: Record<
  string,
  { name: string; bestMethod: string; explanation: string; bpDiff?: string }
> = {
  sand_water: {
    name: "Sand + Water (Insoluble Suspension)",
    bestMethod: "filtration",
    explanation: "Sand is insoluble; sedimentation + filtration traps sand on filter paper while clear water passes as filtrate.",
  },
  salt_water: {
    name: "Salt + Water (True Solution)",
    bestMethod: "evaporation",
    explanation: "Dissolved salt passes through filter paper; gentle evaporation/crystallization recovers pure salt crystals.",
  },
  ethanol_water: {
    name: "Ethanol (78°C) + Water (100°C)",
    bestMethod: "distillation",
    explanation: "Fractional distillation separates miscible liquids by boiling point: ethanol vaporizes first at 78°C.",
  },
  camphor_salt: {
    name: "Camphor + Common Salt",
    bestMethod: "sublimation",
    explanation: "Camphor sublimes directly from solid to vapor upon gentle heating, leaving salt behind.",
  },
  ink_dyes: {
    name: "Black Ink Dye Pigments",
    bestMethod: "chromatography",
    explanation: "Paper chromatography separates dissolved pigments by differential solubility & capillary mobility (Rf).",
  },
};

export default function StatesMixturesSeparationLab() {
  const [modeOverride, setModeOverride] = useState<"states" | "separation" | null>(null);
  const [heatInput, setHeatInput] = useState(45);
  const [mixtureKey, setMixtureKey] = useState("sand_water");
  const [chosenMethod, setChosenMethod] = useState("filtration");
  const [solventFrontCm, setSolventFrontCm] = useState(10);
  const [dyeDistCm, setDyeDistCm] = useState(6.5);

  // Heating curve mapping: 0..20 = ice (-20..0), 20..40 = melting plateau 0C, 40..70 = liquid 0..100C, 70..90 = boiling plateau 100C, 90..100 = steam 100..130C
  const thermalState = useMemo(() => {
    if (heatInput < 20) return { tempC: -20 + heatInput, state: "Solid (Ice)", latent: false };
    if (heatInput < 40) return { tempC: 0, state: "Melting Plateau (Solid ⇌ Liquid)", latent: true };
    if (heatInput < 70) return { tempC: ((heatInput - 40) / 30) * 100, state: "Liquid (Water)", latent: false };
    if (heatInput < 90) return { tempC: 100, state: "Boiling Plateau (Liquid ⇌ Gas)", latent: true };
    return { tempC: 100 + (heatInput - 90) * 3, state: "Gas (Water Vapor / Steam)", latent: false };
  }, [heatInput]);

  const mix = MIXTURES[mixtureKey];
  const isMethodOptimal = mix.bestMethod === chosenMethod;
  const rfValue = dyeDistCm / Math.max(1, solventFrontCm);

  const handleReset = () => {
    setModeOverride(null);
    setHeatInput(45);
    setMixtureKey("sand_water");
    setChosenMethod("filtration");
    setSolventFrontCm(10);
    setDyeDistCm(6.5);
  };

  return (
    <SchoolLabShell
      labId="chemistry/states-mixtures-separation"
      title="States of Matter, Latent Heat & Mixture Separation Lab"
      subject="chemistry"
      type="simulation"
      topic="States of Matter, Phase Changes & Separation Techniques"
      supportedClasses={[6, 7, 8, 9]}
      defaultClass={6}
      estimatedMinutes={16}
      materials={["Filter Funnel & Paper", "Evaporating Dish", "Distillation Flask", "Chromatography Strip", "Virtual Hotplate"]}
      variables={{
        independent: "Thermal energy added or separation technique selected",
        dependent: "Particle phase temperature, latent heat plateau, separation success, and Rf value",
        controlled: "Standard atmospheric pressure (1 atm)",
      }}
      safetyNote="Virtual simulation only: never heat flammable solvents like ethanol over an open flame in real life."
      challengeParams={{
        tempC: Number(thermalState.tempC.toFixed(1)),
        rfValue: Number(rfValue.toFixed(2)),
      }}
      onReset={handleReset}
      classContent={{
        6: {
          focusSummary: "Explore solids, liquids, gases, melting/freezing, and basic separation (filtration, sieving, evaporation).",
          objectives: [
            "Compare particle spacing and motion in solids, liquids, and gases.",
            "Choose the right separation technique for sand-water vs salt-water mixtures.",
          ],
          procedureSteps: [
            "Sweep Thermal Energy Added from 0% to 100% and watch ice melt into water and boil into steam.",
            "Switch to Mixture Separation and test Sand + Water vs Salt + Water.",
          ],
          explanation:
            "Solids have tightly packed vibrating particles, liquids flow past each other, and gases move freely. Insoluble solids separate by filtration, while dissolved solids require evaporation.",
          realWorldApps: ["Drinking water filtration", "Sea-salt solar evaporation pans", "Kitchen sieving"],
          formulas: ["Boiling Point of Water = 100 °C", "Freezing Point = 0 °C"],
          quiz: [
            {
              question: "Which technique separates dissolved table salt from water?",
              options: ["Evaporation", "Handpicking", "Sieving", "Magnetism"],
              correctIndex: 0,
              explanation: "Dissolved salt passes through sieves and filter paper, so evaporating the water recovers the salt.",
            },
          ],
        },
        7: {
          focusSummary: "Compare crystallization, distillation, and paper chromatography for purifying mixtures.",
          objectives: [
            "Distinguish evaporation from slow crystallization and simple distillation.",
          ],
          procedureSteps: [
            "Test Ethanol + Water and Black Ink Dye mixtures in the Separation Workbench.",
          ],
          explanation:
            "Distillation condenses vapor to recover pure liquid solvent, while chromatography separates dissolved pigments traveling at different speeds along paper.",
          realWorldApps: ["Purifying drinking water by distillation", "Ink dye forensics"],
          formulas: ["Rf = Distance moved by dye / Distance moved by solvent"],
          quiz: [
            {
              question: "Which method separates different colored pigments in black ink?",
              options: ["Chromatography", "Sedimentation", "Sieving", "Decantation"],
              correctIndex: 0,
              explanation: "Chromatography separates soluble dyes based on differences in solubility and adsorption.",
            },
          ],
        },
        8: {
          focusSummary: "Analyze concentration, chromatography Rf ratios, and fractional distillation.",
          objectives: [
            "Calculate chromatography retention factor Rf.",
          ],
          procedureSteps: [
            "Adjust Dye Spot Distance and Solvent Front to compute Rf = d_dye / d_solvent.",
          ],
          explanation:
            "Every pure pigment has a reproducible Rf value (0 to 1) in a fixed solvent system.",
          realWorldApps: ["Food coloring quality testing", "Petroleum fractional distillation"],
          formulas: ["Rf = d_solute / d_solvent"],
          quiz: [
            {
              question: "If a dye travels 6.0 cm while the solvent front travels 10.0 cm, what is Rf?",
              options: ["0.60", "1.67", "6.0", "4.0"],
              correctIndex: 0,
              explanation: "Rf = 6.0 / 10.0 = 0.60.",
            },
          ],
        },
        9: {
          focusSummary: "Investigate latent heat plateaus, sublimation (camphor), and fractional distillation.",
          objectives: [
            "Explain why temperature stays constant during melting (0°C) and boiling (100°C) plateaus.",
            "Separate sublimable solids (camphor) from non-sublimable salts.",
          ],
          procedureSteps: [
            "Observe the temperature stay flat at 0°C (20–40% heat) and 100°C (70–90% heat) as latent heat breaks intermolecular forces.",
          ],
          explanation:
            "During a phase change, supplied heat energy (latent heat of fusion or vaporization) breaks intermolecular attractions rather than increasing kinetic energy, keeping temperature constant.",
          realWorldApps: ["Steam burns carrying latent heat", "Ice-pack cooling", "Crude oil fractional columns"],
          formulas: ["Q = m L_f (fusion)", "Q = m L_v (vaporization)"],
          quiz: [
            {
              question: "Why does water temperature stay at 100°C while boiling even though heat is continuously supplied?",
              options: [
                "Heat is absorbed as latent heat of vaporization to separate liquid molecules into gas",
                "Thermometers stop working at 100°C",
                "Water freezes at 100°C",
                "Heat disappears completely",
              ],
              correctIndex: 0,
              explanation: "Latent heat overcomes intermolecular forces during the liquid-to-vapor phase change.",
            },
          ],
        },
      }}
    >
      {({ activeClass }) => {
        const mode = modeOverride || (activeClass === 6 || activeClass === 9 ? "states" : "separation");
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "states", label: "States & Latent Heat Curve" },
                { id: "separation", label: "Mixture Separation & Chromatography" },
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

            {mode === "states" ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Particle Phase State &amp; Heating Curve
                  </h2>
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Temperature</div>
                      <div className="font-black text-lg">{thermalState.tempC.toFixed(1)} °C</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3 col-span-2">
                      <div className="text-muted-foreground">Active Phase</div>
                      <div className="font-black text-primary text-sm">{thermalState.state}</div>
                    </div>
                  </div>
                  <div className="rounded-xl border border-border bg-muted/30 p-4 text-xs">
                    {thermalState.latent ? (
                      <p className="text-amber-600 dark:text-amber-400 font-bold">
                        Latent Heat Plateau Active: Temperature stays constant while intermolecular bonds rearrange!
                      </p>
                    ) : (
                      <p className="text-muted-foreground">
                        Sensible Heating: Particle kinetic energy rises proportionally with thermal energy input.
                      </p>
                    )}
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Thermal Energy Supplied ({heatInput}%)</span>
                    <input type="range" min={0} max={100} step={1} value={heatInput} onChange={(e) => setHeatInput(Number(e.target.value))} className="w-full" />
                  </label>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Mixture Separation Workbench
                  </h2>
                  <div className={`rounded-xl border p-4 text-xs space-y-1 ${isMethodOptimal ? "border-emerald-500/40 bg-emerald-500/10" : "border-amber-500/40 bg-amber-500/10"}`}>
                    <p className="font-black text-sm">
                      {isMethodOptimal ? "✓ Effective Separation Method!" : "⚠ Sub-optimal Method for This Mixture"}
                    </p>
                    <p>{mix.explanation}</p>
                  </div>
                  {chosenMethod === "chromatography" && (
                    <div className="rounded-xl border border-border bg-muted/30 p-4 text-xs space-y-1">
                      <p><strong>Solvent Front:</strong> {solventFrontCm} cm &bull; <strong>Pigment Spot:</strong> {dyeDistCm} cm</p>
                      <p className="text-primary font-bold">Retention Factor Rf = {rfValue.toFixed(2)}</p>
                    </div>
                  )}
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Select Mixture</span>
                    <select value={mixtureKey} onChange={(e) => setMixtureKey(e.target.value)} className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-bold">
                      {Object.entries(MIXTURES).map(([k, m]) => (
                        <option key={k} value={k}>{m.name}</option>
                      ))}
                    </select>
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Select Separation Method</span>
                    <select value={chosenMethod} onChange={(e) => setChosenMethod(e.target.value)} className="w-full rounded-xl border border-border bg-background px-3 py-2 text-xs font-bold">
                      <option value="filtration">Filtration</option>
                      <option value="evaporation">Evaporation / Crystallization</option>
                      <option value="distillation">Fractional Distillation</option>
                      <option value="sublimation">Sublimation</option>
                      <option value="chromatography">Paper Chromatography</option>
                    </select>
                  </label>
                  {chosenMethod === "chromatography" && (
                    <label className="block text-xs space-y-1">
                      <span className="font-bold">Pigment Spot Distance ({dyeDistCm.toFixed(1)} / {solventFrontCm} cm)</span>
                      <input type="range" min={1} max={solventFrontCm} step={0.5} value={dyeDistCm} onChange={(e) => setDyeDistCm(Number(e.target.value))} className="w-full" />
                    </label>
                  )}
                </div>
              </div>
            )}
          </div>
        );
      }}
    </SchoolLabShell>
  );
}
