import { useEffect, useRef } from "react";
import {
  ACESFilmicToneMapping, AmbientLight, DirectionalLight, Group, Material, Mesh, PMREMGenerator, PerspectiveCamera,
  PointLight, SRGBColorSpace, Scene, WebGLRenderer,
  BoxGeometry, CylinderGeometry, MeshStandardMaterial,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/** A camera with a big lens and a flash that fires every few seconds. */
function build() {
  const body = new MeshStandardMaterial({ color: 0x1c1a18, roughness: 0.55, metalness: 0.3 });
  const trim = new MeshStandardMaterial({ color: 0xd9d4cb, roughness: 0.3, metalness: 0.8 });
  const gold = new MeshStandardMaterial({ color: 0xe9b44c, roughness: 0.25, metalness: 0.9 });
  const glass = new MeshStandardMaterial({ color: 0x1a2a4a, roughness: 0.05, metalness: 0.2, emissive: 0x0a1630, emissiveIntensity: 0.8 });
  const flashMat = new MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.2 });

  const cam = new Group();
  cam.add(new Mesh(new BoxGeometry(3.6, 2.2, 1.5), body));
  const top = new Mesh(new BoxGeometry(3.6, 0.35, 1.5), trim);
  top.position.y = 1.25;
  cam.add(top);
  const prism = new Mesh(new BoxGeometry(1.2, 0.6, 1.1), body);
  prism.position.set(0, 1.7, -0.1);
  cam.add(prism);
  const flash = new Mesh(new BoxGeometry(0.7, 0.4, 0.25), flashMat);
  flash.position.set(-1.2, 1.55, 0.45);
  cam.add(flash);
  const dial = new Mesh(new CylinderGeometry(0.28, 0.28, 0.22, 20), gold);
  dial.position.set(1.3, 1.5, 0);
  cam.add(dial);
  const shutter = new Mesh(new CylinderGeometry(0.16, 0.16, 0.2, 16), gold);
  shutter.position.set(1.4, 1.6, 0.6);
  cam.add(shutter);
  // The lens points at the viewer (+z).
  const lens = new Group();
  const barrel = new Mesh(new CylinderGeometry(1.0, 1.1, 1.2, 40), body);
  const ring = new Mesh(new CylinderGeometry(1.05, 1.05, 0.18, 40), gold);
  ring.position.y = 0.45;
  const front = new Mesh(new CylinderGeometry(0.78, 0.78, 0.1, 40), glass);
  front.position.y = 0.62;
  lens.add(barrel, ring, front);
  lens.rotation.x = Math.PI / 2;
  lens.position.z = 1.3;
  cam.add(lens);

  const rig = new Group();
  rig.add(cam);
  rig.scale.setScalar(0.62);
  rig.position.y = -0.1;
  const group = new Group();
  group.add(rig);

  const tick = (t: number, px: number, py: number) => {
    rig.rotation.y = -0.55 + Math.sin(t * 0.45) * 0.5 + px * 0.25;
    rig.rotation.x = 0.1 + py * 0.12;
    rig.position.y = -0.1 + Math.sin(t * 1.2) * 0.08;
    // A quick flash every four seconds.
    const f = Math.max(0, 1 - ((t % 4) * 4));
    flashMat.emissiveIntensity = 0.2 + f * 6;
    return f;
  };
  return { group, tick };
}

/** A camera that sways, fires its flash and leans towards the pointer. Drawing stops off screen and in hidden tabs. */
export default function Hero3D() {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = box.current;
    if (!host) return;
    const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    host.appendChild(renderer.domElement);

    const scene = new Scene();
    const pmrem = new PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.add(new AmbientLight(0xffffff, 0.45));
    const key = new DirectionalLight(0xffffff, 2.2);
    key.position.set(3, 4, 5);
    scene.add(key);
    const flashLight = new PointLight(0xffffff, 0, 14);
    flashLight.position.set(-1.5, 1.5, 3);
    scene.add(flashLight);
    const warm = new PointLight(0xe9b44c, 40, 16);
    warm.position.set(3.5, -1, 3);
    scene.add(warm);

    const { group, tick } = build();
    scene.add(group);

    const camera = new PerspectiveCamera(32, 1, 0.1, 50);
    camera.position.set(0, 0.6, 12);

    const size = () => {
      const { width, height } = host.getBoundingClientRect();
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(height, 1);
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

    let onScreen = true;
    const seen = new IntersectionObserver(([e]) => (onScreen = e.isIntersecting));
    seen.observe(host);

    let frame = 0;
    let turn = 0;
    let last = performance.now();
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (!onScreen || document.hidden) {
        last = now;
        return;
      }
      turn += (now - last) / 1000;
      last = now;
      flashLight.intensity = tick(turn, px, py) * 120;
      renderer.render(scene, camera);
    };
    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("pointermove", move);
      resize.disconnect();
      seen.disconnect();
      scene.traverse((o) => {
        if (!(o instanceof Mesh)) return;
        o.geometry.dispose();
        (Array.isArray(o.material) ? o.material : [o.material]).forEach((m: Material) => m.dispose());
      });
      scene.environment?.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={box} className="pointer-events-none absolute inset-y-0 right-0 hidden w-[46%] md:block" aria-hidden />;
}
