"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Pause, Play, RotateCcw, SkipForward } from "lucide-react";
import { allocationExample, TILE_VALUE } from "../lib/moneyScene";
import type { createMoneySculpture } from "./MoneySculptureScene";
import styles from "./MoneySculpture.module.css";
import ColorRibbon from "./ColorRibbon";

const money = (value: number) => `KES ${value.toLocaleString("en-KE")}`;
const labels = ["Available buffer", "Longer-term goal", "Expense paid"];
const colors = ["#10ada5", "#6552e7", "#f08069"];
const stepLabels = ["Starting amount", "Set money aside", "Meet an expense"];

export default function MoneySculpture() {
  const id = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<ReturnType<typeof createMoneySculpture> | null>(null);
  const [buffer, setBuffer] = useState(20000);
  const [expense, setExpense] = useState(10000);
  const [stage, setStage] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [motion, setMotion] = useState(false);
  const [load, setLoad] = useState(false);
  const [saveData, setSaveData] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");
  const model = useMemo(() => allocationExample(buffer, expense, stage), [buffer, expense, stage]);
  const current = useRef({ model, motion });
  useEffect(() => { current.current = { model, motion }; }, [model, motion]);

  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const change = () => { setMotion(!preference.matches); setPlaying(false); };
    change();
    preference.addEventListener("change", change);
    const dataSaving = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
    setSaveData(dataSaving);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !dataSaving) setLoad(true);
      if (!entry.isIntersecting) setPlaying(false);
    }, { rootMargin: "180px" });
    if (sectionRef.current) observer.observe(sectionRef.current);
    const visibility = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", change);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  useEffect(() => {
    if (!load || !hostRef.current) return;
    let cancelled = false;
    const host = hostRef.current;
    import("./MoneySculptureScene").then(({ createMoneySculpture }) => {
      if (cancelled) return;
      try {
        sceneRef.current = createMoneySculpture(host, {
          ...current.current,
          onError: () => {
            setStatus("fallback");
            setPlaying(false);
            sceneRef.current?.dispose();
            sceneRef.current = null;
          }
        });
        setStatus("ready");
      } catch {
        host.replaceChildren();
        setStatus("fallback");
      }
    }).catch(() => { if (!cancelled) setStatus("fallback"); });
    return () => { cancelled = true; sceneRef.current?.dispose(); sceneRef.current = null; };
  }, [load]);

  useEffect(() => { sceneRef.current?.update(model); }, [model]);
  useEffect(() => { sceneRef.current?.setPaused(false); sceneRef.current?.setMotion(motion); }, [motion]);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (stage >= 2) setPlaying(false);
      else setStage(value => value + 1);
    }, 2600);
    return () => window.clearTimeout(timer);
  }, [playing, stage]);

  const values = [model.buffer, model.goal, model.paid];
  function chooseStage(value: number) { setPlaying(false); setStage(value); }

  return <section ref={sectionRef} id="money-in-3d" aria-labelledby={`${id}-title`} className={styles.section} data-money-sculpture>
    <div className={styles.inner}>
      <div className={styles.heading}>
        <div>
          <h2 id={`${id}-title`}>See what your buffer protects.</h2>
          <p>Give an illustrative KES 50,000 two different jobs. See what an unexpected expense leaves available, and what stays set aside for later.</p>
        </div>
        <div className={styles.actions}>
          <button type="button" disabled={!motion} onClick={() => {
            if (playing) { setPlaying(false); sceneRef.current?.setPaused(true); return; }
            sceneRef.current?.setPaused(false);
            if (stage >= 2) setStage(0);
            setPlaying(true);
          }} aria-label={playing ? "Pause money sequence" : "Play money sequence"} title={motion ? "Play or pause the example" : "Animation is off; choose a step below"}>
            {playing ? <Pause size={16} /> : <Play size={16} />} {playing ? "Pause" : "Play example"}
          </button>
          <button type="button" title="Show completed example" aria-label="Show completed example" onClick={() => chooseStage(2)}><SkipForward size={18} /></button>
        </div>
      </div>
      <div className={styles.scene}>
        <ColorRibbon variant="stage" tone="warm" />
        {status !== "ready" && <div className={styles.fallback} aria-hidden="true">
          {values.map((value, column) => <div key={column} style={{ "--tile": colors[column] } as CSSProperties}>
            {Array.from({ length: value / TILE_VALUE }, (_, index) => <span key={index} />)}
          </div>)}
        </div>}
        <div ref={hostRef} className={styles.canvas} data-scene-status={status} />
        {saveData && !load && <button className={styles.enable} type="button" onClick={() => setLoad(true)}>Load 3D view</button>}
        <div className={styles.viewControls} aria-label="3D viewpoint">
          <button type="button" disabled={status !== "ready"} aria-label="Rotate view left" title="Rotate view left" onClick={() => sceneRef.current?.rotate(-1)}><ArrowLeft size={16} /></button>
          <button type="button" disabled={status !== "ready"} aria-label="Reset viewpoint" title="Reset viewpoint" onClick={() => sceneRef.current?.rotate(0)}><RotateCcw size={16} /></button>
          <button type="button" disabled={status !== "ready"} aria-label="Rotate view right" title="Rotate view right" onClick={() => sceneRef.current?.rotate(1)}><ArrowRight size={16} /></button>
        </div>
      </div>
      <dl className={styles.figures}>
        {values.map((value, index) => <div key={index}>
          <dt><span aria-hidden className={styles.swatch} style={{ "--tile": colors[index] } as CSSProperties} />{stage === 0 && index === 1 ? "Unallocated amount" : labels[index]}</dt>
          <dd>{money(value)}</dd>
        </div>)}
      </dl>
      <div className={styles.controls}>
        <div className={styles.field}>
          <label htmlFor={`${id}-buffer`}>Buffer set aside <output>{money(buffer)}</output></label>
          <input id={`${id}-buffer`} type="range" min="0" max="50000" step="2500" value={buffer} aria-valuetext={money(buffer)} onChange={event => { setBuffer(Number(event.target.value)); setPlaying(false); if (stage === 0) setStage(1); }} />
        </div>
        <div className={styles.field}>
          <label htmlFor={`${id}-expense`}>Unexpected expense <output>{money(expense)}</output></label>
          <input id={`${id}-expense`} type="range" min="0" max="50000" step="2500" value={expense} aria-valuetext={money(expense)} onChange={event => { setExpense(Number(event.target.value)); chooseStage(2); }} />
        </div>
      </div>
      <div className={styles.steps} aria-label="Example steps">
        {stepLabels.map((label, index) => <button key={label} type="button" aria-pressed={stage === index} onClick={() => chooseStage(index)}>{label}</button>)}
      </div>
      <div className={styles.caption}>
        <div aria-live="polite">
          <p className={model.shortfall ? styles.warning : undefined}>
            {stage === 0 ? "You begin with KES 50,000. Nothing has been allocated or spent."
              : stage === 1 ? `${money(buffer)} is reserved for access. ${money(model.goal)} remains allocated to your longer-term goal.`
              : model.shortfall ? `The expense exceeds your buffer by ${money(model.shortfall)}. That shortfall is still unpaid; your longer-term allocation has not been used.`
              : `Your buffer covers ${money(model.paid)}. ${money(model.buffer)} remains available, with ${money(model.goal)} still allocated to your longer-term goal.`}
          </p>
          <small>Illustrative allocation, not a recommendation. Each tile represents KES 2,500. No returns, fees, or tax are modelled.</small>
          {status === "fallback" && <small>3D is unavailable in this browser. The amounts and example controls remain available.</small>}
        </div>
        <label className={styles.motion}><input type="checkbox" checked={motion} onChange={event => { setMotion(event.target.checked); setPlaying(false); }} />Animation</label>
      </div>
    </div>
  </section>;
}
