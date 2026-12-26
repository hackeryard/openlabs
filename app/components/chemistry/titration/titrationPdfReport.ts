import {
  downloadPracticalPdf,
  PracticalPdfInput,
} from "@/app/lib/practicalPdf";
import type { IndicatorType, TitrationParams, TitrationType } from "./engine";

export interface TitrationDataPoint {
  volume: number;
  value: number;
  color: string;
}

const TITRATION_LABELS: Record<TitrationType, string> = {
  "strong-acid-strong-base": "Strong Acid vs Strong Base (HCl vs NaOH)",
  "weak-acid-strong-base": "Weak Acid vs Strong Base (CH3COOH vs NaOH)",
  "strong-acid-weak-base": "Strong Acid vs Weak Base (HCl vs NH4OH)",
  redox: "Redox Titration (KMnO4 vs FeSO4)",
};

const INDICATOR_LABELS: Record<IndicatorType, string> = {
  phenolphthalein: "Phenolphthalein (pH 8.2 - 10.0)",
  "methyl-orange": "Methyl Orange (pH 3.1 - 4.4)",
  universal: "Universal Indicator (pH 1 - 14)",
  none: "No Dye Indicator (pH / Redox Electrode Only)",
};

export function describeTitrationColor(
  indicator: IndicatorType,
  value: number,
  isRedox: boolean
): string {
  if (isRedox) {
    if (value > 1.2) return "Deep Purple (Endpoint Excess)";
    if (value > 0.8) return "Pale Pink (Endpoint)";
    return "Colorless";
  }
  if (indicator === "phenolphthalein") {
    if (value < 8.2) return "Colorless";
    if (value < 9.0) return "Pale Pink (Endpoint)";
    if (value < 10.0) return "Pink";
    return "Bright Pink (Excess Base)";
  }
  if (indicator === "methyl-orange") {
    if (value < 3.1) return "Red";
    if (value < 4.4) return "Orange (Transition)";
    return "Yellow";
  }
  if (value < 3) return "Red";
  if (value < 6) return "Orange / Yellow";
  if (value < 8) return "Neutral Green";
  if (value < 11) return "Blue";
  return "Violet / Purple";
}

function sampleObservationRows(
  data: TitrationDataPoint[],
  indicator: IndicatorType,
  isRedox: boolean,
  maxRows = 26
): string[][] {
  if (data.length === 0) {
    return [["-", "0.00", isRedox ? "0.77 V" : "1.00", "No titrant drops recorded yet"]];
  }

  let picked: TitrationDataPoint[];
  if (data.length <= maxRows) {
    picked = data;
  } else {
    const indices = new Set<number>([0, data.length - 1]);
    // Preserve steepest jump points around equivalence inflection
    let maxJumpIdx = 1;
    let maxJump = -1;
    for (let i = 1; i < data.length; i++) {
      const jump = Math.abs(data[i].value - data[i - 1].value);
      if (jump > maxJump) {
        maxJump = jump;
        maxJumpIdx = i;
      }
    }
    for (let offset = -3; offset <= 3; offset++) {
      const idx = maxJumpIdx + offset;
      if (idx >= 0 && idx < data.length) indices.add(idx);
    }
    const step = (data.length - 1) / (maxRows - 1);
    for (let k = 0; k < maxRows && indices.size < maxRows; k++) {
      indices.add(Math.round(k * step));
    }
    picked = Array.from(indices)
      .sort((a, b) => a - b)
      .map((i) => data[i]);
  }

  return picked.map((pt, i) => [
    String(i + 1),
    pt.volume.toFixed(2),
    isRedox ? `${pt.value.toFixed(3)} V` : pt.value.toFixed(2),
    describeTitrationColor(indicator, pt.value, isRedox),
  ]);
}

