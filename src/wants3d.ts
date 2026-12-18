/** Whether this visitor should get the 3D hero: a roomy screen, WebGL, and no reduced-motion setting. */
export function wants3D() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !matchMedia("(min-width: 760px)").matches) return false;
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}
