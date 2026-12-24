"use client";

import React, { useState, useMemo } from "react";
import SchoolLabShell, { SchoolClassLevel } from "@/app/components/school/SchoolLabShell";

const METALS: Record<string, { name: string; c: number; alpha: number; k: number }> = {
  copper: { name: "Copper", c: 385, alpha: 17e-6, k: 401 },
  aluminum: { name: "Aluminum", c: 897, alpha: 23e-6, k: 237 },
  iron: { name: "Iron", c: 449, alpha: 12e-6, k: 80 },
  brass: { name: "Brass", c: 380, alpha: 19e-6, k: 109 },
};

export default function HeatCalorimetryLab() {
  const [modeOverride, setModeOverride] = useState<"transfer" | "calorimetry" | null>(null);

  // Conduction & Expansion
  const [metalKey, setMetalKey] = useState("copper");
  const [lengthM, setLengthM] = useState(1.0);
  const [deltaT, setDeltaT] = useState(60);

  // Calorimetry
  const [metalMassG, setMetalMassG] = useState(200);
  const [metalTempC, setMetalTempC] = useState(100);
  const [waterMassG, setWaterMassG] = useState(250);
  const [waterTempC, setWaterTempC] = useState(25);

  const metal = METALS[metalKey];
  const deltaLMm = metal.alpha * lengthM * deltaT * 1000;

  const eqTempC = useMemo(() => {
    const cWater = 4186;
    const mM = metalMassG / 1000;
    const mW = waterMassG / 1000;
    return (mM * metal.c * metalTempC + mW * cWater * waterTempC) / (mM * metal.c + mW * cWater);
  }, [metal.c, metalMassG, metalTempC, waterMassG, waterTempC]);

  const heatTransferredJ = (waterMassG / 1000) * 4186 * (eqTempC - waterTempC);

  const handleReset = () => {
    setModeOverride(null);
    setMetalKey("copper");
    setLengthM(1.0);
    setDeltaT(60);
    setMetalMassG(200);
    setMetalTempC(100);
    setWaterMassG(250);
    setWaterTempC(25);
  };

  return (
    <SchoolLabShell
      labId="physics/heat-calorimetry"
      title="Heat Transfer, Thermal Expansion & Calorimetry Lab"
      subject="physics"
      type="simulation"
      topic="Heat Transfer, Thermal Expansion & Calorimetry"
      supportedClasses={[7, 11]}
      defaultClass={7}
      estimatedMinutes={15}
      materials={["Metal Rods", "Bunsen Burner", "Insulated Calorimeter", "Thermometer"]}
      variables={{
        independent: "Metal type, temperature rise ΔT, and block/water masses",
        dependent: "Linear expansion ΔL, thermal conductivity, and equilibrium temperature",
        controlled: "Insulated calorimeter (zero heat lost to surroundings)",
      }}
      challengeParams={{
        eqTempC: Number(eqTempC.toFixed(1)),
        expansionMm: Number(deltaLMm.toFixed(3)),
      }}
      onReset={handleReset}
      classContent={{
        7: {
          focusSummary: "Compare thermal conduction across metals, convection/radiation, and linear thermal expansion.",
          objectives: [
            "Rank metals by thermal conductivity (Copper > Aluminum > Brass > Iron).",
            "Observe how heating causes solids to expand linearly.",
          ],
          procedureSteps: [
            "Select Copper vs Iron and raise temperature ΔT from 20°C to 100°C.",
            "Compare thermal conductivity k and linear expansion ΔL in mm.",
          ],
          explanation:
            "Heat transfers from hotter to cooler regions by conduction (solids), convection (fluids), and radiation (vacuum). Heating also increases particle vibration amplitude, causing thermal expansion.",
          realWorldApps: ["Railway track expansion gaps", "Cooking pan copper bases", "Thermos flask vacuum insulation"],
          formulas: ["ΔL = α L₀ ΔT"],
          quiz: [
            {
              question: "Why are small gaps left between railway track rails?",
              options: ["To allow thermal expansion in hot summer weather", "To make trains louder", "To hold rainwater", "To reduce gravity"],
              correctIndex: 0,
              explanation: "Steel rails expand when heated; gaps prevent buckling.",
            },
          ],
        },
        11: {
          focusSummary: "Measure specific heat capacity and thermal equilibrium using Q = mcΔT in a calorimeter.",
          objectives: [
            "Apply energy conservation (Q_lost = Q_gained) to predict equilibrium temperature T_eq.",
          ],
          procedureSteps: [
            "Switch to Calorimetry mode, heat a metal block to 100°C, and immerse it in cooler water.",
            "Compare the equilibrium temperature for Aluminum (high c) vs Copper (low c).",
          ],
          explanation:
            "In an isolated calorimeter, heat lost by the hot metal equals heat gained by water: m_m c_m (T_m − T_eq) = m_w c_w (T_eq − T_w).",
          realWorldApps: ["Engine coolant heat capacity", "Bomb calorimetry in nutrition"],
          formulas: ["Q = m c ΔT", "m_m c_m (T_m − T_eq) = m_w c_w (T_eq − T_w)"],
          quiz: [
            {
              question: "200 g of Aluminum (c = 897 J/kg·K) vs 200 g of Copper (c = 385 J/kg·K) at 100°C are dropped into identical water cups. Which raises water temperature more?",
              options: ["Aluminum", "Copper", "Both identical", "Water cools down"],
              correctIndex: 0,
              explanation: "Aluminum has more than double the specific heat capacity of copper, storing more thermal energy per °C.",
            },
          ],
        },
      }}
    >
      {({ activeClass }) => {
        const mode = modeOverride || (activeClass === 7 ? "transfer" : "calorimetry");
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "transfer", label: "Conduction & Thermal Expansion (Cl 7)" },
                { id: "calorimetry", label: "Calorimetry Q = mcΔT (Cl 11)" },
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

            {mode === "transfer" ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Metal Bar Thermal Expansion &amp; Conductivity
                  </h2>
                  <div className="rounded-xl border border-border bg-muted/30 p-5 space-y-3">
                    <div className="h-8 rounded-lg bg-gradient-to-r from-rose-500 via-amber-500 to-sky-500 transition-all" style={{ width: `${75 + deltaLMm * 8}%` }} />
                    <div className="grid grid-cols-3 gap-3 text-xs pt-2">
                      <div><strong>Conductivity k:</strong> {metal.k} W/(m·K)</div>
                      <div><strong>Coeff α:</strong> {(metal.alpha * 1e6).toFixed(0)} × 10⁻⁶ /K</div>
                      <div className="text-primary font-bold"><strong>Expansion ΔL:</strong> +{deltaLMm.toFixed(3)} mm</div>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h3 className="text-sm font-black text-foreground">Heating Controls</h3>
                  <div className="grid grid-cols-2 gap-1.5">
                    {Object.entries(METALS).map(([k, m]) => (
                      <button key={k} type="button" onClick={() => setMetalKey(k)} className={`py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${metalKey === k ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"}`}>
                        {m.name}
                      </button>
                    ))}
                  </div>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Rod Length L₀ ({lengthM.toFixed(1)} m)</span>
                    <input type="range" min={0.5} max={3} step={0.1} value={lengthM} onChange={(e) => setLengthM(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Temperature Rise ΔT ({deltaT} °C)</span>
                    <input type="range" min={10} max={200} step={5} value={deltaT} onChange={(e) => setDeltaT(Number(e.target.value))} className="w-full" />
                  </label>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Insulated Calorimeter Equilibrium Mixer
                  </h2>
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">{metal.name} (c={metal.c})</div>
                      <div className="font-black">{metalMassG} g @ {metalTempC}°C</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Water (c=4186)</div>
                      <div className="font-black">{waterMassG} g @ {waterTempC}°C</div>
                    </div>
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3">
                      <div className="text-emerald-600 dark:text-emerald-400">Final Equilibrium</div>
                      <div className="font-black text-lg text-emerald-600 dark:text-emerald-400">{eqTempC.toFixed(2)} °C</div>
                    </div>
                  </div>
                  <p className="text-xs font-bold">
                    Heat Transferred Q = <span className="text-primary">{heatTransferredJ.toFixed(0)} J</span>
                  </p>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                  <h3 className="text-sm font-black text-foreground">Calorimeter Controls</h3>
                  <div className="grid grid-cols-2 gap-1.5">
                    {Object.entries(METALS).map(([k, m]) => (
                      <button key={k} type="button" onClick={() => setMetalKey(k)} className={`py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${metalKey === k ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"}`}>
                        {m.name}
                      </button>
                    ))}
                  </div>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Metal Mass ({metalMassG} g) &amp; Initial Temp ({metalTempC}°C)</span>
                    <input type="range" min={50} max={500} step={25} value={metalMassG} onChange={(e) => setMetalMassG(Number(e.target.value))} className="w-full" />
                    <input type="range" min={50} max={200} step={5} value={metalTempC} onChange={(e) => setMetalTempC(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Water Mass ({waterMassG} g) &amp; Initial Temp ({waterTempC}°C)</span>
                    <input type="range" min={100} max={500} step={25} value={waterMassG} onChange={(e) => setWaterMassG(Number(e.target.value))} className="w-full" />
                    <input type="range" min={10} max={40} step={1} value={waterTempC} onChange={(e) => setWaterTempC(Number(e.target.value))} className="w-full" />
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