export function buildTitrationPdfSpec(opts: {
  params: TitrationParams;
  indicator: IndicatorType;
  volumeAdded: number;
  eqVolume: number;
  equivalenceReached: boolean;
  data: TitrationDataPoint[];
  practiceMode: boolean;
  studentName?: string;
  assignmentTitle?: string;
  assignmentCode?: string;
  classLevel?: string;
  isCleanPro?: boolean;
}): PracticalPdfInput {
  const {
    params,
    indicator,
    volumeAdded,
    eqVolume,
    equivalenceReached,
    data,
    practiceMode,
    studentName,
    assignmentTitle,
    assignmentCode,
    classLevel,
    isCleanPro = false,
  } = opts;

  const isRedox = params.type === "redox";
  const ratio = isRedox ? 5 : 1;
  const readingUnit = isRedox ? "V" : "pH";
  const lastVal = data.length > 0 ? data[data.length - 1].value : isRedox ? 0.77 : 1.0;

  // Estimate molarity from student's stopped burette reading V1
  const v1Used = Math.max(0, volumeAdded);
  const calculatedC2 =
    params.analyteVolume > 0
      ? (params.titrantConcentration * v1Used * ratio) / params.analyteVolume
      : 0;

  const theoreticalC2 = params.analyteConcentration;
  const percentError =
    !practiceMode && theoreticalC2 > 0 && v1Used > 0
      ? (Math.abs(calculatedC2 - theoreticalC2) / theoreticalC2) * 100
      : null;

  const equationStr = isRedox
    ? "5 C1 * V1 = C2 * V2   (5 Fe2+ + MnO4- + 8 H+ -> 5 Fe3+ + Mn2+ + 4 H2O)"
    : "C1 * V1 = C2 * V2   (n1 * M1 * V1 = n2 * M2 * V2)";

  const calcSteps = [
    `1. Given Titrant Molarity (C1) = ${params.titrantConcentration.toFixed(3)} mol/L`,
    `2. Pipetted Analyte Volume (V2) = ${params.analyteVolume.toFixed(1)} mL`,
    `3. Observed Burette Titrant Volume (V1) = ${v1Used.toFixed(2)} mL`,
    `4. Substitution: C2 = (${params.titrantConcentration.toFixed(
      3
    )} x ${v1Used.toFixed(2)}${isRedox ? " x 5" : ""}) / ${params.analyteVolume.toFixed(1)} = ${calculatedC2.toFixed(4)} M`,
  ];
  if (!practiceMode) {
    calcSteps.push(
      `5. Known Reference C2 = ${theoreticalC2.toFixed(3)} M   |   Theoretical Endpoint V_eq = ${eqVolume.toFixed(
        2
      )} mL${percentError !== null ? `   |   Error = ${percentError.toFixed(2)}%` : ""}`
    );
  } else {
    calcSteps.push(
      "5. Practice Mode: Reference analyte concentration verified automatically upon online check."
    );
  }

  return {
    labId: "chemistry/titration",
    title: "Volumetric Analysis: Acid-Base & Redox Titration",
    subject: "chemistry",
    classLevel: classLevel || "11 / 12",
    studentName: studentName || "OpenLabs Student",
    assignmentTitle,
    assignmentCode,
    aim: `To determine the unknown molarity of the given analyte solution (${
      params.analyteVolume
    } mL) by titrating against ${params.titrantConcentration.toFixed(3)} M standardized ${
      isRedox ? "KMnO4" : "titrant"
    } using ${INDICATOR_LABELS[indicator]}.`,
    theory: isRedox
      ? "Potassium permanganate acts as a self-indicator in acidic medium. At the equivalence point, complete oxidation of Fe2+ to Fe3+ leaves a trace excess of MnO4- ions, imparting a permanent pale-pink endpoint tint accompanied by a sharp jump in half-cell electrode potential."
      : "At the equivalence point of an acid-base neutralization, the number of gram-equivalents of acid equals the base added. A steep inflection in the pH titration curve occurs across the equivalence pH, causing the indicator to switch between its conjugate acid and base color forms.",
    apparatus: [
      "50.0 mL Graduated Glass Burette",
      "Conical Titration Flask on White Porcelain Tile",
      "Volumetric Pipette",
      isRedox ? "Redox Potentiometer Probe" : "Calibrated Digital pH Electrode",
    ],
    metadataGrid: [
      { label: "Reaction System", value: TITRATION_LABELS[params.type] },
      { label: "Indicator Used", value: INDICATOR_LABELS[indicator] },
      { label: "Titrant (C1)", value: `${params.titrantConcentration.toFixed(3)} M` },
      { label: "Analyte Vol (V2)", value: `${params.analyteVolume.toFixed(1)} mL` },
      { label: "Burette Added (V1)", value: `${v1Used.toFixed(2)} mL` },
      {
        label: `Current ${readingUnit}`,
        value: `${lastVal.toFixed(2)}${isRedox ? " V" : ""} (${
          equivalenceReached ? "Endpoint Reached" : "In Progress"
        })`,
      },
    ],
    calculationBox: {
      title: "Stoichiometry & Molarity Calculation Sheet",
      equation: equationStr,
      steps: calcSteps,
      finalResult: `Calculated Analyte Concentration (C2) = ${calculatedC2.toFixed(4)} M`,
    },
    plots: [
      {
        title: `Titration Curve: ${isRedox ? "Potential (V)" : "Solution pH"} vs Titrant Volume Added (mL)`,
        xLabel: "Volume Added (mL)",
        yLabel: isRedox ? "Potential (V)" : "pH",
        xMin: 0,
        xMax: 50,
        yMin: isRedox ? 0.5 : 0,
        yMax: isRedox ? 1.7 : 14,
        points: data.map((d) => ({ x: d.volume, y: d.value })),
        markerX: !practiceMode && eqVolume <= 50 ? eqVolume : equivalenceReached ? v1Used : undefined,
        markerLabel: !practiceMode
          ? `V_eq = ${eqVolume.toFixed(1)} mL`
          : equivalenceReached
          ? `V_end = ${v1Used.toFixed(1)} mL`
          : undefined,
      },
    ],
    tables: [
      {
        title: "Burette Readings & Indicator Color Transition Table",
        headers: ["Obs #", "Volume Added (mL)", isRedox ? "Potential (V)" : "Measured pH", "Observed Color"],
        colWidths: [55, 130, 125, 189],
        rows: sampleObservationRows(data, indicator, isRedox, 26),
      },
    ],
    precautions: [
      "Read the lower meniscus for colorless solutions (NaOH/HCl) and upper meniscus for dark KMnO4 against eye level to avoid parallax.",
      "Swirl the conical flask continuously while adding dropwise (0.1 mL) near the equivalence point so localized color flashes dissipate cleanly.",
      "Match the indicator transition range to the steep pH region (e.g., Methyl Orange for Strong Acid-Weak Base, Phenolphthalein for Weak Acid-Strong Base).",
    ],
    conclusion: `Using ${v1Used.toFixed(2)} mL of ${params.titrantConcentration.toFixed(
      3
    )} M titrant for ${params.analyteVolume.toFixed(
      1
    )} mL of analyte, the experimentally determined molarity of the analyte is ${calculatedC2.toFixed(
      4
    )} M.${
      !practiceMode && percentError !== null
        ? ` Percentage deviation from reference (${theoreticalC2.toFixed(
            3
          )} M) is ${percentError.toFixed(2)}%.`
        : ""
    }`,
    vivaQuestions: [
      {
        q: "Why should phenolphthalein NOT be used when titrating strong acid (HCl) against weak base (NH4OH)?",
        a: "At the equivalence point of HCl + NH4OH, ammonium chloride hydrolyzes to produce an acidic solution (pH ~5.3). Phenolphthalein changes color at pH 8.2-10.0, which would miss or severely overshoot the true equivalence point; Methyl Orange (pH 3.1-4.4) is suitable.",
      },
      {
        q: "Why is KMnO4 called a self-indicator in redox titrations?",
        a: "MnO4- ions are intensely purple, whereas reduced Mn2+ ions are nearly colorless. As soon as all Fe2+ is oxidized, the very next half-drop of MnO4- turns the solution pale pink cleanly without needing an external dye.",
      },
      {
        q: "Does adding distilled water to the conical titration flask change the equivalence volume?",
        a: "No. Dilution lowers concentration but does not change the fixed number of moles of analyte pipetted into the flask, so the moles of titrant (V_eq) needed remain unchanged.",
      },
    ],
    includeExaminerKeys: isCleanPro,
    isCleanPro,
    canvasJpegDataUrl: null, // Crisp vector titration curve is embedded directly
  };
}

export function downloadTitrationPracticalPdf(
  opts: Parameters<typeof buildTitrationPdfSpec>[0]
) {
  downloadPracticalPdf(buildTitrationPdfSpec(opts));
}
