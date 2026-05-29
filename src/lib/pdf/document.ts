import { jsPDF } from "jspdf";

import { COMPANY, PDF_BRAND, PDF_FONT, PDF_LAYOUT } from "@/lib/pdf/theme";
import { pdfFileDate, pdfTimestamp } from "@/lib/pdf/format";

export type ReportOrientation = "portrait" | "landscape";

export type ReportHeaderOptions = {
  title: string;
  subtitle?: string;
  recordCount?: number;
  filterNote?: string;
};

export function createReportDoc(orientation: ReportOrientation = "portrait"): jsPDF {
  const doc = new jsPDF({
    orientation,
    unit: "mm",
    format: "a4",
  });
  installPageFooter(doc);
  return doc;
}

export function installPageFooter(doc: jsPDF): void {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const total = doc.getNumberOfPages();

  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setDrawColor(...PDF_BRAND.border);
    doc.setLineWidth(0.2);
    doc.line(PDF_LAYOUT.marginX, pageHeight - 12, pageWidth - PDF_LAYOUT.marginX, pageHeight - 12);

    doc.setFontSize(PDF_FONT.footer);
    doc.setTextColor(...PDF_BRAND.muted);
    doc.text(COMPANY.footer, PDF_LAYOUT.marginX, pageHeight - 7);
    doc.text(`Page ${i} of ${total}`, pageWidth - PDF_LAYOUT.marginX, pageHeight - 7, {
      align: "right",
    });
  }
}

export function drawReportHeader(doc: jsPDF, options: ReportHeaderOptions): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const h = PDF_LAYOUT.headerHeight;

  doc.setFillColor(...PDF_BRAND.primaryDark);
  doc.rect(0, 0, pageWidth, h, "F");
  doc.setFillColor(...PDF_BRAND.accent);
  doc.rect(0, h - 2, pageWidth, 2, "F");

  doc.setTextColor(...PDF_BRAND.headerText);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(PDF_FONT.brand);
  doc.text(COMPANY.name, PDF_LAYOUT.marginX, 11);

  doc.setFontSize(PDF_FONT.subtitle);
  doc.setFont("helvetica", "normal");
  doc.text(COMPANY.tagline, PDF_LAYOUT.marginX, 17);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(PDF_FONT.title);
  doc.text(options.title, pageWidth - PDF_LAYOUT.marginX, 11, { align: "right" });

  if (options.subtitle) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(PDF_FONT.subtitle);
    doc.text(options.subtitle, pageWidth - PDF_LAYOUT.marginX, 17, { align: "right" });
  }

  let y = h + 8;
  doc.setTextColor(...PDF_BRAND.text);

  const metaLines: string[] = [`Generated ${pdfTimestamp()}`];
  if (options.recordCount != null) {
    metaLines.push(`${options.recordCount} record${options.recordCount === 1 ? "" : "s"}`);
  }
  if (options.filterNote?.trim()) {
    metaLines.push(options.filterNote.trim());
  }

  doc.setFontSize(PDF_FONT.meta);
  doc.setFont("helvetica", "normal");
  for (const line of metaLines) {
    doc.text(line, PDF_LAYOUT.marginX, y);
    y += 4.5;
  }

  return y + 4;
}

export type SummaryKpi = { label: string; value: string };

/** Horizontal KPI strip — uses full content width below the header */
export function drawSummaryKpis(doc: jsPDF, y: number, items: SummaryKpi[]): number {
  if (!items.length) return y;

  const pageWidth = doc.internal.pageSize.getWidth();
  const contentW = pageWidth - PDF_LAYOUT.marginX * 2;
  const gap = 3;
  const boxW = (contentW - gap * (items.length - 1)) / items.length;
  const boxH = 14;

  items.forEach((item, i) => {
    const x = PDF_LAYOUT.marginX + i * (boxW + gap);
    doc.setFillColor(...PDF_BRAND.summaryBg);
    doc.setDrawColor(...PDF_BRAND.border);
    doc.setLineWidth(0.2);
    doc.rect(x, y, boxW, boxH, "FD");
    doc.setFillColor(...PDF_BRAND.primary);
    doc.rect(x, y, 2, boxH, "F");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(PDF_FONT.footer);
    doc.setTextColor(...PDF_BRAND.muted);
    doc.text(item.label.toUpperCase(), x + 4, y + 5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(PDF_FONT.section);
    doc.setTextColor(...PDF_BRAND.primary);
    const valueLines = doc.splitTextToSize(item.value, boxW - 8);
    doc.text(valueLines[0] ?? "—", x + 4, y + 10.5);
  });

  return y + boxH + 6;
}

export function drawSectionTitle(doc: jsPDF, y: number, title: string): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();

  if (y > pageHeight - 40) {
    doc.addPage();
    y = PDF_LAYOUT.marginTop + 4;
  }

  doc.setFillColor(...PDF_BRAND.primary);
  doc.rect(PDF_LAYOUT.marginX, y, pageWidth - PDF_LAYOUT.marginX * 2, 7, "F");
  doc.setTextColor(...PDF_BRAND.headerText);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(PDF_FONT.section);
  doc.text(title, PDF_LAYOUT.marginX + 3, y + 5);

  return y + 12;
}

