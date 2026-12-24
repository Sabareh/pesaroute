"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./MotionTrack.module.css";

/** Keeps one selection marker travelling between existing, keyboard-accessible controls. */
export default function MotionTrack({ children, value, className = "" }: { children: ReactNode; value: string | number; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const container = root.current;
    const line = marker.current;
    if (!container || !line) return;
    const update = () => {
      const selected = container.querySelector<HTMLElement>('[aria-selected="true"], [aria-pressed="true"]');
      if (!selected) { line.style.opacity = "0"; return; }
      const parent = container.getBoundingClientRect();
      const target = selected.getBoundingClientRect();
      line.style.transform = `translateX(${target.left - parent.left + container.scrollLeft}px) scaleX(${target.width})`;
      line.style.opacity = "1";
      container.dataset.positioned = "true";
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(container);
    container.querySelectorAll('button, [role="tablist"]').forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, [value]);

  return <div ref={root} className={`${styles.track} ${className}`} data-motion-track>
    {children}
    <span ref={marker} className={styles.marker} aria-hidden="true" />
  </div>;
}
