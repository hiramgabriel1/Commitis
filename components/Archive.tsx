"use client";
import { motion } from "motion/react";
import Link from "next/link";
import { chartPath, COPY, type Lang } from "@/lib/copy";
import { diagnosisText } from "@/lib/diagnose";
import type { Chart } from "@/lib/profiles";

export type Card = Pick<Chart, "user" | "name" | "job" | "daily" | "diagnosis" | "finding">;

function strip(daily: number[]) {
  const max = Math.max(...daily);
  return daily.map((v, i) => `${i ? "L" : "M"}${i} 60${v ? `L${i + 0.5} ${(60 - Math.sqrt(v / max) * 54).toFixed(1)}` : ""}`).join("");
}

export function Archive({ lang, cards }: { lang: Lang; cards: Card[] }) {
  const t = COPY[lang].archive;
  return (
    <section className="archive" id="archivo">
      <h2>{t.title}</h2>
      <p className="lead">{t.lead}</p>
      <ul>
        {cards.map((p, i) => (
          <motion.li
            key={p.user} initial={{ y: 130, rotate: i % 2 ? 5 : -5 }} whileInView={{ y: 0, rotate: 0 }}
            viewport={{ once: true, margin: "0px 0px -8% 0px" }} transition={{ type: "spring", stiffness: 120, damping: 15, delay: (i % 3) * 0.09 }}
          >
            <Link href={chartPath(lang, p.user)} className="dossier">
              <span className="dossier-tab">@{p.user}</span>
              <span className="dossier-paper">
                <svg viewBox="0 0 365 64" preserveAspectRatio="none" aria-hidden><path pathLength={1} d={strip(p.daily)} /></svg>
              </span>
              <span className="dossier-front">
                <strong>{diagnosisText(p)}</strong>
                <span className="dossier-finding">{p.finding}</span>
                <span className="dossier-who">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={`https://github.com/${p.user}.png?size=96`} alt="" width={44} height={44} loading="lazy" />
                  <span><b>{p.name}</b>{p.job}</span>
                </span>
              </span>
            </Link>
          </motion.li>
        ))}
        <li className="vacant">
          <a href="#alta"><strong>{t.vacant}</strong><span>{t.vacantText}</span></a>
        </li>
      </ul>
    </section>
  );
}
