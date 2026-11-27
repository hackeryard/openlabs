"use client";

import React, { useState, useMemo } from "react";
import SchoolLabShell, { SchoolClassLevel } from "@/app/components/school/SchoolLabShell";

export default function EcologyEvolutionLab() {
  const [modeOverride, setModeOverride] = useState<"trophic" | "population_evolution" | null>(null);

  // Trophic Pyramid
  const [producerKcal, setProducerKcal] = useState(10000);
  const [habitat, setHabitat] = useState<"grassland" | "aquatic" | "forest">("grassland");

  // Population & Hardy-Weinberg
  const [growthRateR, setGrowthRateR] = useState(0.5);
  const [carryingCapK, setCarryingCapK] = useState(500);
  const [n0, setN0] = useState(25);
  const [timeSteps, setTimeSteps] = useState(8);
  const [alleleP, setAlleleP] = useState(0.6);

  const primaryKcal = producerKcal * 0.1;
  const secondaryKcal = primaryKcal * 0.1;
  const tertiaryKcal = secondaryKcal * 0.1;

  const popAtT = useMemo(() => {
    const expTerm = Math.exp(-growthRateR * timeSteps);
    return Math.round(carryingCapK / (1 + ((carryingCapK - n0) / n0) * expTerm));
  }, [carryingCapK, growthRateR, n0, timeSteps]);

  const alleleQ = 1 - alleleP;
  const freqAA = alleleP * alleleP;
  const freqAa = 2 * alleleP * alleleQ;
  const freqaa = alleleQ * alleleQ;

  const handleReset = () => {
    setModeOverride(null);
    setProducerKcal(10000);
    setHabitat("grassland");
    setGrowthRateR(0.5);
    setCarryingCapK(500);
    setTimeSteps(8);
    setAlleleP(0.6);
  };

  return (
    <SchoolLabShell
      labId="biology/ecology-evolution"
      title="Ecology Food Webs, 10% Energy Pyramid & Evolution Lab"
      subject="biology"
      type="simulation"
      topic="Habitats, Food Webs, Population Growth & Evolution"
      supportedClasses={[6, 7, 8, 9, 10, 12]}
      defaultClass={6}
      estimatedMinutes={14}
      materials={["Ecosystem Food Web Builder", "Trophic Energy Meter", "Logistic Population Plotter", "Allele Pool"]}
      variables={{
        independent: "Producer energy, habitat type, intrinsic rate r, carrying capacity K, or allele frequency p",
        dependent: "10% trophic energy levels, logistic population size N(t), and Hardy-Weinberg genotype ratios",
        controlled: "10% ecological efficiency and closed gene pool (unless selection applied)",
      }}
      challengeParams={{
        tertiaryKcal,
        popAtT,
        heterozygotesPct: Number((freqAa * 100).toFixed(1)),
      }}
      onReset={handleReset}
      classContent={{
        6: {
          focusSummary: "Explore habitats, adaptations, and connect producers to consumers in food chains.",
          objectives: ["Order producers, herbivores, and carnivores across grassland, aquatic, and forest habitats."],
          procedureSteps: ["Switch habitats and observe how producer energy supports fewer top predators."],
          explanation: "Producers capture sunlight via photosynthesis, supporting primary, secondary, and tertiary consumers in food chains.",
          realWorldApps: ["Wildlife sanctuary food web protection"],
          formulas: ["Sun → Producer → Herbivore → Carnivore"],
          quiz: [
            {
              question: "Which group forms the base of almost every terrestrial food chain?",
              options: ["Green plant producers", "Top carnivores", "Decomposers only", "Herbivores"],
              correctIndex: 0,
              explanation: "Photosynthetic producers convert solar energy into food for the entire ecosystem.",
            },
          ],
        },
        7: {
          focusSummary: "Analyze food webs, decomposers, and ecosystem biodiversity.",
          objectives: ["Explain how decomposers return nutrients to producers."],
          procedureSteps: ["Inspect trophic pyramid levels and trace energy vs nutrient flow."],
          explanation: "Energy flows one way and dissipates as heat, whereas decomposers recycle matter continuously.",
          realWorldApps: ["Composting organic waste"],
          formulas: ["Decomposers recycle N, C, and minerals back to soil"],
          quiz: [
            {
              question: "What role do fungi and bacteria play in an ecosystem food web?",
              options: ["Decomposers recycling nutrients", "Primary sunlight producers", "Apex predators", "Pollinators"],
              correctIndex: 0,
              explanation: "Decomposers break down dead matter into mineral nutrients for plants.",
            },
          ],
        },
        8: {
          focusSummary: "Assess pollution, habitat loss, and biodiversity conservation.",
          objectives: ["Predict how reducing producer biomass shrinks top consumer populations."],
          procedureSteps: ["Lower Producer Energy from 10,000 kcal to 2,000 kcal and watch top predator energy collapse."],
          explanation: "Because only ~10% of energy reaches each higher trophic level, habitat damage at the producer base severely threatens apex species.",
          realWorldApps: ["Wetland conservation", "Endangered tiger corridors"],
          formulas: ["E_next ≈ 0.10 × E_current"],
          quiz: [
            {
              question: "Why are top predators much rarer than plants or herbivores?",
              options: ["Only ~10% of energy transfers up each trophic level", "Plants absorb zero sunlight", "Predators live forever", "Energy doubles at each step"],
              correctIndex: 0,
              explanation: "Lindeman's 10% rule leaves tiny available energy for top trophic levels.",
            },
          ],
        },
        9: {
          focusSummary: "Quantify Lindeman's 10% trophic energy transfer pyramid.",
          objectives: ["Calculate available kcal across 4 trophic levels."],
          procedureSteps: ["Verify 10,000 → 1,000 → 100 → 10 kcal along the trophic pyramid."],
          explanation: "90% of assimilated energy is used in respiration or lost as heat at every trophic step.",
          realWorldApps: ["Sustainable agriculture & fisheries"],
          formulas: ["Trophic Energy(n) = Producer × 0.1^(n−1)"],
          quiz: [
            {
              question: "If producers capture 10,000 kcal, how much energy reaches secondary consumers (3rd trophic level)?",
              options: ["100 kcal", "1,000 kcal", "10 kcal", "5,000 kcal"],
              correctIndex: 0,
              explanation: "10,000 × 10% (primary) = 1,000 kcal; 1,000 × 10% (secondary) = 100 kcal.",
            },
          ],
        },
        10: {
          focusSummary: "Simulate natural selection and allele frequency shifts in populations.",
          objectives: ["Compute genotype ratios p², 2pq, q² for dominant and recessive traits."],
          procedureSteps: ["Switch to Population & Evolution mode and adjust dominant allele frequency p."],
          explanation: "Natural selection favors advantageous phenotypes, shifting allele frequencies p and q over generations.",
          realWorldApps: ["Peppered moth industrial melanism", "Antibiotic resistance evolution"],
          formulas: ["p + q = 1", "p² + 2pq + q² = 1"],
          quiz: [
            {
              question: "In Hardy-Weinberg equilibrium, if p = 0.6 and q = 0.4, what fraction of individuals are heterozygous (2pq)?",
              options: ["0.48 (48%)", "0.36 (36%)", "0.16 (16%)", "0.24 (24%)"],
              correctIndex: 0,
              explanation: "2pq = 2 × 0.6 × 0.4 = 0.48.",
            },
          ],
        },
        12: {
          focusSummary: "Model Verhulst-Pearl logistic population growth (dN/dt = rN(1 − N/K)) and Hardy-Weinberg genetics.",
          objectives: ["Compare exponential growth against resource-limited S-curve carrying capacity K."],
          procedureSteps: ["Vary intrinsic growth rate r, carrying capacity K, and time t to track N(t)."],
          explanation:
            "Limited resources slow population growth as N approaches carrying capacity K, producing a sigmoid logistic curve alongside allele equilibrium p² + 2pq + q² = 1.",
          realWorldApps: ["Fishery sustainable harvest quotas", "Invasive species management"],
          formulas: ["dN/dt = rN(1 − N/K)", "p² + 2pq + q² = 1"],
          quiz: [
            {
              question: "When population size N equals carrying capacity K in logistic growth, dN/dt equals:",
              options: ["Zero (growth levels off)", "Maximum rate", "Infinite", "Negative infinity"],
              correctIndex: 0,
              explanation: "(1 − K/K) = 0, so population growth stabilizes at K.",
            },
          ],
        },
      }}
    >
      {({ activeClass }) => {
        const mode = modeOverride || (activeClass >= 10 ? "population_evolution" : "trophic");
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {[
                { id: "trophic", label: "Food Web & 10% Energy Pyramid (Cl 6–9)" },
                { id: "population_evolution", label: "Logistic Growth & Hardy-Weinberg (Cl 10 & 12)" },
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

            {mode === "trophic" ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-3">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    10% Ecological Energy Pyramid ({habitat})
                  </h2>
                  <div className="space-y-2 flex flex-col items-center py-2">
                    {[
                      { label: "Tertiary Consumer (Apex)", kcal: tertiaryKcal, width: "30%", bg: "bg-rose-500/80" },
                      { label: "Secondary Consumer", kcal: secondaryKcal, width: "50%", bg: "bg-amber-500/80" },
                      { label: "Primary Consumer (Herbivore)", kcal: primaryKcal, width: "75%", bg: "bg-sky-500/80" },
                      { label: "Producers (Plants/Algae)", kcal: producerKcal, width: "100%", bg: "bg-emerald-600/85" },
                    ].map((tier) => (
                      <div
                        key={tier.label}
                        className={`rounded-xl px-4 py-2.5 text-white text-xs font-bold flex justify-between transition-all ${tier.bg}`}
                        style={{ width: tier.width }}
                      >
                        <span>{tier.label}</span>
                        <span>{tier.kcal.toLocaleString()} kcal</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                  <div className="flex gap-1.5">
                    {(["grassland", "aquatic", "forest"] as const).map((h) => (
                      <button key={h} type="button" onClick={() => setHabitat(h)} className={`flex-1 py-1.5 rounded-lg text-xs font-bold border capitalize cursor-pointer ${habitat === h ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"}`}>
                        {h}
                      </button>
                    ))}
                  </div>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Producer Energy ({producerKcal.toLocaleString()} kcal)</span>
                    <input type="range" min={2000} max={20000} step={1000} value={producerKcal} onChange={(e) => setProducerKcal(Number(e.target.value))} className="w-full" />
                  </label>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
                  <h2 className="text-sm font-black uppercase tracking-wider text-primary">
                    Logistic Carrying Capacity &amp; Hardy-Weinberg Equilibrium
                  </h2>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Population N({timeSteps})</div>
                      <div className="font-black text-primary text-lg">{popAtT} / {carryingCapK}</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">AA (p²)</div>
                      <div className="font-black">{(freqAA * 100).toFixed(1)}%</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">Aa (2pq)</div>
                      <div className="font-black text-emerald-500">{(freqAa * 100).toFixed(1)}%</div>
                    </div>
                    <div className="rounded-xl border border-border bg-muted/30 p-3">
                      <div className="text-muted-foreground">aa (q²)</div>
                      <div className="font-black">{(freqaa * 100).toFixed(1)}%</div>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-3">
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Growth Rate r ({growthRateR.toFixed(2)}) &amp; Time ({timeSteps} gen)</span>
                    <input type="range" min={0.1} max={1.2} step={0.1} value={growthRateR} onChange={(e) => setGrowthRateR(Number(e.target.value))} className="w-full" />
                    <input type="range" min={1} max={20} step={1} value={timeSteps} onChange={(e) => setTimeSteps(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Carrying Capacity K ({carryingCapK})</span>
                    <input type="range" min={100} max={1000} step={50} value={carryingCapK} onChange={(e) => setCarryingCapK(Number(e.target.value))} className="w-full" />
                  </label>
                  <label className="block text-xs space-y-1">
                    <span className="font-bold">Dominant Allele p ({alleleP.toFixed(2)}, q={alleleQ.toFixed(2)})</span>
                    <input type="range" min={0.05} max={0.95} step={0.05} value={alleleP} onChange={(e) => setAlleleP(Number(e.target.value))} className="w-full" />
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
