/**
 * The hero's floating ingredients: salmon, avocado and broccoli (3D models made with Meshy), drifting around
 * the phone at different depths. Loaded only after the page has appeared, paused while off screen, and held
 * still for visitors who prefer reduced motion.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface Spec {
  file: string;
  /** Where it floats (the phone is at the centre), how big, and how it is turned. */
  at: [number, number, number];
  size: number;
  turn: [number, number, number];
  /** Left out on small screens, to keep phones light. */
  desktopOnly?: boolean;
}

const SPECS: Spec[] = [
  { file: '/models/salmon.glb', at: [-1.35, 0.85, 0.2], size: 1.05, turn: [0.5, -0.6, 0.25] },
  { file: '/models/broccoli.glb', at: [1.3, 1.05, -0.4], size: 0.85, turn: [0.2, 0.8, -0.35], desktopOnly: true },
  { file: '/models/avocado.glb', at: [1.15, -1.05, 0.5], size: 0.95, turn: [0.9, 0.3, -0.2] },
];

export function initIngredients() {
  const canvas = document.querySelector<HTMLCanvasElement>('[data-ingredients]');
  if (!canvas) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = matchMedia('(max-width: 700px)').matches;

  const start = () => build(canvas, still, small);
  // After the page has appeared and the browser is idle.
  const idle = (window as unknown as { requestIdleCallback?: (cb: () => void) => void }).requestIdleCallback;
  const later = () => (idle ? idle(start) : setTimeout(start, 300));
  if (document.readyState === 'complete') later();
  else window.addEventListener('load', later, { once: true });
}

async function build(canvas: HTMLCanvasElement, still: boolean, small: boolean) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  // Film-style colour: bright parts roll off gently instead of washing out.
  renderer.toneMapping = THREE.AgXToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.35;

  // Soft warm daylight from the upper left (like the plate photo), a cool fill from the right.
  scene.add(new THREE.HemisphereLight(0xfff4e6, 0x2c3a30, 0.9));
  const key = new THREE.DirectionalLight(0xffe9cf, 2.4);
  key.position.set(-3, 4, 5);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xdbe9ff, 0.55);
  fill.position.set(4, -1, 3);
  scene.add(fill);

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  camera.position.set(0, 0, 7);

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);

  const pieces: { group: THREE.Group; spec: Spec; phase: number }[] = [];
  await Promise.all(
    SPECS.filter((s) => !(small && s.desktopOnly)).map(async (spec, i) => {
      const gltf = await loader.loadAsync(spec.file);
      const model = gltf.scene;
      // Centre it and scale it to the size we want, whatever size Meshy made it.
      const box = new THREE.Box3().setFromObject(model);
      const size = box.getSize(new THREE.Vector3());
      const centre = box.getCenter(new THREE.Vector3());
      model.position.sub(centre);
      const holder = new THREE.Group();
      holder.add(model);
      holder.scale.setScalar((spec.size * (small ? 0.8 : 1)) / Math.max(size.x, size.y, size.z));
      holder.position.set(...spec.at);
      holder.rotation.set(...spec.turn);
      scene.add(holder);
      pieces.push({ group: holder, spec, phase: i * 1.7 });
    }),
  );

  // How far the view reaches either side of the phone; pieces are kept inside it.
  let halfWidth = 2;
  const resize = () => {
    const { width, height } = canvas.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    halfWidth = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z * camera.aspect;
    camera.updateProjectionMatrix();
  };
  resize();
  new ResizeObserver(resize).observe(canvas);

  // A gentle response to the mouse on larger screens.
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  if (!small && !still) {
    window.addEventListener('pointermove', (e) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * 2;
    }, { passive: true });
  }

  const timer = new THREE.Timer();
  const frame = () => {
    timer.update();
    const t = timer.getElapsed();
    pointer.x += (pointer.tx - pointer.x) * 0.04;
    pointer.y += (pointer.ty - pointer.y) * 0.04;
    for (const { group, spec, phase } of pieces) {
      // Drift: a slow bob and turn, plus a little parallax (nearer pieces move more).
      const depth = 1 + spec.at[2] * 0.6;
      const reach = halfWidth - spec.size * (small ? 0.4 : 0.5);
      const x = Math.sign(spec.at[0]) * Math.min(Math.abs(spec.at[0]), reach);
      group.position.x = x + pointer.x * 0.08 * depth;
      group.position.y = spec.at[1] + Math.sin(t * 0.7 + phase) * 0.06 - pointer.y * 0.06 * depth;
      group.rotation.y = spec.turn[1] + Math.sin(t * 0.35 + phase) * 0.18;
      group.rotation.x = spec.turn[0] + Math.cos(t * 0.3 + phase) * 0.08;
    }
    renderer.render(scene, camera);
  };

  canvas.classList.add('is-ready');
  if (still) {
    frame();
    return;
  }
  let running = false;
  const loop = () => {
    if (!running) return;
    frame();
    requestAnimationFrame(loop);
  };
  new IntersectionObserver(([e]) => {
    const was = running;
    running = e.isIntersecting;
    if (running && !was) loop();
  }).observe(canvas);
}
