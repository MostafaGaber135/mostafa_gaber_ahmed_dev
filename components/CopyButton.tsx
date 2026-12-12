"use client";

import { useState } from "react";

export default function CopyButton({ text, label = "Copy email" }: { text: string; label?: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
    } catch {
      setState("failed");
    }
    setTimeout(() => setState("idle"), 2000);
  };

  return (
    <button type="button" className="btn primary" onClick={copy} aria-live="polite">
      {state === "done" ? "Copied ✓" : state === "failed" ? "Select & copy above" : label}
    </button>
  );
}
