"use client";

import React, { useState, useMemo, useEffect } from "react";
import SchoolLabShell, { SchoolClassLevel } from "@/app/components/school/SchoolLabShell";
import { useChat } from "@/app/components/ChatContext";
import {
  Scale,
  ArrowDown,
  ArrowUp,
  Droplets,
  CheckCircle2,
  ClipboardList,
  RotateCcw,
  Sparkles,
  Gauge,
  Ruler,
  HelpCircle,
} from "lucide-react";

type Mode = "measure" | "pressure" | "buoyancy" | "vernier_bernoulli";

interface SpecimenItem {
  id: string;
  name: string;
  massG: number;
  volumeCm3: number;
  lengthCm: number;
  actualMaterial: string;
  isMystery?: boolean;
  color: string;
}

const SPECIMENS: Record<string, SpecimenItem> = {
  quartz: {
    id: "quartz",
    name: "Quartz Pebble",
    massG: 66.3,
    volumeCm3: 25,
    lengthCm: 4.2,
    actualMaterial: "Quartz (2.65 g/cm³)",
    color: "#cbd5e1",
  },
  brass: {
    id: "brass",
    name: "Brass Cylinder",
    massG: 168.0,
    volumeCm3: 20,
    lengthCm: 6.4,
    actualMaterial: "Brass (8.40 g/cm³)",
    color: "#eab308",
  },
  oak: {
    id: "oak",
    name: "Hardwood Cube",
    massG: 28.8,
    volumeCm3: 40,
    lengthCm: 3.4,
    actualMaterial: "Oak Wood (0.72 g/cm³)",
    color: "#92400e",
  },
  mystery: {
    id: "mystery",
    name: "Mystery Sample #X",
    massG: 90.0,
    volumeCm3: 20,
    lengthCm: 5.1,
    actualMaterial: "Titanium (4.50 g/cm³)",
    isMystery: true,
    color: "#6366f1",
  },
};

const SOLIDS: Record<string, { name: string; density: number; color: string }> = {
  cork: { name: "Cork", density: 0.24, color: "#d97706" },
  wood: { name: "Oak Wood", density: 0.72, color: "#92400e" },
  ice: { name: "Ice", density: 0.92, color: "#38bdf8" },
  aluminum: { name: "Aluminum", density: 2.7, color: "#94a3b8" },
  iron: { name: "Iron", density: 7.87, color: "#475569" },
  gold: { name: "Pure Gold", density: 19.3, color: "#eab308" },
  crown_fake: { name: "Mystery Crown", density: 10.5, color: "#f59e0b" },
};

const FLUIDS: Record<string, { name: string; shortName: string; density: number; color: string }> = {
  oil: { name: "Vegetable Oil (0.90 g/cm³)", shortName: "Oil", density: 0.9, color: "rgba(250, 204, 21, 0.38)" },
  water: { name: "Pure Water (1.00 g/cm³)", shortName: "Water", density: 1.0, color: "rgba(56, 189, 248, 0.38)" },
  brine: { name: "Salt Brine (1.20 g/cm³)", shortName: "Brine", density: 1.2, color: "rgba(45, 212, 191, 0.44)" },
  mercury: { name: "Mercury (13.6 g/cm³)", shortName: "Mercury", density: 13.6, color: "rgba(148, 163, 184, 0.62)" },
};

const VERNIER_OBJECTS: Record<string, { name: string; diameterMm: number; color: string }> = {
  marble: { name: "Glass Sphere", diameterMm: 16.4, color: "#38bdf8" },
  copper: { name: "Copper Rod", diameterMm: 23.7, color: "#ea580c" },
  nut: { name: "Steel Hex Nut", diameterMm: 31.2, color: "#64748b" },
  shaft: { name: "Unknown Shaft", diameterMm: 19.8, color: "#8b5cf6" },
};

function defaultModeForClass(cls: SchoolClassLevel): Mode {
  if (cls === 6) return "measure";
  if (cls === 7 || cls === 8) return "pressure";
  if (cls === 9) return "buoyancy";
  return "vernier_bernoulli";
}

interface LabTrialRow {
  id: number;
  station: string;
  summary: string;
  result: string;
}

