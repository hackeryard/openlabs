/**
 * Zero-dependency client/server Practical Report PDF 1.4 generator.
 * Produces valid multi-page binary PDFs with clean A4 typography,
 * wrapped paragraphs, live simulation telemetry rows, and optional
 * embedded JPEG canvas screenshots.
 */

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
  telemetry?: Record<string, unknown> | Array<{ label: string; value: string }>;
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
  [/\u2081/g, "1"],
  [/\u2082/g, "2"],
  [/\u2080/g, "0"],
  [/\u20B9/g, "INR "],
];

export function toPdfAscii(input: string): string {
  let out = String(input || "");
  for (const [re, rep] of ASCII_REPLACEMENTS) {
    out = out.replace(re, rep);
  }
  // Keep printable standard ASCII + newlines for WinAnsi Type-1 Helvetica reliability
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
    // SOF0 / SOF2 markers contain image width & height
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
    pages[pages.length - 1].push(
      `BT /${font} ${size} Tf ${r.toFixed(2)} ${g.toFixed(2)} ${b.toFixed(2)} rg 1 0 0 1 ${x} ${yPos} Tm (${escapePdfText(
        text
      )}) Tj ET`
    );
  };

  const drawLine = (x1: number, y1: number, x2: number, y2: number, gray = 0.82) => {
    pages[pages.length - 1].push(
      `q ${gray} G 0.7 w ${x1} ${y1} m ${x2} ${y2} l S Q`
    );
  };

  const drawSectionHeading = (label: string) => {
    ensureSpace(34);
    y -= 6;
    drawText(label.toUpperCase(), MARGIN_X, y, {
      bold: true,
      size: 10.5,
      r: 0.25,
      g: 0.29,
      b: 0.76,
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

  // Top Header Banner Box
  pages[0].push(`q 0.96 0.97 0.99 rg ${MARGIN_X} ${y - 44} ${PAGE_W - MARGIN_X * 2} 54 re f Q`);
  pages[0].push(`q 0.30 0.35 0.85 RG 1.2 w ${MARGIN_X} ${y - 44} ${PAGE_W - MARGIN_X * 2} 54 re S Q`);

  drawText(
    input.isCleanPro ? "VIRTUAL LABORATORY PRACTICAL RECORD" : "OPENLABS VIRTUAL PRACTICAL RECORD",
    MARGIN_X + 12,
    y - 4,
    { bold: true, size: 9, r: 0.25, g: 0.29, b: 0.76 }
  );
  drawText(input.title || input.labId, MARGIN_X + 12, y - 22, {
    bold: true,
    size: 14,
    r: 0.08,
    g: 0.1,
    b: 0.14,
  });
  drawText(
    `Subject: ${(input.subject || "STEM").toUpperCase()}${
      input.classLevel ? `  |  Class ${input.classLevel}` : ""
    }  |  Generated: ${new Date().toISOString().slice(0, 10)}`,
    MARGIN_X + 12,
    y - 36,
    { size: 8.5, r: 0.35, g: 0.38, b: 0.45 }
  );
  y -= 62;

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
      drawWrappedParagraph(r, { size: 9.5, bold: true });
    }
    y -= 4;
  }

  // Aim & Theory
  drawSectionHeading("1. Aim & Scientific Principle");
  drawWrappedParagraph(`Aim: ${input.aim || "Interactive simulation verification."}`, { size: 10 });
  if (input.theory) {
    y -= 3;
    drawWrappedParagraph(input.theory, { size: 9.5 });
  }
  if (input.formulas && input.formulas.length > 0) {
    y -= 2;
    drawWrappedParagraph(`Key Equations: ${input.formulas.join("   |   ")}`, {
      mono: true,
      size: 9,
      indent: 6,
    });
  }
  if (input.apparatus && input.apparatus.length > 0) {
    y -= 2;
    drawWrappedParagraph(`Virtual Apparatus: ${input.apparatus.join(", ")}`, { size: 9.5 });
  }

  // Live Telemetry Table
  const telemetryEntries: Array<[string, string]> = [];
  if (Array.isArray(input.telemetry)) {
    for (const row of input.telemetry) {
      if (row?.label) telemetryEntries.push([row.label, String(row.value ?? "-")]);
    }
  } else if (input.telemetry && typeof input.telemetry === "object") {
    for (const [k, v] of Object.entries(input.telemetry)) {
      if (v !== undefined && v !== null && String(v).trim() !== "") {
        telemetryEntries.push([k, typeof v === "object" ? JSON.stringify(v) : String(v)]);
      }
    }
  }

  if (telemetryEntries.length > 0) {
    drawSectionHeading("2. Captured Live Simulation Readings");
    for (const [key, val] of telemetryEntries.slice(0, 24)) {
      drawWrappedParagraph(`* ${key}: ${val}`, { mono: true, size: 8.8, lineGap: 13 });
    }
  }

  // Optional Embedded Simulation Canvas Screenshot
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
    const maxImgW = PAGE_W - MARGIN_X * 2;
    const aspect = jpegDims.height / jpegDims.width;
    const renderW = Math.min(maxImgW, 420);
    const renderH = Math.min(200, Math.round(renderW * aspect));
    ensureSpace(renderH + 42);
    drawSectionHeading("Simulation Bench Snapshot");
    const imgY = y - renderH;
    pages[pages.length - 1].push(
      `q ${renderW} 0 0 ${renderH} ${MARGIN_X} ${imgY} cm /Im1 Do Q`
    );
    pages[pages.length - 1].push(
      `q 0.80 G 0.6 w ${MARGIN_X} ${imgY} ${renderW} ${renderH} re S Q`
    );
    y = imgY - 14;
  }

  // Student Observations & Inference
  drawSectionHeading("3. Recorded Observations & Calculations");
  drawWrappedParagraph(
    input.observations?.trim() ||
      "(No manual table notes typed — experimental values recorded interactively in simulator above.)",
    { size: 9.8 }
  );

  drawSectionHeading("4. Inference & Conclusion");
  drawWrappedParagraph(
    input.conclusion?.trim() ||
      input.theory ||
      `Verified theoretical relationships for ${input.title} within expected numerical accuracy.`,
    { size: 9.8 }
  );

  // Viva Q&A
  if (input.vivaQuestions && input.vivaQuestions.length > 0) {
    drawSectionHeading("5. Oral Viva Voce Reference");
    input.vivaQuestions.forEach((v, idx) => {
      drawWrappedParagraph(`Q${idx + 1}. ${v.q}`, { bold: true, size: 9.5, lineGap: 13 });
      if (input.includeExaminerKeys) {
        drawWrappedParagraph(`Ans: ${v.a}`, { size: 9.2, indent: 12, lineGap: 13 });
      } else {
        drawWrappedParagraph("Ans: [Examiner Key unlocked with OpenLabs Scholar Pass]", {
          size: 8.8,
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
  drawText("Instructor / Faculty Verification: _______________________", MARGIN_X + 240, y, {
    size: 9,
  });

  // Add subtle footer per page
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

  // Assemble PDF Object Graph cleanly
  const encoder = new TextEncoder();
  const objects: Array<Uint8Array | string> = [];
  const addObj = (body: Uint8Array | string): number => {
    objects.push(body);
    return objects.length; // 1-indexed PDF object ID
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

  const pagesPlaceholderIdx = objects.length; // reserve ID for /Pages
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

  // Write binary PDF with exact byte offsets in xref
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

/**
 * Safely captures the primary visible simulation `<canvas>` on screen as a JPEG data URL.
 */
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

    // Composite onto white background first so dark/transparent canvases look clean on paper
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
  const bytes = buildPracticalPdfBytes({
    ...input,
    canvasJpegDataUrl:
      input.canvasJpegDataUrl !== undefined
        ? input.canvasJpegDataUrl
        : captureActiveLabCanvasJpeg(),
  });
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
