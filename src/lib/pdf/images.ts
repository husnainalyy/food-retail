import type { jsPDF } from "jspdf";

import { getContentWidth } from "@/lib/pdf/table";
import { PDF_FONT, PDF_LAYOUT } from "@/lib/pdf/theme";

export type PdfImageData = {
  dataUrl: string;
  format: "JPEG" | "PNG";
  width: number;
  height: number;
};

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

function loadImageElement(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = dataUrl;
  });
}

function canvasToJpegDataUrl(img: HTMLImageElement): string {
  const canvas = document.createElement("canvas");
  canvas.width = img.naturalWidth;
  canvas.height = img.naturalHeight;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas not supported");
  ctx.drawImage(img, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.92);
}

function formatFromMime(mime: string): "JPEG" | "PNG" | null {
  if (mime === "image/jpeg" || mime === "image/jpg") return "JPEG";
  if (mime === "image/png") return "PNG";
  return null;
}

/** Fetch a signed URL and prepare data for jsPDF.addImage */
export async function loadImageForPdf(url: string): Promise<PdfImageData | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    let dataUrl = await blobToDataUrl(blob);
    let format = formatFromMime(blob.type);

    const img = await loadImageElement(dataUrl);
    if (!format) {
      dataUrl = canvasToJpegDataUrl(img);
      format = "JPEG";
    }

    return {
      dataUrl,
      format,
      width: img.naturalWidth,
      height: img.naturalHeight,
    };
  } catch {
    return null;
  }
}

export async function loadImagesForPdf(urls: string[]): Promise<PdfImageData[]> {
  const results = await Promise.all(urls.map((url) => loadImageForPdf(url)));
  return results.filter((r): r is PdfImageData => r != null);
}

type DrawPhotosOptions = {
  label?: string;
  maxPhotos?: number;
  thumbHeightMm?: number;
};

/** Draw a row of shop photo thumbnails; returns new Y position */
export function drawShopPhotosRow(
  doc: jsPDF,
  startY: number,
  images: PdfImageData[],
  options: DrawPhotosOptions = {}
): number {
  const maxPhotos = options.maxPhotos ?? 5;
  const photos = images.slice(0, maxPhotos);
  if (photos.length === 0) return startY;

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const marginX = PDF_LAYOUT.marginX;
  const contentW = getContentWidth(doc);
  const gap = 2;
  const labelH = options.label ? 5 : 0;
  const thumbH = options.thumbHeightMm ?? 24;
  const thumbW = (contentW - gap * (photos.length - 1)) / photos.length;
  const blockH = labelH + thumbH + 3;

  let y = startY;
  if (y + blockH > pageHeight - 18) {
    doc.addPage();
    y = PDF_LAYOUT.marginTop + 4;
  }

  if (options.label) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(PDF_FONT.footer);
    doc.setTextColor(40, 50, 45);
    doc.text(options.label, marginX, y + 3.5);
    y += labelH;
  }

  let x = marginX;
  for (const img of photos) {
    const aspect = img.width / img.height;
    let w = thumbW - 1;
    let h = thumbH;
    if (w / h > aspect) w = h * aspect;
    else h = w / aspect;

    const ox = x + (thumbW - w) / 2;
    const oy = y + (thumbH - h) / 2;

    doc.setDrawColor(210, 220, 214);
    doc.setLineWidth(0.15);
    doc.rect(x, y, thumbW, thumbH);

    doc.addImage(img.dataUrl, img.format, ox, oy, w, h);
    x += thumbW + gap;
  }

  return y + thumbH + 5;
}
