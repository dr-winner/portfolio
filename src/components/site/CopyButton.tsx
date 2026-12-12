"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Small copy affordance for build-time-highlighted code blocks (section 5.3).
 * Shows its state inline; nothing animates under reduced motion.
 */
export function CopyButton({ value }: { value: string }) {
  const [label, setLabel] = useState("Copy");
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setLabel("Copied");
      if (timer.current) window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setLabel("Copy"), 1600);
    } catch {
      setLabel("Select and copy manually");
    }
  }

  return (
    <button
      type="button"
      aria-live="polite"
      onClick={copy}
      className="inline-flex h-11 items-center rounded-[6px] border border-[var(--line)] px-3 font-mono text-[12px] text-[var(--fg-subtle)] transition-colors duration-[var(--dur-1)] hover:border-[var(--line-strong)] hover:text-[var(--fg)]"
    >
      {label}
    </button>
  );
}
