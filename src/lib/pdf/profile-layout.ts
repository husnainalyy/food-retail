import type { jsPDF } from "jspdf";

import { pdfFileDate, pdfTimestamp } from "@/lib/pdf/format";
import { getContentWidth } from "@/lib/pdf/table";
import { COMPANY, PDF_LAYOUT, PDF_PROFILE, PDF_PROFILE_FONT } from "@/lib/pdf/theme";

export type ProfileField = { label: string; value: string };

export const PROFILE_PAGE_BOTTOM = 22;

export function getProfilePageBottom(doc: jsPDF): number {
  return doc.internal.pageSize.getHeight() - PROFILE_PAGE_BOTTOM;
}

export function ensureProfileSpace(doc: jsPDF, y: number, needed: number): number {
  if (y + needed <= getProfilePageBottom(doc)) return y;
  doc.addPage();
  return PDF_LAYOUT.marginTop + 6;
}

export function drawProfileRule(doc: jsPDF, y: number): number {
  const w = doc.internal.pageSize.getWidth();
  doc.setDrawColor(...PDF_PROFILE.border);
  doc.setLineWidth(0.3);
  doc.line(PDF_LAYOUT.marginX, y, w - PDF_LAYOUT.marginX, y);
  return y + 6;
}

export function drawProfileHero(
  doc: jsPDF,
  y: number,
  title: string,
  subtitle?: string
): number {
  doc.setFont("helvetica", "bold");
  doc.setFontSize(PDF_PROFILE_FONT.hero);
  doc.setTextColor(...PDF_PROFILE.accent);
  doc.text(title, PDF_LAYOUT.marginX, y);

  if (subtitle?.trim()) {
    y += 10;
    doc.setFontSize(PDF_PROFILE_FONT.shopName);
    doc.setTextColor(...PDF_PROFILE.text);
    doc.text(subtitle.trim(), PDF_LAYOUT.marginX, y);
    y += 10;
  } else {
    y += 12;
  }

  return y;
}

export function drawProfileMetaRow(doc: jsPDF, y: number, items: ProfileField[]): number {
  const contentW = getContentWidth(doc);
  const colW = contentW / Math.max(items.length, 1);
  let x = PDF_LAYOUT.marginX;

  items.forEach((item) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(PDF_PROFILE_FONT.label);
    doc.setTextColor(...PDF_PROFILE.label);
    doc.text(item.label.toUpperCase(), x, y);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(PDF_PROFILE_FONT.meta);
    doc.setTextColor(...PDF_PROFILE.text);
    const lines = doc.splitTextToSize(item.value, colW - 4);
    doc.text(lines[0] ?? "—", x, y + 4.5);

    x += colW;
  });

  return y + 12;
}

export function drawProfileSectionHeading(doc: jsPDF, y: number, title: string): number {
  y = ensureProfileSpace(doc, y, 14);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(PDF_PROFILE_FONT.section);
  doc.setTextColor(...PDF_PROFILE.accent);
  doc.text(title, PDF_LAYOUT.marginX, y);
  return y + 7;
}

export function drawProfileNote(doc: jsPDF, y: number, text: string): number {
  y = ensureProfileSpace(doc, y, 10);
  doc.setFont("helvetica", "italic");
  doc.setFontSize(PDF_PROFILE_FONT.small);
  doc.setTextColor(...PDF_PROFILE.note);
  const lines = doc.splitTextToSize(text, getContentWidth(doc));
  doc.text(lines, PDF_LAYOUT.marginX, y);
  return y + lines.length * 4.2 + 4;
}

export function drawProfilePartyBlock(
  doc: jsPDF,
  x: number,
  y: number,
  colW: number,
  heading: string,
  title: string,
  fields: ProfileField[]
): number {
  doc.setFont("helvetica", "normal");
  doc.setFontSize(PDF_PROFILE_FONT.label);
  doc.setTextColor(...PDF_PROFILE.label);
  doc.text(heading.toUpperCase(), x, y);

  let lineY = y + 5;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(PDF_PROFILE_FONT.section);
  doc.setTextColor(...PDF_PROFILE.text);
  const titleLines = doc.splitTextToSize(title, colW - 2);
  for (const line of titleLines) {
    doc.text(line, x, lineY);
    lineY += 5;
  }
  lineY += 1;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(PDF_PROFILE_FONT.body);
  for (const field of fields) {
    doc.setTextColor(...PDF_PROFILE.label);
    doc.text(field.label, x, lineY);
    lineY += 4;
    doc.setTextColor(...PDF_PROFILE.text);
    const valueLines = doc.splitTextToSize(field.value, colW - 2);
    for (const line of valueLines) {
      doc.text(line, x, lineY);
      lineY += 4;
    }
    lineY += 2;
  }

  return lineY;
}

export function drawProfileTwoColumns(
  doc: jsPDF,
  y: number,
  left: { heading: string; title: string; fields: ProfileField[] },
  right: { heading: string; title: string; fields: ProfileField[] }
): number {
  y = ensureProfileSpace(doc, y, 40);
  const contentW = getContentWidth(doc);
  const gap = 8;
  const colW = (contentW - gap) / 2;
  const leftX = PDF_LAYOUT.marginX;
  const rightX = PDF_LAYOUT.marginX + colW + gap;

  const leftBottom = drawProfilePartyBlock(
    doc,
    leftX,
    y,
    colW,
    left.heading,
    left.title,
    left.fields
  );
  const rightBottom = drawProfilePartyBlock(
    doc,
    rightX,
    y,
    colW,
    right.heading,
    right.title,
    right.fields
  );

  return Math.max(leftBottom, rightBottom) + 4;
}

export function drawProfileClosing(doc: jsPDF, y: number, message?: string): void {
  y = ensureProfileSpace(doc, y, 28);
  y = drawProfileRule(doc, y);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(PDF_PROFILE_FONT.section);
  doc.setTextColor(...PDF_PROFILE.accent);
  doc.text("Thank you for being part of MS Foods!", PDF_LAYOUT.marginX, y);
  y += 6;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(PDF_PROFILE_FONT.small);
  doc.setTextColor(...PDF_PROFILE.note);
  doc.text(
    message ??
      "This sheet is for your records. If any detail is wrong, please tell your order booker or distributor.",
    PDF_LAYOUT.marginX,
    y
  );
  y += 5;
  doc.text(`${COMPANY.name} · Report date ${pdfFileDate()}`, PDF_LAYOUT.marginX, y);
}

/** Single footer pass — call once after all content is drawn */
export function installProfileFooter(doc: jsPDF, docLabel: string): void {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const total = doc.getNumberOfPages();

  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setDrawColor(...PDF_PROFILE.border);
    doc.setLineWidth(0.2);
    doc.line(PDF_LAYOUT.marginX, pageHeight - 14, pageWidth - PDF_LAYOUT.marginX, pageHeight - 14);

    doc.setFontSize(7.5);
    doc.setTextColor(...PDF_PROFILE.note);
    doc.setFont("helvetica", "normal");
    doc.text(`${COMPANY.name} · ${docLabel}`, PDF_LAYOUT.marginX, pageHeight - 9);
    doc.text(`Page ${i} of ${total}`, pageWidth - PDF_LAYOUT.marginX, pageHeight - 9, {
      align: "right",
    });
  }
}

export { pdfTimestamp };
