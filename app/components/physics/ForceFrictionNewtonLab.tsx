"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import SchoolLabShell, { SchoolClassLevel } from "@/app/components/school/SchoolLabShell";

type Mode = "friction" | "incline" | "collisions";

const SURFACES: Record<string, { name: string; muS: number; muK: number; rollMu: number; color: string }> = {
  ice: { name: "Wet Ice", muS: 0.05, muK: 0.03, rollMu: 0.008, color: "#38bdf8" },
  wood: { name: "Polished Wood", muS: 0.35, muK: 0.25, rollMu: 0.02, color: "#d97706" },
  concrete: { name: "Concrete", muS: 0.65, muK: 0.5, rollMu: 0.03, color: "#64748b" },
  sandpaper: { name: "Coarse Sandpaper", muS: 0.9, muK: 0.78, rollMu: 0.05, color: "#b45309" },
};

function defaultModeForClass(cls: SchoolClassLevel): Mode {
  if (cls <= 8) return "friction";
  if (cls === 9) return "collisions";
  return "incline";
}

export default function ForceFrictionNewtonLab() {
  const [modeOverride, setModeOverride] = useState<Mode | null>(null);

  // Friction & Incline
  const [surfaceKey, setSurfaceKey] = useState("wood");
  const [motionType, setMotionType] = useState<"sliding" | "rolling">("sliding");
  const [massKg, setMassKg] = useState(5);
  const [appliedForceN, setAppliedForceN] = useState(20);
  const [angleDeg, setAngleDeg] = useState(25);
  const [posM, setPosM] = useState(0);
  const [velMs, setVelMs] = useState(0);
  const [running, setRunning] = useState(false);

  // Collisions
  const [m1, setM1] = useState(4);
  const [u1, setU1] = useState(6);
  const [m2, setM2] = useState(4);
  const [u2, setU2] = useState(-2);
  const [restitution, setRestitution] = useState(1.0);

  const rafRef = useRef<number | null>(null);
  const surface = SURFACES[surfaceKey];
  const g = 9.81;

  const activeMu = motionType === "rolling" ? surface.rollMu : surface.muK;
  const staticMaxN = (motionType === "rolling" ? surface.rollMu * 1.2 : surface.muS) * massKg * g;
  const frictionForceN = appliedForceN <= staticMaxN ? appliedForceN : activeMu * massKg * g;
  const netForceFlatN = appliedForceN > staticMaxN ? appliedForceN - frictionForceN : 0;
  const accelFlatMs2 = netForceFlatN / massKg;

  // Inclined plane forces
  const rad = (angleDeg * Math.PI) / 180;
  const fParallel = massKg * g * Math.sin(rad);
  const normalForce = massKg * g * Math.cos(rad);
  const inclineStaticMax = surface.muS * normalForce;
  const inclineSlides = fParallel > inclineStaticMax;
  const inclineFriction = inclineSlides ? surface.muK * normalForce : fParallel;
  const inclineAccel = inclineSlides ? (fParallel - inclineFriction) / massKg : 0;

  // Collision equations
  const v1 = useMemo(
    () => (m1 * u1 + m2 * u2 - m2 * restitution * (u1 - u2)) / (m1 + m2),
    [m1, u1, m2, u2, restitution]
  );
  const v2 = useMemo(
    () => (m1 * u1 + m2 * u2 + m1 * restitution * (u1 - u2)) / (m1 + m2),
    [m1, u1, m2, u2, restitution]
  );
  const pBefore = m1 * u1 + m2 * u2;
  const pAfter = m1 * v1 + m2 * v2;
  const keBefore = 0.5 * m1 * u1 * u1 + 0.5 * m2 * u2 * u2;
  const keAfter = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;

  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      setVelMs((v) => v + accelFlatMs2 * dt);
      setPosM((p) => {
        const next = p + velMs * dt;
        return next > 10 ? 0 : next;
      });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [running, accelFlatMs2, velMs]);

  const handleReset = () => {
    setRunning(false);
    setPosM(0);
    setVelMs(0);
    setModeOverride(null);
    setSurfaceKey("wood");
    setMotionType("sliding");
    setMassKg(5);
    setAppliedForceN(20);
    setAngleDeg(25);
  };

  return (
    <SchoolLabShell
      labId="physics/force-friction-newton"
      title="Forces, Friction, Inclined Planes & Momentum Studio"
      subject="physics"
      type="simulation"
      topic="Friction, Newton's Laws & Momentum"
      supportedClasses={[6, 7, 8, 9, 11]}
      defaultClass={6}
      estimatedMinutes={15}
      materials={["Spring Pull Scale", "Surface Planks", "Rolling Wheels", "Inclined Ramp", "Collision Carts"]}
      variables={{
        independent: "Surface roughness (μ), rolling vs sliding, ramp angle θ, or cart mass/velocity",
        dependent: "Friction force, net acceleration, or post-collision velocities",
        controlled: "Gravitational constant g = 9.81 m/s²",
      }}
      challengeParams={{
        acceleration: Number(inclineAccel.toFixed(2)),
        friction: Number(frictionForceN.toFixed(2)),
        momentum: Number(pAfter.toFixed(2)),
      }}
      onReset={handleReset}
      classContent={{
        6: {
          focusSummary: "Compare pushes, pulls, surface roughness, and why rolling wheels beat sliding friction.",
          objectives: [
            "Observe how rough surfaces oppose motion more strongly than smooth ice or polished wood.",
            "Compare rolling vs sliding friction using identical mass and push force.",
          ],
          procedureSteps: [
            "Select Coarse Sandpaper in Sliding mode and apply 20 N force.",
            "Switch from Sliding to Rolling and notice how much less friction opposes the wheel.",
          ],
          explanation:
            "Friction opposes motion between surfaces in contact. Rolling involves minimal surface interlocking compared to sliding, which is why wheels make moving heavy loads much easier.",
          realWorldApps: ["Ball bearings in bicycles", "Treaded shoe soles", "Luggage wheels"],
          formulas: ["Net Force = Applied Push − Friction"],
          quiz: [
            {
              question: "Why do heavy suitcases have wheels at the bottom?",
              options: ["Rolling friction is much smaller than sliding friction", "Wheels eliminate gravity", "Wheels increase mass", "Friction turns into light"],
              correctIndex: 0,
              explanation: "Rolling friction is dramatically smaller than sliding friction on the same floor.",
            },
          ],
        },
        7: {
          focusSummary: "Measure static vs sliding vs rolling friction across surfaces.",
          objectives: [
            "Differentiate static friction (at rest) from kinetic sliding and rolling friction.",
          ],
          procedureSteps: [
            "Increase Applied Force slowly until the block breaks past the static friction threshold.",
          ],
          explanation: "Static friction adjusts to match your push up to a maximum limit; once exceeded, the object slides under smaller kinetic friction.",
          realWorldApps: ["Car tire grip", "Conveyor belts"],
          formulas: ["f_s ≤ μ_s N", "f_k = μ_k N"],
          quiz: [
            {
              question: "Which type of friction is strongest before an object starts moving?",
              options: ["Static friction", "Sliding friction", "Rolling friction", "Air drag at rest"],
              correctIndex: 0,
              explanation: "Static friction must be overcome first to start sliding.",
            },
          ],
        },
        8: {
          focusSummary: "Balance driving push against friction to predict net force and acceleration.",
          objectives: [
            "Compute net horizontal force F_net = F_applied − f_friction.",
          ],
          procedureSteps: [
            "Change mass and surface material to find the minimum push force required to accelerate.",
          ],
          explanation: "Only unbalanced net force produces acceleration; when applied force equals friction, acceleration is zero.",
          realWorldApps: ["Braking distances on wet roads"],
          formulas: ["F_net = F_applied − f", "a = F_net / m"],
          quiz: [
            {
              question: "If you push with 25 N forward and friction pushes 25 N backward, the box's acceleration is:",
              options: ["0 m/s²", "5 m/s²", "50 m/s²", "25 m/s²"],
              correctIndex: 0,
              explanation: "Balanced forces yield F_net = 0, so acceleration is zero.",
            },
          ],
        },
        9: {
          focusSummary: "Investigate Newton's Second Law (F = ma) and Conservation of Linear Momentum in collisions.",
          objectives: [
            "Verify F = m × a on horizontal tracks.",
            "Verify total momentum m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂ across elastic and inelastic collisions.",
          ],
          procedureSteps: [
            "Switch to Momentum & Collisions and vary m₁, m₂, and restitution e (1 = elastic, 0 = perfectly inelastic).",
            "Compare total momentum before vs after collision.",
          ],
          explanation:
            "Newton's 3rd law ensures equal and opposite impulse during collisions, conserving total system momentum regardless of whether kinetic energy is conserved (elastic) or lost to heat/deformation (inelastic).",
          realWorldApps: ["Billiard ball collisions", "Car crumple zones", "Rocket recoil propulsion"],
          formulas: ["F = ma", "p = mv", "m₁u₁ + m₂u₂ = m₁v₁ + m₂v₂"],
          quiz: [
            {
              question: "In an inelastic collision where two carts stick together (e = 0), which quantity is still conserved?",
              options: ["Total linear momentum", "Total kinetic energy", "Each cart's individual velocity", "Friction"],
              correctIndex: 0,
              explanation: "In an isolated system without external net force, total momentum is always conserved.",
            },
          ],
        },
        11: {
          focusSummary: "Resolve gravitational weight into mg sinθ and mg cosθ on an inclined plane.",
          objectives: [
            "Calculate normal reaction N = mg cosθ and down-slope force mg sinθ.",
            "Find the critical angle θ_c = arctan(μ_s) at which sliding begins.",
          ],
          procedureSteps: [
            "Open Inclined Plane FBD mode and increase angle θ until mg sinθ > μ_s mg cosθ.",
          ],
          explanation:
            "On an incline of angle θ, gravity splits into mg sinθ parallel to the ramp and mg cosθ perpendicular. Sliding starts when tanθ > μ_s, giving acceleration a = g(sinθ − μ_k cosθ).",
          realWorldApps: ["Highway banking & mountain ramps", "Skiing & chute design"],
          formulas: ["N = mg cosθ", "F_∥ = mg sinθ", "a = g(sinθ − μ_k cosθ)"],
          quiz: [
            {
              question: "At what angle θ does a block on a ramp with μ_s = 1.0 just begin to slide?",
              options: ["45°", "30°", "60°", "90°"],
              correctIndex: 0,
              explanation: "Critical angle satisfies tanθ = μ_s = 1.0, so θ = 45°.",
            },
          ],
        },
      }}
    >
      {({ activeClass }) => {
        const mode = modeOverride || defaultModeForClass(activeClass);
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "friction", label: "Surface Friction & Rolling (Cl 6–8)" },
                { id: "incline", label: "Inclined Plane FBD (Cl 6 & 11)" },
                { id: "collisions", label: "Momentum & Collisions (Cl 9 & 11)" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setModeOverride(m.id as Mode)}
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

            {mode === "friction" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-5">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                      Horizontal Force &amp; Friction Track
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        if (!running) setVelMs(0);
                        setRunning((r) => !r);
                      }}
                      className="rounded-xl bg-primary text-primary-foreground px-4 py-1.5 text-xs font-bold cursor-pointer"
                    >
                      {running ? "Pause" : "Push Object"}
                    </button>
                  </div>

                  <div className="relative h-36 rounded-xl border border-border bg-muted/20 overflow-hidden flex flex-col justify-end">
                    <div
                      className="absolute bottom-6 w-16 h-12 rounded-xl bg-indigo-600 text-white text-xs font-black flex items-center justify-center shadow-md transition-transform"
                      style={{ left: `${10 + posM * 7}%` }}
                    >
                      {massKg} kg
                      {motionType === "rolling" && (
                        <span className="absolute -bottom-2 inset-x-2 flex justify-between">
                          <span className="w-3 h-3 rounded-full bg-slate-900 border border-white" />
                          <span className="w-3 h-3 rounded-full bg-slate-900 border border-white" />
                        </span>
                      )}
                    </div>
                    <div className="h-6 w-full border-t border-border" style={{ backgroundColor: surface.color }} />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Applied Force</div>
                      <div className="font-black text-foreground">{appliedForceN.toFixed(1)} N</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Friction Opposing</div>
                      <div className="font-black text-rose-500">{frictionForceN.toFixed(1)} N</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Net Force</div>
                      <div className="font-black text-emerald-500">{netForceFlatN.toFixed(1)} N</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Acceleration</div>
                      <div className="font-black text-foreground">{accelFlatMs2.toFixed(2)} m/s²</div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h3 className="text-sm font-black text-foreground">Track Controls</h3>
                  <div className="flex gap-2">
                    {(["sliding", "rolling"] as const).map((t) => (
                      <button key={t} type="button" onClick={() => setMotionType(t)} className={`flex-1 py-1.5 rounded-xl text-xs font-bold border capitalize cursor-pointer ${motionType === t ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"}`}>
                        {t}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {Object.entries(SURFACES).map(([k, s]) => (
                      <button key={k} type="button" onClick={() => setSurfaceKey(k)} className={`py-1.5 px-2 rounded-lg text-xs font-bold border cursor-pointer ${surfaceKey === k ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"}`}>
                        {s.name}
                      </button>
                    ))}
                  </div>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Applied Push Force ({appliedForceN} N)</span>
                    <input type="range" min={0} max={100} step={1} value={appliedForceN} onChange={(e) => setAppliedForceN(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Block Mass ({massKg} kg)</span>
                    <input type="range" min={1} max={20} step={1} value={massKg} onChange={(e) => setMassKg(Number(e.target.value))} className="w-full" />
                  </label>
                </div>
              </div>
            )}

            {mode === "incline" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Inclined Plane Free-Body Force Analyzer
                  </h2>
                  <svg viewBox="0 0 400 220" className="w-full h-56 rounded-xl border border-border bg-muted/20">
                    <polygon
                      points={`40,190 340,190 340,${190 - Math.tan(rad) * 200}`}
                      fill="rgba(99, 102, 241, 0.15)"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <text x="80" y="182" className="fill-current text-[12px] font-bold">
                      θ = {angleDeg}°
                    </text>
                    <g transform={`translate(210, ${190 - Math.tan(rad) * 110}) rotate(${-angleDeg})`}>
                      <rect x="-22" y="-28" width="44" height="28" rx="4" fill="#4f46e5" />
                      <text x="-12" y="-10" fill="white" fontSize="10" fontWeight="bold">
                        {massKg}kg
                      </text>
                    </g>
                  </svg>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">mg sinθ</div>
                      <div className="font-black text-foreground">{fParallel.toFixed(1)} N</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Normal (mg cosθ)</div>
                      <div className="font-black text-foreground">{normalForce.toFixed(1)} N</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Friction</div>
                      <div className="font-black text-rose-500">{inclineFriction.toFixed(1)} N</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Down-Slope a</div>
                      <div className="font-black text-emerald-500">
                        {inclineSlides ? `${inclineAccel.toFixed(2)} m/s²` : "At Rest (0)"}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h3 className="text-sm font-black text-foreground">Incline Controls</h3>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Ramp Angle θ ({angleDeg}°)</span>
                    <input type="range" min={5} max={60} step={1} value={angleDeg} onChange={(e) => setAngleDeg(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Block Mass ({massKg} kg)</span>
                    <input type="range" min={1} max={20} step={1} value={massKg} onChange={(e) => setMassKg(Number(e.target.value))} className="w-full" />
                  </label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {Object.entries(SURFACES).map(([k, s]) => (
                      <button key={k} type="button" onClick={() => setSurfaceKey(k)} className={`py-1.5 px-2 rounded-lg text-xs font-bold border cursor-pointer ${surfaceKey === k ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"}`}>
                        {s.name} (μ={s.muK})
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {mode === "collisions" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    1D Conservation of Momentum &amp; Collisions
                  </h2>
                  <div className="rounded-xl border border-border bg-muted/30 p-5 flex items-center justify-around">
                    <div className="text-center space-y-1">
                      <div className="px-4 py-3 rounded-xl bg-blue-600 text-white font-black text-xs">
                        Cart 1 ({m1} kg)
                      </div>
                      <p className="text-xs">Before: <strong>{u1} m/s</strong></p>
                      <p className="text-xs text-primary font-bold">After: {v1.toFixed(2)} m/s</p>
                    </div>
                    <div className="text-xs font-black text-muted-foreground">COLLISION (e = {restitution.toFixed(1)})</div>
                    <div className="text-center space-y-1">
                      <div className="px-4 py-3 rounded-xl bg-emerald-600 text-white font-black text-xs">
                        Cart 2 ({m2} kg)
                      </div>
                      <p className="text-xs">Before: <strong>{u2} m/s</strong></p>
                      <p className="text-xs text-emerald-500 font-bold">After: {v2.toFixed(2)} m/s</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-3 space-y-1">
                      <p><strong>Initial Momentum:</strong> {pBefore.toFixed(2)} kg·m/s</p>
                      <p className="text-emerald-500 font-bold"><strong>Final Momentum:</strong> {pAfter.toFixed(2)} kg·m/s</p>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3 space-y-1">
                      <p><strong>Initial Kinetic Energy:</strong> {keBefore.toFixed(2)} J</p>
                      <p><strong>Final Kinetic Energy:</strong> {keAfter.toFixed(2)} J</p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                  <h3 className="text-sm font-black text-foreground">Collision Parameters</h3>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Mass 1 ({m1} kg) &amp; Initial Velocity ({u1} m/s)</span>
                    <input type="range" min={1} max={10} step={1} value={m1} onChange={(e) => setM1(Number(e.target.value))} className="w-full" />
                    <input type="range" min={-10} max={10} step={1} value={u1} onChange={(e) => setU1(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Mass 2 ({m2} kg) &amp; Initial Velocity ({u2} m/s)</span>
                    <input type="range" min={1} max={10} step={1} value={m2} onChange={(e) => setM2(Number(e.target.value))} className="w-full" />
                    <input type="range" min={-10} max={10} step={1} value={u2} onChange={(e) => setU2(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Restitution e ({restitution.toFixed(1)}: 0=Sticky, 1=Elastic)</span>
                    <input type="range" min={0} max={1} step={0.1} value={restitution} onChange={(e) => setRestitution(Number(e.target.value))} className="w-full" />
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
