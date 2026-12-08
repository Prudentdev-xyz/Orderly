import type { CSSProperties } from "react";

// The ten store colour themes (Product Specification section 6.1, FR-20d).
// Shared by the theme picker and, in Phase 3, the public store page. Each
// theme sets background, text, button and accent together. "muted" is the
// text colour for secondary lines, checked for at least 4.5:1 on the bg.

export type ThemeSlug =
  | "black-white"
  | "dark-mode"
  | "cream-brown"
  | "deep-green"
  | "navy"
  | "royal-blue"
  | "soft-pink"
  | "warm-red"
  | "sunset-orange"
  | "gold-black";

export type StoreTheme = {
  slug: ThemeSlug;
  name: string;
  suits: string;
  bg: string;
  text: string;
  muted: string;
  button: string;
  buttonText: string;
  accent: string;
  /** Surface for cards on the store page. */
  card: string;
  /** True on dark backgrounds, e.g. for the Powered by badge tone. */
  dark: boolean;
};

export const THEMES: StoreTheme[] = [
  { slug: "black-white", name: "Black and White", suits: "Streetwear, sneakers, general", bg: "#FFFFFF", text: "#111111", muted: "#5F5F5F", button: "#111111", buttonText: "#FFFFFF", accent: "#6B6B6B", card: "#F5F5F5", dark: false },
  { slug: "dark-mode", name: "Dark Mode", suits: "Streetwear, tech, luxury", bg: "#121212", text: "#F5F5F5", muted: "#A3A3A3", button: "#FFFFFF", buttonText: "#111111", accent: "#A3A3A3", card: "#1E1E1E", dark: true },
  { slug: "cream-brown", name: "Cream and Brown", suits: "Thrift, bags, home, natural", bg: "#FAF5EC", text: "#2B1D14", muted: "#6B5444", button: "#5C3A21", buttonText: "#FFFFFF", accent: "#C69C6D", card: "#F1E7D8", dark: false },
  { slug: "deep-green", name: "Deep Green", suits: "Fashion, food, wellness", bg: "#FFFFFF", text: "#12261C", muted: "#4A5E53", button: "#0F5132", buttonText: "#FFFFFF", accent: "#A7D7B8", card: "#EEF7F1", dark: false },
  { slug: "navy", name: "Navy", suits: "Corporate, electronics, fabrics", bg: "#FFFFFF", text: "#0B1B33", muted: "#4A5669", button: "#0B2E5C", buttonText: "#FFFFFF", accent: "#5B8DEF", card: "#EFF3FA", dark: false },
  { slug: "royal-blue", name: "Royal Blue", suits: "General, tech, services", bg: "#F8FAFF", text: "#0F172A", muted: "#475569", button: "#1D4ED8", buttonText: "#FFFFFF", accent: "#93B4FF", card: "#EAF0FF", dark: false },
  { slug: "soft-pink", name: "Soft Pink", suits: "Beauty, bags, gifts, women's fashion", bg: "#FFF5F7", text: "#3A1F29", muted: "#6E4F5A", button: "#C2255C", buttonText: "#FFFFFF", accent: "#F4A6BD", card: "#FDE7EE", dark: false },
  { slug: "warm-red", name: "Warm Red", suits: "Food, bold fashion, sales", bg: "#FFFFFF", text: "#1A1A1A", muted: "#5C5C5C", button: "#C62828", buttonText: "#FFFFFF", accent: "#FFB4A9", card: "#FFF1EF", dark: false },
  { slug: "sunset-orange", name: "Sunset Orange", suits: "Food, snacks, drinks", bg: "#FFF8F1", text: "#2A1608", muted: "#6B4A33", button: "#C2410C", buttonText: "#FFFFFF", accent: "#FFC078", card: "#FFEEDC", dark: false },
  { slug: "gold-black", name: "Gold and Black", suits: "Luxury, jewellery, premium fabrics", bg: "#0F0F0F", text: "#F7F1E3", muted: "#B8AF9C", button: "#C9A227", buttonText: "#111111", accent: "#C9A227", card: "#1C1A16", dark: true },
];

export function getTheme(slug: string | null | undefined): StoreTheme {
  return THEMES.find((t) => t.slug === slug) ?? THEMES[0];
}

export function isThemeSlug(slug: string): slug is ThemeSlug {
  return THEMES.some((t) => t.slug === slug);
}

// CSS variables for the public store page. Components use them as
// bg-(--s-bg), text-(--s-muted) and so on.
export function themeVars(t: StoreTheme): CSSProperties {
  return {
    "--s-bg": t.bg,
    "--s-text": t.text,
    "--s-muted": t.muted,
    "--s-button": t.button,
    "--s-button-text": t.buttonText,
    "--s-accent": t.accent,
    "--s-card": t.card,
    colorScheme: t.dark ? "dark" : "light",
  } as CSSProperties;
}
