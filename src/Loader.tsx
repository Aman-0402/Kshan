import { useEffect, useState } from "react";
import { PLACE } from "./site";
import { photo } from "./fx";

const KEY = "kshan-intro";
const STAGES = ["Frame", "Focus", "Shoot", "Print"];

/** Once per visit, and not with reduced motion. `?intro` forces it. Nothing heavy to download: CSS and one photo. */
function wantsIntro() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    if (new URLSearchParams(location.search).has("intro")) return true;
    return !sessionStorage.getItem(KEY);
  } catch {
    return false;
  }
}

/** Opens the site as a camera does: the view starts soft, focus locks, the shutter fires and the frame prints as a photo with the name on it. About 4.8 s. */
export default function Loader() {
  const [open, setOpen] = useState(wantsIntro);
  const [seen, setSeen] = useState(false);

  const close = () => {
    try {
      sessionStorage.setItem(KEY, "1");
    } catch {
      /* private mode: the intro will just show again */
    }
    setOpen(false);
  };

  useEffect(() => {
    if (!open) return;
    const html = document.documentElement;
    html.classList.add("intro");
    return () => html.classList.remove("intro");
  }, [open]);

  if (!open) return null;
  return (
    <div className="intro-screen fixed inset-0 z-[100] text-white" role="status" aria-label={`Loading ${PLACE.name}`} onAnimationEnd={(e) => e.animationName === "in-out" && close()}>
      <div className="in-stage" aria-hidden>
        <div className="in-cam">
          <div className="in-view">
            <img className={seen ? "in-photo in-seen" : "in-photo"} src={photo("wedding-5")} alt="" fetchPriority="high" onLoad={() => setSeen(true)} />
            <div className="in-hud">
              <i className="in-c in-c1" /><i className="in-c in-c2" /><i className="in-c in-c3" /><i className="in-c in-c4" />
              <i className="in-af" />
              <span className="in-exp">f/2.8 &nbsp; 1/125 &nbsp; ISO 200</span>
              <span className="in-rec">AF</span>
            </div>
            <div className="in-flash" />
          </div>
          <p className="in-cap">{PLACE.name}</p>
        </div>
        <p className="in-tag">Frames worth keeping</p>
      </div>
      <ol className="in-steps" aria-hidden>
        {STAGES.map((s, i) => <li key={s} style={{ animationDelay: `${0.15 + [0, 0.95, 2.2, 3.1][i]}s` }}>{s}</li>)}
      </ol>
      <div className="in-bar" aria-hidden><i /></div>
      <button type="button" onClick={close} className="absolute right-4 top-4 min-h-11 rounded border border-white/30 px-4 text-sm font-bold text-white/80 hover:border-gold hover:text-gold">
        Skip
      </button>
    </div>
  );
}
