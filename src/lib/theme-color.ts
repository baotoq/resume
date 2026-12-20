export const THEME_COLORS = { light: "#fafafa", dark: "#0a0a0a" } as const;

export function applyThemeColor(theme: string) {
  for (const meta of document.querySelectorAll<HTMLMetaElement>(
    'meta[name="theme-color"]',
  )) {
    const scheme =
      theme === "light" || theme === "dark"
        ? theme
        : meta.media.includes("dark")
          ? "dark"
          : "light";
    meta.content = THEME_COLORS[scheme];
  }
}
