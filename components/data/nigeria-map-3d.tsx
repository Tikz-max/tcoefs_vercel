"use client";

import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, RotateCcw } from "lucide-react";
import { NG_GEO, PIN } from "@/components/data/nigeria-map";

type Props = {
  /** Value per state: its height, in proportion, from zero. */
  values: Record<string, number>;
  /** The value that stands at full height. */
  max: number;
  fill: (iso: string) => string;
  dim?: (iso: string) => boolean;
  selected: string;
  names: Record<string, string>;
  text: (iso: string) => string;
  label: string;
  onPick: (iso: string) => void;
  onReady: () => void;
  /** The device cannot draw it: the page shows the flat map. */
  onFail: () => void;
};

const TALL = 58;
const DEEP = TALL + 12;
const BEVEL = 0.9;
const YAW = -0.2;
const TILT = 0.96;

/**
 * Nigeria with each state raised by its figure, in the same colours as the
 * flat map. Drag or use the buttons to turn it; tap a state to read it. It
 * draws only while something moves.
 */
export default function NigeriaMap3D(props: Props) {
  const box = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLSpanElement>(null);
  const home = useRef<HTMLSpanElement>(null);
  const live = useRef(props);
  const api = useRef<{ update: () => void; turn: (d: number) => void } | null>(null);

  useEffect(() => {
    live.current = props;
    api.current?.update();
  });

  useEffect(() => {
    let gone = false;
    let stop = () => {};
    (async () => {
      const [T, { toCreasedNormals }, { Line2 }, { LineGeometry }, { LineMaterial }] = await Promise.all([
        import("three"),
        import("three/examples/jsm/utils/BufferGeometryUtils.js"),
        import("three/examples/jsm/lines/Line2.js"),
        import("three/examples/jsm/lines/LineGeometry.js"),
        import("three/examples/jsm/lines/LineMaterial.js"),
      ]);
      const el = box.current;
      if (gone || !el) return;
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
      R.setPixelRatio(Math.min(devicePixelRatio, 2));
      R.shadowMap.enabled = true;
      R.shadowMap.type = T.PCFSoftShadowMap;
      R.localClippingEnabled = true;
      R.domElement.className = "absolute inset-0 size-full";
      el.prepend(R.domElement);

      const scene = new T.Scene();
      const cam = new T.PerspectiveCamera(20, 1, 10, 6000);
      const G = new T.Group();
      scene.add(G, new T.HemisphereLight(0xffffff, 0xcfd9e4, 1.75));
      const sun = new T.DirectionalLight(0xffffff, 1.5);
      sun.position.set(-190, 520, 170);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.bias = -0.0005;
      sun.shadow.normalBias = 0.6;
      Object.assign(sun.shadow.camera, { left: -400, right: 400, top: 400, bottom: -400, near: 50, far: 1200 });
      const floor = new T.Mesh(new T.PlaneGeometry(3000, 3000), new T.ShadowMaterial({ opacity: 0.12 }));
      floor.rotation.x = -Math.PI / 2;
      floor.receiveShadow = true;
      scene.add(sun, floor);

      // Each state is a full-height block sunk into the floor, so its edges
      // keep their shape however far it rises.
      const ground = [new T.Plane(new T.Vector3(0, 1, 0), 0)];
      const cx = NG_GEO.w / 2;
      const cy = NG_GEO.h / 2;
      const seam = new LineMaterial({ color: 0xffffff, linewidth: 1.1, transparent: true, opacity: 0.85 });
      const blocks = NG_GEO.states.map((s) => {
        const rings = s.d
          .split("M")
          .filter(Boolean)
          .map((r) => r.replace("Z", "").split("L").map((q) => q.split(",").map(Number)).map(([x, y]) => new T.Vector2(x - cx, cy - y)));
        const g = toCreasedNormals(
          new T.ExtrudeGeometry(rings.map((r) => new T.Shape(r)), { depth: DEEP, bevelEnabled: true, bevelThickness: BEVEL, bevelSize: BEVEL, bevelOffset: -BEVEL - 0.15, bevelSegments: 3 }),
          0.7,
        );
        g.rotateX(-Math.PI / 2);
        const top = new T.MeshStandardMaterial({ roughness: 0.9, clippingPlanes: ground, clipShadows: true });
        const mesh = new T.Mesh(g, top);
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.userData.iso = s.iso;
        G.add(mesh);
        // A white border on top, as on the flat map, so equal neighbours stay apart.
        const edge = new T.Group();
        for (const r of rings) edge.add(new Line2(new LineGeometry().setPositions([...r, r[0]].flatMap((q) => [q.x, 0, -q.y])), seam));
        G.add(edge);
        return { s, mesh, edge, rings, top, h: calm ? -1 : 1, to: 3, now: null as InstanceType<typeof T.Color> | null, colour: new T.Color() };
      });

      const ink = new LineMaterial({ color: 0x1b2024, linewidth: 2.25 });
      const outline = new T.Group();
      G.add(outline);
      let outlined = "";

      const pin = new T.Group();
      const red = new T.MeshStandardMaterial({ color: PIN, roughness: 0.35 });
      const pole = new T.Mesh(new T.CylinderGeometry(0.7, 0.7, 24, 12), red);
      pole.position.y = 12;
      const ball = new T.Mesh(new T.SphereGeometry(4.4, 32, 20), red);
      ball.position.y = 27;
      pin.add(pole, ball);
      pin.position.set(NG_GEO.jos[0] - cx, 0, NG_GEO.jos[1] - cy);
      G.add(pin);
      const plateau = blocks.find((b) => b.s.iso === "NG-PL")!;

      let yaw = calm ? YAW : 0;
      let yawTo = YAW;
      let tilt = calm ? TILT : 1.5;
      let tiltTo = TILT;
      let raf = 0;
      let W = 1;
      let H = 1;
      let far = 1500;
      let hover: string | null = null;
      let ready = false;
      const V = new T.Vector3();
      const place = (node: HTMLElement, x: number, y: number, z: number, up: number) => {
        V.set(x, y, z).applyMatrix4(G.matrixWorld).project(cam);
        const w = node.offsetWidth;
        const px = Math.min(W - w - 4, Math.max(4, (V.x * 0.5 + 0.5) * W - w / 2));
        node.style.transform = `translate(${px}px,${Math.max(2, (-V.y * 0.5 + 0.5) * H - up)}px)`;
        node.style.visibility = "visible";
      };
      const wake = () => {
        if (!raf && !gone) raf = requestAnimationFrame(frame);
      };
      function frame() {
        raf = 0;
        let busy = false;
        const go = (a: number, b: number, e: number) => {
          if (calm || Math.abs(b - a) < e) return b;
          busy = true;
          return a + (b - a) * 0.085;
        };
        yaw = go(yaw, yawTo, 0.0008);
        tilt = go(tilt, tiltTo, 0.0008);
        const p = live.current;
        const cur = hover ?? p.selected;
        for (const b of blocks) {
          b.h = go(b.h, b.to, 0.05);
          b.mesh.position.y = b.h - DEEP - BEVEL;
          b.edge.position.y = b.h + 0.15;
          b.now ??= b.colour.clone();
          b.now.lerp(b.colour, calm ? 1 : 0.14);
          if (Math.abs(b.now.r - b.colour.r) + Math.abs(b.now.g - b.colour.g) + Math.abs(b.now.b - b.colour.b) > 0.004) busy = true;
          b.top.color.copy(b.now);
        }
        const c = blocks.find((k) => k.s.iso === cur);
        if (c && outlined !== cur) {
          outline.children.forEach((l) => (l as InstanceType<typeof Line2>).geometry.dispose());
          outline.clear();
          for (const r of c.rings) outline.add(new Line2(new LineGeometry().setPositions([...r, r[0]].flatMap((q) => [q.x, 0, -q.y])), ink));
          outlined = cur;
        }
        if (c) outline.position.y = c.h + 0.5;
        pin.position.y = plateau.h;
        G.rotation.y = yaw;
        G.updateMatrixWorld();
        // Stand back as far as the turned map needs, so no corner is cut off.
        const half = Math.tan((10 * Math.PI) / 180);
        const s = Math.abs(Math.sin(yaw));
        const c2 = Math.abs(Math.cos(yaw));
        const wide = Math.hypot(cx * c2, cy * s) * 1.05 + 14;
        const deep = Math.hypot(cx * s, cy * c2) * Math.sin(tilt) * 1.05 + TALL * 0.6;
        far = Math.max(wide / (half * cam.aspect), deep / half);
        cam.position.set(0, Math.sin(tilt) * far, Math.cos(tilt) * far);
        cam.lookAt(0, 8, 0);
        cam.updateMatrixWorld();
        R.render(scene, cam);
        if (!ready) {
          ready = true;
          p.onReady();
        }
        if (home.current) place(home.current, pin.position.x, pin.position.y + 32, pin.position.z, 22);
        if (tag.current && c) {
          tag.current.textContent = `${p.names[cur]} ${p.text(cur)}`;
          if (c === plateau && !hover) tag.current.style.visibility = "hidden";
          else place(tag.current, c.s.c[0] - cx, c.h, c.s.c[1] - cy, 42);
        }
        if (busy) wake();
      }
      const update = () => {
        const p = live.current;
        for (const b of blocks) {
          const v = p.values[b.s.iso];
          const out = p.dim?.(b.s.iso);
          b.to = out ? 2.5 : Math.max(2.5, (TALL * (v ?? 0)) / p.max);
          b.colour.set(out ? "#e3e7ea" : p.fill(b.s.iso));
        }
        wake();
      };
      const size = () => {
        W = el.clientWidth;
        H = el.clientHeight;
        if (!W || !H) return;
        R.setSize(W, H, false);
        ink.resolution.set(W, H);
        seam.resolution.set(W, H);
        cam.aspect = W / H;
        cam.updateProjectionMatrix();
        wake();
      };
      const ro = new ResizeObserver(size);
      ro.observe(el);
      size();
      update();
      api.current = {
        update,
        turn: (d) => {
          if (d) yawTo += d * 0.45;
          else {
            yawTo = YAW;
            tiltTo = TILT;
          }
          wake();
        },
      };

      const ray = new T.Raycaster();
      const P = new T.Vector2();
      const hit = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        P.set(((e.clientX - r.left) / W) * 2 - 1, 1 - ((e.clientY - r.top) / H) * 2);
        ray.setFromCamera(P, cam);
        const f = ray.intersectObjects(blocks.map((b) => b.mesh), false)[0];
        return f && f.point.y >= 0 ? (f.object.userData.iso as string) : null;
      };
      const setHover = (iso: string | null) => {
        if (iso === hover) return;
        hover = iso;
        el.style.cursor = iso ? "pointer" : "";
        wake();
      };
      let drag: { x: number; y: number; yaw: number; tilt: number; moved: number } | null = null;
      const onButton = (e: PointerEvent) => (e.target as HTMLElement).closest?.("button");
      const down = (e: PointerEvent) => {
        if (!onButton(e)) drag = { x: e.clientX, y: e.clientY, yaw: yawTo, tilt: tiltTo, moved: 0 };
      };
      const move = (e: PointerEvent) => {
        if (drag) {
          const dx = e.clientX - drag.x;
          const dy = e.clientY - drag.y;
          drag.moved = Math.max(drag.moved, Math.hypot(dx, dy));
          if (drag.moved > 6) {
            yawTo = drag.yaw + dx * 0.0065;
            if (e.pointerType === "mouse") tiltTo = Math.min(1.45, Math.max(0.55, drag.tilt + dy * 0.004));
            setHover(null);
            wake();
          }
        } else if (e.pointerType === "mouse") setHover(el.contains(e.target as Node) && !onButton(e) ? hit(e) : null);
      };
      const up = (e: PointerEvent) => {
        if (drag && drag.moved <= 6) {
          const iso = hit(e);
          if (iso) {
            if (e.pointerType !== "mouse") hover = null;
            live.current.onPick(iso);
          }
        }
        drag = null;
      };
      const cancel = () => {
        drag = null;
      };
      const lost = (e: Event) => {
        e.preventDefault();
        live.current.onFail();
      };
      el.addEventListener("pointerdown", down);
      addEventListener("pointermove", move);
      addEventListener("pointerup", up);
      addEventListener("pointercancel", cancel);
      R.domElement.addEventListener("webglcontextlost", lost);

      stop = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        el.removeEventListener("pointerdown", down);
        removeEventListener("pointermove", move);
        removeEventListener("pointerup", up);
        removeEventListener("pointercancel", cancel);
        R.domElement.removeEventListener("webglcontextlost", lost);
        api.current = null;
        scene.traverse((o) => {
          const m = o as InstanceType<typeof T.Mesh>;
          m.geometry?.dispose();
          if (m.material) [m.material].flat().forEach((x) => x.dispose());
        });
        R.dispose();
        R.forceContextLoss();
        R.domElement.remove();
      };
      if (gone) stop();
    })().catch(() => {
      if (!gone) live.current.onFail();
    });
    return () => {
      gone = true;
      stop();
    };
  }, []);

  const turn = "grid size-10 place-items-center rounded-[3px] bg-white text-[#2b3238] ring-1 ring-inset ring-[#cfd5da] transition-colors hover:bg-[#eef1f4]";
  return (
    <div ref={box} role="group" aria-label={props.label} className="relative mx-auto aspect-[4/3] max-h-[36rem] w-full cursor-grab touch-pan-y select-none active:cursor-grabbing sm:aspect-[600/440]">
      <span ref={home} aria-hidden="true" className="pointer-events-none invisible absolute left-0 top-0 whitespace-nowrap text-[0.8125rem] font-bold text-ink [text-shadow:0_0_3px_#fff,0_0_3px_#fff,0_0_6px_#fff] max-sm:hidden">
        TCoEFS, Jos
      </span>
      <span ref={tag} aria-hidden="true" className="pointer-events-none invisible absolute left-0 top-0 whitespace-nowrap rounded-[3px] bg-[#23282c] px-2.5 py-1 text-[0.8125rem] font-semibold tabular-nums text-white" />
      <div className="absolute bottom-0 right-0 flex gap-1.5">
        <button type="button" onClick={() => api.current?.turn(-1)} aria-label="Turn the map left" className={turn}>
          <ArrowLeft aria-hidden="true" className="size-4" />
        </button>
        <button type="button" onClick={() => api.current?.turn(1)} aria-label="Turn the map right" className={turn}>
          <ArrowRight aria-hidden="true" className="size-4" />
        </button>
        <button type="button" onClick={() => api.current?.turn(0)} aria-label="Put the map back" className={turn}>
          <RotateCcw aria-hidden="true" className="size-4" />
        </button>
      </div>
    </div>
  );
}
