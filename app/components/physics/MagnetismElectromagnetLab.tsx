"use client";

import React, { useState, useMemo } from "react";
import SchoolLabShell, { SchoolClassLevel } from "@/app/components/school/SchoolLabShell";

export default function MagnetismElectromagnetLab() {
  const [modeOverride, setModeOverride] = useState<"magnets" | "solenoid" | "lorentz" | null>(null);

  // Class 6 magnets
  const [poleA, setPoleA] = useState<"N" | "S">("N");
  const [poleB, setPoleB] = useState<"N" | "S">("S");
  const [testMaterial, setTestMaterial] = useState<"iron" | "nickel" | "copper" | "wood">("iron");

  // Class 8-10 solenoid
  const [coilTurns, setCoilTurns] = useState(100);
  const [currentA, setCurrentA] = useState(2.5);
  const [ironCore, setIronCore] = useState(true);

  // Class 12 Lorentz
  const [velocityScale, setVelocityScale] = useState(4);
  const [bTesla, setBTesla] = useState(1.5);

  const attracts = poleA !== poleB;
  const isFerromagnetic = testMaterial === "iron" || testMaterial === "nickel";
  const bSolenoidMt = useMemo(() => {
    const muFactor = ironCore ? 12 : 1;
    return ((4 * Math.PI * 1e-7 * (coilTurns / 0.1) * currentA * muFactor) * 1000);
  }, [coilTurns, currentA, ironCore]);
  const clipsLifted = Math.round(bSolenoidMt * 0.45);
  const lorentzForceN = 1.6e-19 * (velocityScale * 1e5) * bTesla;

  const handleReset = () => {
    setModeOverride(null);
    setPoleA("N");
    setPoleB("S");
    setTestMaterial("iron");
    setCoilTurns(100);
    setCurrentA(2.5);
    setIronCore(true);
    setVelocityScale(4);
    setBTesla(1.5);
  };

  return (
    <SchoolLabShell
      labId="physics/magnetism-electromagnet"
      title="Magnets, Electromagnets, Solenoids & Lorentz Force Lab"
      subject="physics"
      type="simulation"
      topic="Magnetism, Solenoids & Electromagnetism"
      supportedClasses={[6, 8, 10, 12]}
      defaultClass={6}
      estimatedMinutes={15}
      materials={["Bar Magnets", "Magnetic Compass", "Copper Solenoid Coil", "Soft Iron Core", "DC Power Supply"]}
      variables={{
        independent: "Magnet poles, coil turns N, current I, soft iron core, or magnetic field B",
        dependent: "Attraction/repulsion, solenoid magnetic flux B, paperclips lifted, and Lorentz force",
        controlled: "Solenoid coil length (10 cm)",
      }}
      challengeParams={{
        solenoidMt: Number(bSolenoidMt.toFixed(1)),
        clipsLifted,
      }}
      onReset={handleReset}
      classContent={{
        6: {
          focusSummary: "Test magnetic poles (N/S), magnetic vs non-magnetic materials, and compass field lines.",
          objectives: [
            "Verify that like poles repel and unlike poles attract.",
            "Classify materials into magnetic (iron, nickel) and non-magnetic (copper, wood).",
          ],
          procedureSteps: [
            "Flip Magnet B between North and South to observe attraction vs repulsion.",
            "Test Iron, Nickel, Copper, and Wood near the magnet.",
          ],
          explanation:
            "Magnets always have a North and South pole. Opposite poles attract while identical poles repel, and only ferromagnetic materials like iron, nickel, and cobalt are strongly attracted.",
          realWorldApps: ["Navigation compasses", "Refrigerator door seals", "Scrap-yard cranes"],
          formulas: ["Unlike poles attract (N ↔ S); Like poles repel (N ↔ N, S ↔ S)"],
          quiz: [
            {
              question: "Which material will NOT stick to a bar magnet?",
              options: ["Copper coin", "Iron nail", "Nickel strip", "Steel paperclip"],
              correctIndex: 0,
              explanation: "Copper is non-magnetic, whereas iron, nickel, and steel are ferromagnetic.",
            },
          ],
        },
        8: {
          focusSummary: "Build a DC electromagnet and test how coil turns and current control magnetic strength.",
          objectives: [
            "Observe how electric current creates a magnetic field around a solenoid.",
            "Compare strength with and without a soft iron core.",
          ],
          procedureSteps: [
            "Switch to Solenoid mode, increase turns and current, and toggle the soft iron core.",
          ],
          explanation:
            "A current-carrying coil (solenoid) acts like a bar magnet whose strength grows with current I, turn density n, and a soft iron core.",
          realWorldApps: ["Electric doorbells", "Magnetic relays", "MRI electromagnets"],
          formulas: ["B ∝ μ n I"],
          quiz: [
            {
              question: "How can you make an electromagnet stronger?",
              options: ["Increase coil turns and current with a soft iron core", "Use a wooden core", "Turn off the battery", "Use fewer turns"],
              correctIndex: 0,
              explanation: "More turns, higher current, and a ferromagnetic core amplify the magnetic field.",
            },
          ],
        },
        10: {
          focusSummary: "Analyze solenoid field polarity, Fleming's left-hand rule, and electric motor torque.",
          objectives: [
            "Predict magnetic force direction using Fleming's Left-Hand Rule.",
          ],
          procedureSteps: [
            "Vary current and coil turns and trace the magnetic field strength inside the solenoid.",
          ],
          explanation:
            "Inside a long solenoid, field lines are uniform and parallel. Reversing current reverses North and South poles, which drives rotational torque in DC motors.",
          realWorldApps: ["DC electric motors", "Loudspeaker voice coils"],
          formulas: ["B = μ₀ n I", "F = B I L sinθ"],
          quiz: [
            {
              question: "Inside a current-carrying solenoid, the magnetic field lines are:",
              options: ["Parallel straight lines (uniform)", "Zero everywhere", "Pointing outward radially", "Random circles"],
              correctIndex: 0,
              explanation: "A long solenoid produces a nearly uniform parallel magnetic field inside its core.",
            },
          ],
        },
        12: {
          focusSummary: "Compute solenoid magnetic fields (Ampere/Biot-Savart) and Lorentz force F = qvB.",
          objectives: [
            "Calculate Lorentz magnetic force on a moving proton.",
          ],
          procedureSteps: [
            "Open Lorentz mode and vary particle velocity and B-field strength.",
          ],
          explanation:
            "A charge q moving perpendicular to field B experiences centripetal Lorentz force F = qvB, bending it into a circular orbit of radius r = mv/(qB).",
          realWorldApps: ["Particle cyclotrons", "Mass spectrometers", "Earth's magnetosphere aurora"],
          formulas: ["B = μ₀ n I", "F = q v B sinθ", "r = m v / (q B)"],
          quiz: [
            {
              question: "A proton moves parallel (θ = 0°) to a uniform magnetic field. What is the magnetic force on it?",
              options: ["Zero", "qvB", "qB/v", "Infinite"],
              correctIndex: 0,
              explanation: "Since F = qvB sin(0°) = 0, a charge moving parallel to B feels zero magnetic force.",
            },
          ],
        },
      }}
    >
      {({ activeClass }) => {
        const mode = modeOverride || (activeClass === 6 ? "magnets" : activeClass === 12 ? "lorentz" : "solenoid");
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "magnets", label: "Poles & Materials (Cl 6)" },
                { id: "solenoid", label: "Solenoid & Electromagnet (Cl 8–10)" },
                { id: "lorentz", label: "Lorentz Force (Cl 12)" },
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

            {mode === "magnets" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-5">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Bar Magnet Poles &amp; Material Tester
                  </h2>
                  <div className="rounded-xl border border-border bg-muted/30 p-6 flex items-center justify-center gap-6">
                    <div className="flex rounded-lg overflow-hidden border border-border text-white font-black text-xs">
                      <span className={`px-4 py-3 ${poleA === "N" ? "bg-rose-600" : "bg-blue-600"}`}>{poleA === "N" ? "S" : "N"}</span>
                      <span className={`px-4 py-3 ${poleA === "N" ? "bg-rose-600" : "bg-blue-600"}`}>{poleA}</span>
                    </div>
                    <span className={`text-xs font-black px-3 py-1 rounded-full ${attracts ? "bg-emerald-500/15 text-emerald-500" : "bg-rose-500/15 text-rose-500"}`}>
                      {attracts ? "ATTRACTS ↔" : "REPELS ← →"}
                    </span>
                    <div className="flex rounded-lg overflow-hidden border border-border text-white font-black text-xs">
                      <span className={`px-4 py-3 ${poleB === "N" ? "bg-rose-600" : "bg-blue-600"}`}>{poleB}</span>
                      <span className={`px-4 py-3 ${poleB === "N" ? "bg-rose-600" : "bg-blue-600"}`}>{poleB === "N" ? "S" : "N"}</span>
                    </div>
                  </div>
                  <div className="rounded-xl border border-border bg-muted/30 p-4 text-xs">
                    <strong>Material Probe ({testMaterial.toUpperCase()}):</strong>{" "}
                    <span className={isFerromagnetic ? "text-emerald-500 font-bold" : "text-muted-foreground font-bold"}>
                      {isFerromagnetic ? "Ferromagnetic — Strongly Attracted!" : "Non-Magnetic — No Attraction"}
                    </span>
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h3 className="text-sm font-black text-foreground">Magnet Controls</h3>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setPoleA((p) => (p === "N" ? "S" : "N"))} className="flex-1 py-2 rounded-xl border border-border bg-muted/40 text-xs font-bold cursor-pointer">
                      Flip Magnet A ({poleA})
                    </button>
                    <button type="button" onClick={() => setPoleB((p) => (p === "N" ? "S" : "N"))} className="flex-1 py-2 rounded-xl border border-border bg-muted/40 text-xs font-bold cursor-pointer">
                      Flip Magnet B ({poleB})
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(["iron", "nickel", "copper", "wood"] as const).map((mat) => (
                      <button key={mat} type="button" onClick={() => setTestMaterial(mat)} className={`py-1.5 rounded-lg text-xs font-bold border capitalize cursor-pointer ${testMaterial === mat ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"}`}>
                        {mat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {mode === "solenoid" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    DC Solenoid &amp; Electromagnet Strength
                  </h2>
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Magnetic Field B</div>
                      <div className="font-black text-primary">{bSolenoidMt.toFixed(1)} mT</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Paperclips Lifted</div>
                      <div className="font-black text-emerald-500">{clipsLifted} clips</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Core Material</div>
                      <div className="font-black">{ironCore ? "Soft Iron (12×)" : "Air Core (1×)"}</div>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                  <h3 className="text-sm font-black text-foreground">Coil Controls</h3>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Coil Turns N ({coilTurns})</span>
                    <input type="range" min={20} max={300} step={10} value={coilTurns} onChange={(e) => setCoilTurns(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">DC Current I ({currentA.toFixed(1)} A)</span>
                    <input type="range" min={0} max={5} step={0.5} value={currentA} onChange={(e) => setCurrentA(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                    <input type="checkbox" checked={ironCore} onChange={(e) => setIronCore(e.target.checked)} />
                    <span>Insert Soft Iron Core</span>
                  </label>
                </div>
              </div>
            )}

            {mode === "lorentz" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Lorentz Force on Moving Proton (F = qvB)
                  </h2>
                  <div className="grid grid-cols-3 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Speed v</div>
                      <div className="font-black">{velocityScale} × 10⁵ m/s</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Field B</div>
                      <div className="font-black">{bTesla.toFixed(1)} T</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Lorentz Force</div>
                      <div className="font-black text-primary">{lorentzForceN.toExponential(2)} N</div>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Proton Speed ({velocityScale} × 10⁵ m/s)</span>
                    <input type="range" min={1} max={10} step={1} value={velocityScale} onChange={(e) => setVelocityScale(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Magnetic Field B ({bTesla.toFixed(1)} T)</span>
                    <input type="range" min={0.5} max={5} step={0.5} value={bTesla} onChange={(e) => setBTesla(Number(e.target.value))} className="w-full" />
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
