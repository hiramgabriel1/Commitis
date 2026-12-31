"use client";
import { useEffect, useImperativeHandle, useRef, type Ref } from "react";

export type MonitorHandle = { beat: (strength: number) => void; flat: () => void };

// Forma de un latido: P, QRS y T, en el intervalo 0..1.
function wave(t: number) {
  const g = (c: number, w: number, a: number) => a * Math.exp(-(((t - c) / w) ** 2));
  return g(0.18, 0.045, 0.13) + g(0.36, 0.014, -0.16) + g(0.41, 0.017, 1) + g(0.46, 0.016, -0.34) + g(0.68, 0.07, 0.22);
}

/** Electro en vivo que cruza la portada. Cada tecla del campo agrega un latido. */
export function Monitor({ ref }: { ref: Ref<MonitorHandle> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const beats = useRef<{ at: number; s: number }[]>([]);
  const flatUntil = useRef(0);

  useImperativeHandle(ref, () => ({
    beat(s) { beats.current.push({ at: performance.now(), s }); },
    flat() {
      const now = performance.now();
      beats.current = beats.current.filter((b) => b.at < now - 200);
      flatUntil.current = now + 2600;
    },
  }), []);

  useEffect(() => {
    const el = canvas.current!;
    const c = el.getContext("2d")!;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const LEN = 620; // ms por latido
    const SPEED = 0.2; // px por ms
    let raf = 0, next = 0, w = 0, h = 0, seen = true;
    const size = () => {
      const r = Math.min(devicePixelRatio, 2);
      w = el.clientWidth; h = el.clientHeight;
      el.width = w * r; el.height = h * r;
      c.setTransform(r, 0, 0, r, 0, 0);
      if (calm) draw(performance.now());
    };
    function draw(now: number) {
      c.clearRect(0, 0, w, h);
      const head = w * 0.94, mid = h * 0.62, amp = Math.min(96, h * 0.3);
      beats.current = beats.current.filter((b) => (now - b.at) * SPEED < w + 300);
      c.beginPath();
      for (let x = 0; x <= head; x += 1.5) {
        const t = now - (head - x) / SPEED;
        let v = 0;
        for (const b of beats.current) { const p = (t - b.at) / LEN; if (p > 0 && p < 1) v += wave(p) * b.s; }
        c.lineTo(x, mid - Math.max(-0.7, Math.min(1.6, v)) * amp);
        if (x + 1.5 > head) {
          c.strokeStyle = now < flatUntil.current ? "#c3202f" : "#1c2433";
          c.lineWidth = 3; c.lineJoin = "round"; c.stroke();
          c.beginPath(); c.arc(x, mid - v * amp, 7, 0, 7); c.fillStyle = "#c3202f"; c.fill();
        }
      }
    }
    // Historia previa, para que la línea no arranque vacía.
    const t0 = performance.now();
    for (let t = t0 - 9000; t < t0; t += 1500) beats.current.push({ at: t, s: 0.8 });
    next = t0 + 500;
    size();
    const ro = new ResizeObserver(size); ro.observe(el);
    const loop = (now: number) => {
      if (now > next) { if (now > flatUntil.current) beats.current.push({ at: now, s: 0.8 }); next = now + 1500; }
      draw(now);
      raf = seen ? requestAnimationFrame(loop) : 0;
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen && !raf && !calm) raf = requestAnimationFrame(loop);
    });
    io.observe(el);
    return () => { cancelAnimationFrame(raf); raf = -1; seen = false; ro.disconnect(); io.disconnect(); };
  }, []);

  return <canvas ref={canvas} className="monitor" aria-hidden />;
}
