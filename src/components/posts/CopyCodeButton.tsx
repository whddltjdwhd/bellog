"use client";

import { useEffect, useRef, useState } from "react";

interface CopyCodeButtonProps {
  text: string;
}

type CopyStatus = "idle" | "copied" | "failed";

const STATUS_MS = 1600;
const LABELS: Record<CopyStatus, string> = {
  idle: "복사",
  copied: "복사했어요",
  failed: "복사하지 못했어요",
};

export default function CopyCodeButton({ text }: CopyCodeButtonProps) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const timerRef = useRef(0);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const showStatus = (nextStatus: CopyStatus) => {
    window.clearTimeout(timerRef.current);
    setStatus(nextStatus);
    timerRef.current = window.setTimeout(() => setStatus("idle"), STATUS_MS);
  };

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(text);
      showStatus("copied");
    } catch {
      showStatus("failed");
    }
  };

  return (
    <button type="button" onClick={copyText} className="copy-code-button">
      <span aria-live="polite">{LABELS[status]}</span>
    </button>
  );
}
