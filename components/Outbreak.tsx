"use client";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useState } from "react";
import { COPY, type Lang } from "@/lib/copy";
import { CASES, CITIES } from "@/lib/outbreak";
import { Globe } from "./Globe";

const TOTAL = CITIES.reduce((n, c) => n + c.cases, 0);

export function Outbreak({ lang }: { lang: Lang }) {
  const t = COPY[lang].outbreak;
  // `step` crece siempre: sirve de clave para que cada ficha entre una sola vez.
  const [step, setStep] = useState(2);
  const [picked, setPicked] = useState<number | null>(null);
  const next = useCallback(() => { setPicked(null); setStep((s) => s + 1); }, []);
  const show = (i: number) => ({ city: CASES[i], place: t.cities[CASES[i]], what: t.cases[i][0], symptom: t.cases[i][1] });
  const at = (s: number) => show(((s % CASES.length) + CASES.length) % CASES.length);
  const pick = useCallback((city: number) => setPicked(city), []);
  const now = picked === null ? at(step) : show(CASES.indexOf(picked));

  return (
    <section className="outbreak" id="brote">
      <div className="outbreak-copy">
        <h2>{t.title}</h2>
        <p className="lead"><b>{TOTAL + step - 2}</b> {t.lead(CITIES.length)}</p>
        <ul className="feed" aria-label={t.feed}>
          <AnimatePresence initial={false} mode="popLayout">
            {[step, step - 1, step - 2].map((s) => (
              <motion.li
                key={s} layout
                initial={{ opacity: 0, y: -60, rotate: -5 }} animate={{ opacity: 1, y: 0, rotate: s % 2 ? 0.8 : -0.8 }}
                exit={{ opacity: 0, y: 40 }} transition={{ type: "spring", stiffness: 260, damping: 24 }}
              >
                <b>{at(s).what}</b><span>{at(s).place}</span><p>{at(s).symptom}</p>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <p className="sample">{t.sample}</p>
      </div>
      <Globe focus={now.city} label={now.what} place={now.place} alt={t.globe} onNext={next} onPick={pick} />
    </section>
  );
}
