"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { applyThemeColor } from "@/lib/theme-color";
import { cn } from "@/lib/utils";

const OPTIONS = [
  { value: "system", label: "Auto", Icon: Monitor },
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
] as const;

export function ThemePicker() {
  const [theme, setTheme] = useState("dark");
  useEffect(() => {
    const current = document.documentElement.dataset.theme ?? "dark";
    setTheme(current);
    applyThemeColor(current);
  }, []);

  const choose = (choice: string) => {
    setTheme(choice);
    document.documentElement.dataset.theme = choice;
    applyThemeColor(choice);
    try {
      localStorage.setItem("theme", choice);
    } catch {
      // Storage may be disabled. The selection still applies to this page.
    }
  };

  return (
    <fieldset
      aria-label="Color theme"
      className="theme-picker inline-flex gap-0.5 self-end rounded-full border border-border bg-card p-0.5 shadow-sm sm:absolute sm:right-4 sm:top-0 print:hidden"
    >
      {OPTIONS.map(({ value, label, Icon }) => (
        <button
          key={value}
          type="button"
          aria-pressed={theme === value}
          onClick={() => choose(value)}
          className={cn(
            "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
            theme === value
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Icon size={15} aria-hidden="true" />
          {label}
        </button>
      ))}
    </fieldset>
  );
}
