import {
  ACESFilmicToneMapping, AdditiveBlending, AmbientLight, BufferAttribute, BufferGeometry, DirectionalLight, ExtrudeGeometry, Group,
  Material, Mesh, MeshStandardMaterial, PerspectiveCamera, PMREMGenerator, PointLight, Points, PointsMaterial, SphereGeometry, SRGBColorSpace,
  Scene, Shape, TorusGeometry, WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** Seconds the intro runs. */
export const LOADER_SECONDS = 4;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (v: number) => v * v * (3 - 2 * v);
const lerp = (a: number, b: number, v: number) => a + (b - a) * v;
/** A smooth 0 to 1 ramp between two times. */
const ramp = (t: number, a: number, b: number) => ease(clamp((t - a) / (b - a)));

const N = 9;

/** One iris blade: a strip that pivots at the outer ring. +y points to the centre of the lens. */
export function blade() {
  const L = 1.9;
  const W = 0.8;
  const s = new Shape();
  s.moveTo(0, 0);
  s.lineTo(L, 0);
  s.lineTo(L - 0.35, W);
  s.lineTo(0.1, W);
  s.closePath();
  return new ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 1 });
}

/**
 * A lens that spins up out of the dark: gold rings tumble around an iris, the iris squeezes shut,
 * snaps open with a flash, and the camera flies through it.
 * Calls `onFrame` every frame with progress (0 to 1), flash (0 to 1) and fade (0 to 1). Returns a stop function.
 */
