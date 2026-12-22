"use client";

import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { createParticleGlobe } from "./ParticleGlobeScene";
import styles from "./ParticleGlobe.module.css";

export default function ParticleGlobe() {
  const host = useRef<HTMLDivElement>(null);
  const scene = useRef<ReturnType<typeof createParticleGlobe> | null>(null);
  const [near, setNear] = useState(false),
    [visible, setVisible] = useState(false),
    [foreground, setForeground] = useState(true);
  const [permitted, setPermitted] = useState(false),
    [optedIn, setOptedIn] = useState(false),
    [paused, setPaused] = useState(false);
  const [status, setStatus] = useState<
    "poster" | "loading" | "ready" | "unavailable"
  >("poster");
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const preference = () => {
      setPermitted(
        !media.matches &&
          !(navigator as Navigator & { connection?: { saveData?: boolean } })
            .connection?.saveData,
      );
      setOptedIn(false);
    };
    const visibility = () => setForeground(!document.hidden);
    preference();
    visibility();
    media.addEventListener("change", preference);
    document.addEventListener("visibilitychange", visibility);
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    const loader = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setNear(true);
      },
      { rootMargin: "160px" },
    );
    if (host.current) {
      observer.observe(host.current);
      loader.observe(host.current);
    }
    return () => {
      observer.disconnect();
      loader.disconnect();
      media.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);
  const enabled = near && (permitted || optedIn);
  useEffect(() => {
    if (!enabled || !host.current) return;
    let disposed = false;
    const target = host.current;
    setStatus("loading");
    const lost = (event: Event) => {
      event.preventDefault();
      setStatus("unavailable");
    };
    void import("./ParticleGlobeScene")
      .then(({ createParticleGlobe }) => {
        if (disposed) return;
        scene.current = createParticleGlobe(target);
        scene.current.canvas.addEventListener("webglcontextlost", lost);
        setStatus("ready");
      })
      .catch(() => {
        if (!disposed) setStatus("unavailable");
      });
    return () => {
      disposed = true;
      scene.current?.canvas.removeEventListener("webglcontextlost", lost);
      scene.current?.dispose();
      scene.current = null;
      setStatus("poster");
    };
  }, [enabled]);
  const running =
    enabled && visible && foreground && !paused && status === "ready";
  useEffect(() => {
    if (!running) return;
    let frame = 0,
      previous = 0;
    const tick = (now: number) => {
      scene.current?.render(
        previous ? Math.min((now - previous) / 1000, 0.05) : 0,
      );
      previous = now;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [running]);
  const toggle = () => {
    if (!enabled) {
      setOptedIn(true);
      setPaused(false);
    } else setPaused((value) => !value);
  };
  return (
    <figure
      className={styles.figure}
      aria-label="Rotating globe showing geographic landmasses, not investment availability"
    >
      <div
        className={styles.viewport}
        data-scene-status={status}
        data-globe-motion={running ? "running" : "paused"}
      >
        <Image
          src="/editorial/globe-land.webp"
          alt="Dotted map of Earth with Africa facing forward"
          fill
          sizes="(max-width: 700px) 100vw, 700px"
          className={styles.poster}
          style={{ opacity: status === "ready" ? 0 : 1 }}
        />
        <div ref={host} className={styles.canvas} />
      </div>
      <div className={styles.controls}>
        <span>Geographic illustration</span>
        <div>
          <button
            type="button"
            title="Rotate globe left"
            aria-label="Rotate globe left"
            disabled={status !== "ready"}
            onClick={() => {
              setPaused(true);
              scene.current?.rotate(-0.35);
            }}
          >
            <ArrowLeft size={17} aria-hidden />
          </button>
          <button
            type="button"
            title={running ? "Pause globe" : "Play globe"}
            aria-label={running ? "Pause globe" : "Play globe"}
            disabled={status === "unavailable" || status === "loading"}
            onClick={toggle}
          >
            {running ? (
              <Pause size={17} aria-hidden />
            ) : (
              <Play size={17} aria-hidden />
            )}
          </button>
          <button
            type="button"
            title="Rotate globe right"
            aria-label="Rotate globe right"
            disabled={status !== "ready"}
            onClick={() => {
              setPaused(true);
              scene.current?.rotate(0.35);
            }}
          >
            <ArrowRight size={17} aria-hidden />
          </button>
          <button
            type="button"
            title="Reset globe to Africa"
            aria-label="Reset globe to Africa"
            disabled={status !== "ready"}
            onClick={() => {
              setPaused(true);
              scene.current?.reset();
            }}
          >
            <RotateCcw size={17} aria-hidden />
          </button>
        </div>
      </div>
      {status === "unavailable" ? (
        <figcaption className={styles.fallback}>
          Showing the static map. 3D is unavailable in this browser.
        </figcaption>
      ) : null}
    </figure>
  );
}
