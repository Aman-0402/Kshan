import { useState, type CSSProperties } from "react";
import { PAIRS, type Pair } from "./ba-pairs";
import { photo } from "./fx";

/** Real pairs live in public/photos/ba/. A sample has no raw shot, so its "before" is the finished photo flattened by a filter. */
const src = (name: string) => photo(name);

function Slider({ pair, id }: { pair: Pair; id: string }) {
  const [pos, setPos] = useState(50);
  const sample = !pair.before;
  return (
    <figure data-reveal className="ba">
      <div className="ba-stage relative aspect-[3/2] select-none overflow-hidden rounded-lg" style={{ "--pos": `${pos}%` } as CSSProperties}>
        <img src={src(pair.after)} alt={pair.alt} loading="lazy" decoding="async" className="ba-img" draggable={false} />
        <img src={src(pair.before ?? pair.after)} alt="" loading="lazy" decoding="async" className={`ba-img ba-top ${sample ? "ba-flat" : ""}`} draggable={false} aria-hidden />
        <span className="ba-tag left-3">Before</span>
        <span className="ba-tag right-3">After</span>
        <span className="ba-line" aria-hidden><span className="ba-knob">&#8596;</span></span>
        <input
          type="range" min={0} max={100} value={pos} onChange={(e) => setPos(Number(e.target.value))}
          className="ba-range" id={id} aria-label={`Slide to compare before and after: ${pair.caption}`}
        />
      </div>
      <figcaption className="mt-2 text-sm text-muted">{pair.caption}{pair.sample && <span className="ml-2 rounded-full border border-line px-2 text-xs">Sample</span>}</figcaption>
    </figure>
  );
}

export default function BeforeAfter() {
  if (!PAIRS.length) return null;
  return (
    <section className="wrap pb-14" aria-labelledby="ba-title">
      <h2 id="ba-title" className="title" data-reveal>Before and after</h2>
      {PAIRS.some((p) => p.sample) && <p className="mt-2 max-w-xl text-muted">Drag across a photo to compare. These are placeholder pairs; the studio's own edits replace them.</p>}
      <div className="ba-grid mt-8 grid gap-6 md:grid-cols-2">{PAIRS.map((p, i) => <Slider key={i} pair={p} id={`ba-${i}`} />)}</div>
    </section>
  );
}