export default function MeasurementFluidsLab() {
  const { updateTelemetry } = useChat();
  const [modeOverride, setModeOverride] = useState<Mode | null>(null);
  const [trials, setTrials] = useState<LabTrialRow[]>([]);

  // Station 1: Class 6 Hands-on Measurement & Displacement
  const [specimenKey, setSpecimenKey] = useState<string>("quartz");
  const [onBalance, setOnBalance] = useState(false);
  const [onRuler, setOnRuler] = useState(false);
  const [waterInitMl, setWaterInitMl] = useState(50);
  const [submergedInCylinder, setSubmergedInCylinder] = useState(false);
  const [tempC, setTempC] = useState(25);
  const [densityGuess, setDensityGuess] = useState("");
  const [densityFeedback, setDensityFeedback] = useState<string | null>(null);

  // Station 2: Class 7-8 Hands-on Hydraulic Car Lift & Pressure Probe
  const [appliedForceN, setAppliedForceN] = useState(120);
  const [area1Cm2, setArea1Cm2] = useState(10);
  const [area2Cm2, setArea2Cm2] = useState(60);
  const [targetLoadN, setTargetLoadN] = useState(900);
  const [pistonPressed, setPistonPressed] = useState(false);
  const [depthM, setDepthM] = useState(3.5);
  const [tankFluidKey, setTankFluidKey] = useState<string>("water");

  // Station 3: Class 9 Archimedes Spring Balance & Overflow Beaker
  const [solidKey, setSolidKey] = useState("wood");
  const [fluidKey, setFluidKey] = useState("water");
  const [blockVolCm3, setBlockVolCm3] = useState(100);
  const [dipFraction, setDipFraction] = useState(0); // 0 = hanging in air, 1 = lowered into tank
  const [crownVerdict, setCrownVerdict] = useState<string | null>(null);

  // Station 4: Class 11 Slidable Vernier Caliper & Venturi Flow
  const [vernierObjKey, setVernierObjKey] = useState<string>("copper");
  const [jawPositionMm, setJawPositionMm] = useState<number>(38.0);
  const [clamped, setClamped] = useState<boolean>(false);
  const [vernierInputMm, setVernierInputMm] = useState<string>("");
  const [vernierCheckMsg, setVernierCheckMsg] = useState<string | null>(null);
  const [pipeD1Cm, setPipeD1Cm] = useState(8);
  const [pipeD2Cm, setPipeD2Cm] = useState(4);
  const [v1Ms, setV1Ms] = useState(2.0);
  const [flowTick, setFlowTick] = useState(0);

  // Animate Venturi particles smoothly when on Station 4
  useEffect(() => {
    const id = setInterval(() => {
      setFlowTick((t) => (t + 1) % 100);
    }, 60);
    return () => clearInterval(id);
  }, []);

  const specimen = SPECIMENS[specimenKey];
  const finalCylinderMl = submergedInCylinder
    ? waterInitMl + specimen.volumeCm3
    : waterInitMl;
  const trueSpecimenDensity = specimen.massG / specimen.volumeCm3;

  // Hydraulic lift physics
  const p1Kpa = useMemo(
    () => appliedForceN / (area1Cm2 / 10000) / 1000,
    [appliedForceN, area1Cm2]
  );
  const outputForceN = useMemo(
    () => appliedForceN * (area2Cm2 / area1Cm2),
    [appliedForceN, area1Cm2, area2Cm2]
  );
  const canLiftTarget = outputForceN >= targetLoadN;
  const tankFluid = FLUIDS[tankFluidKey];
  const hydroPressureKpa = useMemo(
    () => (tankFluid.density * 1000 * 9.81 * depthM) / 1000,
    [tankFluid.density, depthM]
  );

  // Archimedes Spring-Balance & Overflow physics
  const solid = SOLIDS[solidKey];
  const fluid = FLUIDS[fluidKey];
  const blockMassG = solid.density * blockVolCm3;
  const weightN = (blockMassG / 1000) * 9.81;
  const floats = solid.density <= fluid.density;
  const maxSubmergedFrac = floats ? solid.density / fluid.density : 1;
  const effectiveSubmergedFrac = Math.min(dipFraction, maxSubmergedFrac);
  const displacedVolCm3 = blockVolCm3 * effectiveSubmergedFrac;
  const buoyantForceN = ((fluid.density * displacedVolCm3) / 1000) * 9.81;
  const springReadingN = Math.max(0, weightN - buoyantForceN);

  // Vernier & Bernoulli physics
  const activeVernierObj = VERNIER_OBJECTS[vernierObjKey];
  const activeJawMm = clamped ? activeVernierObj.diameterMm : jawPositionMm;
  const msrMm = Math.floor(activeJawMm);
  const vsdDiv = Math.round((activeJawMm - msrMm) * 10) % 10;
  const v2Ms = v1Ms * Math.pow(pipeD1Cm / pipeD2Cm, 2);
  const bernoulliDeltaPKpa = (0.5 * 1000 * (v2Ms * v2Ms - v1Ms * v1Ms)) / 1000;

  useEffect(() => {
    const timer = window.setTimeout(() => {
      updateTelemetry({
        activeStationOverride: modeOverride || "auto-by-class",
        station1_specimen: specimen.name,
        station1_onBalance: onBalance,
        station1_onRuler: onRuler,
        station1_cylinderMl: finalCylinderMl,
        station1_densityGuess: densityGuess || null,
        station2_appliedForceN: appliedForceN,
        station2_areaRatio: `${area1Cm2}:${area2Cm2} cm²`,
        station2_outputForceN: Number(outputForceN.toFixed(1)),
        station2_canLiftTarget: canLiftTarget,
        station2_depthM: depthM,
        station2_tankFluid: tankFluid.shortName,
        station2_hydroPressureKpa: Number(hydroPressureKpa.toFixed(2)),
        station3_solid: solid.name,
        station3_fluid: fluid.shortName,
        station3_dipFraction: dipFraction,
        station3_springN: Number(springReadingN.toFixed(2)),
        station3_buoyantN: Number(buoyantForceN.toFixed(2)),
        station3_floats: floats,
        station4_vernierObject: activeVernierObj.name,
        station4_clamped: clamped,
        station4_jawMm: Number(activeJawMm.toFixed(1)),
        station4_studentInputMm: vernierInputMm || null,
        station4_venturiV1Ms: v1Ms,
        station4_venturiV2Ms: Number(v2Ms.toFixed(2)),
        station4_deltaPKpa: Number(bernoulliDeltaPKpa.toFixed(2)),
        loggedTrialsCount: trials.length,
      });
    }, 450);
    return () => window.clearTimeout(timer);
  }, [
    activeJawMm,
    activeVernierObj.name,
    appliedForceN,
    area1Cm2,
    area2Cm2,
    bernoulliDeltaPKpa,
    buoyantForceN,
    canLiftTarget,
    clamped,
    densityGuess,
    depthM,
    dipFraction,
    finalCylinderMl,
    floats,
    fluid.shortName,
    hydroPressureKpa,
    modeOverride,
    onBalance,
    onRuler,
    outputForceN,
    solid.name,
    specimen.name,
    springReadingN,
    tankFluid.shortName,
    trials.length,
    updateTelemetry,
    v1Ms,
    v2Ms,
    vernierInputMm,
  ]);

  const logTrial = (
    station: string,
    summary: string,
    result: string,
    markCompleted: () => void
  ) => {
    setTrials((prev) => [{ id: Date.now(), station, summary, result }, ...prev].slice(0, 8));
    markCompleted();
  };

  const handleReset = () => {
    setModeOverride(null);
    setTrials([]);
    setSpecimenKey("quartz");
    setOnBalance(false);
    setOnRuler(false);
    setWaterInitMl(50);
    setSubmergedInCylinder(false);
    setTempC(25);
    setDensityGuess("");
    setDensityFeedback(null);
    setAppliedForceN(120);
    setArea1Cm2(10);
    setArea2Cm2(60);
    setTargetLoadN(900);
    setPistonPressed(false);
    setDepthM(3.5);
    setTankFluidKey("water");
    setSolidKey("wood");
    setFluidKey("water");
    setBlockVolCm3(100);
    setDipFraction(0);
    setCrownVerdict(null);
    setVernierObjKey("copper");
    setJawPositionMm(38.0);
    setClamped(false);
    setVernierInputMm("");
    setVernierCheckMsg(null);
    setPipeD1Cm(8);
    setPipeD2Cm(4);
    setV1Ms(2.0);
  };

  const handleCheckDensityGuess = (markCompleted: () => void) => {
    const parsed = parseFloat(densityGuess);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setDensityFeedback("Enter your calculated density (Mass ÷ Displaced Volume) in g/cm³.");
      return;
    }
    const errPct = Math.abs((parsed - trueSpecimenDensity) / trueSpecimenDensity) * 100;
    if (errPct <= 5) {
      setDensityFeedback(
        `Spot on! ρ = ${trueSpecimenDensity.toFixed(2)} g/cm³ — Material identified: ${specimen.actualMaterial}.`
      );
      logTrial(
        "Displacement",
        `${specimen.name}: m=${specimen.massG}g, ΔV=${specimen.volumeCm3}mL`,
        `ρ = ${trueSpecimenDensity.toFixed(2)} g/cm³ ✓`,
        markCompleted
      );
    } else {
      setDensityFeedback(
        `Not quite (${parsed.toFixed(2)} g/cm³). Measure mass on the pan balance (${onBalance ? `${specimen.massG} g` : "place on balance first!"}) and divide by volume rise (${submergedInCylinder ? `${specimen.volumeCm3} mL` : "drop into cylinder first!"}).`
      );
    }
  };

  const handleCheckVernierReading = (markCompleted: () => void) => {
    if (!clamped) {
      setVernierCheckMsg("First click 'Clamp Object' so the Vernier jaw touches the test sample.");
      return;
    }
    const parsed = parseFloat(vernierInputMm);
    if (!Number.isFinite(parsed)) {
      setVernierCheckMsg("Read MSR + (VSD × 0.1 mm) from the scale and enter the diameter in mm.");
      return;
    }
    if (Math.abs(parsed - activeVernierObj.diameterMm) <= 0.15) {
      setVernierCheckMsg(
        `Accurate reading! ${activeVernierObj.name} = ${activeVernierObj.diameterMm.toFixed(1)} mm (MSR ${msrMm} mm + ${vsdDiv} × 0.1 mm).`
      );
      logTrial(
        "Vernier Caliper",
        `${activeVernierObj.name} clamped`,
        `Read ${parsed.toFixed(1)} mm (Exact ${activeVernierObj.diameterMm.toFixed(1)} mm) ✓`,
        markCompleted
      );
    } else {
      setVernierCheckMsg(
        `Check the coinciding line again: the '0' mark on the Vernier slider is just past ${msrMm} mm, and line #${vsdDiv} aligns cleanly.`
      );
    }
  };

  return (
    <SchoolLabShell
      labId="physics/measurement-fluids"
      title="Measurement, Density, Buoyancy & Fluid Mechanics Lab"
      subject="physics"
      type="simulation"
      topic="Hands-On Measurement, Hydraulic Lift, Archimedes Overflow & Bernoulli Flow"
      supportedClasses={[6, 7, 8, 9, 11]}
      defaultClass={6}
      estimatedMinutes={18}
      materials={[
        "Digital Pan Balance",
        "Graduated Displacement Cylinder",
        "Metric Ruler (0–15 cm)",
        "Hydraulic Car Press",
        "Spring Dynamometer + Overflow Catch Cup",
        "0.1 mm Vernier Caliper",
        "Venturi Pipe Manometer",
      ]}
      variables={{
        independent: "Chosen specimen/material, applied hydraulic force & piston area, immersion depth, or throat diameter",
        dependent: "Displaced fluid volume, density ρ, lift status, spring balance apparent weight, pressure drop ΔP",
        controlled: "Gravitational acceleration g = 9.81 m/s², standard ambient pressure 101.3 kPa",
      }}
      challengeParams={{
        density: Number(trueSpecimenDensity.toFixed(2)),
        buoyantForce: Number(buoyantForceN.toFixed(2)),
        pressureKpa: Number(p1Kpa.toFixed(1)),
      }}
      onReset={handleReset}
      classContent={{
        6: {
          focusSummary: "Perform water displacement & balance measurements yourself to calculate density and identify Mystery Sample #X.",
          objectives: [
            "Weigh solid specimens on a digital pan balance and measure length with a cm/mm ruler.",
            "Pour water into a graduated cylinder, drop a solid in, and measure displaced volume ΔV = V_final − V_initial.",
            "Compute density ρ = Mass / Volume and identify unknown materials.",
          ],
          procedureSteps: [
            "Pick a specimen (start with Quartz or Mystery Sample #X) and click 'Place on Balance' to record its mass.",
            "Click 'Place on Ruler' to measure its length, then pour water into the graduated cylinder.",
            "Click 'Drop into Water' to watch the meniscus rise, subtract V_initial from V_final, and submit ρ = m / ΔV.",
          ],
          explanation:
            "Every irregular solid displaces a volume of water exactly equal to its own volume (1 mL = 1 cm³). Combining pan balance mass with displaced volume reveals density ρ = m/V, a unique fingerprint for materials.",
          realWorldApps: ["Gemstone & metal purity testing", "Pharmacy dosing & volumetric flasks", "Quality control tolerances"],
          formulas: ["ΔV = V_final − V_initial", "ρ = Mass (g) / ΔV (cm³)", "°F = (°C × 9/5) + 32"],
          quiz: [
            {
              question: "A graduated cylinder reads 50 mL before dropping Mystery Sample #X (90 g) and 70 mL after. What is its density?",
              options: ["4.50 g/cm³", "1.80 g/cm³", "1.28 g/cm³", "20.0 g/cm³"],
              correctIndex: 0,
              explanation: "Displaced volume ΔV = 70 − 50 = 20 mL (20 cm³). Density ρ = 90 g / 20 cm³ = 4.50 g/cm³.",
            },
            {
              question: "Why must you wait until the object is completely submerged before reading V_final?",
              options: [
                "Only the submerged volume displaces liquid",
                "Floating objects double water mass",
                "Air bubbles increase balance weight",
                "Temperature drops instantly",
              ],
              correctIndex: 0,
              explanation: "Water displacement equals the volume below the surface; full submersion gives the solid's true total volume.",
            },
          ],
        },
        7: {
          focusSummary: "Operate the Hydraulic Car Lift and submerge a depth pressure sensor to verify P = F / A and P = ρgh.",
          objectives: [
            "Experimentally determine input force F₁ and piston area ratio A₂/A₁ needed to lift a heavy car.",
            "Move the pressure probe inside Water, Oil, and Brine tanks to measure pressure with depth.",
          ],
          procedureSteps: [
            "Select a car weight (e.g., 900 N) and adjust Input Area A₁ and Output Area A₂.",
            "Click 'Press Piston Down' to pump hydraulic fluid and test whether your mechanical advantage lifts the load.",
            "Drag the depth probe down inside the fluid tank and log trials at 2 m, 5 m, and 8 m.",
          ],
          explanation:
            "Pressure P = F / A is transmitted equally through an enclosed fluid. A small force on a narrow input piston generates enough pressure to lift a heavy car on a wider output piston.",
          realWorldApps: ["Garage hydraulic car lifts", "Vehicle hydraulic disc brakes", "Hydroelectric dam sluice gates"],
          formulas: ["P = F / A", "F₂ = F₁ × (A₂ / A₁)"],
          quiz: [
            {
              question: "To lift a 1200 N car using only 150 N of push on a hydraulic press, what minimum area ratio A₂/A₁ is needed?",
              options: ["8×", "4×", "2×", "12×"],
              correctIndex: 0,
              explanation: "F₂/F₁ = A₂/A₁ = 1200 / 150 = 8.",
            },
          ],
        },
        8: {
          focusSummary: "Investigate Pascal's Law force multiplication and hydrostatic fluid pressure variation with depth and density.",
          objectives: [
            "Test hydraulic lift equilibrium under different car loads.",
            "Compare hydrostatic gauge pressure at equal depths in Oil vs Water vs Brine.",
          ],
          procedureSteps: [
            "Press the hydraulic piston to lift a 1,200 N load while keeping Applied Force F₁ ≤ 200 N.",
            "Switch the pressure probe tank between Oil, Water, and Brine at 6 m depth and record the pressure gauge.",
          ],
          explanation:
            "Liquid pressure increases linearly with both depth h and fluid density ρ (P = ρgh). Brine (1.2 g/cm³) exerts 20% more pressure at the same depth than pure water.",
          realWorldApps: ["Submarine crush depth limits", "Deep-sea diving pressure gauges", "Excavator hydraulic booms"],
          formulas: ["F₁ / A₁ = F₂ / A₂", "P_gauge = ρ g h"],
          quiz: [
            {
              question: "At 5 m depth, which liquid creates the highest pressure?",
              options: ["Salt Brine (1.20 g/cm³)", "Pure Water (1.00 g/cm³)", "Vegetable Oil (0.90 g/cm³)", "All are equal"],
              correctIndex: 0,
              explanation: "Since P = ρgh, denser Salt Brine exerts higher pressure at the same depth.",
            },
          ],
        },
        9: {
          focusSummary: "Perform Archimedes' Overflow Experiment: lower solids from a Spring Balance into an overflow tank and verify displaced fluid weight.",
          objectives: [
            "Measure a solid's Weight in Air on the Spring Balance, then lower it gradually into the liquid.",
            "Observe the Catch Cup scale rise as displaced fluid overflows and confirm F_b = Weight_displaced.",
            "Test the 'Mystery Crown' to check if it is pure Gold (19.3 g/cm³) or an adulterated alloy!",
          ],
          procedureSteps: [
            "Read Weight in Air at 0% immersion on the overhead Spring Balance.",
            "Slide 'Dip into Overflow Tank' from 0% to 100% and watch water spill into the Catch Cup scale.",
            "Compare (Weight in Air − Apparent Weight) against Displaced Water Weight, then investigate Mystery Crown!",
          ],
          explanation:
            "Archimedes discovered that a submerged body experiences an upward buoyant force exactly equal to the weight of fluid it pushes into the overflow cup. Comparing density reveals whether a crown is pure Gold (19.3 g/cm³) or a Silver-Gold alloy.",
          realWorldApps: ["Detecting counterfeit alloys via density", "Ship hull Plimsoll lines", "Hydrometer battery testers"],
          formulas: ["F_b = W_air − W_apparent", "F_b = W_displaced_fluid = ρ_fluid · V_sub · g"],
          quiz: [
            {
              question: "A 100 cm³ crown weighs 18.9 N in air and 17.9 N in water. Why isn't it pure gold (19.3 g/cm³)?",
              options: [
                "Its density is only ~19.3? Wait: 18.9 N / 9.81 = 1927 g -> that WOULD be pure gold; our Mystery Crown is 10.5 g/cm³!",
                "If a 100 cm³ crown weighs 10.3 N in air (~1050 g), its density is 10.5 g/cm³ (silver-like), much less than 19.3 g/cm³",
                "Gold floats in pure water",
                "Buoyant force depends on object color",
              ],
              correctIndex: 1,
              explanation: "Pure gold of 100 cm³ has mass 1930 g (weight ~18.9 N). A crown of 100 cm³ weighing 10.3 N has density 10.5 g/cm³.",
            },
          ],
        },
        11: {
          focusSummary: "Clamp real objects in an interactive 0.1 mm Vernier Caliper, read the aligned divisions, and inspect Venturi piezometer pressure drops.",
          objectives: [
            "Slide and clamp the movable Vernier jaw onto physical samples and read MSR + VSD yourself.",
            "Observe fluid acceleration and standpipe piezometer drop inside a Venturi constriction.",
          ],
          procedureSteps: [
            "Pick an object (Copper Rod, Glass Sphere, Steel Nut, or Unknown Shaft) and click 'Clamp Object'.",
            "Inspect the magnified Vernier Scale to identify MSR and which Vernier line (0–9) aligns with a Main Scale tick, then submit your reading.",
            "Adjust Venturi throat D₂ and inlet speed v₁ to watch flow speed and piezometer water columns change live.",
          ],
          explanation:
            "A 0.1 mm least-count Vernier caliper overlays 10 Vernier divisions across 9 mm, letting you resolve tenths of a millimeter by finding the exact coinciding mark. In a Venturi tube, faster flow at the narrow throat lowers static piezometer head.",
          realWorldApps: ["Precision lab sphere/wire metrology", "Venturi flowmeters in pipelines", "Carburetor & airfoil lift"],
          formulas: ["D = MSR + (VSD × 0.1 mm)", "A₁v₁ = A₂v₂", "ΔP = ½ρ(v₂² − v₁²)"],
          quiz: [
            {
              question: "On a 0.1 mm Vernier caliper, the Vernier zero sits between 23 mm and 24 mm, and the 7th Vernier mark aligns with a main tick. What is the reading?",
              options: ["23.7 mm", "23.07 mm", "24.7 mm", "23.3 mm"],
              correctIndex: 0,
              explanation: "MSR = 23 mm, VSD = 7, LC = 0.1 mm → 23 + (7 × 0.1) = 23.7 mm.",
            },
          ],
        },
      }}
    >
      {({ activeClass, markCompleted }) => {
        const mode = modeOverride || defaultModeForClass(activeClass);
        return (
          <div className="space-y-5">
            {/* Station Switcher */}
            <div className="flex flex-wrap gap-2">
              {[
                { id: "measure", label: "1. Balance & Displacement (Cl 6)" },
                { id: "pressure", label: "2. Hydraulic Lift & Probe (Cl 7–8)" },
                { id: "buoyancy", label: "3. Archimedes Overflow Tank (Cl 9)" },
                { id: "vernier_bernoulli", label: "4. Vernier & Venturi Flow (Cl 11)" },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setModeOverride(m.id as Mode)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                    mode === m.id
                      ? "bg-primary text-primary-foreground border-primary shadow-xs"
                      : "bg-card text-muted-foreground border-border hover:text-foreground"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* ═══════════ STATION 1: MEASUREMENT & DISPLACEMENT ═══════════ */}
            {mode === "measure" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                      Virtual Workbench: Balance, Ruler &amp; Displacement Cylinder
                    </h2>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary">
                      Active Sample: {specimen.name}
                    </span>
                  </div>

                  {/* Interactive Bench Grid: Digital Scale + Ruler + Cylinder */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Digital Pan Balance */}
                    <div className="rounded-xl border border-border bg-muted/30 p-4 flex flex-col justify-between space-y-3">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="flex items-center gap-1.5">
                          <Scale className="w-4 h-4 text-primary" />
                          Digital Pan Balance
                        </span>
                        <button
                          type="button"
                          onClick={() => setOnBalance((v) => !v)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                            onBalance
                              ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30"
                              : "bg-primary text-primary-foreground border-primary"
                          }`}
                        >
                          {onBalance ? "Remove Sample" : "Place Sample on Pan"}
                        </button>
                      </div>

                      <div className="h-32 flex flex-col items-center justify-end gap-1.5">
                        {onBalance ? (
                          <div
                            className="w-12 h-10 rounded-lg border-2 border-white/40 shadow-md flex items-center justify-center text-[10px] font-black text-white animate-in fade-in duration-200"
                            style={{ backgroundColor: specimen.color }}
                          >
                            {specimen.id === "mystery" ? "? X" : specimen.name.split(" ")[0]}
                          </div>
                        ) : (
                          <span className="text-[11px] text-muted-foreground italic pb-4">
                            Balance pan empty — place sample to weigh
                          </span>
                        )}
                        <div className="w-32 h-2.5 rounded-full bg-slate-400 dark:bg-slate-600" />
                        <div className="w-36 rounded-lg bg-slate-900 border border-slate-700 px-3 py-1.5 text-center font-mono">
                          <span className="text-sm font-black text-emerald-400">
                            {onBalance ? `${specimen.massG.toFixed(1)} g` : "0.0 g"}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Graduated Cylinder */}
                    <div className="rounded-xl border border-border bg-muted/30 p-4 flex flex-col justify-between space-y-3">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="flex items-center gap-1.5">
                          <Droplets className="w-4 h-4 text-sky-500" />
                          100 mL Cylinder
                        </span>
                        <button
                          type="button"
                          onClick={() => setSubmergedInCylinder((v) => !v)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer transition ${
                            submergedInCylinder
                              ? "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30"
                              : "bg-sky-600 text-white border-sky-500"
                          }`}
                        >
                          {submergedInCylinder ? "Lift Out" : "Drop Into Water"}
                        </button>
                      </div>

                      <div className="flex items-center gap-4 justify-center">
                        <div className="relative w-20 h-36 rounded-b-xl border-2 border-slate-400 dark:border-slate-500 bg-background/80 overflow-hidden flex items-end justify-center">
                          {/* Scale graduation ticks */}
                          <div className="absolute inset-y-2 right-0 w-3 flex flex-col justify-between text-[8px] font-mono text-muted-foreground pr-0.5 z-20">
                            <span>90</span>
                            <span>70</span>
                            <span>50</span>
                            <span>30</span>
                          </div>
                          {/* Water column */}
                          <div
                            className="w-full bg-sky-400/50 border-t-2 border-sky-500 transition-all duration-500"
                            style={{ height: `${Math.min(96, finalCylinderMl)}%` }}
                          />
                          {/* Dropped specimen */}
                          {submergedInCylinder && (
                            <div
                              className="absolute bottom-1.5 w-10 h-6 rounded border border-white/50 shadow-sm transition-all duration-300 z-10"
                              style={{ backgroundColor: specimen.color }}
                            />
                          )}
                        </div>

                        <div className="space-y-1 text-xs font-mono">
                          <div>V₁: <strong>{waterInitMl} mL</strong></div>
                          <div>V₂: <strong className="text-sky-600 dark:text-sky-400">{finalCylinderMl} mL</strong></div>
                          <div className="pt-1 border-t border-border">
                            ΔV ={" "}
                            <strong className="text-primary">
                              {submergedInCylinder ? `${specimen.volumeCm3} mL` : "Drop to read"}
                            </strong>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Ruler Station */}
                  <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="flex items-center gap-1.5">
                        <Ruler className="w-4 h-4 text-amber-500" />
                        0–10 cm Metric Ruler
                      </span>
                      <button
                        type="button"
                        onClick={() => setOnRuler((v) => !v)}
                        className="px-2.5 py-1 rounded-lg text-[11px] font-bold border border-border bg-card hover:bg-accent cursor-pointer"
                      >
                        {onRuler ? "Clear Ruler" : "Align Sample on 0 cm"}
                      </button>
                    </div>
                    <div className="relative h-14 rounded-lg bg-amber-100/70 dark:bg-amber-950/30 border border-amber-500/40 overflow-hidden">
                      {onRuler && (
                        <div
                          className="h-6 rounded-r-md transition-all duration-300 flex items-center justify-end pr-2 text-[10px] font-black text-white shadow-xs"
                          style={{
                            width: `${(specimen.lengthCm / 10) * 100}%`,
                            backgroundColor: specimen.color,
                          }}
                        >
                          {specimen.lengthCm.toFixed(1)} cm
                        </div>
                      )}
                      <div className="absolute bottom-0 inset-x-0 flex justify-between px-1.5 text-[10px] font-mono text-muted-foreground border-t border-amber-500/30">
                        {[0, 2, 4, 6, 8, 10].map((t) => (
                          <span key={t}>{t} cm</span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column: Sample Picker, Actions & Density Verification */}
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h3 className="text-sm font-black text-foreground">Perform Experiment: Identify Material Density</h3>

                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wider">1. Choose Specimen</span>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.values(SPECIMENS).map((sp) => (
                        <button
                          key={sp.id}
                          type="button"
                          onClick={() => {
                            setSpecimenKey(sp.id);
                            setOnBalance(false);
                            setSubmergedInCylinder(false);
                            setOnRuler(false);
                            setDensityFeedback(null);
                            setDensityGuess("");
                          }}
                          className={`px-3 py-2 rounded-xl text-xs font-bold border text-left cursor-pointer transition ${
                            specimenKey === sp.id
                              ? "bg-primary/15 text-primary border-primary"
                              : "bg-muted/40 border-border hover:bg-accent"
                          }`}
                        >
                          {sp.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="block text-xs space-y-1">
                    <span className="font-bold">2. Set Initial Water V₁ ({waterInitMl} mL)</span>
                    <input
                      type="range"
                      min={20}
                      max={60}
                      step={5}
                      value={waterInitMl}
                      onChange={(e) => setWaterInitMl(Number(e.target.value))}
                      className="w-full"
                    />
                  </label>

                  <label className="block text-xs space-y-1">
                    <span className="font-bold">
                      3. Water Bath Temperature ({tempC}°C = {((tempC * 9) / 5 + 32).toFixed(1)}°F)
                    </span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={1}
                      value={tempC}
                      onChange={(e) => setTempC(Number(e.target.value))}
                      className="w-full"
                    />
                  </label>

                  <div className="pt-2 border-t border-border space-y-2.5">
                    <span className="text-xs font-bold block">4. Enter Calculated Density (ρ = Mass ÷ ΔV)</span>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        step="0.01"
                        value={densityGuess}
                        onChange={(e) => setDensityGuess(e.target.value)}
                        placeholder="e.g. 2.65"
                        className="flex-1 rounded-xl border border-border bg-muted/40 px-3 py-2 text-xs font-mono text-foreground"
                      />
                      <button
                        type="button"
                        onClick={() => handleCheckDensityGuess(markCompleted)}
                        className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 cursor-pointer"
                      >
                        Verify &amp; Log
                      </button>
                    </div>
                    {densityFeedback && (
                      <p className="text-xs font-semibold rounded-xl border border-primary/25 bg-primary/10 px-3 py-2">
                        {densityFeedback}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ═══════════ STATION 2: PRESSURE & PASCAL LIFT ═══════════ */}
            {mode === "pressure" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                      Interactive Hydraulic Car Lift &amp; Depth Probe
                    </h2>
                    <button
                      type="button"
                      onClick={() => setPistonPressed((p) => !p)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-black cursor-pointer transition ${
                        pistonPressed
                          ? "bg-amber-500 text-white"
                          : "bg-primary text-primary-foreground hover:bg-primary/90"
                      }`}
                    >
                      {pistonPressed ? "Release Valve (Reset Piston)" : "Pump / Press Piston F₁"}
                    </button>
                  </div>

                  {/* Hydraulic U-Tube Visual */}
                  <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-3">
                    <div className="flex items-end justify-around h-48 relative">
                      {/* Left Input Cylinder */}
                      <div className="flex flex-col items-center justify-end h-full gap-1">
                        <span className="text-[11px] font-bold text-primary flex items-center gap-0.5">
                          <ArrowDown className="w-3.5 h-3.5" /> F₁ = {appliedForceN} N
                        </span>
                        <div
                          className="rounded-t-md bg-slate-500 transition-all duration-500 border border-slate-400"
                          style={{
                            width: `${Math.max(26, area1Cm2 * 1.8)}px`,
                            height: pistonPressed ? "22px" : "60px",
                          }}
                        />
                        <div
                          className="bg-sky-500/45 border-2 border-sky-500 rounded-b-lg transition-all duration-500"
                          style={{
                            width: `${Math.max(30, area1Cm2 * 2)}px`,
                            height: pistonPressed ? "55px" : "85px",
                          }}
                        />
                        <span className="text-[10px] font-mono">A₁ = {area1Cm2} cm²</span>
                      </div>

                      {/* Middle Gauge */}
                      <div className="text-center pb-8 space-y-1">
                        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-card border border-border text-xs font-black">
                          <Gauge className="w-3.5 h-3.5 text-primary" />
                          <span>{p1Kpa.toFixed(1)} kPa</span>
                        </div>
                        <p className="text-[11px] font-bold text-muted-foreground">
                          Gain: {(area2Cm2 / area1Cm2).toFixed(1)}×
                        </p>
                        <p
                          className={`text-xs font-black ${
                            !pistonPressed
                              ? "text-muted-foreground"
                              : canLiftTarget
                              ? "text-emerald-500"
                              : "text-rose-500"
                          }`}
                        >
                          {!pistonPressed
                            ? "Click Pump to test lift"
                            : canLiftTarget
                            ? `CAR LIFTED! (${outputForceN.toFixed(0)} N ≥ ${targetLoadN} N)`
                            : `Too heavy! (${outputForceN.toFixed(0)} N < ${targetLoadN} N)`}
                        </p>
                      </div>

                      {/* Right Output Lift */}
                      <div className="flex flex-col items-center justify-end h-full gap-1">
                        <div
                          className={`px-2.5 py-1 rounded-lg text-[10px] font-black border shadow-sm transition-all duration-500 ${
                            pistonPressed && canLiftTarget
                              ? "-translate-y-7 bg-emerald-500 text-white border-emerald-400"
                              : "bg-slate-700 text-white border-slate-600"
                          }`}
                        >
                          Load: {targetLoadN} N
                        </div>
                        <div
                          className={`bg-emerald-500/40 border-2 border-emerald-500 rounded-t-lg transition-all duration-500 ${
                            pistonPressed && canLiftTarget ? "-translate-y-4" : ""
                          }`}
                          style={{
                            width: `${Math.min(130, area2Cm2 * 1.35)}px`,
                            height: pistonPressed && canLiftTarget ? "105px" : "80px",
                          }}
                        />
                        <span className="text-[10px] font-mono">A₂ = {area2Cm2} cm²</span>
                      </div>
                    </div>
                  </div>

                  {/* Hydrostatic Submersible Depth Probe */}
                  <div className="rounded-xl border border-border bg-muted/30 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                    <div className="relative h-40 rounded-xl border border-border overflow-hidden bg-background/60 flex justify-center">
                      <div
                        className="w-full h-full border-t-2 border-sky-500 relative"
                        style={{ backgroundColor: tankFluid.color }}
                      >
                        <div
                          className="absolute left-1/2 -translate-x-1/2 w-24 flex items-center justify-between px-2 py-1 rounded-full bg-slate-900 text-white text-[10px] font-mono border border-sky-400 shadow-md transition-all"
                          style={{ top: `${Math.min(82, (depthM / 15) * 80 + 4)}%` }}
                        >
                          <span>Probe {depthM}m</span>
                          <span className="text-emerald-400 font-bold">{hydroPressureKpa.toFixed(1)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 text-xs">
                      <p className="font-black text-foreground">Submersible Gauge Readings</p>
                      <p><strong>Fluid:</strong> {tankFluid.name}</p>
                      <p><strong>Probe Depth (h):</strong> {depthM.toFixed(1)} m</p>
                      <p><strong>Gauge Pressure (ρgh):</strong> <span className="text-primary font-black">{hydroPressureKpa.toFixed(2)} kPa</span></p>
                      <p><strong>Absolute Pressure:</strong> {(101.3 + hydroPressureKpa).toFixed(2)} kPa</p>
                      <button
                        type="button"
                        onClick={() =>
                          logTrial(
                            "Pressure & Pascal",
                            `F₁=${appliedForceN}N (A₁=${area1Cm2}, A₂=${area2Cm2}) | Probe ${depthM}m (${tankFluid.shortName})`,
                            `${canLiftTarget ? "Lifted" : "Failed"} ${targetLoadN}N | P=${hydroPressureKpa.toFixed(1)} kPa`,
                            markCompleted
                          )
                        }
                        className="mt-1 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary border border-primary/25 font-bold cursor-pointer"
                      >
                        <ClipboardList className="w-3.5 h-3.5" />
                        <span>Record Observation</span>
                      </button>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h3 className="text-sm font-black text-foreground">Experiment Parameters</h3>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Target Car / Load Weight ({targetLoadN} N)</span>
                    <input type="range" min={300} max={2400} step={150} value={targetLoadN} onChange={(e) => setTargetLoadN(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Input Push Force F₁ ({appliedForceN} N)</span>
                    <input type="range" min={40} max={400} step={10} value={appliedForceN} onChange={(e) => setAppliedForceN(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Input Piston Area A₁ ({area1Cm2} cm²)</span>
                    <input type="range" min={5} max={30} step={1} value={area1Cm2} onChange={(e) => setArea1Cm2(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Output Piston Area A₂ ({area2Cm2} cm²)</span>
                    <input type="range" min={20} max={100} step={5} value={area2Cm2} onChange={(e) => setArea2Cm2(Number(e.target.value))} className="w-full" />
                  </label>
                  <div className="pt-2 border-t border-border space-y-2">
                    <span className="text-xs font-bold block">Depth Probe Tank Fluid</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(["oil", "water", "brine"] as const).map((fk) => (
                        <button
                          key={fk}
                          type="button"
                          onClick={() => setTankFluidKey(fk)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                            tankFluidKey === fk ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"
                          }`}
                        >
                          {FLUIDS[fk].shortName}
                        </button>
                      ))}
                    </div>
                    <label className="block text-xs space-y-1">
                      <span className="font-bold">Lower Probe to Depth ({depthM.toFixed(1)} m)</span>
                      <input type="range" min={0} max={15} step={0.5} value={depthM} onChange={(e) => setDepthM(Number(e.target.value))} className="w-full" />
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* ═══════════ STATION 3: ARCHIMEDES SPRING & OVERFLOW TANK ═══════════ */}
            {mode === "buoyancy" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                      Archimedes Spring Dynamometer &amp; Overflow Spout
                    </h2>
                    <button
                      type="button"
                      onClick={() => setDipFraction((d) => (d > 0.5 ? 0 : 1))}
                      className="px-3.5 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-black cursor-pointer hover:bg-primary/90"
                    >
                      {dipFraction > 0.5 ? "Lift Block Out (Air)" : "Submerge in Overflow Tank"}
                    </button>
                  </div>

                  {/* Visual Tank + Overflow Catch Cup */}
                  <div className="grid grid-cols-12 gap-3 items-end rounded-2xl border border-border bg-muted/20 p-4 h-72 relative">
                    {/* Spring Balance + Tank */}
                    <div className="col-span-8 h-full flex flex-col items-center justify-between relative">
                      {/* Spring scale */}
                      <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-center shadow-md z-10">
                        <span className="text-[10px] text-slate-400 uppercase block leading-none">Spring Scale</span>
                        <span className="text-sm font-black text-emerald-400 font-mono">
                          {springReadingN.toFixed(2)} N
                        </span>
                      </div>

                      {/* Cord */}
                      <div
                        className="w-0.5 bg-slate-400 transition-all duration-300"
                        style={{ height: `${30 + dipFraction * 65}px` }}
                      />

                      {/* Tank container */}
                      <div className="w-full h-36 rounded-b-xl border-2 border-slate-400 dark:border-slate-500 relative overflow-hidden flex items-end justify-center bg-background/40">
                        <div
                          className="w-full h-28 border-t-2 border-sky-500 transition-colors"
                          style={{ backgroundColor: fluid.color }}
                        />
                        <div
                          className="absolute w-24 h-16 rounded-lg border-2 border-white/60 shadow-lg flex flex-col items-center justify-center text-white text-[11px] font-black transition-all duration-500"
                          style={{
                            backgroundColor: solid.color,
                            bottom:
                              dipFraction === 0
                                ? "118px"
                                : floats
                                ? `${112 - maxSubmergedFrac * 64}px`
                                : `${Math.max(8, 112 - dipFraction * 100)}px`,
                          }}
                        >
                          <span>{solid.name}</span>
                          <span className="text-[9px] font-normal">
                            {solidKey === "crown_fake" && dipFraction < 0.2 ? "? g/cm³" : `${solid.density} g/cm³`}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Catch Cup Scale proving displaced weight = buoyant force */}
                    <div className="col-span-4 h-full flex flex-col items-center justify-end gap-2">
                      <div className="text-[10px] font-bold text-center text-muted-foreground">
                        Displaced {fluid.shortName}
                      </div>
                      <div className="w-20 h-24 rounded-b-xl border-2 border-slate-400 bg-background/70 relative overflow-hidden flex items-end">
                        <div
                          className="w-full transition-all duration-500 border-t-2 border-sky-500"
                          style={{
                            backgroundColor: fluid.color,
                            height: `${Math.min(92, (displacedVolCm3 / blockVolCm3) * 75)}%`,
                          }}
                        />
                      </div>
                      <div className="w-28 rounded-lg bg-slate-900 border border-slate-700 px-2 py-1.5 text-center font-mono">
                        <span className="text-[9px] text-slate-400 block leading-none">Catch Cup Scale</span>
                        <span className="text-xs font-black text-sky-400">
                          {buoyantForceN.toFixed(2)} N
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Archimedes Live Balance Proof */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Weight in Air</div>
                      <div className="font-black text-foreground">{weightN.toFixed(2)} N</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground flex items-center gap-1"><ArrowUp className="w-3 h-3 text-emerald-500" />Buoyant Force</div>
                      <div className="font-black text-emerald-500">{buoyantForceN.toFixed(2)} N</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Spring Apparent</div>
                      <div className="font-black text-foreground">{springReadingN.toFixed(2)} N</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Displaced Volume</div>
                      <div className="font-black text-primary">{displacedVolCm3.toFixed(1)} mL</div>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h3 className="text-sm font-black text-foreground">Archimedes Controls &amp; Crown Test</h3>

                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Lower Block into Overflow Tank ({Math.round(dipFraction * 100)}%)</span>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={dipFraction}
                      onChange={(e) => setDipFraction(Number(e.target.value))}
                      className="w-full"
                    />
                  </label>

                  <div className="space-y-1.5">
                    <span className="text-xs font-bold">Solid Material</span>
                    <div className="grid grid-cols-3 gap-1.5">
                      {Object.entries(SOLIDS).map(([k, s]) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => {
                            setSolidKey(k);
                            setCrownVerdict(null);
                          }}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                            solidKey === k ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"
                          }`}
                        >
                          {s.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <span className="text-xs font-bold">Tank Fluid</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {Object.entries(FLUIDS).map(([k, f]) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => setFluidKey(k)}
                          className={`px-2 py-1.5 rounded-lg text-[11px] font-bold border cursor-pointer ${
                            fluidKey === k ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"
                          }`}
                        >
                          {f.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Block Volume ({blockVolCm3} cm³)</span>
                    <input type="range" min={50} max={400} step={25} value={blockVolCm3} onChange={(e) => setBlockVolCm3(Number(e.target.value))} className="w-full" />
                  </label>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        logTrial(
                          "Archimedes",
                          `${solid.name} in ${fluid.shortName} (${Math.round(dipFraction * 100)}% dip)`,
                          `W_air=${weightN.toFixed(2)}N, F_b=${buoyantForceN.toFixed(2)}N (= Catch Cup ${buoyantForceN.toFixed(2)}N) ✓`,
                          markCompleted
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold cursor-pointer"
                    >
                      <ClipboardList className="w-3.5 h-3.5" />
                      <span>Verify &amp; Log Trial</span>
                    </button>

                    {solidKey === "crown_fake" && (
                      <button
                        type="button"
                        onClick={() => {
                          setCrownVerdict(
                            `Measured density = ${(blockMassG / Math.max(1, displacedVolCm3)).toFixed(1)} g/cm³ vs Pure Gold 19.3 g/cm³ — ${dipFraction === 1 ? "FAKE (Silver/Alloy Crown Detected!)" : "Submerge 100% first to measure full volume!"}`
                          );
                          if (dipFraction === 1) markCompleted();
                        }}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-bold cursor-pointer"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        <span>Inspect Crown Purity</span>
                      </button>
                    )}
                  </div>
                  {crownVerdict && (
                    <p className="text-xs font-bold rounded-xl border border-amber-500/30 bg-amber-500/10 p-2.5">
                      {crownVerdict}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* ═══════════ STATION 4: VERNIER & BERNOULLI VENTURI ═══════════ */}
            {mode === "vernier_bernoulli" && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                      Interactive 0.1 mm Vernier Caliper &amp; Venturi Manometer
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        setClamped((c) => !c);
                        setVernierCheckMsg(null);
                      }}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-black cursor-pointer transition ${
                        clamped
                          ? "bg-amber-500 text-white"
                          : "bg-primary text-primary-foreground hover:bg-primary/90"
                      }`}
                    >
                      {clamped ? "Open Jaw Manually" : `Clamp ${activeVernierObj.name}`}
                    </button>
                  </div>

                  {/* Visual Dual-Scale SVG Vernier Caliper */}
                  <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-3">
                    <div className="flex flex-wrap justify-between text-xs font-bold">
                      <span>Sample: {activeVernierObj.name}</span>
                      <span className="font-mono text-primary">
                        {clamped ? "Jaws Clamped — Read Vernier Scale & Submit Below" : `Free Jaw Gap: ${jawPositionMm.toFixed(1)} mm`}
                      </span>
                    </div>

                    <svg viewBox="0 0 480 120" className="w-full h-32 rounded-lg bg-slate-900 border border-slate-700">
                      {/* Main scale beam */}
                      <rect x="20" y="18" width="440" height="32" rx="4" fill="#1e293b" stroke="#475569" />
                      {/* Fixed jaw */}
                      <path d="M20 50 L20 105 L38 82 L38 50 Z" fill="#64748b" />
                      {/* Main scale millimeter ticks: 0 to 40 mm mapped at 10 px/mm starting at x=40 */}
                      {Array.from({ length: 41 }).map((_, mm) => {
                        const x = 40 + mm * 10;
                        const major = mm % 10 === 0;
                        const half = mm % 5 === 0;
                        return (
                          <g key={mm}>
                            <line
                              x1={x}
                              y1={50}
                              x2={x}
                              y2={major ? 30 : half ? 36 : 42}
                              stroke="#e2e8f0"
                              strokeWidth={major ? 1.5 : 0.8}
                            />
                            {major && (
                              <text x={x - 6} y={27} fill="#cbd5e1" fontSize="9" fontFamily="monospace">
                                {mm}
                              </text>
                            )}
                          </g>
                        );
                      })}

                      {/* Object being clamped between x=40 and x=40+diameter*10 */}
                      {clamped && (
                        <ellipse
                          cx={40 + (activeVernierObj.diameterMm * 10) / 2}
                          cy={78}
                          rx={(activeVernierObj.diameterMm * 10) / 2 - 1}
                          ry={16}
                          fill={activeVernierObj.color}
                          stroke="#ffffff"
                          strokeWidth="1.5"
                          opacity="0.9"
                        />
                      )}

                      {/* Movable Vernier carriage shifted by activeJawMm * 10 */}
                      <g transform={`translate(${activeJawMm * 10}, 0)`}>
                        <path d="M40 50 L40 82 L58 105 L58 50 Z" fill="#94a3b8" />
                        <rect x="40" y="50" width="98" height="28" rx="3" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
                        {/* 10 Vernier divisions spanning 9 mm = 90 px -> 9 px each! */}
                        {Array.from({ length: 11 }).map((_, v) => {
                          const vx = 40 + v * 9;
                          const coincides = v === vsdDiv;
                          return (
                            <g key={v}>
                              <line
                                x1={vx}
                                y1={50}
                                x2={vx}
                                y2={coincides ? 66 : 61}
                                stroke={coincides ? "#34d399" : "#38bdf8"}
                                strokeWidth={coincides ? 1.8 : 0.9}
                              />
                              {v % 2 === 0 && (
                                <text x={vx - 2.5} y={74} fill="#38bdf8" fontSize="7" fontFamily="monospace">
                                  {v}
                                </text>
                              )}
                            </g>
                          );
                        })}
                      </g>
                    </svg>
                    <p className="text-[11px] text-muted-foreground">
                      Tip: The green Vernier tick marks the aligned division (#{vsdDiv} aligns past {msrMm} mm).
                    </p>
                  </div>

                  {/* Bernoulli Venturi Tube + Piezometer Standpipes */}
                  <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between text-xs font-bold">
                      <span>Inlet v₁ = {v1Ms.toFixed(1)} m/s</span>
                      <span className="text-primary">Throat v₂ = {v2Ms.toFixed(2)} m/s</span>
                      <span className="text-emerald-500">ΔP Drop = {bernoulliDeltaPKpa.toFixed(2)} kPa</span>
                    </div>

                    <svg viewBox="0 0 460 150" className="w-full h-36 rounded-lg bg-slate-900/95 border border-slate-700">
                      {/* Piezometer Columns showing static pressure head */}
                      <rect x="85" y="10" width="16" height="80" fill="#0f172a" stroke="#64748b" />
                      <rect x="86" y="22" width="14" height="68" fill="#38bdf8" opacity="0.7" />
                      <text x="72" y="10" fill="#cbd5e1" fontSize="9" fontFamily="monospace">P₁ High</text>

                      <rect x="222" y="10" width="16" height="86" fill="#0f172a" stroke="#64748b" />
                      <rect
                        x="223"
                        y={Math.min(82, 26 + bernoulliDeltaPKpa * 0.45)}
                        width="14"
                        height={Math.max(12, 70 - bernoulliDeltaPKpa * 0.45)}
                        fill="#38bdf8"
                        opacity="0.7"
                      />
                      <text x="206" y="10" fill="#34d399" fontSize="9" fontFamily="monospace">P₂ Low</text>

                      {/* Pipe Outline */}
                      <path
                        d={`M20 ${110 - pipeD1Cm * 2.5} L150 ${110 - pipeD1Cm * 2.5} L190 ${110 - pipeD2Cm * 2.5} L270 ${110 - pipeD2Cm * 2.5} L310 ${110 - pipeD1Cm * 2.5} L440 ${110 - pipeD1Cm * 2.5} L440 ${110 + pipeD1Cm * 2.5} L310 ${110 + pipeD1Cm * 2.5} L270 ${110 + pipeD2Cm * 2.5} L190 ${110 + pipeD2Cm * 2.5} L150 ${110 + pipeD1Cm * 2.5} L20 ${110 + pipeD1Cm * 2.5} Z`}
                        fill="rgba(56, 189, 248, 0.35)"
                        stroke="#38bdf8"
                        strokeWidth="2"
                      />

                      {/* Animated Flow Streamlines */}
                      {Array.from({ length: 8 }).map((_, i) => {
                        const progress = ((flowTick + i * 12.5) % 100) / 100;
                        const px = 25 + progress * 410;
                        const inThroat = px > 180 && px < 280;
                        const speedOffset = inThroat ? (progress * v2Ms * 2) % 10 : 0;
                        return (
                          <circle
                            key={i}
                            cx={Math.min(435, px + speedOffset)}
                            cy={110 + (i % 2 === 0 ? -4 : 4)}
                            r={inThroat ? 3.5 : 2.8}
                            fill={inThroat ? "#34d399" : "#bae6fd"}
                          />
                        );
                      })}
                    </svg>
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h3 className="text-sm font-black text-foreground">Sample Picker &amp; Flow Controls</h3>

                  <div className="space-y-1.5">
                    <span className="text-xs font-bold">1. Choose Sample to Clamp</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {Object.entries(VERNIER_OBJECTS).map(([k, obj]) => (
                        <button
                          key={k}
                          type="button"
                          onClick={() => {
                            setVernierObjKey(k);
                            setClamped(false);
                            setVernierCheckMsg(null);
                            setVernierInputMm("");
                          }}
                          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                            vernierObjKey === k ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"
                          }`}
                        >
                          {obj.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {!clamped && (
                    <label className="block text-xs space-y-1">
                      <span className="font-bold">Manual Jaw Slide ({jawPositionMm.toFixed(1)} mm)</span>
                      <input type="range" min={5} max={40} step={0.1} value={jawPositionMm} onChange={(e) => setJawPositionMm(Number(e.target.value))} className="w-full" />
                    </label>
                  )}

                  <div className="space-y-2 pt-1 border-t border-border">
                    <span className="text-xs font-bold block">2. Submit Your Vernier Reading (mm)</span>
                    <div className="flex gap-2">
                      <input
                        type="number"
                        step="0.1"
                        value={vernierInputMm}
                        onChange={(e) => setVernierInputMm(e.target.value)}
                        placeholder="e.g. 23.7"
                        className="flex-1 rounded-xl border border-border bg-muted/40 px-3 py-2 text-xs font-mono text-foreground"
                      />
                      <button
                        type="button"
                        onClick={() => handleCheckVernierReading(markCompleted)}
                        className="px-4 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 cursor-pointer"
                      >
                        Check
                      </button>
                    </div>
                    {vernierCheckMsg && (
                      <p className="text-xs font-semibold rounded-xl border border-primary/25 bg-primary/10 px-3 py-2">
                        {vernierCheckMsg}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2 pt-2 border-t border-border">
                    <span className="text-xs font-bold block">3. Venturi Pipe Flow Controls</span>
                    <label className="block text-xs space-y-1">
                      <span className="font-bold">Inlet Diameter D₁ ({pipeD1Cm} cm)</span>
                      <input type="range" min={6} max={12} step={1} value={pipeD1Cm} onChange={(e) => setPipeD1Cm(Number(e.target.value))} className="w-full" />
                    </label>
                    <label className="block text-xs space-y-1">
                      <span className="font-bold">Throat Diameter D₂ ({pipeD2Cm} cm)</span>
                      <input type="range" min={2} max={pipeD1Cm} step={1} value={pipeD2Cm} onChange={(e) => setPipeD2Cm(Number(e.target.value))} className="w-full" />
                    </label>
                    <label className="block text-xs space-y-1">
                      <span className="font-bold">Inlet Speed v₁ ({v1Ms.toFixed(1)} m/s)</span>
                      <input type="range" min={0.5} max={5} step={0.5} value={v1Ms} onChange={(e) => setV1Ms(Number(e.target.value))} className="w-full" />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        logTrial(
                          "Venturi Flow",
                          `D₁=${pipeD1Cm}cm → D₂=${pipeD2Cm}cm, v₁=${v1Ms}m/s`,
                          `v₂=${v2Ms.toFixed(2)} m/s, ΔP=${bernoulliDeltaPKpa.toFixed(2)} kPa ✓`,
                          markCompleted
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-muted hover:bg-accent border border-border text-xs font-bold cursor-pointer"
                    >
                      <ClipboardList className="w-3.5 h-3.5 text-primary" />
                      <span>Log Flow Trial</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Recorded Lab Observations Table */}
            <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs sm:text-sm font-black text-foreground flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  <span>Recorded Experiment Observations ({trials.length})</span>
                </h3>
                {trials.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setTrials([])}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Clear Log</span>
                  </button>
                )}
              </div>

              {trials.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  Perform any experiment step above (weigh &amp; drop a sample, pump the hydraulic lift, lower a block into the overflow tank, or clamp &amp; read the Vernier caliper) and verify/record your trial here.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {trials.map((tr) => (
                    <div
                      key={tr.id}
                      className="rounded-xl border border-border/80 bg-muted/30 px-3.5 py-2.5 text-xs flex items-start justify-between gap-2"
                    >
                      <div className="space-y-0.5 min-w-0">
                        <span className="text-[10px] font-black uppercase tracking-wider text-primary block">
                          {tr.station}
                        </span>
                        <p className="font-semibold text-foreground truncate">{tr.summary}</p>
                        <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold">
                          {tr.result}
                        </p>
                      </div>
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      }}
    </SchoolLabShell>
  );
}
