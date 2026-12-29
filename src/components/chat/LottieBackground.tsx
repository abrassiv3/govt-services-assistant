"use client";

import { useEffect, useState, ComponentProps } from "react";
import dynamic from "next/dynamic";
import { Lottie } from "lottie-react";
import { cn } from "@/lib/utils";

const LottieVid = dynamic<ComponentProps<typeof Lottie>>(
  () => import("lottie-react").then((mod) => mod.Lottie),
  { ssr: false },
);

interface LottieBackgroundProps {
  src?: string;
  className?: string;
}

export function LottieBackground({
  src = "/animations/bg.json",
  className,
}: LottieBackgroundProps) {
  const [animationData, setAnimationData] = useState<object | null>(null);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (prefersReducedMotion) return;

    let cancelled = false;

    fetch(src)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data) setAnimationData(data);
      })
      .catch(() => {
        // Silently fail so a missing animation never breaks the chat UI
      });

    return () => {
      cancelled = true;
    };
  }, [src]);

  if (!animationData) return null;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 z-0 overflow-hidden transition-opacity duration-500",
        className,
      )}
    >
      <LottieVid
        src={animationData}
        loop
        autoplay
        className="h-full w-full"
        style={{ width: "100%", height: "100%" }}
        rendererSettings={{ preserveAspectRatio: "xMidYMid slice" }}
        speed={0.5}
      />
    </div>
  );
}
