"use client";
import { useEffect, useRef } from "react";
import land from "@/data/land.json";
import { CITIES } from "@/lib/outbreak";

type V = [number, number, number];
const RAD = Math.PI / 180;
const vec = (lat: number, lon: number): V => {
  const c = Math.cos(lat * RAD);
  return [c * Math.sin(lon * RAD), Math.sin(lat * RAD), c * Math.cos(lon * RAD)];
};
const LAND: V[] = Array.from({ length: land.length / 2 }, (_, i) => vec(land[i * 2], land[i * 2 + 1]));
const GRID: V[][] = [
  ...Array.from({ length: 12 }, (_, i) => Array.from({ length: 41 }, (_, j) => vec(-80 + j * 4, i * 30))),
  ...[-60, -30, 0, 30, 60].map((lat) => Array.from({ length: 73 }, (_, j) => vec(lat, j * 5))),
];
const SPOTS = CITIES.map((c) => vec(c.lat, c.lon));

function arc(a: V, b: V): V[] {
  const w = Math.acos(Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]))) || 0.001;
  return Array.from({ length: 49 }, (_, i) => {
    const t = i / 48, s = Math.sin(w), p = Math.sin((1 - t) * w) / s, q = Math.sin(t * w) / s;
    const up = 1 + Math.sin(Math.PI * t) * (0.06 + w * 0.13);
    return [(a[0] * p + b[0] * q) * up, (a[1] * p + b[1] * q) * up, (a[2] * p + b[2] * q) * up];
  });
}

type Props = { focus: number; label: string; place: string; alt: string; onNext: () => void; onPick: (city: number) => void };

