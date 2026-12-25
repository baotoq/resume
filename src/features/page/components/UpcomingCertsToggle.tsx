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
      aria-label={`${hidden ? "Show" : "Hide"} upcoming (${count})`}
      onClick={() => {
        const next = !hidden;
        setHidden(next);
        document
          .getElementById("certifications")
          ?.toggleAttribute("data-hide-upcoming", next);
      }}
      className="-mr-1.5 inline-flex size-7 items-center justify-center rounded-full text-muted-foreground opacity-30 transition-opacity motion-reduce:transition-none hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary print:hidden"
    >
      <Icon size={14} aria-hidden="true" />
    </button>
  );
}
