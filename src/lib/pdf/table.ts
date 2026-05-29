import type { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { RowInput } from "jspdf-autotable";

import type { DetailColumns } from "@/lib/pdf/format";
import { PDF_BRAND, PDF_FONT, PDF_LAYOUT } from "@/lib/pdf/theme";

const DETAIL_STYLES = {
  fillColor: PDF_BRAND.detailBg,
  fontSize: PDF_FONT.detail,
  textColor: PDF_BRAND.text,
  cellPadding: { top: 2.5, right: 5, bottom: 4, left: 5 },
  valign: "top" as const,
};

const PAGE_BOTTOM_MM = 18;
const DETAIL_LINE_HEIGHT_MM = 3.4;
const SUMMARY_ROW_HEIGHT_MM = 10;
const TABLE_HEAD_HEIGHT_MM = 9;

function getPageBottom(doc: jsPDF): number {
  return doc.internal.pageSize.getHeight() - PAGE_BOTTOM_MM;
}

/** Move to a fresh page when the next block would straddle the page break */
export function ensureBlockFits(doc: jsPDF, y: number, blockHeightMm: number): number {
  if (y + blockHeightMm > getPageBottom(doc)) {
    doc.addPage();
    return PDF_LAYOUT.marginTop + 4;
  }
  return y;
}

export function estimateDetailHeight(
  doc: jsPDF,
  detail: string | DetailColumns,
  contentWidth: number,
  colCount: number
): number {
  doc.setFont("helvetica", "normal");
  doc.setFontSize(PDF_FONT.detail);
  const verticalPad = 7;

  if (typeof detail === "string") {
    const lines = doc.splitTextToSize(detail || " ", contentWidth - 12);
    return Math.max(14, lines.length * DETAIL_LINE_HEIGHT_MM + verticalPad);
  }

  const leftSpan = Math.ceil(colCount / 2);
  const rightSpan = colCount - leftSpan;
  const leftW = (contentWidth * leftSpan) / colCount - 8;
  const rightW = (contentWidth * rightSpan) / colCount - 8;
  const leftLines = doc.splitTextToSize(detail.left || " ", Math.max(leftW, 20));
  const rightLines = doc.splitTextToSize(detail.right || " ", Math.max(rightW, 20));
  const maxLines = Math.max(leftLines.length, rightLines.length, 1);
  return Math.max(14, maxLines * DETAIL_LINE_HEIGHT_MM + verticalPad);
}

function autoTableBaseOptions(doc: jsPDF, contentWidth: number) {
  return {
    tableWidth: contentWidth,
    margin: { left: PDF_LAYOUT.marginX, right: PDF_LAYOUT.marginX, bottom: PAGE_BOTTOM_MM },
    theme: "grid" as const,
    rowPageBreak: "avoid" as const,
    styles: {
      font: "helvetica",
      fontSize: PDF_FONT.body,
      cellPadding: 2.8,
      lineColor: PDF_BRAND.border,
      lineWidth: 0.15,
      textColor: PDF_BRAND.text,
      overflow: "linebreak" as const,
      valign: "middle" as const,
    },
    headStyles: {
      fillColor: PDF_BRAND.primary,
      textColor: PDF_BRAND.headerText,
      fontStyle: "bold" as const,
      fontSize: PDF_FONT.body,
      halign: "left" as const,
    },
  };
}

export type DetailRowInput = {
  cells: string[];
  detail: string | DetailColumns;
};

export type DetailTableOptions = {
  startY: number;
  head: string[];
  rows: DetailRowInput[];
  /** Relative column weights (auto-scaled to page width) */
  columnWeights?: number[];
  /** When false, only body rows are drawn (for repeated blocks in one report) */
  showHead?: boolean;
};

export function getContentWidth(doc: jsPDF): number {
  return doc.internal.pageSize.getWidth() - PDF_LAYOUT.marginX * 2;
}

export function buildColumnStyles(
  doc: jsPDF,
  weights: number[]
): Record<number, { cellWidth: number }> {
  const total = weights.reduce((sum, w) => sum + w, 0);
  const width = getContentWidth(doc);
  const styles: Record<number, { cellWidth: number }> = {};
  weights.forEach((weight, i) => {
    styles[i] = { cellWidth: (width * weight) / total };
  });
  return styles;
}

function pushDetailRow(body: RowInput[], colCount: number, detail: string | DetailColumns): void {
  if (typeof detail === "string") {
    body.push([
      {
        content: detail || " ",
        colSpan: colCount,
        styles: DETAIL_STYLES,
      },
    ]);
    return;
  }

  const leftSpan = Math.ceil(colCount / 2);
  const rightSpan = colCount - leftSpan;
  body.push([
    {
      content: detail.left || " ",
      colSpan: leftSpan,
      styles: DETAIL_STYLES,
    },
    {
      content: detail.right || " ",
      colSpan: rightSpan,
      styles: DETAIL_STYLES,
    },
  ]);
}

export function renderDetailTable(doc: jsPDF, options: DetailTableOptions): number {
  const colCount = options.head.length;
  const contentWidth = getContentWidth(doc);
  const columnStyles =
    options.columnWeights != null
      ? buildColumnStyles(doc, options.columnWeights)
      : undefined;

  let y = options.startY;
  let includeHead = options.showHead !== false;

  for (let pairIndex = 0; pairIndex < options.rows.length; pairIndex++) {
    const row = options.rows[pairIndex];
    const detailHeight = estimateDetailHeight(doc, row.detail, contentWidth, colCount);
    const blockHeight =
      SUMMARY_ROW_HEIGHT_MM +
      detailHeight +
      (includeHead ? TABLE_HEAD_HEIGHT_MM : 0);

    y = ensureBlockFits(doc, y, blockHeight);

    const body: RowInput[] = [row.cells.map((c) => c || "—")];
    pushDetailRow(body, colCount, row.detail);

    const currentPairIndex = pairIndex;

    autoTable(doc, {
      ...autoTableBaseOptions(doc, contentWidth),
      startY: y,
      head: includeHead ? [options.head] : undefined,
      body,
      columnStyles,
      didParseCell: (data) => {
        if (data.section !== "body") return;
        const isDetail = data.row.index % 2 === 1;
        if (isDetail) return;
        data.cell.styles.fillColor =
          currentPairIndex % 2 === 0 ? PDF_BRAND.summaryAlt : PDF_BRAND.summaryBg;
        data.cell.styles.fontStyle = "bold";
      },
    });

    includeHead = false;
    y =
      (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ??
      y;
    y += 4;
  }

  return y + 4;
}

/** Simple table without detail rows (e.g. history) */
export function renderSimpleTable(
  doc: jsPDF,
  options: {
    startY: number;
    head: string[];
    body: string[][];
    columnWeights?: number[];
  }
): number {
  autoTable(doc, {
    startY: options.startY,
    tableWidth: getContentWidth(doc),
    margin: { left: PDF_LAYOUT.marginX, right: PDF_LAYOUT.marginX, bottom: 16 },
    head: [options.head],
    body: options.body,
    theme: "striped",
    styles: {
      font: "helvetica",
      fontSize: PDF_FONT.body,
      cellPadding: 2.5,
      lineColor: PDF_BRAND.border,
      textColor: PDF_BRAND.text,
    },
    headStyles: {
      fillColor: PDF_BRAND.primary,
      textColor: PDF_BRAND.headerText,
      fontStyle: "bold",
    },
    alternateRowStyles: {
      fillColor: PDF_BRAND.summaryBg,
    },
    columnStyles:
      options.columnWeights != null
        ? buildColumnStyles(doc, options.columnWeights)
        : undefined,
  });

  return (
    (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ??
    options.startY
  ) + 8;
}
