"use client";

import React, { useState, useMemo } from "react";
import SchoolLabShell, { SchoolClassLevel } from "@/app/components/school/SchoolLabShell";

type SolidType = "cube" | "cuboid" | "cylinder" | "cone" | "sphere";

export default function Mensuration3DLab() {
  const [solid, setSolid] = useState<SolidType>("cylinder");
  const [rOrL, setROrL] = useState(5);
  const [hOrW, setHOrW] = useState(10);
  const [depth, setDepth] = useState(4);
  const [unfoldNet, setUnfoldNet] = useState(true);

  // Heron & Sector
  const [triA, setTriA] = useState(5);
  const [triB, setTriB] = useState(6);
  const [triC, setTriC] = useState(7);
  const [sectorDeg, setSectorDeg] = useState(90);

  const metrics = useMemo(() => {
    const pi = Math.PI;
    if (solid === "cube") {
      const a = rOrL;
      return { csa: 4 * a * a, tsa: 6 * a * a, volume: a * a * a, netLabel: "6 equal square faces" };
    }
    if (solid === "cuboid") {
      const l = rOrL, w = hOrW, h = depth;
      return { csa: 2 * h * (l + w), tsa: 2 * (l * w + w * h + h * l), volume: l * w * h, netLabel: "6 rectangular faces in 3 opposite pairs" };
    }
    if (solid === "cylinder") {
      const r = rOrL, h = hOrW;
      return { csa: 2 * pi * r * h, tsa: 2 * pi * r * (r + h), volume: pi * r * r * h, netLabel: "2 circular caps + 1 rectangle (2πr × h)" };
    }
    if (solid === "cone") {
      const r = rOrL, h = hOrW;
      const l = Math.sqrt(r * r + h * h);
      return { csa: pi * r * l, tsa: pi * r * (r + l), volume: (1 / 3) * pi * r * r * h, netLabel: "1 circular base + 1 curved sector" };
    }
    const r = rOrL;
    return { csa: 4 * pi * r * r, tsa: 4 * pi * r * r, volume: (4 / 3) * pi * r * r * r, netLabel: "Continuous spherical surface" };
  }, [depth, hOrW, rOrL, solid]);

  const heron = useMemo(() => {
    const valid = triA + triB > triC && triA + triC > triB && triB + triC > triA;
    if (!valid) return { valid: false, s: 0, area: 0 };
    const s = (triA + triB + triC) / 2;
    const area = Math.sqrt(s * (s - triA) * (s - triB) * (s - triC));
    return { valid: true, s, area };
  }, [triA, triB, triC]);

  const sectorArea = (sectorDeg / 360) * Math.PI * rOrL * rOrL;
  const arcLength = (sectorDeg / 360) * 2 * Math.PI * rOrL;

  const handleReset = () => {
    setSolid("cylinder");
    setROrL(5);
    setHOrW(10);
    setDepth(4);
    setUnfoldNet(true);
    setTriA(5);
    setTriB(6);
    setTriC(7);
    setSectorDeg(90);
  };

  return (
    <SchoolLabShell
      labId="mathematics/mensuration-3d"
      title="2D Area, Heron's Formula, 3D Solids & Unfolding Nets Lab"
      subject="mathematics"
      type="exploration"
      topic="Perimeter, Area, Surface Area, Volume & 3D Nets"
      supportedClasses={[6, 7, 8, 9, 10]}
      defaultClass={6}
      estimatedMinutes={15}
      materials={["3D Solid Builder", "Unfolding Geometric Net", "Heron Triangle Calculator", "Circle Sector Compass"]}
      variables={{
        independent: "Solid shape, radius/length, height/width, or sector angle θ",
        dependent: "Curved Surface Area (CSA), Total Surface Area (TSA), Volume, and Heron Area",
        controlled: "Exact Euclidean π geometry",
      }}
      challengeParams={{
        volume: Number(metrics.volume.toFixed(1)),
        tsa: Number(metrics.tsa.toFixed(1)),
        sectorArea: Number(sectorArea.toFixed(1)),
      }}
      onReset={handleReset}
      classContent={{
        6: {
          focusSummary: "Explore perimeter, area, cubes, cuboids, and unfolding 3D geometric nets.",
          objectives: [
            "Unfold a cube or cuboid into its 6-face 2D net.",
            "Calculate perimeter, surface area, and volume of cubes and cuboids.",
          ],
          procedureSteps: [
            "Select Cube or Cuboid, toggle Unfold 2D Net, and adjust length/width/height.",
          ],
          explanation: "Volume measures the 3D space inside a solid (l × w × h), while surface area sums the areas of every face on its unfolded 2D net.",
          realWorldApps: ["Cardboard packaging box design", "Room painting & flooring estimates"],
          formulas: ["V_cuboid = l × w × h", "TSA_cube = 6a²"],
          quiz: [
            {
              question: "A cube has side length 4 cm. What are its Volume and Total Surface Area?",
              options: ["64 cm³ and 96 cm²", "16 cm³ and 24 cm²", "64 cm³ and 64 cm²", "48 cm³ and 96 cm²"],
              correctIndex: 0,
              explanation: "V = 4³ = 64 cm³; TSA = 6 × 4² = 96 cm².",
            },
          ],
        },
        7: {
          focusSummary: "Compare perimeter, area, surface area, and volume across prisms and 3D solids.",
          objectives: ["Distinguish lateral/curved surface area from total surface area."],
          procedureSteps: ["Compare CSA vs TSA on cubes, cuboids, and cylinders."],
          explanation: "Total surface area includes the top and bottom base caps, whereas lateral surface area sums only the vertical sides.",
          realWorldApps: ["Tin can label surface area"],
          formulas: ["LSA_cuboid = 2h(l + w)"],
          quiz: [
            {
              question: "How many faces does a cuboid's unfolded geometric net contain?",
              options: ["6", "4", "8", "12"],
              correctIndex: 0,
              explanation: "A cuboid has 6 rectangular faces.",
            },
          ],
        },
        8: {
          focusSummary: "Compute cylinder CSA (2πrh), TSA (2πr(r+h)), and volume (πr²h) from unfolded nets.",
          objectives: ["See how the curved surface of a cylinder unfolds into a rectangle of width 2πr and height h."],
          procedureSteps: ["Select Cylinder, adjust radius r and height h, and inspect CSA, TSA, and Volume."],
          explanation: "Unrolling a cylinder's curved wall yields a rectangle whose width equals circumference 2πr and height equals h.",
          realWorldApps: ["Cylindrical water tanks", "Pipe insulation wraps"],
          formulas: ["CSA = 2πrh", "TSA = 2πr(r + h)", "V = πr²h"],
          quiz: [
            {
              question: "When you unroll the curved surface of a cylinder, what 2D shape do you get?",
              options: ["A rectangle of width 2πr and height h", "A triangle", "A circle", "A sphere"],
              correctIndex: 0,
              explanation: "The curved side unfolds cleanly into a 2πr × h rectangle.",
            },
          ],
        },
        9: {
          focusSummary: "Apply Heron's Formula for triangles and compute cone & sphere surface areas and volumes.",
          objectives: [
            "Calculate scalene triangle area using semi-perimeter s = (a+b+c)/2.",
            "Compare cylinder volume (πr²h) vs cone volume (⅓πr²h).",
          ],
          procedureSteps: ["Set triangle sides a, b, c to test Heron's formula and switch to Cone & Sphere."],
          explanation: "A cone occupies exactly one-third the volume of a cylinder with identical radius and height.",
          realWorldApps: ["Land plot surveying with Heron's formula", "Ice-cream cones & storage silos"],
          formulas: ["Area = √[s(s−a)(s−b)(s−c)]", "V_cone = ⅓πr²h", "V_sphere = ⁴⁄₃πr³"],
          quiz: [
            {
              question: "A cone and a cylinder have the same radius and height. The cone's volume is:",
              options: ["One-third of the cylinder's volume", "Half of the cylinder's volume", "Equal to the cylinder", "Three times larger"],
              correctIndex: 0,
              explanation: "V_cone = ⅓πr²h = ⅓ V_cylinder.",
            },
          ],
        },
        10: {
          focusSummary: "Calculate circle sectors, arc lengths, and combined solid surface areas/volumes.",
          objectives: ["Compute sector area (θ/360)πr² and arc length (θ/360)2πr."],
          procedureSteps: ["Adjust Sector Angle θ from 30° to 300° and verify arc length and area."],
          explanation: "A sector is a fractional slice θ/360° of a full circle's area and circumference.",
          realWorldApps: ["Pizza slice area", "Capsule & silo combined-solid engineering"],
          formulas: ["Area_sector = (θ/360°) × πr²", "Arc = (θ/360°) × 2πr"],
          quiz: [
            {
              question: "What fraction of a full circle's area is a 90° sector?",
              options: ["1/4 (25%)", "1/2", "1/3", "1/6"],
              correctIndex: 0,
              explanation: "90° / 360° = 1/4.",
            },
          ],
        },
      }}
    >
      {() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
            <h2 className="text-sm font-black uppercase tracking-wider text-primary capitalize">
              {solid} Mensuration &amp; {unfoldNet ? "2D Net Preview" : "3D Solid"}
            </h2>
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="rounded-xl border border-border bg-muted/30 p-3">
                <div className="text-muted-foreground">Curved / Lateral Area</div>
                <div className="font-black text-foreground">{metrics.csa.toFixed(2)} cm²</div>
              </div>
              <div className="rounded-xl border border-border bg-muted/30 p-3">
                <div className="text-muted-foreground">Total Surface Area</div>
                <div className="font-black text-primary">{metrics.tsa.toFixed(2)} cm²</div>
              </div>
              <div className="rounded-xl border border-border bg-muted/30 p-3">
                <div className="text-muted-foreground">Volume</div>
                <div className="font-black text-emerald-500">{metrics.volume.toFixed(2)} cm³</div>
              </div>
            </div>

            {unfoldNet && (
              <div className="rounded-xl border border-border bg-muted/25 p-4 text-xs space-y-1">
                <p className="font-bold text-foreground">2D Unfolded Net Structure:</p>
                <p className="text-muted-foreground">{metrics.netLabel}</p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-border bg-muted/30 p-3.5 space-y-1">
                <p className="font-black text-foreground">Heron&apos;s Triangle ({triA}, {triB}, {triC})</p>
                <p>
                  {heron.valid
                    ? `s = ${heron.s.toFixed(1)}, Area = ${heron.area.toFixed(2)} cm²`
                    : "Invalid triangle inequality (a + b ≤ c)"}
                </p>
              </div>
              <div className="rounded-xl border border-border bg-muted/30 p-3.5 space-y-1">
                <p className="font-black text-foreground">Circle Sector (r={rOrL}, θ={sectorDeg}°)</p>
                <p>Area = {sectorArea.toFixed(2)} cm² &bull; Arc = {arcLength.toFixed(2)} cm</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
            <div className="grid grid-cols-3 gap-1.5">
              {(["cube", "cuboid", "cylinder", "cone", "sphere"] as SolidType[]).map((s) => (
                <button key={s} type="button" onClick={() => setSolid(s)} className={`py-1.5 rounded-lg text-xs font-bold border capitalize cursor-pointer ${solid === s ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"}`}>
                  {s}
                </button>
              ))}
            </div>
            <label className="block text-xs space-y-1">
              <span className="font-bold">{solid === "cube" || solid === "cuboid" ? "Length / Side" : "Radius r"} ({rOrL} cm)</span>
              <input type="range" min={1} max={15} step={1} value={rOrL} onChange={(e) => setROrL(Number(e.target.value))} className="w-full" />
            </label>
            {solid !== "cube" && solid !== "sphere" && (
              <label className="block text-xs space-y-1">
                <span className="font-bold">{solid === "cuboid" ? "Width" : "Height h"} ({hOrW} cm)</span>
                <input type="range" min={1} max={20} step={1} value={hOrW} onChange={(e) => setHOrW(Number(e.target.value))} className="w-full" />
              </label>
            )}
            {solid === "cuboid" && (
              <label className="block text-xs space-y-1">
                <span className="font-bold">Height h ({depth} cm)</span>
                <input type="range" min={1} max={15} step={1} value={depth} onChange={(e) => setDepth(Number(e.target.value))} className="w-full" />
              </label>
            )}
            <label className="block text-xs space-y-1">
              <span className="font-bold">Sector Angle θ ({sectorDeg}°)</span>
              <input type="range" min={15} max={330} step={15} value={sectorDeg} onChange={(e) => setSectorDeg(Number(e.target.value))} className="w-full" />
            </label>
            <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
              <input type="checkbox" checked={unfoldNet} onChange={(e) => setUnfoldNet(e.target.checked)} />
              <span>Show 2D Unfolded Net Info</span>
            </label>
          </div>
        </div>
      )}
    </SchoolLabShell>
  );
}
