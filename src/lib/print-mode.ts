"use client";

import { useEffect, useSyncExternalStore } from "react";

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

type Listener = () => void;
const listeners = new Set<Listener>();
let observer: MutationObserver | null = null;

function subscribe(listener: Listener) {
  if (listeners.size === 0) {
    observer = new MutationObserver(() => {
      for (const l of listeners) l();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: [PRINT_MODE_ATTRIBUTE],
    });
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      observer?.disconnect();
      observer = null;
    }
  };
}

function getSnapshot(): boolean {
  return document.documentElement.hasAttribute(PRINT_MODE_ATTRIBUTE);
}

function getServerSnapshot(): boolean {
  return false;
}

export function usePrintMode(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
