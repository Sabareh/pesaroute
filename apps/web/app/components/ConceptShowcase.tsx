"use client";

import Link from "next/link";
import { ArrowRight, CalendarDays, ReceiptText, Wallet } from "lucide-react";
import { useState } from "react";
import type { ConceptKind } from "../lib/editorial";
import ConceptDemo from "./ConceptDemo";
import styles from "./Editorial.module.css";

const topics = [
  { kind: "return", title: "Look beyond the headline return", body: "Separate what is earned from what you keep.", Icon: ReceiptText },
  { kind: "access", title: "Put your dates on the same timeline", body: "See the gap between needing money and accessing it.", Icon: CalendarDays },
  { kind: "buffer", title: "Test an unexpected expense", body: "See what remains available when your buffer is used.", Icon: Wallet }
] as const;

export default function ConceptShowcase() {
  const [kind, setKind] = useState<ConceptKind>("return");
  return <section className={styles.showcase} aria-labelledby="concept-showcase-title">
    <div className={styles.showcaseCopy}>
      <h2 id="concept-showcase-title" className="pr-type-section">A return is only the beginning.</h2>
      <p>The amount you keep depends on the costs along the way. Try this example, then put your own assumptions to work.</p>
      <div className={styles.topicChoices} role="group" aria-label="Choose a worked example">
        {topics.map(({ kind: topic, title, body, Icon }) => <button key={topic} type="button" aria-pressed={kind === topic} aria-controls="concept-showcase-example" onClick={() => setKind(topic)}>
          <Icon size={20} aria-hidden /><span><strong>{title}</strong><span>{body}</span></span><ArrowRight size={17} aria-hidden />
        </button>)}
      </div>
      <Link href="/simulate#simulate" className={styles.showcaseLink}>Open the simulators <ArrowRight size={17} aria-hidden /></Link>
    </div>
    <div id="concept-showcase-example" className={styles.exampleStage}><ConceptDemo kind={kind} /></div>
  </section>;
}