export function startLoader(host: HTMLElement, onFrame: (progress: number, flash: number, fade: number) => void, onDone: () => void) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.setClearColor(0x000000, 0);
  host.appendChild(renderer.domElement);
  // Without this the canvas shows at its buffer size: far too big on Retina and other high-density screens.
  renderer.domElement.style.width = renderer.domElement.style.height = "100%";

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.add(new AmbientLight(0xffffff, 0.3));
  const key = new DirectionalLight(0xfff1d6, 2.4);
  key.position.set(-3, 4, 6);
  scene.add(key);
  const core = new PointLight(0xffc766, 0, 30);
  core.position.set(0, 0, -1.2);
  scene.add(core);

  const gold = new MeshStandardMaterial({ color: 0xe9b44c, roughness: 0.22, metalness: 1 });
  const steel = new MeshStandardMaterial({ color: 0xcfc8bc, roughness: 0.3, metalness: 0.9 });
  const iron = new MeshStandardMaterial({ color: 0x24201d, roughness: 0.38, metalness: 0.85 });
  const ember = new MeshStandardMaterial({ color: 0xd2492a, roughness: 0.35, metalness: 0.6, emissive: 0x7a1d0c, emissiveIntensity: 0.6 });
  const light = new MeshStandardMaterial({ color: 0xffffff, emissive: 0xffb347, emissiveIntensity: 2, roughness: 1 });

  const lens = new Group();
  scene.add(lens);

  // Three gimbal rings, each tumbling on its own axis.
  const rings = [
    { m: new Mesh(new TorusGeometry(3.7, 0.07, 16, 120), gold), sx: 0.55, sy: 0.35 },
    { m: new Mesh(new TorusGeometry(3.25, 0.05, 16, 120), steel), sx: -0.4, sy: 0.6 },
    { m: new Mesh(new TorusGeometry(2.8, 0.04, 16, 120), ember), sx: 0.3, sy: -0.7 },
  ];
  const gimbal = new Group();
  rings.forEach((r) => gimbal.add(r.m));
  lens.add(gimbal);

  // The housing the iris sits in.
  const housing = new Group();
  const outer = new Mesh(new TorusGeometry(2.05, 0.2, 24, 96), iron);
  const edge = new Mesh(new TorusGeometry(2.05, 0.035, 12, 96), gold);
  edge.position.z = 0.19;
  const inner = new Mesh(new TorusGeometry(1.86, 0.03, 12, 96), steel);
  inner.position.z = 0.1;
  housing.add(outer, edge, inner);
  lens.add(housing);

  // The iris.
  const bladeGeo = blade();
  const blades: Mesh[] = [];
  const iris = new Group();
  for (let i = 0; i < N; i++) {
    const m = new Mesh(bladeGeo, iron);
    m.position.z = i * 0.012;
    iris.add(m);
    blades.push(m);
  }
  lens.add(iris);

  // The light behind the iris.
  const glow = new Mesh(new SphereGeometry(1.5, 32, 32), light);
  glow.position.z = -1.4;
  lens.add(glow);

  // Dust that streams past the camera during the fly-through.
  const COUNT = 900;
  const pos = new Float32Array(COUNT * 3);
  const seed = new Float32Array(COUNT);
  for (let i = 0; i < COUNT; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = 2.6 + Math.random() * 7;
    pos.set([Math.cos(a) * r, Math.sin(a) * r, -Math.random() * 30 + 4], i * 3);
    seed[i] = Math.random();
  }
  const dustGeo = new BufferGeometry();
  dustGeo.setAttribute("position", new BufferAttribute(pos, 3));
  const dustMat = new PointsMaterial({ color: 0xffd9a0, size: 0.05, transparent: true, opacity: 0.8, blending: AdditiveBlending, depthWrite: false });
  const dust = new Points(dustGeo, dustMat);
  scene.add(dust);

  const camera = new PerspectiveCamera(38, 1, 0.1, 80);
  camera.position.set(0, 0, 14);

  const size = () => {
    const { width, height } = host.getBoundingClientRect();
    renderer.setSize(width, height, false);
    camera.aspect = width / Math.max(height, 1);
    // Keep the whole lens in frame on tall phones.
    camera.fov = camera.aspect < 0.8 ? 58 : 38;
    camera.updateProjectionMatrix();
  };
  size();
  const resize = new ResizeObserver(size);
  resize.observe(host);

  let px = 0;
  let py = 0;
  const move = (e: PointerEvent) => {
    px = (e.clientX / innerWidth - 0.5) * 2;
    py = (e.clientY / innerHeight - 0.5) * 2;
  };
  addEventListener("pointermove", move, { passive: true });

  // Shutter timeline. 0 = closed, 1 = wide open.
  const SNAP = 2.7;
  const iris01 = (t: number) => {
    if (t < SNAP) return lerp(0.85, 0.04, ramp(t, 0.5, SNAP - 0.15)) + Math.sin(t * 7) * 0.04 * (1 - ramp(t, 0.8, SNAP));
    return lerp(0.04, 1, ramp(t, SNAP, SNAP + 0.18));
  };

  let frame = 0;
  let stopped = false;
  const t0 = performance.now();
  const draw = (now: number) => {
    if (stopped) return;
    frame = requestAnimationFrame(draw);
    const t = Math.min((now - t0) / 1000, LOADER_SECONDS);

    // Spin up: the rings start huge and tilted, then settle.
    const settle = ramp(t, 0, 1.6);
    gimbal.rotation.x = (1 - settle) * 1.6 + t * 0.45;
    gimbal.rotation.y = (1 - settle) * -2.2 + t * 0.55;
    rings.forEach((r, i) => {
      r.m.rotation.x = t * r.sx * (1 + i * 0.4);
      r.m.rotation.y = t * r.sy * (1 + i * 0.4);
    });
    gimbal.scale.setScalar(lerp(0.2, 1, ramp(t, 0, 1.3)) * (1 + ramp(t, SNAP, 3.5) * 1.4));

    lens.rotation.z = Math.sin(t * 0.9) * 0.06 + (1 - settle) * 0.5;
    lens.rotation.y = px * 0.18 * (1 - ramp(t, 3, 3.6));
    lens.rotation.x = py * 0.12 * (1 - ramp(t, 3, 3.6));
    lens.scale.setScalar(lerp(0.4, 1, ramp(t, 0, 1.1)));

    // Iris: each blade swings about its pivot on the ring.
    const o = iris01(t);
    const sweep = lerp(1.45, 0.4, o);
    blades.forEach((m, i) => {
      const th = (i / N) * Math.PI * 2 + t * 0.08;
      const R = 1.72;
      m.position.x = Math.cos(th) * R;
      m.position.y = Math.sin(th) * R;
      m.rotation.z = th + Math.PI / 2 + sweep;
    });

    // Light behind the iris: dim while squeezed, bright at the snap.
    const burst = ramp(t, SNAP, SNAP + 0.18) * (1 - ramp(t, SNAP + 0.15, SNAP + 0.55));
    const flash = clamp(burst * 0.85);
    light.emissiveIntensity = lerp(0.8, 2.2, o) + burst * 8;
    core.intensity = lerp(8, 60, o) + burst * 400;
    glow.scale.setScalar(1 + burst * 0.8);

    // Fly through the lens.
    const fly = ramp(t, SNAP + 0.1, LOADER_SECONDS - 0.15);
    camera.position.z = lerp(14, -3, fly * fly);
    camera.position.x = px * 0.4 * (1 - fly);
    camera.position.y = -py * 0.3 * (1 - fly);
    camera.lookAt(0, 0, -6);

    // Dust rushes towards the camera.
    const a = dustGeo.getAttribute("position") as BufferAttribute;
    for (let i = 0; i < COUNT; i++) {
      let z = a.getZ(i) + (0.015 + seed[i] * 0.03) * (1 + fly * 12);
      if (z > 6) z -= 34;
      a.setZ(i, z);
    }
    a.needsUpdate = true;
    dustMat.opacity = 0.35 + 0.5 * ramp(t, 0.4, 1.2);

    renderer.render(scene, camera);

    const progress = ramp(t, 0.1, SNAP + 0.1);
    onFrame(progress, flash, ramp(t, LOADER_SECONDS - 0.7, LOADER_SECONDS));
    if (t >= LOADER_SECONDS) {
      stop();
      onDone();
    }
  };
  frame = requestAnimationFrame(draw);

  function stop() {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(frame);
    removeEventListener("pointermove", move);
    resize.disconnect();
    scene.traverse((o) => {
      if (!(o instanceof Mesh || o instanceof Points)) return;
      o.geometry.dispose();
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: Material) => m.dispose());
    });
    scene.environment?.dispose();
    pmrem.dispose();
    renderer.dispose();
    renderer.domElement.remove();
  }
  return stop;
}
