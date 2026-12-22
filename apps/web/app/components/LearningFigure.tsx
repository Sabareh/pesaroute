"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, Box, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { visualStories, type VisualKind } from "../lib/learningVisuals";
import styles from "./LearningFigure.module.css";
import MotionTrack from "./MotionTrack";

export default function LearningFigure({ kind, compact = false }: { kind: VisualKind; compact?: boolean }) {
  const story = visualStories[kind];
  const host = useRef<HTMLDivElement>(null);
  const api = useRef<Awaited<ReturnType<typeof import("./LearningVisualScene")["createLearningRenderer"]>> | null>(null);
  const progress = useRef(0);
  const frame = useRef(0);
  const reduced = useRef(false);
  const visible = useRef(false);
  const angleRef = useRef(0);
  const [stage, setStage] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [requested, setRequested] = useState(false);
  const [needsOptIn, setNeedsOptIn] = useState(false);
  const [failed, setFailed] = useState(false);
  const [angle, setAngle] = useState(0);

  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    reduced.current = media.matches;
    const optIn = media.matches || Boolean(connection?.saveData);
    setNeedsOptIn(optIn);
    const onMotion = () => { reduced.current = media.matches; setPlaying(false); cancelAnimationFrame(frame.current); };
    media.addEventListener("change", onMotion);
    const observer = new IntersectionObserver(([entry]) => {
      visible.current = entry.isIntersecting;
      if (entry.isIntersecting && !optIn) setRequested(true);
      if (!entry.isIntersecting) { setPlaying(false); cancelAnimationFrame(frame.current); }
    }, { rootMargin: "100px" });
    if (host.current) observer.observe(host.current);
    const onVisibility = () => { if (document.hidden) { setPlaying(false); cancelAnimationFrame(frame.current); } };
    document.addEventListener("visibilitychange", onVisibility);
    return () => { observer.disconnect(); media.removeEventListener("change", onMotion); document.removeEventListener("visibilitychange", onVisibility); };
  }, []);

  useEffect(() => {
    if (!requested || !host.current) return;
    let active = true;
    let resize: ResizeObserver | undefined;
    const currentHost = host.current;
    function contextLost(event: Event) { event.preventDefault(); setFailed(true); setLoaded(false); setPlaying(false); }
    currentHost.addEventListener("webglcontextlost", contextLost, true);
    import("./LearningVisualScene").then(({ createLearningRenderer }) => {
      if (!active) return;
      try {
        api.current = createLearningRenderer(currentHost, kind, story.background);
        api.current.render(progress.current);
        resize = new ResizeObserver(() => api.current?.render(progress.current, angleRef.current));
        resize.observe(currentHost);
        setLoaded(true);
      } catch { setFailed(true); }
    }).catch(() => active && setFailed(true));
    return () => {
      active = false; cancelAnimationFrame(frame.current); resize?.disconnect();
      currentHost.removeEventListener("webglcontextlost", contextLost, true);
      api.current?.dispose(); api.current = null;
    };
  }, [requested, kind, story.background]);

  useEffect(() => {
    if (!loaded) return;
    const from = progress.current;
    const started = performance.now();
    function tick(time: number) {
      const t = reduced.current ? 1 : Math.min(1, (time - started) / 800);
      progress.current = from + (stage - from) * (1 - Math.pow(1 - t, 3));
      api.current?.render(progress.current, angleRef.current);
      if (t < 1) frame.current = requestAnimationFrame(tick);
    }
    frame.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame.current);
  }, [stage, loaded]);

  useEffect(() => { angleRef.current = angle; api.current?.render(progress.current, angle); }, [angle]);

  useEffect(() => {
    if (!playing || reduced.current) return;
    const timer = window.setInterval(() => {
      if (document.hidden || !visible.current) { setPlaying(false); return; }
      setStage(current => {
        if (current >= 2) { setPlaying(false); return current; }
        return current + 1;
      });
    }, 2400);
    return () => clearInterval(timer);
  }, [playing]);

  function selectStage(next: number) { setPlaying(false); setStage(next); }

  return <figure className={`${styles.figure} ${compact ? styles.compact : ""}`} data-learning-figure={kind}>
    <div className={styles.scene} style={{ backgroundColor: story.background }}>
      {!loaded || failed ? <Image src={`/editorial/sculptures/${kind}.webp`} alt={story.alt} fill className={styles.poster} sizes="(max-width: 700px) 90vw, 600px" /> : null}
      <div ref={host} className={styles.canvas} style={{ visibility: failed ? "hidden" : "visible" }} />
      {loaded && !failed ? <div className={styles.viewControls}>
        <button type="button" aria-label="Rotate illustration left" title="Rotate left" onClick={() => setAngle(value => value - .3)}><ArrowLeft size={16} aria-hidden /></button>
        <button type="button" aria-label="Reset illustration view" title="Reset view" onClick={() => setAngle(0)}><RotateCcw size={16} aria-hidden /></button>
        <button type="button" aria-label="Rotate illustration right" title="Rotate right" onClick={() => setAngle(value => value + .3)}><ArrowRight size={16} aria-hidden /></button>
      </div> : null}
      {needsOptIn && !requested && !failed ? <button className={styles.load} type="button" onClick={() => setRequested(true)}><Box size={16} aria-hidden /> Load 3D example</button> : null}
    </div>
    <figcaption>
      <div className={styles.titleRow}><h3>{story.title}</h3>
        {loaded && !failed && !reduced.current ? <button className={styles.play} type="button" title={playing ? "Pause explanation" : "Play explanation"} aria-label={playing ? "Pause explanation" : "Play explanation"} onClick={() => { if (playing) cancelAnimationFrame(frame.current); else setStage(0); setPlaying(value => !value); }}>{playing ? <Pause size={17} aria-hidden /> : <Play size={17} aria-hidden />}</button> : null}
      </div>
      <MotionTrack value={stage}><div className={styles.steps} aria-label="Explanation stages">{story.steps.map((label, index) => <button type="button" key={label} aria-pressed={stage === index} onClick={() => selectStage(index)}><span>{index + 1}</span>{label}</button>)}</div></MotionTrack>
      <p className={styles.caption} aria-live={playing ? "off" : "polite"}><span key={stage}>{story.captions[stage]}</span></p>
      <p className={styles.note}>Illustrative model. {failed ? "3D is unavailable; the explanation remains available." : "Not a product quote or an account balance."}</p>
    </figcaption>
  </figure>;
}