export function Globe({ focus, label, place, alt, onNext, onPick }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const live = useRef({ focus, onNext, onPick, go: (_: number) => {} });
  live.current.onNext = onNext;
  live.current.onPick = onPick;

  useEffect(() => { live.current.focus = focus; live.current.go(focus); }, [focus]);

  useEffect(() => {
    const el = canvas.current!, c = el.getContext("2d")!, L = live.current;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Un punto prerenderizado: estamparlo cuesta mucho menos que trazar miles de arcos.
    const dot = document.createElement("canvas");
    dot.width = dot.height = 32;
    const dc = dot.getContext("2d")!;
    dc.fillStyle = "#1c2433"; dc.arc(16, 16, 16, 0, 7); dc.fill();
    let w = 0, h = 0, R = 0, raf = 0, seen = false, last = 0;
    let lon = CITIES[L.focus].lon - 20, lat = 14, vLon = 0;
    let target: { lon: number; lat: number } | null = null;
    let prev = L.focus, line: V[] | null = null, lineAt = 0, hitAt = performance.now(), nextAt = performance.now() + 3600;
    let drag: { x: number; y: number; moved: number } | null = null;
    let spots: { x: number; y: number; front: boolean }[] = [];

    L.go = (i) => {
      const now = performance.now();
      target = { lon: CITIES[i].lon, lat: Math.max(-28, Math.min(38, CITIES[i].lat * 0.7)) };
      if (i !== prev) { line = arc(SPOTS[prev], SPOTS[i]); lineAt = now; hitAt = now + 1000; prev = i; }
      nextAt = now + 4200;
      if (calm) { lon = target.lon; lat = target.lat; line = null; draw(now); }
    };

    function draw(now: number) {
      const cx = w / 2, cy = h / 2;
      const sl = Math.sin(lon * RAD), cl = Math.cos(lon * RAD), sp = Math.sin(lat * RAD), cp = Math.cos(lat * RAD);
      const rot = (v: V): V => {
        const x = v[0] * cl - v[2] * sl, z = v[0] * sl + v[2] * cl;
        return [cx + x * R, cy - (v[1] * cp - z * sp) * R, v[1] * sp + z * cp];
      };
      c.clearRect(0, 0, w, h);
      c.fillStyle = "rgb(0 0 0 / .22)"; c.beginPath(); c.arc(cx + R * 0.05, cy + R * 0.06, R, 0, 7); c.fill();
      c.fillStyle = "#b9dbc6"; c.beginPath(); c.arc(cx, cy, R, 0, 7); c.fill();

      c.strokeStyle = "rgb(28 36 51 / .16)"; c.lineWidth = 1; c.beginPath();
      for (const g of GRID) {
        let on = false;
        for (const v of g) { const [x, y, z] = rot(v); if (z > 0) { if (on) c.lineTo(x, y); else c.moveTo(x, y); on = true; } else on = false; }
      }
      c.stroke();

      const s = R * 0.0165;
      for (const v of LAND) {
        const [x, y, z] = rot(v);
        if (z > 0.02) { const k = s * (0.35 + 0.65 * z); c.drawImage(dot, x - k, y - k, k * 2, k * 2); }
      }

      if (line) {
        const t = Math.min(1, (now - lineAt) / 1000), tail = Math.max(0, (now - lineAt - 1500) / 900);
        c.strokeStyle = "#c3202f"; c.lineWidth = Math.max(2, R * 0.011); c.lineCap = "round"; c.beginPath();
        let on = false;
        line.forEach((v, i) => {
          const f = i / 48, [x, y, z] = rot(v);
          const show = f <= t && f >= tail && (z > 0 || Math.hypot(x - cx, y - cy) > R);
          if (show) { if (on) c.lineTo(x, y); else c.moveTo(x, y); }
          on = show;
        });
        c.stroke();
        if (tail > 1) line = null;
      }

      spots = SPOTS.map((v, i) => {
        const [x, y, z] = rot(v), front = z > 0.05;
        if (front) {
          const r = R * (0.018 + CITIES[i].cases * 0.0006) * (0.6 + 0.4 * z);
          const p = calm ? 0.4 : (now / 2100 + i * 0.37) % 1;
          c.strokeStyle = `rgb(195 32 47 / ${1 - p})`; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r * (1 + p * 1.9), 0, 7); c.stroke();
          c.fillStyle = "#c3202f"; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
          const q = (now - hitAt) / 700;
          if (i === prev && q > 0 && q < 1) { c.lineWidth = 5 * (1 - q); c.strokeStyle = "#c3202f"; c.beginPath(); c.arc(x, y, r + R * 0.3 * q, 0, 7); c.stroke(); }
        }
        return { x, y, front };
      });
      const f = spots[prev], show = f.front && (calm || now > hitAt);
      if (!tag.current) return; // el observador puede avisar durante el desmontaje
      tag.current.style.transform = `translate(${f.x}px, ${f.y}px)`;
      tag.current.classList.toggle("on", show);
    }

    const loop = (now: number) => {
      const dt = Math.min(50, now - last || 16); last = now;
      if (!drag) {
        if (target) {
          const d = ((target.lon - lon + 540) % 360) - 180, e = 1 - Math.exp(-dt / 330);
          lon += d * e; lat += (target.lat - lat) * e;
          if (Math.abs(d) < 0.3) target = null;
        } else { lon += vLon * dt - 0.0035 * dt; vLon *= Math.exp(-dt / 420); }
        if (now > nextAt) { nextAt = now + 4200; L.onNext(); }
      }
      draw(now);
      raf = seen ? requestAnimationFrame(loop) : 0;
    };
    const size = () => {
      const r = Math.min(devicePixelRatio, 2);
      w = el.clientWidth; h = el.clientHeight; R = Math.min(w, h) * 0.43;
      el.width = w * r; el.height = h * r; c.setTransform(r, 0, 0, r, 0, 0);
      draw(performance.now());
    };
    const ro = new ResizeObserver(size); ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen && !raf && !calm) { last = 0; nextAt = performance.now() + 2600; raf = requestAnimationFrame(loop); }
    });
    io.observe(el);

    const down = (e: PointerEvent) => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; target = null; vLon = 0; el.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y, k = 57 / R;
      lon -= dx * k; lat = Math.max(-60, Math.min(60, lat + dy * k)); vLon = (-dx * k) / 16;
      drag = { x: e.clientX, y: e.clientY, moved: drag.moved + Math.abs(dx) + Math.abs(dy) };
      if (calm) draw(performance.now());
    };
    const up = (e: PointerEvent) => {
      if (!drag) return;
      const tap = drag.moved < 6; drag = null; nextAt = performance.now() + 5000;
      if (!tap) return;
      const b = el.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
      let best = -1, near = 30;
      spots.forEach((s, i) => { const d = Math.hypot(s.x - x, s.y - y); if (s.front && d < near) { near = d; best = i; } });
      if (best >= 0) { if (best === L.focus) L.go(best); else L.onPick(best); }
    };
    const cancel = () => { drag = null; };
    el.addEventListener("pointerdown", down); el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", cancel);
    return () => {
      cancelAnimationFrame(raf); raf = -1; seen = false; ro.disconnect(); io.disconnect();
      el.removeEventListener("pointerdown", down); el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", cancel);
    };
  }, []);

  return (
    <div className="globe">
      <canvas ref={canvas} role="img" aria-label={alt} />
      <div className="globe-tag" ref={tag} aria-hidden><div><b>{label}</b>{place}</div></div>
    </div>
  );
}
