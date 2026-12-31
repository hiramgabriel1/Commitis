"use client";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { COPY, homePath, LANG_NAME, type Copy, type Lang } from "@/lib/copy";
import { Admit } from "./Admit";
import { Monitor, type MonitorHandle } from "./Monitor";

const PAPER = ["#fbfbf7", "#f1d44c", "#bcd3ec", "#ee9d7c", "#b9dbc6"];
const TILT = [-3, 5, -8, 9, -13];

function Pile({ sheets }: { sheets: Copy["hero"]["sheets"] }) {
  const calm = useReducedMotion();
  const [top, setTop] = useState(0);
  const [hold, setHold] = useState(false);
  useEffect(() => {
    if (calm || hold) return;
    const t = setInterval(() => { if (!document.hidden) setTop((v) => v + 1); }, 2800);
    return () => clearInterval(t);
  }, [calm, hold]);
  const n = sheets.length;
  return (
    <div className="pile" onPointerEnter={() => setHold(true)} onPointerLeave={() => setHold(false)}>
      {sheets.map((s, i) => {
        const depth = (((i - top) % n) + n) % n;
        const leaving = depth === n - 1 && top > 0;
        return (
          <motion.article
            key={s.head} className="sheet" style={{ background: PAPER[i] }} aria-hidden={depth !== 0}
            initial={{ y: 700, x: 0, rotate: 30, opacity: 1 }}
            animate={{
              // La hoja de arriba sale volando y vuelve por debajo del montón.
              x: leaving ? [0, 330, depth * 9] : depth * 9,
              y: leaving ? [0, -70, depth * -7] : depth * -7,
              rotate: leaving ? [TILT[0], 24, TILT[depth]] : TILT[depth],
              zIndex: leaving ? [n + 1, n + 1, 0] : n - depth,
            }}
            transition={{
              duration: leaving ? 0.8 : 0.6, ease: [0.2, 0.8, 0.2, 1], delay: top === 0 ? 0.35 + (n - depth) * 0.11 : 0,
              zIndex: leaving ? { duration: 0.8, times: [0, 0.45, 0.46] } : { duration: 0 },
            }}
          >
            <header>{s.head}</header>
            <strong className={s.big.length > 4 ? "long" : ""}>{s.big}</strong>
            <p>{s.text}</p>
          </motion.article>
        );
      })}
    </div>
  );
}

export function Hero({ lang }: { lang: Lang }) {
  const t = COPY[lang], other: Lang = lang === "es" ? "en" : "es";
  const monitor = useRef<MonitorHandle>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const x = useSpring(px, { stiffness: 90, damping: 16 });
  const y = useSpring(py, { stiffness: 90, damping: 16 });
  const rotateY = useTransform(x, [-1, 1], [-13, 13]);
  const rotateX = useTransform(y, [-1, 1], [9, -9]);
  const move = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    px.set((e.clientX / innerWidth) * 2 - 1);
    py.set((e.clientY / innerHeight) * 2 - 1);
  };
  let k = 0;
  return (
    <header className="hero" id="inicio" onPointerMove={move}>
      <nav className="nav">
        <a className="logo" href="#inicio">
          <svg viewBox="0 0 34 20" aria-hidden><path d="M1 12h8l3-9 5 15 4-10 2 4h10" /></svg>Commitis
        </a>
        <div><a href="#brote">{t.nav.outbreak}</a><a href="#archivo">{t.nav.patients}</a><a href={homePath(other)} hrefLang={other} lang={other} aria-label={LANG_NAME[other]}>{other.toUpperCase()}</a></div>
      </nav>
      <Monitor ref={monitor} />
      <div className="hero-copy">
        <h1 aria-label={t.hero.lines.join(" ")}>
          {t.hero.lines.map((l) => (
            <span className="line" key={l} aria-hidden>
              {[...l].map((c, i) => <i key={i} style={{ animationDelay: `${0.15 + k++ * 0.034}s` }}>{c === " " ? "\u00a0" : c}</i>)}
            </span>
          ))}
        </h1>
        <p className="lead">{t.hero.lead}</p>
        <Admit
          lang={lang}
          id="usuario"
          onBeat={() => monitor.current?.beat(0.75)}
          onResult={(ok) => (ok ? monitor.current?.beat(1.5) : monitor.current?.flat())}
        />
      </div>
      <motion.div className="hero-pile" style={{ rotateX, rotateY }}><Pile sheets={t.hero.sheets} /></motion.div>
    </header>
  );
}
