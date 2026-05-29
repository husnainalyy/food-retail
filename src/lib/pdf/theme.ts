/** MS Foods retail report palette */
export const PDF_BRAND = {
  primary: [22, 78, 56] as [number, number, number],
  primaryDark: [14, 52, 38] as [number, number, number],
  accent: [45, 125, 95] as [number, number, number],
  headerText: [255, 255, 255] as [number, number, number],
  summaryBg: [248, 250, 249] as [number, number, number],
  summaryAlt: [255, 255, 255] as [number, number, number],
  detailBg: [241, 246, 243] as [number, number, number],
  detailAccent: [22, 78, 56] as [number, number, number],
  text: [28, 36, 32] as [number, number, number],
  muted: [88, 98, 92] as [number, number, number],
  border: [210, 220, 214] as [number, number, number],
  historyAssigned: [34, 120, 80] as [number, number, number],
  historyRemoved: [140, 145, 142] as [number, number, number],
};

/** Clean invoice-style palette for shop owner PDFs */
export const PDF_PROFILE = {
  accent: [37, 99, 235] as [number, number, number],
  accentLight: [239, 246, 255] as [number, number, number],
  text: [30, 41, 59] as [number, number, number],
  label: [100, 116, 139] as [number, number, number],
  border: [226, 232, 240] as [number, number, number],
  note: [148, 163, 184] as [number, number, number],
  white: [255, 255, 255] as [number, number, number],
};

export const PDF_PROFILE_FONT = {
  hero: 22,
  shopName: 14,
  section: 11,
  body: 10,
  label: 8,
  small: 8.5,
  meta: 9,
};

export const PDF_FONT = {
  brand: 20,
  title: 15,
  subtitle: 9.5,
  section: 11,
  body: 8.5,
  detail: 7.5,
  footer: 7,
  meta: 8,
};

export const PDF_LAYOUT = {
  marginX: 14,
  marginTop: 14,
  headerHeight: 28,
  footerY: 200,
};

export const COMPANY = {
  name: "MS Foods",
  tagline: "Distribution & retail network",
  footer: "MS Foods — Internal use only. Generated from field operations system.",
};
