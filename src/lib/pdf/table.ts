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
  const body: RowInput[] = [];
  const columnStyles =
    options.columnWeights != null
      ? buildColumnStyles(doc, options.columnWeights)
      : undefined;

  for (const row of options.rows) {
    body.push(row.cells.map((c) => c || "—"));
    pushDetailRow(body, colCount, row.detail);
  }

  autoTable(doc, {
    startY: options.startY,
    tableWidth: getContentWidth(doc),
    margin: { left: PDF_LAYOUT.marginX, right: PDF_LAYOUT.marginX, bottom: 16 },
    head: options.showHead === false ? undefined : [options.head],
    body,
    theme: "grid",
    styles: {
      font: "helvetica",
      fontSize: PDF_FONT.body,
      cellPadding: 2.8,
      lineColor: PDF_BRAND.border,
      lineWidth: 0.15,
      textColor: PDF_BRAND.text,
      overflow: "linebreak",
      valign: "middle",
    },
    headStyles: {
      fillColor: PDF_BRAND.primary,
      textColor: PDF_BRAND.headerText,
      fontStyle: "bold",
      fontSize: PDF_FONT.body,
      halign: "left",
    },
    columnStyles,
    didParseCell: (data) => {
      if (data.section !== "body") return;
      const isDetail = data.row.index % 2 === 1;
      if (isDetail) return;
      const pairIndex = Math.floor(data.row.index / 2);
      data.cell.styles.fillColor =
        pairIndex % 2 === 0 ? PDF_BRAND.summaryAlt : PDF_BRAND.summaryBg;
      data.cell.styles.fontStyle = "bold";
    },
  });

  return (
    (doc as jsPDF & { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ??
    options.startY
  ) + 8;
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
