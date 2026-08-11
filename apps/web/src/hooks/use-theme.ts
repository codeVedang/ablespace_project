"use client";

import { useEffect, useState } from "react";

export const themes = [
  { id: "paper", label: "Paper", colors: ["#f8f7f4", "#171817", "#7f56d9"] },
  { id: "lavender", label: "Lavender", colors: ["#f3efff", "#2d2340", "#8b5cf6"] },
  { id: "sage", label: "Sage", colors: ["#eef4ed", "#203128", "#56876d"] },
  { id: "midnight", label: "Midnight", colors: ["#17191d", "#f6f5f1", "#a78bfa"] }
] as const;

export type ThemeId = (typeof themes)[number]["id"];

const themeStorageKey = "nexa-theme";

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeId>("paper");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(themeStorageKey) as ThemeId | null;
    const next = themes.some((item) => item.id === stored) ? stored! : "paper";
    document.documentElement.dataset.theme = next;
    setThemeState(next);
    setReady(true);
  }, []);

  const setTheme = (next: ThemeId) => {
    document.documentElement.dataset.theme = next;
    localStorage.setItem(themeStorageKey, next);
    setThemeState(next);
  };

  return { theme, themes, setTheme, ready };
}
