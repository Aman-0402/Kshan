import { Star } from "lucide-react";
import { REVIEWS } from "./reviews";

/** Client reviews on a curved wall. All content comes from reviews.ts; entries marked sample are shown as placeholders, with unfilled stars. */
export default function ReviewsWall() {
  if (!REVIEWS.length) return null;
  const anySample = REVIEWS.some((r) => r.sample);
  return (
    <section className="reviews bg-ink py-16 text-white" aria-labelledby="reviews-title">
      <div className="wrap">
        <h2 id="reviews-title" className="title" data-reveal>What clients say</h2>
        {anySample && <p className="mt-2 max-w-xl text-white/75">Placeholder cards for this demo. The studio's real reviews replace them.</p>}
        <ul className="reviews-wall mt-10 grid gap-5 md:grid-cols-3">
          {REVIEWS.map((r, i) => (
            <li key={i} data-reveal className="review-card rounded-lg border border-white/15 bg-white/5 p-5">
              <p className="flex items-center gap-1 text-gold" role="img" aria-label={r.sample ? "Rating placeholder" : `${r.rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={18} aria-hidden fill={!r.sample && n <= r.rating ? "currentColor" : "none"} />)}
                {r.sample && <span className="ml-2 rounded-full border border-white/30 px-2 text-xs text-white/80">Sample</span>}
              </p>
              <blockquote className="mt-3 text-lg leading-snug">{r.text}</blockquote>
              <p className="mt-4 text-sm text-white/70"><b className="text-white">{r.name}</b>, {r.shoot}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
