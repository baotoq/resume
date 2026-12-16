"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export function ThemePicker() {
  const [theme, setTheme] = useState("system");
  useEffect(
    () => setTheme(document.documentElement.dataset.theme ?? "system"),
    [],
  );
  const Icon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;
  return (
    <label className="theme-picker absolute right-4 top-0 grid size-11 place-items-center rounded-full border border-border bg-card text-primary focus-within:ring-2 focus-within:ring-primary print:hidden">
      <Icon size={19} aria-hidden="true" />
      <select
        aria-label="Color theme"
        title="Color theme"
        className="absolute inset-0 size-full cursor-pointer opacity-0"
        value={theme}
        onChange={(event) => {
          const choice = event.target.value;
          setTheme(choice);
          document.documentElement.dataset.theme = choice;
          try {
            localStorage.setItem("theme", choice);
          } catch {
            // Storage may be disabled. The selection still applies to this page.
          }
        }}
      >
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </label>
  );
}