export function drawParagraph(
  doc: jsPDF,
  y: number,
  text: string,
  opts?: { fontSize?: number; color?: [number, number, number] }
): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const maxW = pageWidth - PDF_LAYOUT.marginX * 2;

  doc.setFontSize(opts?.fontSize ?? PDF_FONT.body);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(...(opts?.color ?? PDF_BRAND.text));

  const lines = doc.splitTextToSize(text, maxW);
  for (const line of lines) {
    if (y > pageHeight - 20) {
      doc.addPage();
      y = PDF_LAYOUT.marginTop + 4;
    }
    doc.text(line, PDF_LAYOUT.marginX, y);
    y += 4.2;
  }
  return y + 2;
}

export function drawInfoBox(doc: jsPDF, y: number, title: string, body: string): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const maxW = pageWidth - PDF_LAYOUT.marginX * 2 - 8;

  if (y > pageHeight - 35) {
    doc.addPage();
    y = PDF_LAYOUT.marginTop + 4;
  }

  doc.setFontSize(PDF_FONT.detail);
  const bodyLines = doc.splitTextToSize(body, maxW);
  const boxH = 8 + bodyLines.length * 3.8;

  doc.setFillColor(...PDF_BRAND.detailBg);
  doc.setDrawColor(...PDF_BRAND.detailAccent);
  doc.setLineWidth(0.6);
  doc.rect(PDF_LAYOUT.marginX, y, pageWidth - PDF_LAYOUT.marginX * 2, boxH, "FD");
  doc.line(PDF_LAYOUT.marginX, y, PDF_LAYOUT.marginX, y + boxH);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(PDF_FONT.body);
  doc.setTextColor(...PDF_BRAND.primary);
  doc.text(title, PDF_LAYOUT.marginX + 4, y + 5.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(PDF_FONT.detail);
  doc.setTextColor(...PDF_BRAND.text);
  let lineY = y + 10;
  for (const line of bodyLines) {
    doc.text(line, PDF_LAYOUT.marginX + 4, lineY);
    lineY += 3.8;
  }

  return y + boxH + 6;
}

/** Two-column info panel — fills horizontal space on profile pages */
export function drawInfoBox2Col(
  doc: jsPDF,
  y: number,
  title: string,
  left: string,
  right: string
): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const contentW = pageWidth - PDF_LAYOUT.marginX * 2;
  const colW = (contentW - 4) / 2;
  const pad = 4;
  const titleH = 7;

  doc.setFontSize(PDF_FONT.detail);
  const leftLines = doc.splitTextToSize(left, colW - pad * 2);
  const rightLines = doc.splitTextToSize(right, colW - pad * 2);
  const bodyH = Math.max(leftLines.length, rightLines.length) * 3.6;
  const boxH = titleH + bodyH + 4;

  if (y + boxH > pageHeight - 20) {
    doc.addPage();
    y = PDF_LAYOUT.marginTop + 4;
  }

  doc.setFillColor(...PDF_BRAND.detailBg);
  doc.setDrawColor(...PDF_BRAND.detailAccent);
  doc.setLineWidth(0.4);
  doc.rect(PDF_LAYOUT.marginX, y, contentW, boxH, "FD");
  doc.line(PDF_LAYOUT.marginX, y, PDF_LAYOUT.marginX, y + boxH);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(PDF_FONT.body);
  doc.setTextColor(...PDF_BRAND.primary);
  doc.text(title, PDF_LAYOUT.marginX + pad, y + 5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(PDF_FONT.detail);
  doc.setTextColor(...PDF_BRAND.text);

  const bodyY = y + titleH + 1;
  const leftX = PDF_LAYOUT.marginX + pad;
  const rightX = PDF_LAYOUT.marginX + colW + 4 + pad;

  let lineY = bodyY;
  for (const line of leftLines) {
    doc.text(line, leftX, lineY);
    lineY += 3.6;
  }

  lineY = bodyY;
  for (const line of rightLines) {
    doc.text(line, rightX, lineY);
    lineY += 3.6;
  }

  doc.setDrawColor(...PDF_BRAND.border);
  doc.setLineWidth(0.15);
  const dividerX = PDF_LAYOUT.marginX + colW + 2;
  doc.line(dividerX, y + titleH, dividerX, y + boxH);

  return y + boxH + 6;
}

export function saveReport(doc: jsPDF, slug: string): void {
  const date = pdfFileDate();
  const safe = slug.replace(/[^a-z0-9-]+/gi, "-").replace(/-+/g, "-").toLowerCase();
  doc.save(`ms-foods-${safe}-${date}.pdf`);
}

export function getLastTableY(doc: jsPDF): number {
  const finalY = (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY;
  return finalY ?? PDF_LAYOUT.marginTop + 20;
}
