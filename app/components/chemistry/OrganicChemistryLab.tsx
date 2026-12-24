"use client";

import React, { useState, useMemo } from "react";
import SchoolLabShell from "@/app/components/school/SchoolLabShell";

const PREFIXES = ["", "Meth", "Eth", "Prop", "But", "Pent", "Hex"];

export default function OrganicChemistryLab() {
  const [carbons, setCarbons] = useState(2);
  const [bondType, setBondType] = useState<"alkane" | "alkene" | "alkyne">("alkane");
  const [funcGroup, setFuncGroup] = useState<"none" | "alcohol" | "acid" | "aldehyde" | "amine">("alcohol");
  const [soapAdded, setSoapAdded] = useState(true);

  const organicInfo = useMemo(() => {
    const n = bondType !== "alkane" && carbons < 2 ? 2 : carbons;
    const prefix = PREFIXES[n];
    const stem =
      bondType === "alkane" ? `${prefix}an` : bondType === "alkene" ? `${prefix}en` : `${prefix}yn`;
    const suffixMap = {
      none: "e",
      alcohol: "ol",
      acid: "oic acid",
      aldehyde: "al",
      amine: "amine",
    };
    const iupacName = `${stem}${suffixMap[funcGroup]}`;

    let hCount = bondType === "alkane" ? 2 * n + 2 : bondType === "alkene" ? 2 * n : 2 * n - 2;
    let extra = "";
    if (funcGroup === "alcohol") extra = "O";
    if (funcGroup === "acid") {
      hCount -= 2;
      extra = "O₂";
    }
    if (funcGroup === "aldehyde") {
      hCount -= 2;
      extra = "O";
    }
    if (funcGroup === "amine") {
      hCount += 1;
      extra = "N";
    }

    const formula = `C${n === 1 ? "" : n}H${Math.max(1, hCount)}${extra}`;
    const isomers = n <= 3 ? 1 : n === 4 ? 2 : n === 5 ? 3 : 5;
    return { n, iupacName, formula, isomers };
  }, [carbons, bondType, funcGroup]);

  const handleReset = () => {
    setCarbons(2);
    setBondType("alkane");
    setFuncGroup("alcohol");
    setSoapAdded(true);
  };

  return (
    <SchoolLabShell
      labId="chemistry/organic-chemistry"
      title="Organic Chemistry, Functional Groups, Isomers & Micelles"
      subject="chemistry"
      type="simulation"
      topic="Carbon Chemistry, Functional Groups & Organic Reactions"
      supportedClasses={[10, 11, 12]}
      defaultClass={10}
      estimatedMinutes={17}
      materials={["Carbon Backbone Builder", "Functional Group Palette", "Micelle Cleansing Tank"]}
      variables={{
        independent: "Carbon chain length (C1–C6), bond saturation, and functional group",
        dependent: "IUPAC name, molecular formula, structural isomers, and micelle emulsification",
        controlled: "Tetravalent carbon bonding (4 covalent bonds per C)",
      }}
      safetyNote="Virtual molecular modeling only: laboratory organic syntheses require fume hoods and trained supervision."
      challengeParams={{
        carbons: organicInfo.n,
        isomers: organicInfo.isomers,
      }}
      onReset={handleReset}
      classContent={{
        10: {
          focusSummary: "Explore carbon catenation, homologous series, ethanol/ethanoic acid, and soap micelles.",
          objectives: [
            "Name C1–C6 alkanes, alkenes, alkynes, alcohols, and carboxylic acids using IUPAC rules.",
            "Understand how amphiphilic soap micelles trap hydrophobic grease droplets in water.",
          ],
          procedureSteps: [
            "Set Carbons = 2, Bond = Alkane, Functional Group = Alcohol to construct Ethanol (C₂H₆O).",
            "Switch Functional Group to Carboxylic Acid to form Ethanoic Acid, and toggle Soap Micelle action.",
          ],
          explanation:
            "Carbon forms four covalent bonds and long chains (catenation). Functional groups (-OH, -COOH) dictate chemical behavior. Soap molecules have a hydrophilic ionic head and hydrophobic hydrocarbon tail that surround oil into micelles.",
          realWorldApps: ["Soaps & detergents", "Vinegar (ethanoic acid)", "Biofuels (ethanol)"],
          formulas: ["Alkanes: CₙH₂ₙ₊₂", "Alkenes: CₙH₂ₙ", "Alkynes: CₙH₂ₙ₋₂"],
          quiz: [
            {
              question: "Which part of a soap molecule dissolves in oil/grease droplets?",
              options: ["Hydrophobic hydrocarbon tail", "Hydrophilic ionic head", "Water molecule", "Sodium ion"],
              correctIndex: 0,
              explanation: "Non-polar hydrocarbon tails dissolve into grease while polar ionic heads face outward into water.",
            },
          ],
        },
        11: {
          focusSummary: "Analyze homologous series, hydrocarbon saturation, and structural isomer count.",
          objectives: ["Compare saturated alkanes vs unsaturated alkenes/alkynes and count chain isomers."],
          procedureSteps: ["Increase carbons from C3 to C6 and observe structural isomer count growth."],
          explanation: "Structural isomers share the same molecular formula but differ in carbon connectivity.",
          realWorldApps: ["Octane branching in fuels", "Polymer monomers (ethene)"],
          formulas: ["C₄H₁₀ → 2 isomers (n-butane, isobutane)"],
          quiz: [
            {
              question: "How many structural chain isomers does butane (C₄H₁₀) have?",
              options: ["2", "1", "3", "4"],
              correctIndex: 0,
              explanation: "Butane has 2 chain isomers: n-butane and 2-methylpropane (isobutane).",
            },
          ],
        },
        12: {
          focusSummary: "Compare alcohols, aldehydes, carboxylic acids, amines, and substitution/addition/elimination pathways.",
          objectives: ["Identify key functional groups and predict nucleophilic substitution vs addition reactions."],
          procedureSteps: ["Test Alcohol → Aldehyde → Carboxylic Acid oxidation progression across C2 chains."],
          explanation:
            "Alkenes undergo electrophilic addition across π-bonds, whereas haloalkanes undergo nucleophilic substitution (SN1/SN2) or elimination (E1/E2), and primary alcohols oxidize to aldehydes and carboxylic acids.",
          realWorldApps: ["Drug functional group design", "Polymerization & esters"],
          formulas: ["R-CH₂OH → R-CHO → R-COOH (Oxidation)"],
          quiz: [
            {
              question: "Unsaturated alkenes characteristically undergo which type of reaction across their C=C double bond?",
              options: ["Addition reactions", "Only nuclear decay", "Ionic crystallization", "Combustion only"],
              correctIndex: 0,
              explanation: "The π-bond in alkenes readily opens to undergo addition reactions (e.g., hydrogenation, bromination).",
            },
          ],
        },
      }}
    >
      {() => (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-5">
            <h2 className="text-sm font-black uppercase tracking-wider text-primary">
              IUPAC Molecule Builder &amp; Soap Micelle Tank
            </h2>

            <div className="rounded-xl border border-border bg-muted/30 p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-xs text-muted-foreground">IUPAC Name</div>
                  <div className="text-2xl font-black text-foreground">{organicInfo.iupacName}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-muted-foreground">Molecular Formula</div>
                  <div className="text-xl font-black font-mono text-primary">{organicInfo.formula}</div>
                </div>
              </div>

              {/* Carbon Skeleton Visual */}
              <div className="flex items-center justify-center gap-2 py-4 overflow-x-auto">
                {Array.from({ length: organicInfo.n }).map((_, idx) => (
                  <React.Fragment key={idx}>
                    <div className="w-10 h-10 rounded-full bg-slate-800 text-white font-black text-xs flex items-center justify-center border-2 border-slate-500">
                      C{idx + 1}
                    </div>
                    {idx < organicInfo.n - 1 && (
                      <span className="font-mono font-black text-primary">
                        {idx === 0 && bondType === "alkene"
                          ? "="
                          : idx === 0 && bondType === "alkyne"
                          ? "≡"
                          : "—"}
                      </span>
                    )}
                  </React.Fragment>
                ))}
                {funcGroup !== "none" && (
                  <>
                    <span className="font-mono font-black text-emerald-500">—</span>
                    <div className="px-3 py-2 rounded-xl bg-emerald-600 text-white font-black text-xs">
                      {funcGroup === "alcohol"
                        ? "-OH"
                        : funcGroup === "acid"
                        ? "-COOH"
                        : funcGroup === "aldehyde"
                        ? "-CHO"
                        : "-NH₂"}
                    </div>
                  </>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                <strong>Chain Structural Isomers (Alkanes/Backbone):</strong> {organicInfo.isomers}
              </p>
            </div>

            {/* Micelle Visual */}
            <div className="rounded-xl border border-border bg-muted/30 p-4 flex items-center justify-between gap-4">
              <div className="text-xs space-y-1">
                <p className="font-black text-foreground">Soap Micelle Cleansing Model</p>
                <p className="text-muted-foreground">
                  {soapAdded
                    ? "Hydrophobic tails trap central grease droplet; hydrophilic heads dissolve in water!"
                    : "Without soap, non-polar grease repels polar water and sticks to fabric."}
                </p>
              </div>
              <div className={`w-16 h-16 rounded-full flex items-center justify-center shrink-0 border-4 transition ${soapAdded ? "border-dashed border-sky-500 bg-amber-500/40" : "border-amber-700 bg-amber-600/70"}`}>
                <span className="text-[10px] font-black">OIL</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-border bg-card p-5 space-y-4">
            <h3 className="text-sm font-black text-foreground">Molecular Controls</h3>
            <label className="block text-xs space-y-1">
              <span className="font-bold">Carbon Atoms ({organicInfo.n})</span>
              <input type="range" min={1} max={6} step={1} value={carbons} onChange={(e) => setCarbons(Number(e.target.value))} className="w-full" />
            </label>
            <div className="space-y-1.5">
              <span className="text-xs font-bold">Saturation (Bond Order)</span>
              <div className="flex gap-1.5">
                {(["alkane", "alkene", "alkyne"] as const).map((b) => (
                  <button key={b} type="button" onClick={() => setBondType(b)} className={`flex-1 py-1.5 rounded-lg text-xs font-bold border capitalize cursor-pointer ${bondType === b ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"}`}>
                    {b}
                  </button>
                ))}
              </div>
            </div>
            <div className="space-y-1.5">
              <span className="text-xs font-bold">Functional Group</span>
              <div className="grid grid-cols-2 gap-1.5">
                {(["none", "alcohol", "aldehyde", "acid", "amine"] as const).map((fg) => (
                  <button key={fg} type="button" onClick={() => setFuncGroup(fg)} className={`py-1.5 px-2 rounded-lg text-xs font-bold border capitalize cursor-pointer ${funcGroup === fg ? "bg-primary text-primary-foreground border-primary" : "bg-muted/40 border-border"}`}>
                    {fg}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex items-center gap-2 text-xs font-bold cursor-pointer pt-2">
              <input type="checkbox" checked={soapAdded} onChange={(e) => setSoapAdded(e.target.checked)} />
              <span>Add Soap Surfactant (Form Micelles)</span>
            </label>
          </div>
        </div>
      )}
    </SchoolLabShell>
  );
}
