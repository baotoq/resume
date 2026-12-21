"use client";

import { type ReactNode, useLayoutEffect, useRef } from "react";

export function WrapRow({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const row = ref.current;
    if (!row) return;
    const markLineStarts = () => {
      let previousTop: number | undefined;
      for (const child of row.children) {
        if (!(child as HTMLElement).offsetParent) continue;
        const top = (child as HTMLElement).offsetTop;
        child.toggleAttribute("data-line-start", top !== previousTop);
        previousTop = top;
      }
    };
    markLineStarts();
    const observer = new ResizeObserver(markLineStarts);
    observer.observe(row);
    for (const child of row.children) observer.observe(child);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
