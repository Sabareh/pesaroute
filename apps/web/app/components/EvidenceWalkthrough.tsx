"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, FileText, Search } from "lucide-react";
import styles from "./EvidenceWalkthrough.module.css";

const FIELDS = [
  { label: "Source", value: "Example provider document", title: "Start with the source, not the styling.", body: "Check who issued the document and find it independently. A logo, signature, or professional layout does not establish authenticity.", next: "Find the original publication." },
  { label: "Figure date", value: "Date not supplied", title: "A figure without a date leaves a gap.", body: "You need to know when a figure applied and whether the terms have changed. A recently updated page can still contain an older figure.", next: "Request the date and current terms." },
  { label: "Withdrawal terms", value: "Not supplied in this sample", title: "Missing is not the same as unrestricted.", body: "Look for the notice period, processing time, fees, and conditions. Do not infer instant access from the absence of a restriction.", next: "Obtain the withdrawal policy." }
];

export default function EvidenceWalkthrough() {
  const [selected, setSelected] = useState(0);
  const root = useRef<HTMLElement>(null);
  const [connector, setConnector] = useState({ path: "M0 160 H80", height: 320 });
  const field = FIELDS[selected];
  useEffect(() => {
    const section = root.current;
    if (!section) return;
    const measure = () => {
      const trace = section.querySelector('[data-evidence-trace]')?.getBoundingClientRect();
      const from = section.querySelector('[data-active="true"] dd')?.getBoundingClientRect();
      const to = section.querySelector('h3')?.getBoundingClientRect();
      if (!trace || !from || !to) return;
      const start = from.top + from.height / 2 - trace.top;
      const end = to.top + to.height / 2 - trace.top;
      setConnector({ path: `M0 ${start} C40 ${start} 40 ${end} 80 ${end}`, height: trace.height });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(section);
    return () => observer.disconnect();
  }, [selected]);
  return <section ref={root} className={styles.section} aria-label="Worked evidence example" data-evidence-step={selected}>
    <div className={styles.document}>
      <div className={styles.docHeader}><FileText size={20} aria-hidden /><span>Product information</span><span>Sample</span></div>
      <p className={styles.disclosure}>Fictional teaching document. Not a provider fact sheet.</p>
      <dl>{FIELDS.map((item, index) => <div key={item.label} data-active={selected === index}>
        <dt><button type="button" aria-pressed={selected === index} onClick={() => setSelected(index)}><Search size={15} aria-hidden />{item.label}<ArrowRight size={15} aria-hidden /></button></dt>
        <dd className={selected === index ? styles.selected : ""}><span>{item.value}</span></dd>
      </div>)}</dl>
    </div>
    <div className={styles.trace} aria-hidden="true" data-evidence-trace>
      <svg viewBox={`0 0 80 ${connector.height}`} preserveAspectRatio="none"><path className={styles.traceBase} d={connector.path} /><path key={selected} className={styles.traceSignal} pathLength="1" d={connector.path} /></svg>
    </div>
    <div className={styles.explanation}>
      <div className={styles.readingControls}><span>Reading the evidence <strong>{selected + 1} / {FIELDS.length}</strong></span><div><button type="button" aria-label="Previous evidence field" title="Previous field" disabled={selected === 0} onClick={() => setSelected(value => value - 1)}><ArrowLeft size={17} aria-hidden /></button><button type="button" aria-label="Next evidence field" title="Next field" disabled={selected === FIELDS.length - 1} onClick={() => setSelected(value => value + 1)}><ArrowRight size={17} aria-hidden /></button></div></div>
      <div key={selected} className={styles.reading} aria-live="polite">
      <h3>{field.title}</h3>
      <p>{field.body}</p>
      <div className={styles.next}><span>Next question</span><strong>{field.next}</strong></div>
      </div>
      <p className={styles.note}>These are reading examples, not checks completed on your selected products.</p>
    </div>
  </section>;
}
