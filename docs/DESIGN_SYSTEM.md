# Design System: Lavender Lilt

Status: implemented as mobile theme tokens in `mobile/src/theme` (Phase 2).

## 1. Brand

- Scheme name: **Lavender Lilt**
- Anchor swatch: **#E5BBFD** (lavender)
- Character: soft, calm, private, non-judgmental. The UI should feel quiet and
  reflective, not clinical or alarming.

If a different source palette was intended, replace the hex values in this
document and in the mobile theme; the token names stay the same.

## 2. Brand scale

| Token     | Hex       | Typical use                                             |
| --------- | --------- | ------------------------------------------------------- |
| `brand50` | `#FBF7FF` | Faint brand tint                                        |
| `brand100`| `#F4EAFE` | Selected rows, chips, muted brand surfaces               |
| `brand200`| `#EDDBFD` | Borders on brand surfaces                               |
| `brand300`| `#E5BBFD` | **Lavender Lilt** anchor: cards, containers, illustration |
| `brand400`| `#CB8EF7` | Illustration and decorative accents only                |
| `brand500`| `#A95FE3` | Large text or icons on light backgrounds only            |
| `brand600`| `#8A3FC4` | Primary action, links, focus ring                        |
| `brand700`| `#6B2D9B` | Pressed primary action                                  |
| `brand800`| `#4B1F6E` | Dark brand accent                                       |
| `brand900`| `#2B1242` | Text placed on brand surfaces                           |

## 3. Neutrals

| Token             | Hex       | Use                              |
| ----------------- | --------- | -------------------------------- |
| `background`      | `#FBF8FE` | App background                   |
| `surface`         | `#FFFFFF` | Cards, sheets, inputs            |
| `surfaceMuted`    | `#F4EAFE` | Secondary panels                 |
| `border`          | `#E4DBEE` | Dividers, input borders          |
| `textPrimary`     | `#1F1429` | Main text                        |
| `textSecondary`   | `#574A63` | Captions, hints, metadata        |
| `textMuted`       | `#8E8598` | Tertiary text; 3.35:1 on background, large text only |
| `textOnBrand`     | `#2B1242` | Text on `brand300` containers    |

## 4. Semantic colors

| Token     | Hex       | Use                                                        |
| --------- | --------- | ---------------------------------------------------------- |
| `success` | `#2F7D5D` | Saved, completed                                           |
| `warning` | `#9A6A16` | Needs attention, potentially outdated report               |
| `danger`  | `#B23A4E` | Errors and destructive actions (delete, revoke)             |
| `info`    | `#3E6FA3` | Neutral informational messages                             |

### Observation polarity

Use these for report and pattern labels. They describe records, not people.

| Token        | Hex       | Use                                              |
| ------------ | --------- | ------------------------------------------------ |
| `positive`   | `#2F7D5D` | Positive or counterexample observations           |
| `neutral`    | `#574A63` | Neutral observations                             |
| `concerning` | `#9A6A16` | Concerning observations (amber, not alarm red)   |

`danger` is reserved for system errors and destructive actions. Do not paint a
person's described behavior in error red.

## 5. Contrast (measured)

WCAG 2.2 AA requires 4.5:1 for normal text, 3:1 for large text and UI
components.

| Foreground on background | Ratio   | Allowed use                     |
| ------------------------ | ------- | ------------------------------- |
| `#1F1429` on `#FFFFFF`    | 17.64:1 | Body text                       |
| `#574A63` on `#FFFFFF`    | 8.19:1  | Secondary text                  |
| `#2B1242` on `#E5BBFD`    | 10.14:1 | Text on brand containers        |
| `#FFFFFF` on `#8A3FC4`    | 5.85:1  | Primary button, normal text     |
| `#FFFFFF` on `#6B2D9B`    | 8.49:1  | Pressed primary button          |
| `#8A3FC4` on `#FFFFFF`    | 5.85:1  | Links                           |
| `#FFFFFF` on `#A95FE3`    | 3.87:1  | Large text and icons only       |
| `#E5BBFD` on `#FFFFFF`    | 1.63:1  | Decorative only, never text     |
| `#CB8EF7` on `#FFFFFF`    | 2.40:1  | Decorative only, never text     |
| `#2F7D5D` on `#FFFFFF`    | 4.99:1  | Success text                    |
| `#9A6A16` on `#FFFFFF`    | 4.72:1  | Warning text                    |
| `#B23A4E` on `#FFFFFF`    | 5.82:1  | Danger text                     |
| `#3E6FA3` on `#FFFFFF`    | 5.24:1  | Info text                       |

## 6. Usage rules

- Balance: about 60% neutral surfaces, 30% brand tints, 10% strong brand.
- Primary button: `brand600` background, white label; pressed `brand700`.
- `brand300` is a container color, not a text color. Pair it with
  `textOnBrand`.
- Focus ring: `brand600` at 2 px, visible on all interactive elements.
- Never convey status with color alone. Pair color with an icon or label.
- Keep report screens calm. Use polarity colors as small labels, not large
  warning banners.
- Dark mode is not in the MVP; decide it later and re-check contrast then.

## 7. Intended theme shape (Phase 2)

```ts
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
} as const;
```

## 8. Logo

- Source asset: `mobile/assets/mindtrace-logo.svg` (provided by the project owner; embedded C2PA metadata stripped).
- Mark colors: gradient `#9D84E8` → `#6C55B8`, strokes `#E6E6FA`, accent `#C8B6FF` at 45% opacity, highlight `#FFFFFF`.
- The logo is rendered in the app with `react-native-svg` (`mobile/src/components/Logo.tsx`).
- Launcher assets generated from it: `icon.png` (full-bleed gradient), `android-icon-foreground.png` and `android-icon-monochrome.png` (mark on transparent, 66% scale for the adaptive safe zone), and `favicon.png`. Adaptive icon background: `#9D84E8`.
- The logo's violet is more saturated than the Lavender Lilt UI palette. Use it as a brand mark only; keep screens and components on the documented tokens.

