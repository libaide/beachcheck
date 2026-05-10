"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";

type ShareBeachButtonProps = {
  beachName: string;
  status: string;
};

export function ShareBeachButton({ beachName, status }: ShareBeachButtonProps) {
  const [copied, setCopied] = useState(false);

  async function shareBeach() {
    const url = window.location.href;
    const text = `${beachName} is ${status} on BeachCheck La Ceiba.`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: `${beachName} | BeachCheck`,
          text,
          url,
        });
        return;
      }

      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      className="inline-flex h-11 items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.06] px-3 text-sm font-bold text-cyan-100 transition hover:bg-white/10 active:scale-[0.98]"
      type="button"
      onClick={shareBeach}
    >
      {copied ? <Check size={17} /> : <Share2 size={17} />}
      {copied ? "Copied" : "Share beach"}
    </button>
  );
}
