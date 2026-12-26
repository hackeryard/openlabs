/**
 * Zero-dependency client/server Practical Report PDF 1.4 generator.
 * Supports custom multi-column data tables, crisp vector coordinate plots,
 * formula/calculation boxes, metadata grids, precautions, and canvas JPEGs.
 */

export interface PracticalTableSpec {
  title?: string;
  headers: string[];
  rows: string[][];
  colWidths?: number[];
}

export interface PracticalPlotSpec {
  title: string;
  xLabel: string;
  yLabel: string;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  points: Array<{ x: number; y: number }>;
  markerX?: number;
  markerLabel?: string;
}

export interface PracticalCalculationBoxSpec {
  title: string;
  equation: string;
  steps: string[];
  finalResult: string;
}

export interface PracticalPdfInput {
  labId: string;
  title: string;
  subject: string;
  classLevel?: number | string;
  studentName?: string;
  rollNumber?: string;
  assignmentTitle?: string;
  assignmentCode?: string;
  aim: string;
  theory?: string;
  apparatus?: string[];
  formulas?: string[];
  metadataGrid?: Array<{ label: string; value: string }>;
  telemetry?: Record<string, unknown> | Array<{ label: string; value: string }>;
  calculationBox?: PracticalCalculationBoxSpec;
  tables?: PracticalTableSpec[];
  plots?: PracticalPlotSpec[];
  precautions?: string[];
  observations?: string;
  conclusion?: string;
  quizScoreText?: string;
  vivaQuestions?: Array<{ q: string; a: string }>;
  includeExaminerKeys?: boolean;
  isCleanPro?: boolean;
  canvasJpegDataUrl?: string | null;
}

const ASCII_REPLACEMENTS: Array<[RegExp, string]> = [
  [/[\u2018\u2019\u2032]/g, "'"],
  [/[\u201C\u201D\u2033]/g, '"'],
  [/[\u2013\u2014]/g, "-"],
  [/\u2026/g, "..."],
  [/\u2022/g, "*"],
  [/\u2713|\u2714/g, "[OK]"],
  [/\u00B0/g, " deg"],
  [/\u00B2/g, "^2"],
  [/\u00B3/g, "^3"],
  [/\u00B5|\u03BC/g, "u"],
  [/\u03A9/g, "ohm"],
  [/\u03C0/g, "pi"],
  [/\u03B8/g, "theta"],
  [/\u0394/g, "delta"],
  [/\u03B3/g, "gamma"],
  [/\u03C1/g, "rho"],
  [/\u2248/g, "~"],
  [/\u2264/g, "<="],
  [/\u2265/g, ">="],
  [/\u2260/g, "!="],
  [/\u00D7/g, "x"],
  [/\u00F7/g, "/"],
  [/\u00B7/g, "*"],
  [/\u2192/g, "->"],
  [/\u2190/g, "<-"],
  [/\u221A/g, "sqrt"],
  [/\u2080/g, "0"],
  [/\u2081/g, "1"],
  [/\u2082/g, "2"],
  [/\u2083/g, "3"],
  [/\u2084/g, "4"],
  [/\u207A/g, "+"],
  [/\u207B/g, "-"],
  [/\u20B9/g, "INR "],
];

export function toPdfAscii(input: string): string {
  let out = String(input || "");
  for (const [re, rep] of ASCII_REPLACEMENTS) {
    out = out.replace(re, rep);
  }
  return out.replace(/[^\x20-\x7E\n]/g, " ");
}

function escapePdfText(text: string): string {
  return toPdfAscii(text)
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)");
}

function wrapText(text: string, maxChars: number): string[] {
  const clean = toPdfAscii(text).replace(/\r\n/g, "\n");
  const lines: string[] = [];
  for (const para of clean.split("\n")) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push("");
      continue;
    }
    const words = trimmed.split(/\s+/);
    let current = "";
    for (const word of words) {
      if (!current) {
        current = word;
      } else if (current.length + 1 + word.length <= maxChars) {
        current += ` ${word}`;
      } else {
        lines.push(current);
        current = word;
      }
      while (current.length > maxChars) {
        lines.push(current.slice(0, maxChars));
        current = current.slice(maxChars);
      }
    }
    if (current) lines.push(current);
  }
  return lines;
}

