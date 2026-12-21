"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export function UpcomingCertsToggle({ count }: { count: number }) {
  const [hidden, setHidden] = useState(true);
  const Icon = hidden ? Eye : EyeOff;
  return (
    <button
      type="button"
      aria-pressed={hidden}
      onClick={() => {
        const next = !hidden;
        setHidden(next);
        document
          .getElementById("certifications")
          ?.toggleAttribute("data-hide-upcoming", next);
      }}
      className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-sm font-medium text-muted-foreground shadow-sm transition-colors motion-reduce:transition-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary print:hidden"
    >
      <Icon size={15} aria-hidden="true" />
      {hidden ? "Show" : "Hide"} upcoming ({count})
    </button>
  );
}
