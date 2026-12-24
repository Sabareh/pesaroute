"use client";

import { ArrowRight, CalendarDays, Pause, Play, ReceiptText, SkipForward } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { conceptNumbers, type ConceptKind } from "../lib/editorial";
import styles from "./Editorial.module.css";
import MotionTrack from "./MotionTrack";

const copy = {
  return: { title: "What do you actually keep?", label: "Illustrative annual costs (KES)", max: 1000, step: 50, initial: 250, captions: ["On KES 10,000, a 10% illustrative gross annual return is KES 1,000.", "Your stated costs are deducted from that gross return.", "What remains is your return after these costs. Tax is excluded from this example."], labels: ["Gross return", "Costs", "Return after costs"] },
  access: { title: "Will your money be ready?", label: "Day you need the money", max: 120, step: 1, initial: 60, captions: ["Imagine a 91-day holding period.", "Place your need date on the same timeline.", "An earlier need date leaves an access gap. Actual withdrawal terms must be checked."], labels: ["Example maturity", "Your need date", "Days before maturity"] },
  buffer: { title: "Give your buffer a job.", label: "Unexpected expense (KES)", max: 60000, step: 5000, initial: 20000, captions: ["You have KES 60,000 set aside for emergencies.", "An unexpected expense uses part of that buffer.", "The amount left is still available. No investment growth is assumed."], labels: ["Starting buffer", "Expense", "Buffer remaining"] }
} as const;

export default function ConceptDemo({ kind = "return", compact = false }: { kind?: ConceptKind; compact?: boolean }) {
  const config = copy[kind];
  const [values, setValues] = useState({ return: 250, access: 60, buffer: 20000 });
  const [stage, setStage] = useState(2);
  const [playing, setPlaying] = useState(false);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const started = useRef(false);
  const id = useId();
  const root = useRef<HTMLElement>(null);
  const value = values[kind];
  const numbers = conceptNumbers(kind, value);
  const format = (amount: number) => kind === "access" ? `${amount} days` : `KES ${amount.toLocaleString("en-KE")}`;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setStage((current) => Math.min(2, current + 1)), 1400);
    const pause = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener("visibilitychange", pause);
    return () => { window.clearInterval(timer); document.removeEventListener("visibilitychange", pause); };
  }, [playing]);
  useEffect(() => { if (stage === 2) setPlaying(false); }, [stage]);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const allowed = () => !media.matches && !connection?.saveData;
    const preference = () => { setMotionAllowed(allowed()); if (!allowed()) { setPlaying(false); setStage(2); } };
    preference();
    media.addEventListener("change", preference);
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) { setPlaying(false); return; }
      if (allowed() && !started.current && !document.hidden) {
        started.current = true;
        setStage(0);
        setPlaying(true);
      }
    }, { threshold: .45 });
    if (root.current) observer.observe(root.current);
    return () => { observer.disconnect(); media.removeEventListener("change", preference); };
  }, []);

  function selectStage(next: number) { started.current = true; setStage(next); setPlaying(false); }

  return <section ref={root} className={`${styles.demo} ${compact ? styles.compact : ""}`} aria-label={config.title} data-concept={kind} data-stage={stage} data-playing={playing}>
    <div className={styles.demoHeading}><h3>{config.title}</h3><div className={styles.playControls}>
      {motionAllowed ? <button type="button" onClick={() => { started.current = true; if (!playing && stage === 2) setStage(0); setPlaying(!playing); }} aria-label={playing ? "Pause explanation" : "Play explanation"} title={playing ? "Pause explanation" : "Play explanation"}>{playing ? <Pause size={17} /> : <Play size={17} />}</button> : null}
      <button type="button" onClick={() => selectStage(2)} aria-label="Show complete explanation" title="Show complete explanation"><SkipForward size={17} /></button>
    </div></div>
    <p className={styles.exampleNote}>Illustrative example, not a product quote.</p>
    <p className={`${styles.exampleNote} ${styles.assumptions}`}>{kind === "return" ? "KES 10,000 starting amount; 10% gross annual return assumption. Tax excluded." : kind === "buffer" ? "KES 60,000 starting buffer. No investment growth is assumed." : "91-day example holding period. Actual withdrawal terms must be checked."}</p>
    <div className={styles.statement} key={kind}>
      <div className={styles.statementHeader}>{kind === "access" ? <CalendarDays size={16} aria-hidden /> : <ReceiptText size={16} aria-hidden />}<span>{kind === "access" ? "Access timeline" : "Example breakdown"}</span><span>{kind === "access" ? "120 days" : "KES"}</span></div>
      <div className={styles.diagram} aria-hidden="true">
        {kind === "access" ? <div className={styles.timeline}>
          <span className={styles.accessGap} style={{ transform: `translateX(${Math.min(value, 91) / 120 * 100}%) scaleX(${Math.max(0, 91 - value) / 120})` }} />
          <span className={styles.maturity} style={{ left: `${91 / 120 * 100}%` }}><span>Day 91</span></span>
          <span className={styles.needDate} style={{ left: `${value / 120 * 100}%` }}><span>Day {value}</span></span>
          <div className={styles.axis}><span>0</span><span>30</span><span>60</span><span>90</span><span>120 days</span></div>
        </div> : <div className={styles.waterfall}>
          {[numbers.start, numbers.used, numbers.left].map((amount, index) => <div className={styles.chartColumn} key={config.labels[index]} data-focused={stage === index}>
            <span className={styles.chartAmount}>{amount.toLocaleString("en-KE")}</span>
            <div className={styles.chartTrack}><span style={{ transform: `scaleY(${amount / numbers.total})` }} /></div>
            <span className={styles.chartLabel}>{config.labels[index]}</span>
          </div>)}
        </div>}
      </div>
      <div className={styles.calculationLine} aria-hidden="true"><span>{kind === "access" ? `Day ${value}` : numbers.start.toLocaleString("en-KE")}</span><span>{kind === "access" ? <ArrowRight size={15} /> : "minus"}</span><span>{kind === "access" ? "Day 91" : numbers.used.toLocaleString("en-KE")}</span><ArrowRight size={15} /><strong>{kind === "access" ? `${numbers.left} day gap` : numbers.left.toLocaleString("en-KE")}</strong></div>
    </div>
    <dl className="sr-only">{[numbers.start, numbers.used, numbers.left].map((amount, index) => <div key={config.labels[index]}><dt>{config.labels[index]}</dt><dd>{format(amount)}</dd></div>)}</dl>
    <label htmlFor={id} className={styles.rangeLabel}>{config.label}<strong>{kind === "access" ? `Day ${value}` : format(value)}</strong></label>
    <input id={id} type="range" min={0} max={config.max} step={config.step} value={value} onChange={(event) => { setValues({ ...values, [kind]: Number(event.target.value) }); selectStage(2); }} className={styles.range} />
    <MotionTrack value={stage}><div className={styles.steps} role="group" aria-label="Explanation step">{config.captions.map((caption, index) => <button type="button" key={caption} aria-label={`Step ${index + 1}: ${caption}`} aria-pressed={stage === index} onClick={() => selectStage(index)}>{index + 1}<span>{config.labels[index]}</span></button>)}</div></MotionTrack>
    <p className={styles.stepCaption} aria-live={playing ? "off" : "polite"}><span key={`${kind}-${stage}`}>{config.captions[stage]}</span></p>
    {kind === "access" && value < 91 ? <p className={styles.caution}>You need the money {91 - value} days before this example matures.</p> : null}
  </section>;
}
