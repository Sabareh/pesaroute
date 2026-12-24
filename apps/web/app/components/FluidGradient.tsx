"use client";

import { useEffect, useRef, useState } from "react";
import { createGLVisual } from "../../../../shared/graphics/glRenderer";
import { probeFrame } from "./graphicsDiagnostics";

type Props = {
  active: boolean;
  tone?: "spectrum" | "cool" | "warm";
  finite?: boolean;
};

export default function FluidGradient({
  active,
  tone = "spectrum",
  finite = false,
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [near, setNear] = useState(false);
  const [ready, setReady] = useState(false);
  const driver = useRef<{ setActive: (active: boolean) => void } | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: "160px" },
    );
    if (canvas.current) observer.observe(canvas.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = canvas.current;
    if (!element || !near) return;
    const gl = element.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: "low-power",
    });
    if (!gl) return;
    let scene: ReturnType<typeof createGLVisual>;
    try {
      scene = createGLVisual(gl, "fluid");
    } catch {
      return;
    }
    let frame = 0,
      time = 0,
      previous = 0,
      running = false,
      disposed = false,
      probeCount = 0;
    const render = () => {
      scene.render(
        time,
        element.width,
        element.height,
        tone === "cool" ? 1 : tone === "warm" ? 2 : 0,
      );
      if (
        process.env.NODE_ENV !== "production" &&
        (probeCount === 0 || (probeCount === 1 && time > 1))
      ) {
        probeFrame(gl, element);
        probeCount++;
      }
    };
    const tick = (now: number) => {
      if (!running || disposed) return;
      if (previous) time += Math.min((now - previous) / 1000, 0.05);
      previous = now;
      render();
      if (finite && time >= 0.9) {
        running = false;
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    driver.current = {
      setActive(value) {
        cancelAnimationFrame(frame);
        running = value && !(finite && time >= 0.9);
        previous = 0;
        if (running) frame = requestAnimationFrame(tick);
      },
    };
    const resize = () => {
      const bounds = element.getBoundingClientRect();
      const dpr = Math.min(
        devicePixelRatio || 1,
        2,
        Math.sqrt(1800000 / Math.max(1, bounds.width * bounds.height)),
      );
      element.width = Math.max(1, Math.round(bounds.width * dpr));
      element.height = Math.max(1, Math.round(bounds.height * dpr));
      render();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();
    setReady(true);
    const lost = (event: Event) => {
      event.preventDefault();
      running = false;
      cancelAnimationFrame(frame);
      setReady(false);
    };
    element.addEventListener("webglcontextlost", lost);
    return () => {
      disposed = true;
      driver.current = null;
      cancelAnimationFrame(frame);
      observer.disconnect();
      element.removeEventListener("webglcontextlost", lost);
      scene.dispose();
    };
  }, [finite, near, tone]);

  useEffect(() => {
    driver.current?.setActive(active && ready);
  }, [active, ready]);
  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      data-fluid-gradient
      data-scene-status={ready ? "ready" : "fallback"}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        opacity: ready ? 1 : 0,
      }}
    />
  );
}
