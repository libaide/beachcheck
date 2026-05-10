"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";

export function PullToRefresh() {
  const router = useRouter();
  const startY = useRef<number | null>(null);
  const distanceRef = useRef(0);
  const [distance, setDistance] = useState(0);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    function updateDistance(value: number) {
      distanceRef.current = value;
      setDistance(value);
    }

    function onTouchStart(event: TouchEvent) {
      if (window.scrollY === 0) {
        startY.current = event.touches[0]?.clientY ?? null;
      }
    }

    function onTouchMove(event: TouchEvent) {
      if (startY.current === null || window.scrollY > 0) {
        return;
      }

      const currentY = event.touches[0]?.clientY ?? startY.current;
      updateDistance(Math.max(0, Math.min(96, currentY - startY.current)));
    }

    function onTouchEnd() {
      if (distanceRef.current > 72) {
        startTransition(() => router.refresh());
      }

      startY.current = null;
      updateDistance(0);
    }

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    window.addEventListener("touchend", onTouchEnd);

    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [router]);

  if (distance < 12 && !isPending) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed left-1/2 top-[calc(0.75rem+env(safe-area-inset-top))] z-50 -translate-x-1/2">
      <div className="flex items-center gap-2 rounded-full border border-white/10 bg-slate-950/90 px-4 py-2 text-xs font-bold text-cyan-100 shadow-xl backdrop-blur">
        <RefreshCw
          className={isPending ? "animate-spin" : ""}
          size={15}
          style={{ transform: isPending ? undefined : `rotate(${distance * 2}deg)` }}
        />
        {isPending ? "Refreshing" : distance > 72 ? "Release to refresh" : "Pull to refresh"}
      </div>
    </div>
  );
}
