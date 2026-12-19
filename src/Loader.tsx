import { useEffect, useRef, useState } from "react";
import { PLACE } from "./site";

/** Show the intro once per visit, and only to people who can take it: WebGL2 and no reduced-motion setting. `?intro` forces it. */
function wantsIntro() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    if (!document.createElement("canvas").getContext("webgl2")) return false;
    if (new URLSearchParams(location.search).has("intro")) return true;
    return !sessionStorage.getItem("kshan-intro");
  } catch {
    return false;
  }
}

/** A full-screen 3D intro: a lens spins up, the shutter snaps, the camera flies through to the site. */
export default function Loader() {
  const [open, setOpen] = useState(wantsIntro);
  const root = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const count = useRef<HTMLSpanElement>(null);
  const flash = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(() => {});

  const close = () => {
    stop.current();
    try {
      sessionStorage.setItem("kshan-intro", "1");
    } catch {
      /* private mode: the intro will just show again */
    }
    setOpen(false);
  };

  useEffect(() => {
    if (!open || !host.current) return;
    const html = document.documentElement;
    html.classList.add("intro");
    let gone = false;
    import("./loader3d")
      .then(({ startLoader }) => {
        if (gone || !host.current) return;
        stop.current = startLoader(
          host.current,
          (progress, f, fade) => {
            if (bar.current) bar.current.style.transform = `scaleX(${progress})`;
            if (count.current) count.current.textContent = String(Math.round(progress * 100)).padStart(3, "0");
            if (flash.current) flash.current.style.opacity = String(f);
            if (root.current) root.current.style.opacity = String(1 - fade);
          },
          close,
        );
      })
      .catch(close);
    return () => {
      gone = true;
      stop.current();
      html.classList.remove("intro");
    };
  }, [open]);

  if (!open) return null;
  return (
    <div ref={root} className="fixed inset-0 z-[100] bg-[#0d0b0a] text-white" role="status" aria-label={`Loading ${PLACE.name}`}>
      <div ref={host} className="absolute inset-0" aria-hidden />
      <div className="intro-vignette pointer-events-none absolute inset-0" aria-hidden />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 grid justify-items-center gap-4 px-6 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
        <p className="intro-name font-display text-5xl font-bold tracking-[0.35em] sm:text-7xl" aria-hidden>
          {PLACE.name.toUpperCase().split("").map((c, i) => (
            <span key={i} className="intro-letter inline-block" style={{ animationDelay: `${0.5 + i * 0.12}s` }}>{c}</span>
          ))}
        </p>
        <p className="intro-tag text-xs uppercase tracking-[0.4em] text-white/60">Frames worth keeping</p>
        <div className="flex w-full max-w-sm items-center gap-3 text-xs tabular-nums text-white/60">
          <span className="relative h-px flex-1 overflow-hidden bg-white/20">
            <span ref={bar} className="absolute inset-0 origin-left scale-x-0 bg-gold" />
          </span>
          <span ref={count} className="w-8 text-right">000</span>
        </div>
      </div>
      <button type="button" onClick={close} className="absolute right-4 top-4 min-h-11 rounded border border-white/30 px-4 text-sm font-bold text-white/80 hover:border-gold hover:text-gold">
        Skip
      </button>
      <div ref={flash} className="pointer-events-none absolute inset-0 bg-white opacity-0" aria-hidden />
    </div>
  );
}
