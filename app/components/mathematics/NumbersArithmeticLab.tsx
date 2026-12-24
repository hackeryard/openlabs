"use client";

import React, { useState, useMemo } from "react";
import SchoolLabShell, { SchoolClassLevel } from "@/app/components/school/SchoolLabShell";

export default function NumbersArithmeticLab() {
  const [modeOverride, setModeOverride] = useState<"numberline" | "commercial" | null>(null);

  // Number line & Fractions
  const [startVal, setStartVal] = useState(-3);
  const [jumpVal, setJumpVal] = useState(5);
  const [fracNum, setFracNum] = useState(3);
  const [fracDen, setFracDen] = useState(4);
  const [radicandN, setRadicandN] = useState(2);

  // Ratio, Discount & Simple Interest
  const [principal, setPrincipal] = useState(5000);
  const [ratePct, setRatePct] = useState(8);
  const [years, setYears] = useState(3);
  const [markedPrice, setMarkedPrice] = useState(800);
  const [discountPct, setDiscountPct] = useState(15);

  const endVal = Math.max(-10, Math.min(10, startVal + jumpVal));
  const fracDecimal = fracNum / fracDen;
  const sqrtVal = Math.sqrt(radicandN);
  const simpleInterest = (principal * ratePct * years) / 100;
  const salePrice = markedPrice * (1 - discountPct / 100);

  const handleReset = () => {
    setModeOverride(null);
    setStartVal(-3);
    setJumpVal(5);
    setFracNum(3);
    setFracDen(4);
    setRadicandN(2);
    setPrincipal(5000);
    setRatePct(8);
    setYears(3);
    setMarkedPrice(800);
    setDiscountPct(15);
  };

  return (
    <SchoolLabShell
      labId="mathematics/numbers-arithmetic"
      title="Number Line, Fractions, Rationals & Arithmetic Lab"
      subject="mathematics"
      type="exploration"
      topic="Number Systems, Fractions, Rationals & Financial Arithmetic"
      supportedClasses={[6, 7, 8, 9]}
      defaultClass={6}
      estimatedMinutes={14}
      materials={["Interactive Number Line", "Fraction Bar Slicer", "Irrational Root Locator", "Financial Calculator"]}
      variables={{
        independent: "Integer jump, fraction p/q, radicand n, principal P, rate R, or discount %",
        dependent: "Number line position, decimal/percent equivalent, √n value, or Simple Interest",
        controlled: "Exact rational/floating arithmetic",
      }}
      challengeParams={{
        endVal,
        fracDecimal: Number(fracDecimal.toFixed(3)),
        simpleInterest,
      }}
      onReset={handleReset}
      classContent={{
        6: {
          focusSummary: "Explore whole numbers, integers on a number line, fraction bars, decimals, ratios, and percentages.",
          objectives: [
            "Visualize integer addition and subtraction as directional jumps on a number line.",
            "Convert fractions p/q into equivalent decimals and percentages.",
          ],
          procedureSteps: [
            "Set Start = -3 and Jump = +5 to observe landing at +2 on the number line.",
            "Adjust numerator and denominator of the fraction bar to compare decimals and percentages.",
          ],
          explanation:
            "Every fraction p/q represents division of a whole into q equal parts taking p parts, which directly maps to decimals and percentages (×100%).",
          realWorldApps: ["Splitting bills & recipes", "Sports batting averages", "Temperature changes below 0°C"],
          formulas: ["Percentage = (p / q) × 100%"],
          quiz: [
            {
              question: "Starting at −3 on a number line and moving +5 steps to the right lands on:",
              options: ["+2", "−8", "+8", "−2"],
              correctIndex: 0,
              explanation: "−3 + 5 = +2.",
            },
          ],
        },
        7: {
          focusSummary: "Operate on positive and negative rational numbers p/q.",
          objectives: ["Compare rational numbers and verify additive/multiplicative properties."],
          procedureSteps: ["Test negative and positive values on the number line and fraction bar."],
          explanation: "Any number expressible as p/q with integers p, q (q ≠ 0) is a rational number.",
          realWorldApps: ["Elevation above/below sea level", "Bank credits and debits"],
          formulas: ["a/b + c/d = (ad + bc)/(bd)"],
          quiz: [
            {
              question: "What is the decimal value of the rational number 3/4?",
              options: ["0.75", "0.34", "1.33", "0.25"],
              correctIndex: 0,
              explanation: "3 ÷ 4 = 0.75 (or 75%).",
            },
          ],
        },
        8: {
          focusSummary: "Solve percentages, profit & loss, discounts, and simple interest interactively.",
          objectives: ["Calculate discounted sale prices and Simple Interest SI = PRT / 100."],
          procedureSteps: ["Switch to Commercial Arithmetic mode and vary Principal, Rate %, Time, and Discount %."],
          explanation: "Simple interest grows linearly with principal, rate, and years: SI = (P × R × T) / 100.",
          realWorldApps: ["Retail seasonal discounts", "Savings account interest", "Business margins"],
          formulas: ["SI = (P × R × T) / 100", "Sale Price = Marked × (1 − d/100)"],
          quiz: [
            {
              question: "What is the Simple Interest on ₹5,000 at 8% per annum for 3 years?",
              options: ["₹1,200", "₹400", "₹6,200", "₹1,500"],
              correctIndex: 0,
              explanation: "SI = (5000 × 8 × 3) / 100 = ₹1,200.",
            },
          ],
        },
        9: {
          focusSummary: "Locate irrational square roots (√2, √3, √5) on the real number line and check exponent laws.",
          objectives: ["Distinguish terminating/repeating rational decimals from non-terminating non-repeating irrationals."],
          procedureSteps: ["Slide Radicand n to 2, 3, 4, 5 and inspect whether √n is rational or irrational."],
          explanation: "Square roots of non-perfect squares (√2, √3, √5) are irrational numbers with infinite non-repeating decimal expansions.",
          realWorldApps: ["Diagonal length of a unit square (√2)", "Engineering tolerances"],
          formulas: ["a^m × a^n = a^(m+n)", "(√n)² = n"],
          quiz: [
            {
              question: "Which of the following is an IRRATIONAL number?",
              options: ["√2", "√4", "3/4", "0.75"],
              correctIndex: 0,
              explanation: "2 is not a perfect square, so √2 ≈ 1.41421... never terminates or repeats.",
            },
          ],
        },
      }}
    >
      {({ activeClass }) => {
        const mode = modeOverride || (activeClass === 8 ? "commercial" : "numberline");
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "numberline", label: "Number Line, Fractions & Roots (Cl 6, 7, 9)" },
                { id: "commercial", label: "Discounts & Simple Interest (Cl 6 & 8)" },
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

            {mode === "numberline" ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-5">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Interactive Number Line &amp; Fraction Bar
                  </h2>

                  {/* Number Line */}
                  <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span>Start: {startVal}</span>
                      <span>Jump: {jumpVal >= 0 ? `+${jumpVal}` : jumpVal}</span>
                      <span className="text-primary">Result: {endVal}</span>
                    </div>
                    <div className="relative h-12 flex items-center">
                      <div className="w-full h-1 bg-border" />
                      {[-10, -5, 0, 5, 10].map((t) => (
                        <span
                          key={t}
                          className="absolute text-[10px] font-mono top-8 -translate-x-1/2 text-muted-foreground"
                          style={{ left: `${((t + 10) / 20) * 100}%` }}
                        >
                          {t}
                        </span>
                      ))}
                      <div
                        className="absolute w-4 h-4 rounded-full bg-primary border-2 border-white shadow -translate-x-1/2 transition-all"
                        style={{ left: `${((endVal + 10) / 20) * 100}%` }}
                      />
                    </div>
                  </div>

                  {/* Fraction Bar */}
                  <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span>Fraction: {fracNum} / {fracDen}</span>
                      <span>Decimal: {fracDecimal.toFixed(3)}</span>
                      <span className="text-emerald-500">{(fracDecimal * 100).toFixed(1)}%</span>
                    </div>
                    <div className="flex gap-1 h-7">
                      {Array.from({ length: fracDen }).map((_, idx) => (
                        <div
                          key={idx}
                          className={`flex-1 rounded ${idx < fracNum ? "bg-emerald-500" : "bg-muted-foreground/20"}`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="rounded-xl border border-border bg-muted/30 p-3 text-xs flex justify-between">
                    <span><strong>Irrational Root Probe:</strong> √{radicandN} ≈ {sqrtVal.toFixed(5)}</span>
                    <span className="font-bold text-primary">
                      {Number.isInteger(sqrtVal) ? "Rational (Perfect Square)" : "Irrational"}
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Integer Start ({startVal}) &amp; Jump ({jumpVal >= 0 ? `+${jumpVal}` : jumpVal})</span>
                    <input type="range" min={-8} max={8} step={1} value={startVal} onChange={(e) => setStartVal(Number(e.target.value))} className="w-full" />
                    <input type="range" min={-8} max={8} step={1} value={jumpVal} onChange={(e) => setJumpVal(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Fraction Numerator ({fracNum}) / Denominator ({fracDen})</span>
                    <input type="range" min={1} max={fracDen} step={1} value={fracNum} onChange={(e) => setFracNum(Number(e.target.value))} className="w-full" />
                    <input type="range" min={2} max={12} step={1} value={fracDen} onChange={(e) => { const d = Number(e.target.value); setFracDen(d); if (fracNum > d) setFracNum(d); }} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Square Root √n (n = {radicandN})</span>
                    <input type="range" min={2} max={16} step={1} value={radicandN} onChange={(e) => setRadicandN(Number(e.target.value))} className="w-full" />
                  </label>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Simple Interest &amp; Retail Discount Workbench
                  </h2>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-1">
                      <div className="text-muted-foreground">Simple Interest (SI)</div>
                      <div className="text-2xl font-black text-emerald-500">₹{simpleInterest.toLocaleString("en-IN")}</div>
                      <p className="text-[11px]">Total Amount: ₹{(principal + simpleInterest).toLocaleString("en-IN")}</p>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-4 space-y-1">
                      <div className="text-muted-foreground">Final Sale Price</div>
                      <div className="text-2xl font-black text-primary">₹{salePrice.toFixed(0)}</div>
                      <p className="text-[11px]">Saved ₹{(markedPrice - salePrice).toFixed(0)} ({discountPct}% off)</p>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Principal ₹{principal} | Rate {ratePct}% | {years} yrs</span>
                    <input type="range" min={1000} max={20000} step={500} value={principal} onChange={(e) => setPrincipal(Number(e.target.value))} className="w-full" />
                    <input type="range" min={2} max={15} step={1} value={ratePct} onChange={(e) => setRatePct(Number(e.target.value))} className="w-full" />
                    <input type="range" min={1} max={10} step={1} value={years} onChange={(e) => setYears(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Marked Price ₹{markedPrice} | Discount {discountPct}%</span>
                    <input type="range" min={100} max={2000} step={50} value={markedPrice} onChange={(e) => setMarkedPrice(Number(e.target.value))} className="w-full" />
                    <input type="range" min={5} max={50} step={5} value={discountPct} onChange={(e) => setDiscountPct(Number(e.target.value))} className="w-full" />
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
