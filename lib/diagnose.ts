import { COPY, type Lang } from "./copy/index.ts";
import type { VerdictKey } from "./copy/types.ts";
import type { Exam } from "./exam.ts";

export type Verdict = {
  /** Líneas del diagnóstico, tal como se parten en la tarjeta. */
  diagnosis: string[];
  finding: string;
  stats: [string, string][];
  recipe: string[];
  prognosis: string;
};

export const diagnosisText = (v: { diagnosis: string[] }) => v.diagnosis.join(" ").replaceAll("- ", "");
export const dateOf = (i: number) => new Date(Date.UTC(2026, 0, 1 + i));
export const longDate = (i: number, lang: Lang) => dateOf(i).toLocaleDateString(COPY[lang].locale, { day: "numeric", month: "long", timeZone: "UTC" });
export const num = (n: number) => n.toLocaleString("en-US");

export function runs(daily: number[]) {
  const longest = (hit: (v: number) => boolean) => {
    let from = 0, best = { from: 0, to: -1, days: 0 };
    daily.forEach((v, i) => { if (!hit(v)) from = i + 1; else if (i - from + 1 > best.days) best = { from, to: i, days: i - from + 1 }; });
    return best;
  };
  const week = Array<number>(7).fill(0);
  daily.forEach((v, i) => { week[dateOf(i).getUTCDay()] += v; });
  const max = Math.max(...daily);
  return {
    total: daily.reduce((a, b) => a + b, 0), active: daily.filter(Boolean).length, max, peak: daily.indexOf(max),
    streak: longest((v) => v > 0), gap: longest((v) => v === 0), week, topDay: week.indexOf(Math.max(...week)),
  };
}

/** Cada regla mide qué tanto rebasa su umbral. Gana la más alta. Los textos viven en lib/copy. */
export function diagnose(e: Exam, lang: Lang): Verdict {
  const r = runs(e.daily), n = e.sample, t = COPY[lang], name = t.statNames;
  const night = e.hours.slice(0, 5).reduce((a, b) => a + b, 0);
  const weekend = r.week[0] + r.week[6], top = r.week[r.topDay];
  const enough = n >= 25 ? 1 : 0, busy = r.total >= 60 ? 1 : 0;
  const pct = (a: number, b: number) => `${Math.round((a / Math.max(b, 1)) * 100)}%`;
  const text = t.verdicts({
    born: e.bornCount, dead: e.deadCount, gap: r.gap.days, free: 365 - r.active, readmes: e.readmes, day: r.topDay,
    repeatMsg: e.repeat?.msg ?? "", repeatN: e.repeat?.n ?? 0, night: pct(night, n), weekend: pct(weekend, r.total),
    dayShare: pct(top, r.total), fixes: pct(e.fixes, n), repos: num(e.repos), max: num(r.max), total: num(r.total), peakDate: longDate(r.peak, lang),
  });

  if (!r.total) {
    const { label, ...zero } = text.zero;
    return { ...zero, stats: [["0", label], ["365", name.free], [num(e.repos), name.repos]] };
  }
  const rules: [VerdictKey, number, string][] = [
    ["births", e.bornCount >= 6 ? (e.deadCount / e.bornCount / 0.5) * Math.min(1.5, e.bornCount / 12) : 0, num(e.deadCount)],
    ["gap", (r.gap.days / 45) * busy, num(r.gap.days)],
    ["restless", r.active / 300, num(365 - r.active)],
    ["night", (night / Math.max(n, 1) / 0.18) * enough, pct(night, n)],
    ["weekend", (weekend / r.total / 0.4) * busy, pct(weekend, r.total)],
    ["weekday", (top / r.total / 0.27) * busy, pct(top, r.total)],
    ["repos", e.repos / 250, num(e.repos)],
    ["repeat", e.repeat ? (e.repeat.n / Math.max(n, 1) / 0.12) * enough : 0, num(e.repeat?.n ?? 0)],
    ["fixes", (e.fixes / Math.max(n, 1) / 0.35) * enough, pct(e.fixes, n)],
    ["readme", (e.readmes / Math.max(n, 1) / 0.18) * enough, num(e.readmes)],
    ["fever", (r.max / r.total / 0.14) * busy, num(r.max)],
    ["secret", r.total >= 150 && e.commits !== null && e.commits < r.total * 0.05 ? 1.45 : 0, num(e.commits ?? 0)],
    ["low", r.total < 60 ? 1.6 : 0, num(r.total)],
    ["common", 0.55, num(r.total)],
  ];
  const [win, second] = rules.sort((a, b) => b[1] - a[1]).map(([key, score, value]) => ({ ...text[key], score, stat: [value, text[key].label] as [string, string] }));
  const extra: [string, string][] = [[num(r.total), name.total], [num(r.active), name.active], [num(r.streak.days), name.streak]];
  const stats: [string, string][] = [win.stat];
  for (const s of [...(second.score > 0.7 ? [second.stat] : []), ...extra]) if (stats.length < 3 && !stats.some((x) => x[1] === s[1])) stats.push(s);
  return {
    diagnosis: win.diagnosis, finding: win.finding, stats, prognosis: win.prognosis,
    recipe: [win.recipe[0], win.recipe[1], second.score > 0.7 ? second.recipe[0] : win.recipe[2]],
  };
}