function clipCell(text: string, maxChars: number): string {
  const clean = toPdfAscii(text).replace(/\s+/g, " ").trim();
  if (clean.length <= maxChars) return clean;
  return `${clean.slice(0, Math.max(1, maxChars - 3))}...`;
}

function base64ToUint8Array(b64: string): Uint8Array {
  if (typeof atob === "function") {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return bytes;
  }
  return new Uint8Array(Buffer.from(b64, "base64"));
}

function parseJpegDimensions(bytes: Uint8Array): { width: number; height: number } | null {
  if (bytes.length < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < bytes.length) {
    if (bytes[i] !== 0xff) {
      i++;
      continue;
    }
    const marker = bytes[i + 1];
    if (marker === 0xc0 || marker === 0xc2) {
      const height = (bytes[i + 5] << 8) | bytes[i + 6];
      const width = (bytes[i + 7] << 8) | bytes[i + 8];
      if (width > 0 && height > 0) return { width, height };
      return null;
    }
    if (marker === 0xd9 || marker === 0xda) break;
    const segLen = (bytes[i + 2] << 8) | bytes[i + 3];
    if (segLen < 2) break;
    i += 2 + segLen;
  }
  return null;
}

function concatUint8Arrays(chunks: Uint8Array[]): Uint8Array {
  const total = chunks.reduce((acc, c) => acc + c.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

/**
 * Generates a downloadable multi-page A4 PDF (595 x 842 pt) in pure TypeScript.
 */
export function buildPracticalPdfBytes(input: PracticalPdfInput): Uint8Array {
  const PAGE_W = 595;
  const PAGE_H = 842;
  const MARGIN_X = 48;
  const CONTENT_W = PAGE_W - MARGIN_X * 2; // 499 pt
  const MAX_TEXT_CHARS = 88;
  const BOTTOM_Y = 56;

  const pages: string[][] = [[]];
  let y = PAGE_H - 54;

  const pushPage = () => {
    pages.push([]);
    y = PAGE_H - 54;
  };

  const ensureSpace = (neededPt: number) => {
    if (y - neededPt < BOTTOM_Y) {
      pushPage();
    }
  };

  const pushCmd = (cmd: string) => {
    pages[pages.length - 1].push(cmd);
  };

  const drawText = (
    text: string,
    x: number,
    yPos: number,
    opts: { bold?: boolean; mono?: boolean; size?: number; r?: number; g?: number; b?: number } = {}
  ) => {
    const font = opts.mono ? "F3" : opts.bold ? "F2" : "F1";
    const size = opts.size ?? 10;
    const r = opts.r ?? 0.12;
    const g = opts.g ?? 0.14;
    const b = opts.b ?? 0.18;
    pushCmd(
      `BT /${font} ${size} Tf ${r.toFixed(2)} ${g.toFixed(2)} ${b.toFixed(2)} rg 1 0 0 1 ${x} ${yPos} Tm (${escapePdfText(
        text
      )}) Tj ET`
    );
  };

  const drawLine = (x1: number, y1: number, x2: number, y2: number, gray = 0.82, width = 0.7) => {
    pushCmd(`q ${gray} G ${width} w ${x1} ${y1} m ${x2} ${y2} l S Q`);
  };

  const drawSectionHeading = (label: string) => {
    ensureSpace(34);
    y -= 6;
    drawText(label.toUpperCase(), MARGIN_X, y, {
      bold: true,
      size: 10.5,
      r: 0.23,
      g: 0.28,
      b: 0.75,
    });
    y -= 5;
    drawLine(MARGIN_X, y, PAGE_W - MARGIN_X, y, 0.84);
    y -= 14;
  };

  const drawWrappedParagraph = (
    text: string,
    opts: { bold?: boolean; mono?: boolean; size?: number; indent?: number; lineGap?: number } = {}
  ) => {
    const indent = opts.indent ?? 0;
    const lineGap = opts.lineGap ?? 14;
    const maxChars = Math.max(40, MAX_TEXT_CHARS - Math.round(indent / 5));
    const lines = wrapText(text, maxChars);
    for (const line of lines) {
      if (!line) {
        y -= Math.round(lineGap * 0.55);
        continue;
      }
      ensureSpace(lineGap + 4);
      drawText(line, MARGIN_X + indent, y, opts);
      y -= lineGap;
    }
  };

  const drawTable = (tbl: PracticalTableSpec) => {
    const cols = tbl.headers.length;
    if (cols === 0) return;
    const widths =
      tbl.colWidths && tbl.colWidths.length === cols
        ? tbl.colWidths
        : Array.from({ length: cols }, () => CONTENT_W / cols);
    const rowH = 18;
    const headerH = 21;

    const drawHeaderRow = () => {
      pushCmd(`q 0.23 0.28 0.75 rg ${MARGIN_X} ${y - headerH} ${CONTENT_W} ${headerH} re f Q`);
      let cx = MARGIN_X;
      for (let c = 0; c < cols; c++) {
        const approxChars = Math.max(6, Math.floor((widths[c] - 10) / 5.3));
        drawText(clipCell(tbl.headers[c], approxChars), cx + 6, y - 14, {
          bold: true,
          size: 8.5,
          r: 1,
          g: 1,
          b: 1,
        });
        cx += widths[c];
      }
      y -= headerH;
    };

    ensureSpace(headerH + rowH + (tbl.title ? 20 : 4));
    if (tbl.title) {
      drawText(tbl.title, MARGIN_X, y, { bold: true, size: 9.5, r: 0.14, g: 0.16, b: 0.22 });
      y -= 13;
    }

    drawHeaderRow();

    for (let r = 0; r < tbl.rows.length; r++) {
      if (y - rowH < BOTTOM_Y) {
        pushPage();
        drawHeaderRow();
      }
      if (r % 2 === 1) {
        pushCmd(`q 0.96 0.97 0.99 rg ${MARGIN_X} ${y - rowH} ${CONTENT_W} ${rowH} re f Q`);
      }
      pushCmd(`q 0.86 G 0.5 w ${MARGIN_X} ${y - rowH} ${CONTENT_W} ${rowH} re S Q`);

      let cx = MARGIN_X;
      for (let c = 0; c < cols; c++) {
        if (c > 0) drawLine(cx, y, cx, y - rowH, 0.88, 0.5);
        const val = tbl.rows[r]?.[c] ?? "";
        const approxChars = Math.max(6, Math.floor((widths[c] - 10) / 5.1));
        drawText(clipCell(val, approxChars), cx + 6, y - 12.5, {
          mono: c > 0 && /^[-+]?\d+(\.\d+)?/.test(val.trim()),
          size: 8.5,
        });
        cx += widths[c];
      }
      y -= rowH;
    }
    y -= 10;
  };

  const drawVectorPlot = (plot: PracticalPlotSpec) => {
    const plotW = 415;
    const plotH = 148;
    const boxTotalH = plotH + 56;
    ensureSpace(boxTotalH);

    drawText(plot.title, MARGIN_X, y, { bold: true, size: 9.5, r: 0.14, g: 0.16, b: 0.22 });
    y -= 14;

    const plotLeft = MARGIN_X + 48;
    const plotTop = y;
    const plotBottom = plotTop - plotH;
    const plotRight = plotLeft + plotW;

    // Background & Border
    pushCmd(`q 0.98 0.99 1.00 rg ${plotLeft} ${plotBottom} ${plotW} ${plotH} re f Q`);
    pushCmd(`q 0.72 G 0.8 w ${plotLeft} ${plotBottom} ${plotW} ${plotH} re S Q`);

    const xSpan = Math.max(1e-6, plot.xMax - plot.xMin);
    const ySpan = Math.max(1e-6, plot.yMax - plot.yMin);

    // 4 horizontal & vertical gridlines
    for (let i = 1; i < 4; i++) {
      const gx = plotLeft + (plotW * i) / 4;
      const gy = plotBottom + (plotH * i) / 4;
      drawLine(gx, plotBottom, gx, plotTop, 0.91, 0.5);
      drawLine(plotLeft, gy, plotRight, gy, 0.91, 0.5);
    }

    // Y axis ticks
    drawText(plot.yMax.toFixed(1), MARGIN_X + 8, plotTop - 6, { mono: true, size: 7.5, r: 0.35, g: 0.38, b: 0.45 });
    drawText(((plot.yMax + plot.yMin) / 2).toFixed(1), MARGIN_X + 8, (plotTop + plotBottom) / 2 - 3, { mono: true, size: 7.5, r: 0.35, g: 0.38, b: 0.45 });
    drawText(plot.yMin.toFixed(1), MARGIN_X + 8, plotBottom + 2, { mono: true, size: 7.5, r: 0.35, g: 0.38, b: 0.45 });

    // X axis ticks & axis labels
    drawText(plot.xMin.toFixed(0), plotLeft, plotBottom - 11, { mono: true, size: 7.5, r: 0.35, g: 0.38, b: 0.45 });
    drawText(((plot.xMin + plot.xMax) / 2).toFixed(0), plotLeft + plotW / 2 - 6, plotBottom - 11, { mono: true, size: 7.5, r: 0.35, g: 0.38, b: 0.45 });
    drawText(plot.xMax.toFixed(0), plotRight - 14, plotBottom - 11, { mono: true, size: 7.5, r: 0.35, g: 0.38, b: 0.45 });
    drawText(`${plot.yLabel}  vs  ${plot.xLabel}`, plotLeft + 115, plotBottom - 22, { bold: true, size: 8.2, r: 0.25, g: 0.28, b: 0.35 });

    // Plot curve polyline in vector strokes
    if (plot.points.length >= 2) {
      const coords = plot.points.map((pt) => {
        const px = plotLeft + Math.max(0, Math.min(1, (pt.x - plot.xMin) / xSpan)) * plotW;
        const py = plotBottom + Math.max(0, Math.min(1, (pt.y - plot.yMin) / ySpan)) * plotH;
        return { px, py };
      });
      const pathCmds = coords
        .map((c, idx) => `${c.px.toFixed(2)} ${c.py.toFixed(2)} ${idx === 0 ? "m" : "l"}`)
        .join(" ");
      pushCmd(`q 0.16 0.39 0.88 RG 1.6 w ${pathCmds} S Q`);
    }

    // Highlight equivalence / key marker vertical line
    if (typeof plot.markerX === "number" && plot.markerX >= plot.xMin && plot.markerX <= plot.xMax) {
      const mx = plotLeft + ((plot.markerX - plot.xMin) / xSpan) * plotW;
      pushCmd(`q 0.85 0.22 0.25 RG 1.0 w [4 3] 0 d ${mx.toFixed(2)} ${plotBottom} m ${mx.toFixed(2)} ${plotTop} l S Q`);
      if (plot.markerLabel) {
        const labelX = Math.min(mx + 4, plotRight - 95);
        drawText(plot.markerLabel, labelX, plotTop - 13, {
          bold: true,
          size: 7.5,
          r: 0.78,
          g: 0.15,
          b: 0.18,
        });
      }
    }

    y = plotBottom - 34;
  };

  // Top Header Banner Box
  pushCmd(`q 0.96 0.97 0.99 rg ${MARGIN_X} ${y - 46} ${CONTENT_W} 56 re f Q`);
  pushCmd(`q 0.23 0.28 0.75 RG 1.2 w ${MARGIN_X} ${y - 46} ${CONTENT_W} 56 re S Q`);

  drawText(
    input.isCleanPro ? "VIRTUAL LABORATORY PRACTICAL RECORD" : "OPENLABS VIRTUAL PRACTICAL RECORD",
    MARGIN_X + 12,
    y - 4,
    { bold: true, size: 8.5, r: 0.23, g: 0.28, b: 0.75 }
  );
  drawText(input.title || input.labId, MARGIN_X + 12, y - 22, {
    bold: true,
    size: 13.5,
    r: 0.08,
    g: 0.1,
    b: 0.14,
  });
  drawText(
    `Subject: ${(input.subject || "STEM").toUpperCase()}${
      input.classLevel ? `  |  Class ${input.classLevel}` : ""
    }  |  Date: ${new Date().toISOString().slice(0, 10)}`,
    MARGIN_X + 12,
    y - 37,
    { size: 8.5, r: 0.35, g: 0.38, b: 0.45 }
  );
  y -= 64;

  // Student & Assignment Metadata
  const metaRows: string[] = [];
  if (input.studentName || input.rollNumber) {
    metaRows.push(
      `Student: ${input.studentName || "OpenLabs Learner"}${
        input.rollNumber ? `   |   Roll / Section: ${input.rollNumber}` : ""
      }`
    );
  }
  if (input.assignmentTitle || input.assignmentCode) {
    metaRows.push(
      `Assignment: ${input.assignmentTitle || "-"}${
        input.assignmentCode ? `   |   Code: ${input.assignmentCode}` : ""
      }`
    );
  }
  if (input.quizScoreText) {
    metaRows.push(`Assessment Score: ${input.quizScoreText}`);
  }
  if (metaRows.length > 0) {
    for (const r of metaRows) {
      drawWrappedParagraph(r, { size: 9.3, bold: true });
    }
    y -= 3;
  }

  // Optional 2-column Metadata Grid Box
  if (input.metadataGrid && input.metadataGrid.length > 0) {
    const pairRows = Math.ceil(input.metadataGrid.length / 2);
    const gridH = pairRows * 20 + 10;
    ensureSpace(gridH + 8);
    pushCmd(`q 0.97 0.98 0.99 rg ${MARGIN_X} ${y - gridH} ${CONTENT_W} ${gridH} re f Q`);
    pushCmd(`q 0.84 G 0.7 w ${MARGIN_X} ${y - gridH} ${CONTENT_W} ${gridH} re S Q`);
    let gy = y - 15;
    for (let i = 0; i < input.metadataGrid.length; i += 2) {
      const left = input.metadataGrid[i];
      const right = input.metadataGrid[i + 1];
      drawText(`${clipCell(left.label, 20)}: `, MARGIN_X + 10, gy, { bold: true, size: 8.5, r: 0.3, g: 0.33, b: 0.4 });
      drawText(clipCell(left.value, 28), MARGIN_X + 108, gy, { mono: true, size: 8.5 });
      if (right) {
        drawText(`${clipCell(right.label, 20)}: `, MARGIN_X + 258, gy, { bold: true, size: 8.5, r: 0.3, g: 0.33, b: 0.4 });
        drawText(clipCell(right.value, 28), MARGIN_X + 356, gy, { mono: true, size: 8.5 });
      }
      gy -= 20;
    }
    y -= gridH + 10;
  }

  let sectionNum = 1;
  const nextSection = (label: string) => {
    drawSectionHeading(`${sectionNum++}. ${label}`);
  };

  // Aim & Theory
  nextSection("Aim & Scientific Principle");
  drawWrappedParagraph(`Aim: ${input.aim || "Interactive simulation verification."}`, { size: 9.8 });
  if (input.theory) {
    y -= 2;
    drawWrappedParagraph(input.theory, { size: 9.3 });
  }
  if (input.formulas && input.formulas.length > 0) {
    y -= 2;
    drawWrappedParagraph(`Key Equations: ${input.formulas.join("   |   ")}`, {
      mono: true,
      size: 8.8,
      indent: 6,
    });
  }
  if (input.apparatus && input.apparatus.length > 0) {
    y -= 2;
    drawWrappedParagraph(`Virtual Apparatus: ${input.apparatus.join(", ")}`, { size: 9.3 });
  }

  // Optional Calculation / Stoichiometry Box
  if (input.calculationBox) {
    nextSection(input.calculationBox.title);
    const boxLines = 2 + input.calculationBox.steps.length + 1;
    const boxH = boxLines * 15 + 16;
    ensureSpace(boxH + 6);
    pushCmd(`q 0.96 0.97 1.00 rg ${MARGIN_X} ${y - boxH} ${CONTENT_W} ${boxH} re f Q`);
    pushCmd(`q 0.32 0.42 0.86 RG 0.9 w ${MARGIN_X} ${y - boxH} ${CONTENT_W} ${boxH} re S Q`);
    let cy = y - 16;
    drawText(`Governing Formula: ${input.calculationBox.equation}`, MARGIN_X + 12, cy, {
      bold: true,
      mono: true,
      size: 9.5,
      r: 0.16,
      g: 0.24,
      b: 0.68,
    });
    cy -= 17;
    for (const step of input.calculationBox.steps) {
      drawText(clipCell(step, 84), MARGIN_X + 12, cy, { mono: true, size: 8.8 });
      cy -= 15;
    }
    cy -= 3;
    drawText(`Final Result: ${clipCell(input.calculationBox.finalResult, 76)}`, MARGIN_X + 12, cy, {
      bold: true,
      mono: true,
      size: 9.5,
      r: 0.06,
      g: 0.45,
      b: 0.26,
    });
    y -= boxH + 10;
  }

  // Optional Vector Plots
  if (input.plots && input.plots.length > 0) {
    nextSection("Graphical Analysis");
    for (const plot of input.plots) {
      drawVectorPlot(plot);
    }
  }

  // Optional Structured Observation Tables
  if (input.tables && input.tables.length > 0) {
    nextSection("Experimental Observation Log");
    for (const tbl of input.tables) {
      drawTable(tbl);
    }
  }

  // Fallback generic telemetry list (only if neither tables nor metadataGrid already captured readings)
  if ((!input.tables || input.tables.length === 0) && input.telemetry) {
    const telemetryEntries: Array<[string, string]> = [];
    if (Array.isArray(input.telemetry)) {
      for (const row of input.telemetry) {
        if (row?.label) telemetryEntries.push([row.label, String(row.value ?? "-")]);
      }
    } else if (typeof input.telemetry === "object") {
      for (const [k, v] of Object.entries(input.telemetry)) {
        if (v !== undefined && v !== null && String(v).trim() !== "") {
          telemetryEntries.push([k, typeof v === "object" ? JSON.stringify(v) : String(v)]);
        }
      }
    }
    if (telemetryEntries.length > 0) {
      nextSection("Captured Live Readings");
      for (const [key, val] of telemetryEntries.slice(0, 20)) {
        drawWrappedParagraph(`* ${key}: ${val}`, { mono: true, size: 8.8, lineGap: 13 });
      }
    }
  }

  // Optional Canvas Snapshot
  let jpegBytes: Uint8Array | null = null;
  let jpegDims: { width: number; height: number } | null = null;
  if (
    input.canvasJpegDataUrl &&
    input.canvasJpegDataUrl.startsWith("data:image/jpeg;base64,")
  ) {
    try {
      const b64 = input.canvasJpegDataUrl.slice("data:image/jpeg;base64,".length);
      const parsedBytes = base64ToUint8Array(b64);
      const dims = parseJpegDimensions(parsedBytes);
      if (dims && parsedBytes.length > 100) {
        jpegBytes = parsedBytes;
        jpegDims = dims;
      }
    } catch {
      jpegBytes = null;
    }
  }

  if (jpegBytes && jpegDims) {
    const aspect = jpegDims.height / jpegDims.width;
    const renderW = Math.min(CONTENT_W, 420);
    const renderH = Math.min(195, Math.round(renderW * aspect));
    ensureSpace(renderH + 42);
    nextSection("Simulation Bench Snapshot");
    const imgY = y - renderH;
    pushCmd(`q ${renderW} 0 0 ${renderH} ${MARGIN_X} ${imgY} cm /Im1 Do Q`);
    pushCmd(`q 0.80 G 0.6 w ${MARGIN_X} ${imgY} ${renderW} ${renderH} re S Q`);
    y = imgY - 14;
  }

  if (input.observations && input.observations.trim()) {
    nextSection("Student Observation Notes");
    drawWrappedParagraph(input.observations, { size: 9.5 });
  }

  nextSection("Inference & Conclusion");
  drawWrappedParagraph(
    input.conclusion?.trim() ||
      input.theory ||
      `Verified theoretical relationships for ${input.title} within expected experimental tolerances.`,
    { size: 9.5 }
  );

  if (input.precautions && input.precautions.length > 0) {
    nextSection("Precautions & Error Control");
    for (const p of input.precautions) {
      drawWrappedParagraph(`* ${p}`, { size: 9.2, indent: 6, lineGap: 13 });
    }
  }

  if (input.vivaQuestions && input.vivaQuestions.length > 0) {
    nextSection("Oral Viva Voce Reference");
    input.vivaQuestions.forEach((v, idx) => {
      drawWrappedParagraph(`Q${idx + 1}. ${v.q}`, { bold: true, size: 9.3, lineGap: 13 });
      if (input.includeExaminerKeys) {
        drawWrappedParagraph(`Ans: ${v.a}`, { size: 9.0, indent: 12, lineGap: 13 });
      } else {
        drawWrappedParagraph("Ans: [Examiner Key unlocked with OpenLabs Scholar Pass]", {
          size: 8.6,
          indent: 12,
          lineGap: 13,
        });
      }
      y -= 3;
    });
  }

  // Sign-off footer row on final page
  ensureSpace(46);
  y -= 10;
  drawLine(MARGIN_X, y, PAGE_W - MARGIN_X, y, 0.85);
  y -= 16;
  drawText("Student Signature: _______________________", MARGIN_X, y, { size: 9 });
  drawText("Instructor Verification: _______________________", MARGIN_X + 250, y, {
    size: 9,
  });

  // Footer per page
  const pageCount = pages.length;
  for (let p = 0; p < pageCount; p++) {
    const footerMsg = input.isCleanPro
      ? `Practical Record | ${input.title} | Page ${p + 1} of ${pageCount}`
      : `Generated via OpenLabs (www.openlabs.org.in) - Scholar Pass unlocks unbranded PDFs | Page ${
          p + 1
        } of ${pageCount}`;
    pages[p].push(
      `BT /F1 8 Tf 0.48 0.50 0.56 rg 1 0 0 1 ${MARGIN_X} 28 Tm (${escapePdfText(
        footerMsg
      )}) Tj ET`
    );
  }

  const encoder = new TextEncoder();
  const objects: Array<Uint8Array | string> = [];
  const addObj = (body: Uint8Array | string): number => {
    objects.push(body);
    return objects.length;
  };

  const fontF1Id = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>");
  const fontF2Id = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>");
  const fontF3Id = addObj("<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>");

  let imageObjId: number | null = null;
  if (jpegBytes && jpegDims) {
    const header = encoder.encode(
      `<< /Type /XObject /Subtype /Image /Width ${jpegDims.width} /Height ${jpegDims.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpegBytes.length} >>\nstream\n`
    );
    const footer = encoder.encode("\nendstream");
    imageObjId = addObj(concatUint8Arrays([header, jpegBytes, footer]));
  }

  const xObjectEntry = imageObjId ? ` /XObject << /Im1 ${imageObjId} 0 R >>` : "";
  const resourcesStr = `<< /Font << /F1 ${fontF1Id} 0 R /F2 ${fontF2Id} 0 R /F3 ${fontF3Id} 0 R >>${xObjectEntry} >>`;

  const pagesPlaceholderIdx = objects.length;
  objects.push("");
  const pagesObjId = pagesPlaceholderIdx + 1;

  const pageObjIds: number[] = [];
  for (const streamLines of pages) {
    const contentText = streamLines.join("\n");
    const contentBytes = encoder.encode(contentText);
    const contentId = addObj(
      `<< /Length ${contentBytes.length} >>\nstream\n${contentText}\nendstream`
    );
    const pageId = addObj(
      `<< /Type /Page /Parent ${pagesObjId} 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Resources ${resourcesStr} /Contents ${contentId} 0 R >>`
    );
    pageObjIds.push(pageId);
  }

  objects[pagesPlaceholderIdx] = `<< /Type /Pages /Kids [${pageObjIds
    .map((id) => `${id} 0 R`)
    .join(" ")}] /Count ${pageObjIds.length} >>`;

  const catalogId = addObj(`<< /Type /Catalog /Pages ${pagesObjId} 0 R >>`);

  const chunks: Uint8Array[] = [encoder.encode("%PDF-1.4\n%\xFF\xFF\xFF\xFF\n")];
  let bytePos = chunks[0].length;
  const offsets: number[] = [];

  for (let i = 0; i < objects.length; i++) {
    offsets.push(bytePos);
    const prefix = encoder.encode(`${i + 1} 0 obj\n`);
    const body =
      typeof objects[i] === "string"
        ? encoder.encode(objects[i] as string)
        : (objects[i] as Uint8Array);
    const suffix = encoder.encode("\nendobj\n");
    chunks.push(prefix, body, suffix);
    bytePos += prefix.length + body.length + suffix.length;
  }

  const xrefOffset = bytePos;
  const xrefLines = [
    `xref\n0 ${objects.length + 1}\n`,
    "0000000000 65535 f \n",
    ...offsets.map((off) => `${String(off).padStart(10, "0")} 00000 n \n`),
    `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`,
  ];
  chunks.push(encoder.encode(xrefLines.join("")));

  return concatUint8Arrays(chunks);
}

export function captureActiveLabCanvasJpeg(): string | null {
  if (typeof document === "undefined") return null;
  try {
    const root = document.querySelector("[data-ol-page-root]") || document.body;
    const canvases = Array.from(root.querySelectorAll("canvas"));
    let bestCanvas: HTMLCanvasElement | null = null;
    let bestArea = 0;
    for (const canvas of canvases) {
      const rect = canvas.getBoundingClientRect();
      const area = rect.width * rect.height;
      if (rect.width >= 120 && rect.height >= 80 && area > bestArea) {
        bestArea = area;
        bestCanvas = canvas;
      }
    }
    if (!bestCanvas) return null;

    const offscreen = document.createElement("canvas");
    offscreen.width = Math.min(bestCanvas.width || 800, 960);
    const scale = offscreen.width / Math.max(1, bestCanvas.width || 800);
    offscreen.height = Math.round((bestCanvas.height || 500) * scale);
    const ctx = offscreen.getContext("2d");
    if (!ctx) return null;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, offscreen.width, offscreen.height);
    ctx.drawImage(bestCanvas, 0, 0, offscreen.width, offscreen.height);
    return offscreen.toDataURL("image/jpeg", 0.85);
  } catch {
    return null;
  }
}

export function downloadPracticalPdf(input: PracticalPdfInput) {
  const bytes = buildPracticalPdfBytes(input);
  const arrayBuffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(arrayBuffer).set(bytes);
  const blob = new Blob([arrayBuffer], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const cleanSlug = (input.labId || input.title || "practical")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  const a = document.createElement("a");
  a.href = url;
  a.download = `OpenLabs-${cleanSlug}${input.classLevel ? `-Class${input.classLevel}` : ""}-Report.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}
