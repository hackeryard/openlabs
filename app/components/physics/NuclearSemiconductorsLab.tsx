"use client";

import React, { useState, useMemo } from "react";
import SchoolLabShell from "@/app/components/school/SchoolLabShell";

const ISOTOPES: Record<string, { name: string; halfLifeYears: number; unit: string }> = {
  po210: { name: "Polonium-210", halfLifeYears: 0.38, unit: "years (138 days)" },
  c14: { name: "Carbon-14", halfLifeYears: 5730, unit: "years" },
  u238: { name: "Uranium-238", halfLifeYears: 4.468e9, unit: "years" },
};

export default function NuclearSemiconductorsLab() {
  const [mode, setMode] = useState<"nuclear" | "diode">("nuclear");

  // Nuclear
  const [isotopeKey, setIsotopeKey] = useState("c14");
  const [halfLivesElapsed, setHalfLivesElapsed] = useState(1.5);
  const [initialNuclei, setInitialNuclei] = useState(1000);

  // Diode
  const [diodeType, setDiodeType] = useState<"pn" | "zener">("pn");
  const [biasVoltageV, setBiasVoltageV] = useState(0.7);
  const [zenerVz, setZenerVz] = useState(5.1);

  const isotope = ISOTOPES[isotopeKey];
  const remainingNuclei = Math.round(initialNuclei * Math.pow(0.5, halfLivesElapsed));
  const decayedNuclei = initialNuclei - remainingNuclei;

  const diodeCurrentMa = useMemo(() => {
    if (biasVoltageV >= 0) {
      if (biasVoltageV < 0.5) return biasVoltageV * 0.2;
      return Math.min(80, 0.1 * Math.exp((biasVoltageV - 0.5) * 12));
    }
    if (diodeType === "zener" && Math.abs(biasVoltageV) >= zenerVz) {
      return -Math.min(60, (Math.abs(biasVoltageV) - zenerVz) * 30 + 2);
    }
    return -0.001;
  }, [biasVoltageV, diodeType, zenerVz]);

  const handleReset = () => {
    setMode("nuclear");
    setIsotopeKey("c14");
    setHalfLivesElapsed(1.5);
    setInitialNuclei(1000);
    setDiodeType("pn");
    setBiasVoltageV(0.7);
    setZenerVz(5.1);
  };

  return (
    <SchoolLabShell
      labId="physics/nuclear-semiconductors"
      title="Radioactive Decay, Nuclear Energy & PN/Zener Diode Lab"
      subject="physics"
      type="simulation"
      topic="Nuclear Physics & Semiconductor Diodes"
      supportedClasses={[12]}
      defaultClass={12}
      estimatedMinutes={16}
      materials={["Isotope Counter", "PN Junction Diode", "Zener Voltage Regulator", "DC Bias Supply"]}
      variables={{
        independent: "Elapsed half-lives or diode bias voltage V",
        dependent: "Remaining undecayed nuclei N(t) or diode current I (mA)",
        controlled: "Initial sample N₀ = 1000 nuclei or ambient temperature 300 K",
      }}
      challengeParams={{
        remainingNuclei,
        diodeCurrentMa: Number(diodeCurrentMa.toFixed(2)),
      }}
      onReset={handleReset}
      classContent={{
        12: {
          focusSummary: "Simulate exponential radioactive decay N(t) = N₀(1/2)^(t/t½) and PN/Zener diode I-V curves.",
          objectives: [
            "Verify exponential decay across half-lives N(t) = N₀ e^(-λt).",
            "Distinguish forward-bias conduction (~0.7 V knee) from reverse-bias Zener breakdown.",
          ],
          procedureSteps: [
            "Advance Half-Lives Elapsed from 0 to 4 and record N(t) remaining.",
            "Switch to Semiconductor Diode mode and sweep voltage across −8 V to +1.0 V.",
          ],
          explanation:
            "Radioactive decay obeys first-order probability N(t) = N₀(1/2)^(t/t½). In semiconductors, a PN junction conducts exponentially above the ~0.7 V silicon barrier in forward bias, while a Zener diode stabilizes reverse breakdown voltage at Vz.",
          realWorldApps: ["Radiocarbon dating", "Nuclear medicine PET/tracers", "Zener DC voltage regulators", "LEDs & solar cells"],
          formulas: ["N(t) = N₀ e^(−λt)", "t½ = ln(2) / λ", "E = Δm c²"],
          quiz: [
            {
              question: "Starting with 1000 Carbon-14 nuclei, how many remain undecayed after 3 half-lives?",
              options: ["125", "250", "333", "500"],
              correctIndex: 0,
              explanation: "1000 × (1/2)³ = 1000 / 8 = 125 nuclei.",
            },
            {
              question: "What is the primary application of a Zener diode operated in reverse breakdown?",
              options: ["Constant DC voltage regulation", "Nuclear fission", "Increasing AC frequency", "Blocking forward current"],
              correctIndex: 0,
              explanation: "A Zener diode maintains a nearly constant reverse voltage Vz across large current changes.",
            },
          ],
        },
      }}
    >
      {() => (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: "nuclear", label: "Radioactive Half-Life Decay" },
              { id: "diode", label: "PN & Zener Diode I-V Curve" },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id as any)}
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

          {mode === "nuclear" ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                  Exponential Decay Curve ({isotope.name})
                </h2>
                <div className="grid grid-cols-10 gap-1 p-3 rounded-xl border border-border bg-muted/20">
                  {Array.from({ length: 50 }).map((_, i) => {
                    const active = i < Math.round((remainingNuclei / initialNuclei) * 50);
                    return (
                      <span
                        key={i}
                        className={`h-3 w-3 rounded-full mx-auto ${active ? "bg-emerald-500" : "bg-muted-foreground/25"}`}
                      />
                    );
                  })}
                </div>
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="rounded-xl border border-border bg-muted/30 p-3">
                    <div className="text-muted-foreground">Undecayed N(t)</div>
                    <div className="font-black text-emerald-500">{remainingNuclei}</div>
                  </div>
                  <div className="rounded-xl border border-border bg-muted/30 p-3">
                    <div className="text-muted-foreground">Decayed Nuclei</div>
                    <div className="font-black text-rose-500">{decayedNuclei}</div>
                  </div>
                  <div className="rounded-xl border border-border bg-muted/30 p-3">
                    <div className="text-muted-foreground">Time Elapsed</div>
                    <div className="font-black">
                      {(halfLivesElapsed * isotope.halfLifeYears).toPrecision(3)} {isotope.unit}
                    </div>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                <h3 className="text-sm font-black text-foreground">Isotope &amp; Time Controls</h3>
                <div className="grid grid-cols-3 gap-1.5">
                  {Object.entries(ISOTOPES).map(([k, iso]) => (
                    <button key={k} type="button" onClick={() => setIsotopeKey(k)} className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border cursor-pointer ${isotopeKey === k ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"}`}>
                      {iso.name}
                    </button>
                  ))}
                </div>
                <label className="block text-xs space-y-1">
                  <span className="font-bold">Half-Lives Elapsed ({halfLivesElapsed.toFixed(1)} t½)</span>
                  <input type="range" min={0} max={5} step={0.25} value={halfLivesElapsed} onChange={(e) => setHalfLivesElapsed(Number(e.target.value))} className="w-full" />
                </label>
                <label className="block text-xs space-y-1">
                  <span className="font-bold">Initial Sample N₀ ({initialNuclei})</span>
                  <input type="range" min={200} max={2000} step={200} value={initialNuclei} onChange={(e) => setInitialNuclei(Number(e.target.value))} className="w-full" />
                </label>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                  {diodeType === "pn" ? "Silicon PN Junction" : "Zener Regulator"} Characteristic
                </h2>
                <div className="grid grid-cols-3 gap-3 text-xs">
                  <div className="rounded-xl border border-border bg-muted/30 p-3">
                    <div className="text-muted-foreground">Bias Voltage</div>
                    <div className="font-black">{biasVoltageV.toFixed(1)} V</div>
                  </div>
                  <div className="rounded-xl border border-border bg-muted/30 p-3">
                    <div className="text-muted-foreground">Diode Current</div>
                    <div className="font-black text-primary">{diodeCurrentMa.toFixed(2)} mA</div>
                  </div>
                  <div className="rounded-xl border border-border bg-muted/30 p-3">
                    <div className="text-muted-foreground">Region</div>
                    <div className="font-black">
                      {biasVoltageV >= 0.65
                        ? "Forward Conducting"
                        : biasVoltageV >= 0
                        ? "Below Knee (0.7 V)"
                        : diodeType === "zener" && Math.abs(biasVoltageV) >= zenerVz
                        ? "Zener Breakdown"
                        : "Reverse Blocking"}
                    </div>
                  </div>
                </div>
              </div>
              <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                <div className="flex gap-2">
                  {(["pn", "zener"] as const).map((t) => (
                    <button key={t} type="button" onClick={() => setDiodeType(t)} className={`flex-1 py-1.5 rounded-lg text-xs font-bold border uppercase cursor-pointer ${diodeType === t ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"}`}>
                      {t} Diode
                    </button>
                  ))}
                </div>
                <label className="block text-xs space-y-1">
                  <span className="font-bold">Applied Bias Voltage ({biasVoltageV.toFixed(1)} V)</span>
                  <input type="range" min={-8} max={1.0} step={0.1} value={biasVoltageV} onChange={(e) => setBiasVoltageV(Number(e.target.value))} className="w-full" />
                </label>
                {diodeType === "zener" && (
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Zener Voltage Vz ({zenerVz.toFixed(1)} V)</span>
                    <input type="range" min={3.3} max={6.8} step={0.1} value={zenerVz} onChange={(e) => setZenerVz(Number(e.target.value))} className="w-full" />
                  </label>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </SchoolLabShell>
  );
}
