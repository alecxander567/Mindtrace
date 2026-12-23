export interface ThemeColors {
  brand: {
    50: string;
    100: string;
    200: string;
    300: string;
    400: string;
    500: string;
    600: string;
    700: string;
    800: string;
    900: string;
  };
  neutral: {
    background: string;
    surface: string;
    surfaceMuted: string;
    border: string;
    textPrimary: string;
    textSecondary: string;
    textMuted: string;
    textOnBrand: string;
  };
  semantic: {
    success: string;
    warning: string;
    danger: string;
    info: string;
  };
  polarity: {
    positive: string;
    neutral: string;
    concerning: string;
  };
  white: string;
  /** Accent-colored text/icons on a neutral background. */
  accentText: string;
}

/**
 * Lavender Lilt palette. See docs/DESIGN_SYSTEM.md for usage and measured
 * contrast ratios.
 */
export const lightColors: ThemeColors = {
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
  accentText: "#6B2D9B",
};

/** Dark counterpart; accent surfaces become dark tints with light labels. */
export const darkColors: ThemeColors = {
  brand: {
    50: "#1A1224",
    100: "#2A1C3A",
    200: "#38254E",
    300: "#4A3066",
    400: "#6B4890",
    500: "#9A6BD0",
    600: "#8A3FC4",
    700: "#D0AEF2",
    800: "#E6CEF9",
    900: "#F4EAFE",
  },
  neutral: {
    background: "#120E18",
    surface: "#1D1626",
    surfaceMuted: "#2A2036",
    border: "#3A2E4A",
    textPrimary: "#F5EFFA",
    textSecondary: "#C6B8D2",
    textMuted: "#948AA0",
    textOnBrand: "#2B1242",
  },
  semantic: {
    success: "#74D3A3",
    warning: "#E7BE6B",
    danger: "#F28B9C",
    info: "#93BDEB",
  },
  polarity: {
    positive: "#74D3A3",
    neutral: "#C6B8D2",
    concerning: "#E7BE6B",
  },
  white: "#FFFFFF",
  accentText: "#D0AEF2",
};
