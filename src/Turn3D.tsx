import { Rotate3d } from "lucide-react";
import { useEffect, useRef } from "react";
import type { PLACE } from "./site";
import "./turn3d.css";

const FRAMES = 25;
const MIDDLE = 12;
const file = (name: string) => `${import.meta.env.BASE_URL}shoots3d/${name}.webp`;
/**
 * A kind of shoot as a 3D render that turns: it follows the mouse across the card, or the scroll on touch screens.
 * The frames are one 5 x 5 sheet (made by film/shoots.js), fetched only when the card is used or near.
 * With reduced motion only the still picture shows.
 */
export function Turn3D({ shoot }: { shoot: (typeof PLACE.shoots)[number] }) {
  const el = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const box = el.current;
    if (!box || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const card = box.closest("li, article") ?? box;
    const sheet = box.querySelector<HTMLElement>(".p3d-sheet")!;
    let now = MIDDLE, goal = MIDDLE, raf = 0, asked = false, gone = false;

    const paint = () => {
      const f = Math.round(now);
      box.classList.toggle("turned", f !== MIDDLE); // at rest the sharper still shows
      sheet.style.backgroundPosition = `${(f % 5) * 25}% ${Math.floor(f / 5) * 25}%`;
    };
    const step = () => {
      now += (goal - now) * 0.2;
      paint();
      raf = Math.abs(goal - now) > 0.05 ? requestAnimationFrame(step) : 0;
    };
    const turnTo = (part: number) => {
      goal = Math.min(1, Math.max(0, part)) * (FRAMES - 1);
      if (!raf) raf = requestAnimationFrame(step);
    };
    const load = () => {
      if (asked) return;
      asked = true;
      const img = new Image();
      img.onload = () => {
        if (gone) return;
        sheet.style.backgroundImage = `url(${img.src})`;
        paint();
        box.classList.add("ready");
      };
      img.src = file(`${shoot.id}-turn`);
    };

    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
      const move = (e: Event) => {
        load();
        const r = card.getBoundingClientRect();
        turnTo(((e as PointerEvent).clientX - r.left) / r.width);
      };
      const leave = () => turnTo(0.5);
      card.addEventListener("pointermove", move, { passive: true });
      card.addEventListener("pointerleave", leave);
      return () => {
        gone = true;
        cancelAnimationFrame(raf);
        card.removeEventListener("pointermove", move);
        card.removeEventListener("pointerleave", leave);
      };
    }

    // Touch screens: turn as the picture travels up the screen.
    const scroll = () => {
      const r = box.getBoundingClientRect();
      turnTo((innerHeight - r.top) / (innerHeight + r.height) * 1.6 - 0.3);
    };
    const near = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        load();
        scroll();
        addEventListener("scroll", scroll, { passive: true });
      } else removeEventListener("scroll", scroll);
    }, { rootMargin: "100px" });
    near.observe(box);
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      near.disconnect();
      removeEventListener("scroll", scroll);
    };
  }, [shoot.id]);

  return (
    <span ref={el} className="p3d" style={{ backgroundColor: shoot.colors[1] }} aria-hidden>
      <span className="p3d-frame">
        <img src={file(shoot.id)} alt="" width={800} height={427} loading="lazy" decoding="async" />
        <span className="p3d-sheet" />
      </span>
      <span className="p3d-hint"><Rotate3d size={16} /> 3D</span>
    </span>
  );
}
