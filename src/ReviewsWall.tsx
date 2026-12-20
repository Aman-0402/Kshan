import { Star } from "lucide-react";
import { REVIEWS } from "./reviews";

/** Client reviews on a curved wall. All content comes from reviews.ts. Placeholder entries (sample: true) are not shown, so the section stays hidden until there is a real review. */
export default function ReviewsWall() {
  const real = REVIEWS.filter((r) => !r.sample);
  if (!real.length) return null;
  return (
    <section className="reviews bg-ink py-16 text-white" aria-labelledby="reviews-title">
      <div className="wrap">
        <h2 id="reviews-title" className="title" data-reveal>What clients say</h2>
        <ul className="reviews-wall mt-10 grid gap-5 md:grid-cols-3">
          {real.map((r, i) => (
            <li key={i} data-reveal className="review-card rounded-lg border border-white/15 bg-white/5 p-5">
              <p className="flex items-center gap-1 text-gold" role="img" aria-label={`${r.rating} out of 5 stars`}>
                {[1, 2, 3, 4, 5].map((n) => <Star key={n} size={18} aria-hidden fill={n <= r.rating ? "currentColor" : "none"} />)}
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
