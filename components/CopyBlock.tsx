"use client";
import { useState } from "react";

export function CopyBlock({ label, text, lang }: { label: string; text: string; lang?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="copy-block" lang={lang}>
      <div className="copy-head">
        <strong>{label}</strong>
        <button
          type="button"
          className="btn secondary small-btn"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            } catch {}
          }}
        >
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <p>{text}</p>
    </div>
  );
}
