/**
 * Lavender Lilt palette. See docs/DESIGN_SYSTEM.md for usage and measured
 * contrast ratios.
 */
export const colors = {
  brand: {
    50: "#FBF7FF",
    100: "#F4EAFE",
    200: "#EDDBFD",
    300: "#E5BBFD",
    400: "#CB8EF7",
    500: "#A95FE3",
    600: "#8A3FC4",
    700: "#6B2D9B",
    800: "#4B1F6E",
    900: "#2B1242",
  },
  neutral: {
    background: "#FBF8FE",
    surface: "#FFFFFF",
    surfaceMuted: "#F4EAFE",
    border: "#E4DBEE",
    textPrimary: "#1F1429",
    textSecondary: "#574A63",
    textMuted: "#8E8598",
    textOnBrand: "#2B1242",
  },
  semantic: {
    success: "#2F7D5D",
    warning: "#9A6A16",
    danger: "#B23A4E",
    info: "#3E6FA3",
  },
  polarity: {
    positive: "#2F7D5D",
    neutral: "#574A63",
    concerning: "#9A6A16",
  },
  white: "#FFFFFF",
} as const;
