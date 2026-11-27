"use client";

import React, { useState, useMemo } from "react";
import SchoolLabShell, { SchoolClassLevel } from "@/app/components/school/SchoolLabShell";

export default function SequencesLinearProgrammingLab() {
  const [modeOverride, setModeOverride] = useState<"sequences" | "lp" | null>(null);

  // AP / GP
  const [seqType, setSeqType] = useState<"AP" | "GP">("AP");
  const [firstTerm, setFirstTerm] = useState(2);
  const [stepParam, setStepParam] = useState(3);
  const [termsN, setTermsN] = useState(6);

  // Class 12 LP: Maximize Z = cx*x + cy*y subject to x + y <= c1, 2x + y <= c2, x>=0, y>=0
  const [cx, setCx] = useState(40);
  const [cy, setCy] = useState(30);
  const [c1, setC1] = useState(8);
  const [c2, setC2] = useState(12);

  const sequence = useMemo(() => {
    const arr: number[] = [];
    for (let i = 0; i < termsN; i++) {
      arr.push(seqType === "AP" ? firstTerm + i * stepParam : firstTerm * Math.pow(stepParam, i));
    }
    const nth = arr[arr.length - 1] ?? 0;
    const sum = arr.reduce((a, b) => a + b, 0);
    return { arr, nth, sum };
  }, [firstTerm, seqType, stepParam, termsN]);

  const lpSolution = useMemo(() => {
    const candidates: Array<{ x: number; y: number }> = [
      { x: 0, y: 0 },
      { x: 0, y: Math.min(c1, c2) },
      { x: Math.min(c1, c2 / 2), y: 0 },
    ];
    // Intersection of x + y = c1 and 2x + y = c2 -> x = c2 - c1, y = 2*c1 - c2
    const ix = c2 - c1;
    const iy = 2 * c1 - c2;
    if (ix >= 0 && iy >= 0) {
      candidates.push({ x: ix, y: iy });
    }
    const evaluated = candidates.map((pt) => ({
      ...pt,
      z: cx * pt.x + cy * pt.y,
    }));
    const optimal = evaluated.reduce((best, cur) => (cur.z > best.z ? cur : best), evaluated[0]);
    return { evaluated, optimal };
  }, [c1, c2, cx, cy]);

  const handleReset = () => {
    setModeOverride(null);
    setSeqType("AP");
    setFirstTerm(2);
    setStepParam(3);
    setTermsN(6);
    setCx(40);
    setCy(30);
    setC1(8);
    setC2(12);
  };

  return (
    <SchoolLabShell
      labId="mathematics/sequences-linear-programming"
      title="AP/GP Sequences & Linear Programming Optimizer"
      subject="mathematics"
      type="exploration"
      topic="Arithmetic/Geometric Progressions & Linear Programming"
      supportedClasses={[10, 11, 12]}
      defaultClass={10}
      estimatedMinutes={15}
      materials={["AP/GP Sequence Bar Plotter", "Feasible Region Polygon Solver", "Corner-Point Z Evaluator"]}
      variables={{
        independent: "First term a, difference d / ratio r, or LP objective/constraint coefficients",
        dependent: "nth term a_n, partial sum S_n, feasible vertices, and optimal Z",
        controlled: "Non-negativity constraints x ≥ 0, y ≥ 0",
      }}
      challengeParams={{
        nthTerm: Number(sequence.nth.toFixed(2)),
        sumSn: Number(sequence.sum.toFixed(2)),
        optimalZ: lpSolution.optimal.z,
      }}
      onReset={handleReset}
      classContent={{
        10: {
          focusSummary: "Explore Arithmetic Progressions (AP), common difference d, nth term, and partial sums Sn.",
          objectives: [
            "Compute a_n = a + (n − 1)d and S_n = (n/2)[2a + (n − 1)d].",
          ],
          procedureSteps: ["Adjust first term a, common difference d, and term count n in AP mode."],
          explanation: "An Arithmetic Progression changes by a constant difference d between consecutive terms, forming a linear staircase.",
          realWorldApps: ["Auditorium seating rows", "Uniform salary increments"],
          formulas: ["a_n = a + (n − 1)d", "S_n = (n/2)[2a + (n − 1)d]"],
          quiz: [
            {
              question: "For AP with a = 2 and d = 3, what is the 6th term (a₆)?",
              options: ["17", "15", "20", "18"],
              correctIndex: 0,
              explanation: "a₆ = 2 + (6 − 1)×3 = 2 + 15 = 17.",
            },
          ],
        },
        11: {
          focusSummary: "Compare Arithmetic (AP) vs Geometric Progressions (GP) and series growth.",
          objectives: ["Compute GP nth term a r^(n−1) and contrast linear vs exponential growth."],
          procedureSteps: ["Toggle between AP and GP modes and compare S_n growth."],
          explanation: "A Geometric Progression multiplies each term by a constant ratio r, producing exponential growth or decay.",
          realWorldApps: ["Compound interest", "Cell division & viral doubling"],
          formulas: ["a_n = a r^(n−1)", "S_n = a(rⁿ − 1)/(r − 1)"],
          quiz: [
            {
              question: "In a GP with first term a = 2 and common ratio r = 3, what is the 4th term?",
              options: ["54", "18", "11", "162"],
              correctIndex: 0,
              explanation: "a₄ = 2 × 3³ = 2 × 27 = 54.",
            },
          ],
        },
        12: {
          focusSummary: "Maximize objective Z = cx·x + cy·y over linear inequality constraints via corner-point theorem.",
          objectives: [
            "Identify feasible corner vertices of x + y ≤ C₁ and 2x + y ≤ C₂ (x, y ≥ 0).",
            "Evaluate objective function Z at every corner vertex to locate the global optimum.",
          ],
          procedureSteps: [
            "Switch to Linear Programming mode, adjust profit weights (cx, cy) and resource limits (C₁, C₂).",
            "Inspect the evaluated table of corner vertices to identify the optimal production mix (x*, y*).",
          ],
          explanation:
            "By the Fundamental Theorem of Linear Programming, the maximum or minimum of a linear objective over a bounded convex feasible polygon always occurs at one of its corner vertices.",
          realWorldApps: ["Factory profit optimization", "Supply-chain transport routing", "Diet nutrient minimization"],
          formulas: ["Maximize Z = c_x x + c_y y", "Subject to: x + y ≤ C₁, 2x + y ≤ C₂, x,y ≥ 0"],
          quiz: [
            {
              question: "Where does the optimal value of a linear objective function over a bounded convex feasible region occur?",
              options: ["At a corner point (vertex) of the feasible polygon", "Strictly outside the region", "Only at (0, 0)", "Nowhere"],
              correctIndex: 0,
              explanation: "The Corner Point Theorem guarantees that extrema occur at feasible region vertices.",
            },
          ],
        },
      }}
    >
      {({ activeClass }) => {
        const mode = modeOverride || (activeClass === 12 ? "lp" : "sequences");
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "sequences", label: "AP & GP Sequences (Cl 10–11)" },
                { id: "lp", label: "Linear Programming Optimizer (Cl 12)" },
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

            {mode === "sequences" ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    {seqType} Progression Visualizer ({termsN} Terms)
                  </h2>
                  <div className="flex items-end gap-2 h-44 rounded-xl border border-border bg-muted/30 p-4 overflow-x-auto">
                    {sequence.arr.map((val, i) => {
                      const maxVal = Math.max(1, ...sequence.arr.map(Math.abs));
                      const hPct = Math.max(8, (Math.abs(val) / maxVal) * 100);
                      return (
                        <div key={i} className="flex-1 min-w-[28px] flex flex-col items-center justify-end h-full gap-1">
                          <span className="text-[10px] font-bold">{val.toFixed(0)}</span>
                          <div className="w-full rounded-t-md bg-primary/80 transition-all" style={{ height: `${hPct}%` }} />
                          <span className="text-[10px] text-muted-foreground">a{i + 1}</span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">nth Term (a_{termsN})</div>
                      <div className="font-black text-foreground">{sequence.nth.toFixed(2)}</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Sum S_{termsN}</div>
                      <div className="font-black text-emerald-500">{sequence.sum.toFixed(2)}</div>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                  <div className="flex gap-2">
                    {(["AP", "GP"] as const).map((t) => (
                      <button key={t} type="button" onClick={() => { setSeqType(t); setStepParam(t === "AP" ? 3 : 2); }} className={`flex-1 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${seqType === t ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"}`}>
                        {t}
                      </button>
                    ))}
                  </div>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">First Term a ({firstTerm})</span>
                    <input type="range" min={1} max={10} step={1} value={firstTerm} onChange={(e) => setFirstTerm(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">{seqType === "AP" ? "Common Difference d" : "Common Ratio r"} ({stepParam})</span>
                    <input type="range" min={1} max={seqType === "AP" ? 10 : 3} step={seqType === "AP" ? 1 : 0.5} value={stepParam} onChange={(e) => setStepParam(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Number of Terms n ({termsN})</span>
                    <input type="range" min={3} max={10} step={1} value={termsN} onChange={(e) => setTermsN(Number(e.target.value))} className="w-full" />
                  </label>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Corner-Point Evaluation Table (Z = {cx}x + {cy}y)
                  </h2>
                  <div className="rounded-xl border border-border overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-muted/50 border-b border-border">
                        <tr>
                          <th className="p-3">Corner Vertex (x, y)</th>
                          <th className="p-3">Objective Value Z</th>
                          <th className="p-3">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {lpSolution.evaluated.map((pt, idx) => {
                          const isBest = pt.x === lpSolution.optimal.x && pt.y === lpSolution.optimal.y;
                          return (
                            <tr key={idx} className={isBest ? "bg-emerald-500/10 font-bold" : ""}>
                              <td className="p-3">({pt.x}, {pt.y})</td>
                              <td className="p-3">{pt.z}</td>
                              <td className="p-3">{isBest ? "✓ Optimal Maximum" : "Feasible"}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Objective Weights: cx = {cx}, cy = {cy}</span>
                    <input type="range" min={10} max={80} step={5} value={cx} onChange={(e) => setCx(Number(e.target.value))} className="w-full" />
                    <input type="range" min={10} max={80} step={5} value={cy} onChange={(e) => setCy(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Constraint 1 (x + y ≤ {c1}) &amp; Constraint 2 (2x + y ≤ {c2})</span>
                    <input type="range" min={4} max={14} step={1} value={c1} onChange={(e) => setC1(Number(e.target.value))} className="w-full" />
                    <input type="range" min={6} max={20} step={1} value={c2} onChange={(e) => setC2(Number(e.target.value))} className="w-full" />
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
