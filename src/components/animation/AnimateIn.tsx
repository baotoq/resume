"use client";

import { domAnimation, LazyMotion, MotionConfig, m } from "framer-motion";
import type { ReactNode } from "react";
import { usePrintMode } from "@/lib/print-mode";

interface AnimateInProps {
  children: ReactNode;
  delay?: number;
}

export function AnimateIn({ children, delay = 0 }: AnimateInProps) {
  const isPrint = usePrintMode();

  if (isPrint) {
    return <div suppressHydrationWarning>{children}</div>;
  }

  return (
    <LazyMotion features={domAnimation}>
      <MotionConfig reducedMotion="user">
        <m.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1], delay }}
        >
          {children}
        </m.div>
      </MotionConfig>
    </LazyMotion>
  );
}
