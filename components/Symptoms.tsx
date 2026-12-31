"use client";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { useRef, useState, type ReactNode } from "react";
import { COPY, type Copy, type Lang } from "@/lib/copy";
import log from "@/data/log.json";

type Text = Copy["symptoms"];

/** Hoja a pantalla completa: se queda fija mientras la siguiente la cubre. */
function Sheet({ className, children }: { className: string; children: (p: MotionValue<number>) => ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const scale = useTransform(scrollYProgress, [0.62, 1], [1, 0.9]);
  const rotate = useTransform(scrollYProgress, [0.62, 1], [0, -2.5]);
  return (
    <div className="pin" ref={ref}>
      <motion.section className={`full ${className}`} style={{ scale, rotate }}>{children(scrollYProgress)}</motion.section>
    </div>
  );
}

function Log({ p, t }: { p: MotionValue<number>; t: Text }) {
  const calm = useReducedMotion();
  const [n, setN] = useState(0);
  useMotionValueEvent(p, "change", (v) => setN(Math.max(0, Math.min(log.length, Math.round(((v - 0.22) / 0.36) * log.length)))));
  const shown = calm ? log.length : n;
  return (
    <>
      <div className="copy">
        <h2><b>{shown}</b> {t.fixes}</h2>
        <p>{t.fixesText}</p>
      </div>
      <ol className="printer">
        {log.map(([t, m], i) => <li key={i} className={i < shown ? "on" : ""}><b>{t}</b> {m}</li>)}
      </ol>
    </>
  );
}

function Clock({ p, t }: { p: MotionValue<number>; t: Text }) {
  const calm = useReducedMotion();
  const [m, setM] = useState(0);
  useMotionValueEvent(p, "change", (v) => setM(Math.max(0, Math.min(34, Math.round(((v - 0.25) / 0.33) * 34)))));
  const min = calm ? 34 : m;
  const a = ((8 + min) / 60) * 360;
  return (
    <>
      <div className="copy">
        <p className={`commit ${min < 34 ? "" : "off"}`}><b>11:08</b> persist data from clerk</p>
        <h2><b>{min}</b> {t.minutes}</h2>
        <p className={`commit late ${min < 34 ? "" : "on"}`}><b>11:42</b> fix: removed clerk</p>
      </div>
      <svg className="clock" viewBox="-110 -110 220 220" aria-hidden>
        <circle r="104" />
        {Array.from({ length: 60 }, (_, i) => <line key={i} y1={i % 5 ? -96 : -90} y2="-100" transform={`rotate(${i * 6})`} />)}
        <path className="slice" d={`M0 0L${xy(48)}A86 86 0 ${min > 30 ? 1 : 0} 1 ${xy(a)}Z`} />
        <line className="hh" y2="-48" transform={`rotate(${330 + a / 12})`} />
        <line className="mm" y2="-82" transform={`rotate(${a})`} />
        <circle className="hub" r="6" />
      </svg>
    </>
  );
}
const xy = (deg: number) => {
  const r = ((deg - 90) * Math.PI) / 180;
  return `${(86 * Math.cos(r)).toFixed(2)} ${(86 * Math.sin(r)).toFixed(2)}`;
};

const SLIPS = ["13:30", "13:32", "13:35", "13:36", "13:38", "13:39", "13:39"];
function Slip({ p, i, t }: { p: MotionValue<number>; i: number; t: string }) {
  const at = 0.2 + i * 0.05;
  const y = useTransform(p, [at, at + 0.07], [-900, 0]);
  const r = [-4, 3, -2, 5, -6, 2, -3][i];
  const rotate = useTransform(p, [at, at + 0.07], [r * 7, r]);
  return <motion.li style={{ y, rotate, x: `${[0, 14, 4, 18, -3, 11, 6][i]}%` }}>README.md <span>{t}</span></motion.li>;
}

export function Symptoms({ lang }: { lang: Lang }) {
  const t = COPY[lang].symptoms;
  return (
    <div className="symptoms">
      <Sheet className="yellow">{(p) => <Log p={p} t={t} />}</Sheet>
      <Sheet className="blue">{(p) => <Clock p={p} t={t} />}</Sheet>
      <Sheet className="coral">
        {(p) => (
          <>
            <div className="copy">
              <h2><b>7</b> {t.readme}</h2>
              <p>{t.readmeText}</p>
            </div>
            <ol className="slips">{SLIPS.map((t, i) => <Slip key={i} p={p} i={i} t={t} />)}</ol>
          </>
        )}
      </Sheet>
    </div>
  );
}
