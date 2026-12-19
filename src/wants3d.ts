/** Whether this visitor should get the 3D hero: a roomy screen (768px, the same breakpoint the canvases use to show), WebGL, and no reduced-motion setting. */
export function wants3D() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(min-width: 768px)").matches) return false;
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

/** Whether a small 3D widget is fine here: WebGL2 and no reduced-motion setting, on any screen size. */
export function wantsGL() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}
