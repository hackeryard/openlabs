"use client";

import React, { useState, useMemo } from "react";
import SchoolLabShell, { SchoolClassLevel } from "@/app/components/school/SchoolLabShell";

type Mode = "measure" | "pressure" | "buoyancy" | "vernier_bernoulli";

const SOLIDS: Record<string, { name: string; density: number; color: string }> = {
  cork: { name: "Cork", density: 0.24, color: "#d97706" },
  wood: { name: "Oak Wood", density: 0.72, color: "#92400e" },
  ice: { name: "Ice", density: 0.92, color: "#38bdf8" },
  aluminum: { name: "Aluminum", density: 2.7, color: "#94a3b8" },
  iron: { name: "Iron", density: 7.87, color: "#475569" },
  gold: { name: "Gold", density: 19.3, color: "#eab308" },
};

const FLUIDS: Record<string, { name: string; density: number; color: string }> = {
  oil: { name: "Vegetable Oil (0.90 g/cm³)", density: 0.9, color: "rgba(250, 204, 21, 0.35)" },
  water: { name: "Pure Water (1.00 g/cm³)", density: 1.0, color: "rgba(56, 189, 248, 0.35)" },
  brine: { name: "Salt Brine (1.20 g/cm³)", density: 1.2, color: "rgba(45, 212, 191, 0.4)" },
  mercury: { name: "Mercury (13.6 g/cm³)", density: 13.6, color: "rgba(148, 163, 184, 0.55)" },
};

function defaultModeForClass(cls: SchoolClassLevel): Mode {
  if (cls === 6) return "measure";
  if (cls === 7 || cls === 8) return "pressure";
  if (cls === 9) return "buoyancy";
  return "vernier_bernoulli";
}

