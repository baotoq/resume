"use client";

import { useEffect } from "react";

export const PRINT_MODE_ATTRIBUTE = "data-print";

function enterPrintMode() {
  document.documentElement.setAttribute(PRINT_MODE_ATTRIBUTE, "");
}

function exitPrintMode() {
  document.documentElement.removeAttribute(PRINT_MODE_ATTRIBUTE);
}

export function PrintModeListener() {
  useEffect(() => {
    window.addEventListener("beforeprint", enterPrintMode);
    window.addEventListener("afterprint", exitPrintMode);
    return () => {
      window.removeEventListener("beforeprint", enterPrintMode);
      window.removeEventListener("afterprint", exitPrintMode);
    };
  }, []);

  return null;
}
