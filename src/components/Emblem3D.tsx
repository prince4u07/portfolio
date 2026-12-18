import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { emblemOutlines } from "../lib/emblem";

// Each anchor is an element with data-emblem="x,y,size,rx,ry,rz,opacity".
// x/y are in viewport half-extents (-1..1, +y up); size is a fraction of viewport height.
type State = [number, number, number, number, number, number, number];
type Anchor = { center: number; state: State };

const EMBLEM_HEIGHT = 220;

function buildEmblem(material: THREE.Material) {
  const group = new THREE.Group();
  const depth = 7;
  for (const outline of emblemOutlines) {
    const shape = new THREE.Shape();
    if (outline.kind === "blade") {
      const { start, c1, tip, c2, end } = outline;
      shape.moveTo(start[0], -start[1]);
      shape.quadraticCurveTo(c1[0], -c1[1], tip[0], -tip[1]);
      shape.quadraticCurveTo(c2[0], -c2[1], end[0], -end[1]);
    } else {
      outline.points.forEach(([x, y], index) => (index ? shape.lineTo(x, -y) : shape.moveTo(x, -y)));
    }
    shape.closePath();
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth,
      curveSegments: 28,
      bevelEnabled: true,
      bevelThickness: 2.6,
      bevelSize: 1.5,
      bevelSegments: 4,
    });
    geometry.translate(0, 0, -depth / 2);
    group.add(new THREE.Mesh(geometry, material));
  }
  return group;
}

function readAnchors(): Anchor[] {
  const mobile = window.innerWidth < 900;
  return Array.from(document.querySelectorAll<HTMLElement>("[data-emblem]"))
    .map((element) => {
      const rect = element.getBoundingClientRect();
      const source = (mobile && element.dataset.emblemMobile) || element.dataset.emblem!;
      const state = source.split(",").map(Number) as State;
      return { center: rect.top + window.scrollY + rect.height / 2, state };
    })
    .sort((a, b) => a.center - b.center);
}

const smooth = (t: number) => t * t * (3 - 2 * t);

export default function Emblem3D({ started }: { started: boolean }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const startedRef = useRef(started);
  startedRef.current = started;

  useEffect(() => {
    const mount = mountRef.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      // WebGL unavailable: the rest of the site still works without the 3D emblem.
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

    const camera = new THREE.PerspectiveCamera(30, 1, 1, 3000);
    camera.position.z = 700;

    const material = new THREE.MeshPhysicalMaterial({
      color: 0xc8000a,
      metalness: 0.45,
      roughness: 0.28,
      clearcoat: 0.65,
      clearcoatRoughness: 0.2,
      envMapIntensity: 0.55,
      transparent: true,
    });
    const emblem = buildEmblem(material);
    scene.add(emblem);

    const key = new THREE.PointLight(0xff3326, 2.4, 0, 0);
    key.position.set(-260, 220, 380);
    const rim = new THREE.PointLight(0xff8a70, 1.6, 0, 0);
    rim.position.set(320, -160, 260);
    scene.add(key, rim, new THREE.AmbientLight(0x330000, 1));

    let anchors = readAnchors();
    let halfH = 1;
    let halfW = 1;
    const resize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
      halfW = halfH * camera.aspect;
      anchors = readAnchors();
    };
    resize();
    window.addEventListener("resize", resize);
    const observer = new ResizeObserver(() => (anchors = readAnchors()));
    observer.observe(document.body);

    const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
    const onPointer = (event: PointerEvent) => {
      pointer.x = event.clientX / window.innerWidth - 0.5;
      pointer.y = event.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", onPointer);

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const current: State = [0, 0, 0, 0, 0, 0, 0];
    let intro = 0;
    let frame = 0;
    const startTime = performance.now();
    let prevTime = startTime;

    const target = (): State => {
      if (!anchors.length) return [0, 0, 0.6, 0, 0, 0, 1];
      const probe = window.scrollY + window.innerHeight / 2;
      if (probe <= anchors[0].center) return anchors[0].state;
      for (let index = 0; index < anchors.length - 1; index++) {
        const a = anchors[index];
        const b = anchors[index + 1];
        if (probe <= b.center) {
          const t = smooth((probe - a.center) / Math.max(1, b.center - a.center));
          return a.state.map((value, i) => value + (b.state[i] - value) * t) as State;
        }
      }
      return anchors[anchors.length - 1].state;
    };

    const render = () => {
      frame = requestAnimationFrame(render);
      const now = performance.now();
      const delta = Math.min((now - prevTime) / 1000, 0.05);
      prevTime = now;
      if (document.hidden) return;
      const time = (now - startTime) / 1000;
      if (startedRef.current) intro = Math.min(1, intro + delta / 1.8);

      const goal = target();
      const ease = 1 - Math.pow(0.0015, delta);
      for (let i = 0; i < current.length; i++) current[i] += (goal[i] - current[i]) * ease;
      pointer.sx += (pointer.x - pointer.sx) * ease;
      pointer.sy += (pointer.y - pointer.sy) * ease;

      const [x, y, size, rx, ry, rz, opacity] = current;
      const introEase = 1 - Math.pow(1 - intro, 4);
      const idle = reduceMotion ? 0 : 1;
      // Size against the shorter dimension so tall phone screens don't get an oversized emblem.
      const fit = Math.min(halfH, halfW * 1.15);
      const scale = ((size * 2 * fit) / EMBLEM_HEIGHT) * (0.35 + introEase * 0.65);

      emblem.position.set(x * halfW, y * halfH + Math.sin(time * 0.8) * 6 * idle, 0);
      emblem.scale.setScalar(Math.max(scale, 0.0001));
      emblem.rotation.set(
        rx + pointer.sy * 0.45 + Math.sin(time * 0.6) * 0.06 * idle,
        ry + pointer.sx * 0.7 + Math.sin(time * 0.4) * 0.22 * idle + (1 - introEase) * Math.PI * 2,
        rz,
      );
      material.opacity = opacity * introEase;
      emblem.visible = material.opacity > 0.01;
      key.position.x = -260 + pointer.sx * 500;
      renderer.render(scene, camera);
    };
    render();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      observer.disconnect();
      emblem.traverse((child) => child instanceof THREE.Mesh && child.geometry.dispose());
      material.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mountRef} className="emblem-canvas" aria-hidden="true" />;
}