export default function MeasurementFluidsLab() {
  const [modeOverride, setModeOverride] = useState<Mode | null>(null);

  // Class 6 Measurement state
  const [estimatedCm, setEstimatedCm] = useState(12.0);
  const [actualCm, setActualCm] = useState(12.6);
  const [massG, setMassG] = useState(150);
  const [waterInitMl, setWaterInitMl] = useState(50);
  const [objectVolMl, setObjectVolMl] = useState(25);
  const [tempC, setTempC] = useState(37);

  // Class 7-8 Pressure & Pascal state
  const [appliedForceN, setAppliedForceN] = useState(120);
  const [area1Cm2, setArea1Cm2] = useState(10);
  const [area2Cm2, setArea2Cm2] = useState(50);
  const [depthM, setDepthM] = useState(4);

  // Class 9 Density & Archimedes Buoyancy state
  const [solidKey, setSolidKey] = useState("wood");
  const [fluidKey, setFluidKey] = useState("water");
  const [blockVolCm3, setBlockVolCm3] = useState(100);

  // Class 11 Vernier & Bernoulli state
  const [vernierTargetMm, setVernierTargetMm] = useState(23.4);
  const [pipeD1Cm, setPipeD1Cm] = useState(8);
  const [pipeD2Cm, setPipeD2Cm] = useState(4);
  const [v1Ms, setV1Ms] = useState(2.0);

  const handleReset = () => {
    setModeOverride(null);
    setEstimatedCm(12.0);
    setActualCm(12.6);
    setMassG(150);
    setWaterInitMl(50);
    setObjectVolMl(25);
    setTempC(37);
    setAppliedForceN(120);
    setArea1Cm2(10);
    setArea2Cm2(50);
    setDepthM(4);
    setSolidKey("wood");
    setFluidKey("water");
    setBlockVolCm3(100);
    setVernierTargetMm(23.4);
    setPipeD1Cm(8);
    setPipeD2Cm(4);
    setV1Ms(2.0);
  };

  // Calculations
  const estimationErrorPct = useMemo(
    () => (actualCm > 0 ? Math.abs(((estimatedCm - actualCm) / actualCm) * 100) : 0),
    [estimatedCm, actualCm]
  );

  const p1Kpa = useMemo(() => (appliedForceN / (area1Cm2 / 10000)) / 1000, [appliedForceN, area1Cm2]);
  const outputForceN = useMemo(() => appliedForceN * (area2Cm2 / area1Cm2), [appliedForceN, area1Cm2, area2Cm2]);
  const hydroPressureKpa = useMemo(() => (1000 * 9.8 * depthM) / 1000, [depthM]);

  const solid = SOLIDS[solidKey];
  const fluid = FLUIDS[fluidKey];
  const blockMassG = solid.density * blockVolCm3;
  const weightN = (blockMassG / 1000) * 9.81;
  const floats = solid.density <= fluid.density;
  const submergedFraction = floats ? solid.density / fluid.density : 1;
  const displacedVolCm3 = blockVolCm3 * submergedFraction;
  const buoyantForceN = ((fluid.density * displacedVolCm3) / 1000) * 9.81;
  const apparentWeightN = Math.max(0, weightN - buoyantForceN);

  const msrMm = Math.floor(vernierTargetMm);
  const vsdDiv = Math.round((vernierTargetMm - msrMm) * 10);
  const v2Ms = v1Ms * Math.pow(pipeD1Cm / pipeD2Cm, 2);
  const bernoulliDeltaPKpa = (0.5 * 1000 * (v2Ms * v2Ms - v1Ms * v1Ms)) / 1000;

  return (
    <SchoolLabShell
      labId="physics/measurement-fluids"
      title="Measurement, Density, Buoyancy & Fluid Mechanics Lab"
      subject="physics"
      type="simulation"
      topic="Measurement, Pressure, Density & Bernoulli's Principle"
      supportedClasses={[6, 7, 8, 9, 11]}
      defaultClass={6}
      estimatedMinutes={16}
      materials={["Metric Ruler", "Graduated Cylinder", "Pan Balance", "Hydraulic Press", "Vernier Caliper (0.1 mm)", "Venturi Pipe"]}
      variables={{
        independent: "Length/volume, contact area, fluid/solid density, or pipe diameter",
        dependent: "Measurement error %, hydrostatic/hydraulic pressure, buoyant force, or fluid speed",
        controlled: "Gravitational acceleration g = 9.81 m/s², standard ambient pressure",
      }}
      challengeParams={{
        density: solid.density,
        buoyantForce: Number(buoyantForceN.toFixed(2)),
        pressureKpa: Number(p1Kpa.toFixed(1)),
      }}
      onReset={handleReset}
      classContent={{
        6: {
          focusSummary: "Measure length, mass, liquid volume by displacement, and temperature with error estimation.",
          objectives: [
            "Compare estimated lengths against ruler measurements and compute percentage error.",
            "Measure volume of an irregular solid using water displacement in a graduated cylinder.",
            "Convert between °C and °F and between grams/kilograms and mL/L.",
          ],
          procedureSteps: [
            "Set your length estimate first, then adjust the true object length along the 30 cm ruler.",
            "Place the object into the graduated cylinder and observe the water rise (V_final - V_initial).",
            "Adjust mass and temperature sliders to inspect metric unit conversions.",
          ],
          explanation:
            "Accurate science relies on standardized SI units (meter, kilogram, second, kelvin). Irregular objects displace their exact volume in water, while estimation error is calculated as |Estimate - Actual| / Actual × 100%.",
          realWorldApps: ["Pharmacy liquid dosing", "Carpentry & engineering tolerances", "Clinical fever thermometers"],
          formulas: ["V_object = V_final - V_initial", "% Error = |Est - Act| / Act × 100%"],
          quiz: [
            {
              question: "A graduated cylinder reads 50 mL before dropping a stone and 75 mL after. What is the stone's volume?",
              options: ["25 mL", "50 mL", "75 mL", "125 mL"],
              correctIndex: 0,
              explanation: "Volume displaced equals final reading minus initial reading: 75 - 50 = 25 mL (25 cm³).",
            },
            {
              question: "Why do scientists use standard SI units instead of hand spans?",
              options: ["Hand spans vary between people", "SI units are only for electricity", "Hand spans measure mass", "SI units never use decimals"],
              correctIndex: 0,
              explanation: "Standard SI units remain identical everywhere, making measurements reproducible.",
            },
          ],
        },
        7: {
          focusSummary: "Explore how force distributed over smaller or larger surface area changes pressure.",
          objectives: [
            "Calculate pressure using P = F / A.",
            "Explain why sharp blades or nails exert high pressure with small force.",
          ],
          procedureSteps: [
            "Keep Applied Force constant at 120 N and shrink Input Area A₁ from 20 cm² down to 5 cm².",
            "Observe how input pressure P₁ increases inversely with area.",
          ],
          explanation:
            "Pressure is force per unit area (P = F/A). Concentrating the same force onto a smaller area drastically increases pressure.",
          realWorldApps: ["Snowshoes spreading weight", "Sharp knife edges", "Camel wide footpads"],
          formulas: ["P = F / A (Pa = N/m²)"],
          quiz: [
            {
              question: "If force stays constant and contact area is halved, what happens to pressure?",
              options: ["Doubles", "Halves", "Stays the same", "Drops to zero"],
              correctIndex: 0,
              explanation: "Since P = F / A, halving A doubles P.",
            },
          ],
        },
        8: {
          focusSummary: "Investigate pressure in liquids with depth and Pascal's hydraulic force multiplier.",
          objectives: [
            "Observe that hydrostatic liquid pressure increases linearly with depth (P = ρgh).",
            "Apply Pascal's principle (F₁/A₁ = F₂/A₂) to lift heavy loads with small effort.",
          ],
          procedureSteps: [
            "Switch to Pressure & Pascal mode and adjust piston areas A₁ and A₂.",
            "Increase fluid depth h and record the hydrostatic pressure rise.",
          ],
          explanation:
            "Pascal's Law states that pressure applied to an enclosed incompressible fluid transmits undiminished everywhere, allowing a small piston force F₁ to produce a larger lift F₂ = F₁(A₂/A₁).",
          realWorldApps: ["Hydraulic car lifts & brakes", "Dam wall thickness at the base", "Submarine hull design"],
          formulas: ["F₁ / A₁ = F₂ / A₂", "P_hydrostatic = ρ g h"],
          quiz: [
            {
              question: "In a hydraulic press, A₂ is 5 times larger than A₁. A 100 N push on piston 1 lifts how much on piston 2?",
              options: ["500 N", "20 N", "100 N", "50 N"],
              correctIndex: 0,
              explanation: "F₂ = F₁ × (A₂/A₁) = 100 × 5 = 500 N.",
            },
          ],
        },
        9: {
          focusSummary: "Measure density (ρ = m/V) and test Archimedes' Principle of buoyancy and floatation.",
          objectives: [
            "Compute density ρ = m/V for different materials.",
            "Verify Archimedes' Principle: buoyant force equals the weight of displaced fluid.",
            "Predict floating vs sinking from relative density (ρ_solid vs ρ_fluid).",
          ],
          procedureSteps: [
            "Select Wood, Ice, Aluminum, Iron, or Gold and place it in Water, Oil, Brine, or Mercury.",
            "Compare block weight against buoyant force and observe submerged fraction.",
          ],
          explanation:
            "An object floats if its average density is less than or equal to the fluid's density (ρ_solid ≤ ρ_fluid), displacing a fluid weight equal to its own weight. If denser, it sinks with apparent weight W_app = W - F_b.",
          realWorldApps: ["Steel ship buoyancy", "Hydrometers & lactometers", "Submarine ballast tanks"],
          formulas: ["ρ = m / V", "F_b = ρ_fluid × V_sub × g"],
          quiz: [
            {
              question: "Solid iron (7.87 g/cm³) sinks in water (1.0 g/cm³) but floats in mercury (13.6 g/cm³). Why?",
              options: [
                "Iron is less dense than mercury so mercury provides enough buoyant force",
                "Mercury has zero gravity",
                "Iron loses mass in mercury",
                "Water pushes upward harder than mercury",
              ],
              correctIndex: 0,
              explanation: "Since ρ_iron < ρ_mercury, iron floats with ~58% submerged in mercury.",
            },
          ],
        },
        11: {
          focusSummary: "Read a 0.1 mm Vernier Caliper and verify Continuity & Bernoulli's fluid energy equation.",
          objectives: [
            "Read Main Scale Reading (MSR) and Vernier Scale Coincidence (VSD × LC).",
            "Apply the equation of continuity A₁v₁ = A₂v₂ and Bernoulli's principle in a Venturi pipe.",
          ],
          procedureSteps: [
            "Slide the Vernier jaw to inspect how MSR + (VSD × 0.1 mm) equals total diameter.",
            "Narrow the throat diameter D₂ in the Venturi pipe and watch velocity v₂ rise while pressure drops.",
          ],
          explanation:
            "By continuity (A₁v₁ = A₂v₂), narrowing a pipe forces fluid to speed up. By Bernoulli's conservation of energy (P + ½ρv² + ρgh = constant), higher speed corresponds to lower static pressure.",
          realWorldApps: ["Airplane wing lift", "Carburetors & Venturi flowmeters", "Precision machining calipers"],
          formulas: ["Reading = MSR + (VSD × 0.1 mm)", "A₁v₁ = A₂v₂", "P₁ + ½ρv₁² = P₂ + ½ρv₂²"],
          quiz: [
            {
              question: "When an incompressible fluid enters a narrower pipe section (half the diameter), what happens to its speed and static pressure?",
              options: [
                "Speed increases 4× and static pressure drops",
                "Speed halves and pressure rises",
                "Both speed and pressure double",
                "Speed and pressure stay constant",
              ],
              correctIndex: 0,
              explanation: "Area scales as D², so halving D reduces area by 4×, increasing velocity 4× and lowering static pressure.",
            },
          ],
        },
      }}
    >
      {({ activeClass }) => {
        const mode = modeOverride || defaultModeForClass(activeClass);
        return (
          <div className="space-y-4">
            {/* Mode Switcher */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: "measure", label: "Measurement & Displacement (Cl 6)" },
                { id: "pressure", label: "Pressure & Pascal Lift (Cl 7–8)" },
                { id: "buoyancy", label: "Density & Archimedes Tank (Cl 9)" },
                { id: "vernier_bernoulli", label: "Vernier & Bernoulli Venturi (Cl 11)" },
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

            {mode === "measure" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-5">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Interactive Ruler &amp; Water Displacement Cylinder
                  </h2>

                  {/* Ruler Visual */}
                  <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-3">
                    <div className="flex justify-between text-xs font-bold">
                      <span>Object Length: {actualCm.toFixed(1)} cm</span>
                      <span>Your Estimate: {estimatedCm.toFixed(1)} cm</span>
                    </div>
                    <div className="relative h-14 rounded-lg bg-amber-100/70 dark:bg-amber-950/30 border border-amber-500/40 overflow-hidden">
                      <div
                        className="h-6 bg-blue-600/85 rounded-r-md transition-all"
                        style={{ width: `${(actualCm / 20) * 100}%` }}
                      />
                      <div className="absolute bottom-0 inset-x-0 flex justify-between px-2 text-[10px] font-mono text-muted-foreground border-t border-amber-500/30">
                        {[0, 5, 10, 15, 20].map((tick) => (
                          <span key={tick}>{tick} cm</span>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Graduated Cylinder Visual */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center rounded-xl border border-border bg-muted/30 p-4">
                    <div className="flex justify-center">
                      <div className="relative w-24 h-44 rounded-b-xl border-2 border-border bg-background/80 overflow-hidden flex items-end">
                        <div
                          className="w-full bg-sky-400/50 border-t-2 border-sky-500 transition-all duration-300"
                          style={{ height: `${Math.min(100, waterInitMl + objectVolMl)}%` }}
                        />
                        <div className="absolute inset-x-2 bottom-2 h-5 rounded bg-slate-500/80 border border-slate-400" />
                        <span className="absolute top-2 right-2 text-[10px] font-mono font-bold">
                          {waterInitMl + objectVolMl} mL
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2 text-xs">
                      <p><strong>Initial Water:</strong> {waterInitMl} mL</p>
                      <p><strong>Final Reading:</strong> {waterInitMl + objectVolMl} mL</p>
                      <p className="text-primary font-bold"><strong>Displaced Solid Volume:</strong> {objectVolMl} cm³</p>
                      <p><strong>Mass:</strong> {massG} g ({(massG / 1000).toFixed(3)} kg)</p>
                      <p><strong>Temperature:</strong> {tempC}°C ({((tempC * 9) / 5 + 32).toFixed(1)}°F / {(tempC + 273.15).toFixed(1)} K)</p>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h3 className="text-sm font-black text-foreground">Measurement Controls</h3>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Estimated Length ({estimatedCm.toFixed(1)} cm)</span>
                    <input type="range" min={1} max={20} step={0.1} value={estimatedCm} onChange={(e) => setEstimatedCm(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Actual Object Length ({actualCm.toFixed(1)} cm)</span>
                    <input type="range" min={1} max={20} step={0.1} value={actualCm} onChange={(e) => setActualCm(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Object Mass ({massG} g)</span>
                    <input type="range" min={20} max={500} step={10} value={massG} onChange={(e) => setMassG(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Solid Volume ({objectVolMl} mL)</span>
                    <input type="range" min={5} max={45} step={1} value={objectVolMl} onChange={(e) => setObjectVolMl(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Thermometer ({tempC}°C)</span>
                    <input type="range" min={0} max={100} step={1} value={tempC} onChange={(e) => setTempC(Number(e.target.value))} className="w-full" />
                  </label>

                  <div className="rounded-xl border border-primary/25 bg-primary/10 p-3 text-xs space-y-1">
                    <p><strong>Estimation Error:</strong> {estimationErrorPct.toFixed(1)}%</p>
                    <p><strong>Calculated Solid Density:</strong> {(massG / objectVolMl).toFixed(2)} g/cm³</p>
                  </div>
                </div>
              </div>
            )}

            {mode === "pressure" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-5">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Hydraulic Pascal Press &amp; Liquid Depth Pressure
                  </h2>
                  <div className="flex items-end justify-around h-52 rounded-xl border border-border bg-muted/30 p-4">
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-xs font-bold text-primary">Input Push: {appliedForceN} N</span>
                      <div className="bg-blue-500/30 border-2 border-blue-500 rounded-t-lg transition-all" style={{ width: `${Math.max(28, area1Cm2 * 2)}px`, height: "90px" }} />
                      <span className="text-[11px] font-mono">A₁ = {area1Cm2} cm²</span>
                    </div>
                    <div className="text-center space-y-1">
                      <p className="text-xs font-bold text-muted-foreground">Transmitted Pressure</p>
                      <p className="text-lg font-black text-foreground">{p1Kpa.toFixed(1)} kPa</p>
                      <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                        Force Gain: {(area2Cm2 / area1Cm2).toFixed(1)}×
                      </p>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                      <span className="text-xs font-bold text-emerald-500">Output Lift: {outputForceN.toFixed(0)} N</span>
                      <div className="bg-emerald-500/30 border-2 border-emerald-500 rounded-t-lg transition-all" style={{ width: `${Math.min(130, area2Cm2 * 1.4)}px`, height: "110px" }} />
                      <span className="text-[11px] font-mono">A₂ = {area2Cm2} cm²</span>
                    </div>
                  </div>
                  <div className="rounded-xl border border-border bg-muted/30 p-4 flex flex-wrap justify-between gap-3 text-xs">
                    <span><strong>Liquid Column Depth h:</strong> {depthM} m</span>
                    <span><strong>Hydrostatic Gauge Pressure (ρgh):</strong> {hydroPressureKpa.toFixed(2)} kPa</span>
                    <span><strong>Total Pressure (with 1 atm):</strong> {(101.3 + hydroPressureKpa).toFixed(2)} kPa</span>
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h3 className="text-sm font-black text-foreground">Pressure Controls</h3>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Applied Input Force F₁ ({appliedForceN} N)</span>
                    <input type="range" min={20} max={500} step={10} value={appliedForceN} onChange={(e) => setAppliedForceN(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Input Piston Area A₁ ({area1Cm2} cm²)</span>
                    <input type="range" min={5} max={40} step={1} value={area1Cm2} onChange={(e) => setArea1Cm2(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Output Piston Area A₂ ({area2Cm2} cm²)</span>
                    <input type="range" min={20} max={100} step={5} value={area2Cm2} onChange={(e) => setArea2Cm2(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Water Tank Depth h ({depthM} m)</span>
                    <input type="range" min={0} max={20} step={0.5} value={depthM} onChange={(e) => setDepthM(Number(e.target.value))} className="w-full" />
                  </label>
                </div>
              </div>
            )}

            {mode === "buoyancy" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Archimedes&apos; Principle &amp; Floatation Tank
                  </h2>
                  <div className="relative h-64 rounded-2xl border border-border bg-muted/20 overflow-hidden flex items-end justify-center">
                    <div className="w-full h-44 border-t-2 border-sky-500 transition-colors" style={{ backgroundColor: fluid.color }} />
                    <div
                      className="absolute w-24 h-20 rounded-xl border-2 border-white/50 shadow-lg flex flex-col items-center justify-center text-white text-xs font-black transition-all duration-500"
                      style={{
                        backgroundColor: solid.color,
                        bottom: floats ? `${176 - submergedFraction * 80}px` : "14px",
                      }}
                    >
                      <span>{solid.name}</span>
                      <span className="text-[10px] font-normal">{solid.density} g/cm³</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Status</div>
                      <div className="font-black text-foreground">{floats ? `Floats (${(submergedFraction * 100).toFixed(0)}% sub)` : "Sinks to Bottom"}</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Weight in Air</div>
                      <div className="font-black text-foreground">{weightN.toFixed(2)} N</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Buoyant Force</div>
                      <div className="font-black text-emerald-500">{buoyantForceN.toFixed(2)} N</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Apparent Weight</div>
                      <div className="font-black text-foreground">{apparentWeightN.toFixed(2)} N</div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h3 className="text-sm font-black text-foreground">Solid &amp; Fluid Selection</h3>
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold">Solid Material</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {Object.entries(SOLIDS).map(([k, s]) => (
                        <button key={k} type="button" onClick={() => setSolidKey(k)} className={`px-2 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${solidKey === k ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"}`}>
                          {s.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold">Fluid Medium</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {Object.entries(FLUIDS).map(([k, f]) => (
                        <button key={k} type="button" onClick={() => setFluidKey(k)} className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${fluidKey === k ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"}`}>
                          {f.name}
                        </button>
                      ))}
                    </div>
                  </div>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Block Volume ({blockVolCm3} cm³)</span>
                    <input type="range" min={50} max={500} step={25} value={blockVolCm3} onChange={(e) => setBlockVolCm3(Number(e.target.value))} className="w-full" />
                  </label>
                  <div className="rounded-xl border border-border bg-muted/30 p-3 text-xs space-y-1">
                    <p><strong>Block Mass:</strong> {blockMassG.toFixed(0)} g</p>
                    <p><strong>Displaced Fluid Volume:</strong> {displacedVolCm3.toFixed(1)} cm³</p>
                  </div>
                </div>
              </div>
            )}

            {mode === "vernier_bernoulli" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-5">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Vernier Caliper (0.1 mm LC) &amp; Bernoulli Venturi Tube
                  </h2>

                  {/* Vernier Visualizer */}
                  <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span>MSR: {msrMm} mm</span>
                      <span>VSD Coincidence: {vsdDiv} × 0.1 mm = {(vsdDiv * 0.1).toFixed(1)} mm</span>
                      <span className="text-primary">Total: {vernierTargetMm.toFixed(1)} mm</span>
                    </div>
                    <div className="h-12 rounded-lg bg-slate-800 text-white px-3 flex items-center justify-between font-mono text-xs border border-slate-600">
                      <span>Main Scale (mm): 0 ... {msrMm} | {msrMm + 1}</span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        Jaw Gap: {vernierTargetMm.toFixed(1)} mm
                      </span>
                    </div>
                  </div>

                  {/* Venturi Tube Visual */}
                  <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span>Wide Inlet D₁ = {pipeD1Cm} cm (v₁ = {v1Ms.toFixed(1)} m/s)</span>
                      <span className="text-primary">Throat D₂ = {pipeD2Cm} cm (v₂ = {v2Ms.toFixed(2)} m/s)</span>
                    </div>
                    <div className="flex items-center justify-center h-24">
                      <div className="w-1/3 bg-sky-500/35 border-y-2 border-sky-500 flex items-center justify-center text-xs font-bold" style={{ height: `${pipeD1Cm * 8}px` }}>
                        v₁ = {v1Ms.toFixed(1)}
                      </div>
                      <div className="w-1/3 bg-sky-500/60 border-y-2 border-sky-500 flex items-center justify-center text-xs font-bold" style={{ height: `${pipeD2Cm * 8}px` }}>
                        v₂ = {v2Ms.toFixed(1)}
                      </div>
                      <div className="w-1/3 bg-sky-500/35 border-y-2 border-sky-500 flex items-center justify-center text-xs font-bold" style={{ height: `${pipeD1Cm * 8}px` }}>
                        v₁ = {v1Ms.toFixed(1)}
                      </div>
                    </div>
                    <p className="text-xs text-center font-bold">
                      Bernoulli Pressure Drop (P₁ − P₂): <span className="text-emerald-500">{bernoulliDeltaPKpa.toFixed(2)} kPa</span>
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h3 className="text-sm font-black text-foreground">Precision &amp; Flow Controls</h3>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Vernier Jaw Diameter ({vernierTargetMm.toFixed(1)} mm)</span>
                    <input type="range" min={5} max={50} step={0.1} value={vernierTargetMm} onChange={(e) => setVernierTargetMm(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Inlet Diameter D₁ ({pipeD1Cm} cm)</span>
                    <input type="range" min={6} max={12} step={1} value={pipeD1Cm} onChange={(e) => setPipeD1Cm(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Throat Diameter D₂ ({pipeD2Cm} cm)</span>
                    <input type="range" min={2} max={pipeD1Cm} step={1} value={pipeD2Cm} onChange={(e) => setPipeD2Cm(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Inlet Flow Speed v₁ ({v1Ms.toFixed(1)} m/s)</span>
                    <input type="range" min={0.5} max={5} step={0.5} value={v1Ms} onChange={(e) => setV1Ms(Number(e.target.value))} className="w-full" />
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
