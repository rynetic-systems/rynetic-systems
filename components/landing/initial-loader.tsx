"use client";

import { useEffect, useRef, useState } from "react";

type Phase = "logo" | "name" | "moving" | "done";

export function InitialLoader() {
  const [phase, setPhase] = useState<Phase>("logo");
  const [scales, setScales] = useState({ logo: 2.5, name: 2.1 });
  const [flightStyle, setFlightStyle] = useState<{
    dx: number;
    dy: number;
    scale: number;
  } | null>(null);
  const lockupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const vw = window.innerWidth;
    if (vw < 640) {
      const mobileNameScale = Math.max(0.85, Math.min(1.45, (vw - 48) / 204));
      setScales({ logo: 1.8, name: mobileNameScale });
    }

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      window.dispatchEvent(new Event("rynetic:intro-done"));
      setPhase("done");
      return;
    }

    const nameTimer = setTimeout(() => {
      setPhase("name");
    }, 550);

    const moveTimer = setTimeout(() => {
      const target = document.getElementById("navbar-brand-target");
      const lockup = lockupRef.current;

      if (target && lockup) {
        const targetRect = target.getBoundingClientRect();
        const lockupRect = lockup.getBoundingClientRect();

        // lockupRect is currently rendered at scale(1.35) around its center;
        // compute unscaled center-to-center delta and target scale
        const baseWidth = lockup.offsetWidth;
        const targetScale = baseWidth > 0 ? targetRect.width / baseWidth : 1;

        const targetCenterX = targetRect.left + targetRect.width / 2;
        const targetCenterY = targetRect.top + targetRect.height / 2;
        const lockupCenterX = lockupRect.left + lockupRect.width / 2;
        const lockupCenterY = lockupRect.top + lockupRect.height / 2;

        setFlightStyle({
          dx: targetCenterX - lockupCenterX,
          dy: targetCenterY - lockupCenterY,
          scale: targetScale,
        });
      }

      setPhase("moving");
    }, 1400);

    const doneTimer = setTimeout(() => {
      window.dispatchEvent(new Event("rynetic:intro-done"));
      setPhase("done");
    }, 2150);

    return () => {
      clearTimeout(nameTimer);
      clearTimeout(moveTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") return null;

  let transform = `translate3d(41.5%, 0, 0) scale(${scales.logo})`;
  let clipPath = "inset(0 83.2% 0 0)";

  if (phase === "name") {
    transform = `translate3d(0, 0, 0) scale(${scales.name})`;
    clipPath = "inset(0 0% 0 0)";
  } else if (phase === "moving") {
    clipPath = "inset(0 0% 0 0)";
    if (flightStyle) {
      transform = `translate3d(${flightStyle.dx}px, ${flightStyle.dy}px, 0) scale(${flightStyle.scale})`;
    } else {
      transform = "translate3d(0, -40vh, 0) scale(1)";
    }
  }

  return (
    <div
      aria-label="Loading Rynetic Systems"
      className="fixed inset-0 z-[100] pointer-events-none flex items-center justify-center"
    >
      {/* Backdrop that fades out as the logo flies into the navbar */}
      <div
        className={`absolute inset-0 bg-background transition-opacity duration-600 ease-out ${
          phase === "moving" ? "opacity-0" : "opacity-100"
        }`}
      />

      {/* Exact {logo - Rynetic Systems} lockup */}
      <div
        ref={lockupRef}
        className="relative z-10 will-change-transform"
        style={{
          width: 204,
          transform,
          clipPath,
          transition:
            phase === "moving"
              ? "transform 700ms cubic-bezier(0.22, 1, 0.36, 1), clip-path 500ms ease-out"
              : "transform 650ms cubic-bezier(0.22, 1, 0.36, 1), clip-path 700ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        <img
          src="/ry/logos/header-light.svg"
          alt="Rynetic Systems"
          width={204}
          style={{ height: "auto", width: "100%", display: "block" }}
        />
      </div>
    </div>
  );
}
