"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import styles from "./ColorRibbon.module.css";
import FluidGradient from "./FluidGradient";

type Props = {
  variant?: "transition" | "accent" | "stage";
  tone?: "spectrum" | "cool" | "warm";
};

export default function ColorRibbon({ variant = "transition", tone = "spectrum" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [allowed, setAllowed] = useState(false);
  const [paused, setPaused] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const preference = () => setAllowed(!media.matches && !connection?.saveData);
    const visibility = () => setPageVisible(!document.hidden);
    preference();
    visibility();
    media.addEventListener("change", preference);
    document.addEventListener("visibilitychange", visibility);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (ref.current) observer.observe(ref.current);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", preference);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  const active = allowed && visible && pageVisible && !paused;
  return (
    <div ref={ref} className={`${styles.ribbon} ${styles[variant]} ${styles[tone]}`} data-color-ribbon={variant} data-motion={active ? "running" : "paused"}>
      <div className={styles.plane} aria-hidden="true">
        <div className={styles.colour} />
        <div className={styles.light} />
        <FluidGradient active={active} tone={tone} finite={variant !== "transition"} />
        <div className={styles.edge} />
      </div>
      {variant === "transition" && allowed ? (
        <button type="button" className={styles.control} onClick={() => setPaused(value => !value)} aria-label={paused ? "Play colour motion" : "Pause colour motion"} title={paused ? "Play colour motion" : "Pause colour motion"}>
          {paused ? <Play size={16} aria-hidden /> : <Pause size={16} aria-hidden />}
        </button>
      ) : null}
    </div>
  );
}
