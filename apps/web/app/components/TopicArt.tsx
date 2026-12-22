import Image from "next/image";
import { editorialArt, editorialTopic, type EditorialTopic } from "../lib/editorial";
import { learningVisual, visualStories, type VisualKind } from "../lib/learningVisuals";

export default function TopicArt({ subject = "", topic, className = "", priority = false, contain = false, sizes = "(max-width: 640px) 90vw, (max-width: 1024px) 45vw, 480px" }: { subject?: string; topic?: EditorialTopic; className?: string; priority?: boolean; contain?: boolean; sizes?: string }) {
  const resolved = topic || editorialTopic(subject);
  const explicit: Partial<Record<EditorialTopic, VisualKind>> = { foundations: "buffer", mmf: "pool", time: "access" };
  const kind = topic ? explicit[topic] || learningVisual(subject) : learningVisual(subject);
  const story = visualStories[kind];
  const art = resolved === "land" ? editorialArt.land : { src: `/editorial/sculptures/${kind}.webp`, alt: story.alt };
  return <div className={`relative isolate overflow-hidden rounded-md ${className}`} style={{ backgroundColor: resolved === "land" ? "#F2F6F8" : story.background }}>
    <Image src={art.src} alt={art.alt} fill sizes={sizes} className={contain ? "object-contain" : "object-cover"} priority={priority} />
  </div>;
}
