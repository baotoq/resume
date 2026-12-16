"use client";

import type { ReactNode } from "react";

interface AnimateInProps {
  children: ReactNode;
  delay?: number;
}

function observeEntry(section: HTMLDivElement | null) {
  if (!section) return;
  const observer = new IntersectionObserver((entries) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      section.dataset.entered = "";
      observer.disconnect();
    }
  });
  observer.observe(section);
  return () => observer.disconnect();
}

export function AnimateIn({ children, delay = 0 }: AnimateInProps) {
  return (
    <div
      ref={observeEntry}
      className="resume-section"
      style={{ transitionDelay: `${delay}s` }}
    >
      {children}
    </div>
  );
}
