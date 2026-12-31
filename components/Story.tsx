"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import log from "@/data/log.json";
import { chartPath, COPY, homePath, LANG_NAME, type Copy, type Lang } from "@/lib/copy";
import { dateOf, diagnosisText, longDate, num, runs } from "@/lib/diagnose";
import type { Chart } from "@/lib/profiles";
import "@/app/story.css";

const vars = (v: Record<string, string | number>) => v as CSSProperties;
type Text = Copy["story"];
/** Lo que recibe cada hoja: expediente, idioma y textos. */
type Props = { p: Chart; lang: Lang };

/** Una hoja: clase de papel, título del folio y contenido. */
type Page = { k: string; folio?: string; dark?: boolean; body: ReactNode };

function Cardio({ p, lang }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const [H, setH] = useState(126);
  useEffect(() => {
    const stage = ref.current!.closest(".stage")!;
    const fit = () => {
      const r = stage.getBoundingClientRect();
      if (!r.width || !r.height) return; // pestaña de fondo: aún no tiene tamaño
      const u = Math.min(r.width / 100, r.height / 177.8);
      setH(126 + Math.max(0, r.height / u - 177.8));
    };
    const ro = new ResizeObserver(fit); ro.observe(stage);
    return () => ro.disconnect();
  }, []);
  // El trazo corre hacia abajo: un día por paso, pico hacia la derecha.
  const X = 17, { max, peak, gap, total } = runs(p.daily);
  const Y = (i: number) => +((i / 364) * (H - 4) + 2).toFixed(2);
  const d = `M${X} ${Y(0)}` + p.daily.map((v, i) => v ? `L${X} ${Y(i - 0.5)}L${(X + (v / Math.max(max, 1)) * 62).toFixed(2)} ${Y(i)}L${X} ${Y(i + 0.5)}` : `L${X} ${Y(i)}`).join("");
  const isLong = gap.days > 14, t = COPY[lang].story.cardio;
  return (
    <div ref={ref}>
      <h2>{t.title}</h2>
      <svg viewBox={`0 0 100 ${H}`} role="img" aria-label={total ? t.alt(max, longDate(peak, lang)) : t.altEmpty}>
        {COPY[lang].months.map((m, i) => <text key={m} x="5" y={Y((Date.UTC(2026, i, 1) - Date.UTC(2026, 0, 1)) / 864e5) + 2.4}>{m}</text>)}
        <path className="trace" pathLength={1} d={d} />
        {isLong && <path d={`M${X} ${Y(gap.from)}V${Y(gap.to)}`} style={{ stroke: "var(--red)", strokeWidth: 1.4 }} />}
        {max > 0 && <text x="81" y={Y(peak) + 1.2}>{num(max)}</text>}
      </svg>
      {isLong && (
        <div className="flat" style={{ top: `calc(${46 + Math.max(12, Math.min(Y(gap.from) - 4, H - 52))}*var(--u))` }}>
          <b>{gap.days} {t.days}</b>{t.flat(longDate(gap.from, lang), longDate(gap.to, lang))} {p.user === "hiramgabriel1" ? t.hiram : gap.to === 364 ? t.waiting : t.back}
        </div>
      )}
    </div>
  );
}

function Blood({ p, lang }: Props) {
  const t = COPY[lang].story.blood, all = p.langs.reduce((n, l) => n + l.n, 0);
  let y = 0;
  return (
    <>
      <h2>{all ? <>{t.title} {p.langs[0].name}{p.langs.length > 1 ? "+" : "−"}</> : t.unknown}</h2>
      <div className="vial">
        <div className="tube">
          {p.langs.map((l, i) => { const h = (l.n / all) * 100; y += h; return <i key={l.name} style={vars({ "--y": `${100 - y}%`, "--h": `${h}%`, "--i": i })} />; })}
        </div>
        <ul>
          {p.langs.map((l) => <li key={l.name}><b>{l.name}</b>{t.repos(l.n)}</li>)}
          {!all && <li><b>{t.noSample}</b>{t.noSampleText}</li>}
        </ul>
      </div>
      <p className="pen foot">{!all ? t.foot.none : p.langs.length > 3 ? t.foot.many : p.langs.length > 1 ? t.foot.some : t.foot.one}</p>
    </>
  );
}

function Births({ p, lang }: Props) {
  const { bornCount: n, deadCount: dead } = p, t = COPY[lang].story.births;
  if (!n) {
    return (
      <>
        <div className="row"><div className="big">0</div><p>{t.none}</p></div>
        <div className="blank">{t.blank}</div>
        <p className="pen foot">{t.noneFoot}</p>
      </>
    );
  }
  return (
    <>
      <div className="row">
        <div className="big">{n}</div>
        <p>{t.text(n, dead)}</p>
      </div>
      <ul className={n < 8 ? "few" : ""}>{p.born.map((r, i) => <li key={r.name} className={r.dead ? "x" : ""} style={vars({ "--i": i })}><span>{r.name}</span></li>)}</ul>
      <p className="pen foot">{n > p.born.length ? t.more(n - p.born.length) : dead > n / 2 ? t.most : dead ? t.some : t.alive}</p>
    </>
  );
}

function Burst({ p, lang }: Props) {
  const b = p.burst!, t = COPY[lang].story.burst;
  return (
    <>
      <div className="row"><div className="big">{b.n}</div><p>{t.text(longDate(b.day, lang), COPY[lang].days[dateOf(b.day).getUTCDay()], b.repo)}</p></div>
      <ol>{b.log.map(([time, m], i) => <li key={i} style={vars({ "--i": i })}><b>{time}</b>{m}</li>)}</ol>
      <p className="pen foot">{b.n >= 15 ? t.hot : t.mild}</p>
    </>
  );
}

function Fever({ p, lang }: Props) {
  const t = COPY[lang].story.fever, r = runs(p.daily), hot = Math.min(1, Math.log10(r.max + 1) / 2.6);
  return (
    <>
      <div className="row"><div className="big">{num(r.max)}</div><p>{r.max ? t.text(r.max, longDate(r.peak, lang), COPY[lang].days[dateOf(r.peak).getUTCDay()]) : t.none}</p></div>
      <svg className="thermo" viewBox="0 0 100 86" aria-hidden>
        <rect x="24" y="4" width="14" height="64" rx="7" /><circle cx="31" cy="70" r="13" />
        <rect className="mercury" x="28" y={62 - hot * 54} width="6" height={10 + hot * 54} /><circle className="mercury" cx="31" cy="70" r="9" />
        {t.marks.map((m, i) => <g key={m}><path d={`M42 ${10 + i * 17}h7`} /><text x="53" y={12.2 + i * 17}>{m}</text></g>)}
      </svg>
      <p className="pen foot">{hot > 0.75 ? t.hot : hot > 0.4 ? t.warm : t.cold}</p>
    </>
  );
}

function Clock({ p, lang }: Props) {
  const t = COPY[lang].story.clock, max = Math.max(...p.hours), h = p.hours.indexOf(max);
  const note = t.foot[[5, 9, 13, 16, 20, 24].findIndex((end) => h < end)];
  return (
    <>
      <h2>{t.title} {String(h).padStart(2, "0")}:00</h2>
      <svg className="dial" viewBox="-50 -50 100 100" role="img" aria-label={t.alt(h, max)}>
        {p.hours.map((n, i) => (
          <g key={i} transform={`rotate(${i * 15})`}>
            <path className={i === h ? "top" : ""} d={`M0 -14V${-14.5 - (n / Math.max(max, 1)) * 25}`} style={vars({ "--i": i })} />
          </g>
        ))}
        {[0, 6, 12, 18].map((n) => { const a = ((n * 15 - 90) * Math.PI) / 180; return <text key={n} x={(Math.cos(a) * 46).toFixed(2)} y={(Math.sin(a) * 46 + 1.6).toFixed(2)}>{n}h</text>; })}
      </svg>
      <p className="small">{t.text(max, p.sample)}</p>
      <p className="pen foot">{note}</p>
    </>
  );
}

function Week({ p, lang }: Props) {
  const { week, topDay, total } = runs(p.daily), max = Math.max(...week, 1);
  const t = COPY[lang].story.week, days = COPY[lang].days, calm = week.indexOf(Math.min(...week));
  return (
    <>
      <h2>{total ? t.title(days[topDay]) : t.none}</h2>
      <ol className="week">
        {[1, 2, 3, 4, 5, 6, 0].map((k, i) => <li key={k} className={total && k === topDay ? "top" : ""} style={vars({ "--w": week[k] / max, "--i": i })}><span>{days[k]}</span><i /><b>{num(week[k])}</b></li>)}
      </ol>
      <p className="pen foot">{!total ? t.noneFoot : topDay === 0 || topDay === 6 ? t.weekend : week[calm] < max * 0.3 ? t.calm(days[calm]) : t.all}</p>
    </>
  );
}

const SLIP_X = [2, 14, 5, 17, 0, 12, 7], SLIP_R = [-2, 1.5, -1, 2.5, -3, 1, -1.5];
function Slips({ items }: { items: [string, string][] }) {
  return (
    <div className="slips">
      {items.map(([m, when], i) => <div className="slip" key={i} style={vars({ "--i": i, "--x": SLIP_X[i], "--r": `${SLIP_R[i]}deg` })}><em>{m}</em><span>{when}</span></div>)}
    </div>
  );
}

function Repeat({ p, lang }: Props) {
  const { msg, n, times } = p.repeat!, t = COPY[lang].story.repeat;
  return (
    <>
      <h2>{t.title(n)}</h2>
      <Slips items={times.map((d) => [msg, t.date(Number(d.slice(3)), COPY[lang].months[Number(d.slice(0, 2)) - 1])])} />
      <p className="pen foot">{n >= 10 ? t.many : t.few}</p>
    </>
  );
}

function Streak({ p, lang }: Props) {
  const { streak, active } = runs(p.daily), t = COPY[lang].story.streak;
  return (
    <>
      <div className="big">{streak.days}</div>
      <h2>{t.title(streak.days)}</h2>
      <div className="year" role="img" aria-label={t.alt(active)}>{p.daily.map((v, i) => <i key={i} className={i >= streak.from && i <= streak.to ? "hot" : v ? "on" : ""} />)}</div>
      <p className="pen foot">{streak.days > 30 ? t.long : streak.days > 6 ? t.week : streak.days ? t.short : t.none}</p>
    </>
  );
}

function Notes({ p, lang }: Props) {
  return (
    <>
      <h2>{COPY[lang].story.notes}</h2>
      <ul>{p.notes.map((n, i) => <li key={i}>{n.before}{n.mark && <mark>{n.mark}</mark>}{n.after}<span className="pen" style={vars({ "--i": i })}>{COPY[lang].notes[n.note].replace("{v}", String(n.v))}</span></li>)}</ul>
    </>
  );
}

const README = ["13:30", "13:32", "13:35", "13:36", "13:38", "13:39", "13:39"];
const TYPOS: ReactNode[] = [
  <>feat: <mark>endpoitn</mark> to save…</>,
  <>feat: <mark>endpint</mark> to view…</>,
  <>feat: <mark>ednpoint</mark> to auto…</>,
  <><mark>frist</mark> commit</>,
  <>feat: error</>,
];

/** Hojas escritas a mano para el paciente cero. */
const hiram = (t: Text) => ({
  log: (
    <>
      <div className="row"><div className="big">20</div><p>{t.burst.hiram}</p></div>
      <ol>{log.map(([time, m], i) => <li key={i} style={vars({ "--i": i })}><b>{time}</b>{m}</li>)}</ol>
      <p className="pen foot">{t.burst.hot}</p>
    </>
  ),
  clerk: (
    <>
      <div className="entry">{t.hiram.clerkIn}<b>persist data from clerk</b></div>
      <div className="gap"><div className="big">34</div><p>{t.hiram.clerk}</p></div>
      <div className="entry after">{t.hiram.clerkOut}<b>fix: removed clerk</b></div>
      <p className="pen foot">{t.hiram.clerkFoot}</p>
    </>
  ),
  readme: (
    <>
      <h2>{t.hiram.readme}</h2>
      <Slips items={README.map((time) => ["README.md", time])} />
      <p className="pen foot">{t.hiram.readmeFoot}</p>
    </>
  ),
  typos: (
    <>
      <h2>{t.hiram.typos}</h2>
      <ul>{TYPOS.map((msg, i) => <li key={i}>{msg}<span className="pen" style={vars({ "--i": i })}>{t.hiram.typoNotes[i]}</span></li>)}</ul>
    </>
  ),
});

async function drawCard(el: HTMLCanvasElement, p: Chart, t: Text) {
  const css = getComputedStyle(document.documentElement);
  const fam = (v: string, alt: string) => `${css.getPropertyValue(v).trim() || alt}, ${alt}`;
  const type = fam("--f-type", "monospace"), form = fam("--f-form", "sans-serif"), pen = fam("--f-pen", "cursive");
  await Promise.allSettled([`700 90px ${type}`, `400 40px ${type}`, `800 40px ${form}`, `600 36px ${form}`, `400 66px ${pen}`].map((f) => document.fonts.load(f)));
  const c = el.getContext("2d")!, ink = "#1c2433", red = "#c3202f";
  const text = (s: string, x: number, y: number, font: string, color = ink) => { c.font = font; c.fillStyle = color; c.fillText(s, x, y); };
  // Baja el cuerpo de letra hasta que la línea quepa en la ficha.
  const fit = (s: string, size: number, make: (n: number) => string, width = 940) => { do { c.font = make(size); size -= 2; } while (c.measureText(s).width > width); return c.font; };
  const rule = (y: number) => { c.fillStyle = ink; c.fillRect(70, y, 940, 3); };
  c.textAlign = "left"; c.fillStyle = "#fbfbf7"; c.fillRect(0, 0, 1080, 1500);
  text(`${t.diagnosis} 2026`, 70, 115, `800 44px ${form}`);
  c.textAlign = "right"; text(`@${p.user}`, 1010, 115, `400 40px ${type}`); c.textAlign = "left"; rule(145);
  c.letterSpacing = "-5px";
  const longest = p.diagnosis.reduce((a, b) => (b.length > a.length ? b : a)), f = fit(longest, 176, (n) => `700 ${n}px ${type}`);
  p.diagnosis.forEach((l, i) => text(l, 62, 310 + i * 155, f));
  c.letterSpacing = "0px"; rule(690);
  p.stats.forEach(([n, l], i) => { const x = 70 + i * 325; text(n, x, 825, fit(n, 130, (s) => `700 ${s}px ${type}`, 285), red); text(l, x, 875, `600 34px ${form}`); });
  rule(925); text(t.recipe, 70, 1000, `800 44px ${form}`);
  p.recipe.forEach((s, i) => text(s, 70, 1070 + i * 62, fit(s, 40, (n) => `400 ${n}px ${type}`)));
  text(p.prognosis, 70, 1335, fit(p.prognosis, 66, (n) => `400 ${n}px ${pen}`), red);
  text(t.credit, 70, 1440, `600 30px ${form}`);
}

export function Story({ profile: p, lang }: { profile: Chart; lang: Lang }) {
  const t = COPY[lang].story, other: Lang = lang === "es" ? "en" : "es";
  const card = useRef<HTMLCanvasElement>(null);
  const [at, setAt] = useState(0);
  const [paused, setPaused] = useState(false);
  const own = p.user === "hiramgabriel1" ? hiram(t) : null;

  const { total } = runs(p.daily);
  // Las hojas de commits dependen de lo público; cada una tiene suplente, así nunca hay menos de 8.
  const pages: Page[] = [
    { k: "s0", body: <>
      <div className="folder" data-tab={`${t.tab} ${p.user[0].toUpperCase()}`}>
        <h1>{t.cover[0]}<br />{t.cover[1]}<br />{t.cover[2]}</h1>
        <dl><dt>{t.patient}</dt><dd>@{p.user}</dd><dt>{t.job}</dt><dd>{p.job}</dd><dt>{t.repos}</dt><dd>{num(p.repos)} {t.counting}</dd><dt>{t.admitted}</dt><dd>{total ? t.walkedIn : t.visiting}</dd></dl>
      </div>
      <div className="stamp">{t.stamp[0]}<br />{t.stamp[1]}</div>
    </> },
    { k: "s9", folio: t.folio.blood, dark: true, body: <Blood p={p} lang={lang} /> },
    { k: "s1", folio: t.folio.births, body: <Births p={p} lang={lang} /> },
    { k: "s2", folio: t.folio.cardio, body: <Cardio p={p} lang={lang} /> },
    p.burst ? { k: "s3", folio: t.folio.burst, body: own ? own.log : <Burst p={p} lang={lang} /> } : { k: "s3", folio: t.folio.fever, body: <Fever p={p} lang={lang} /> },
    ...(own ? [{ k: "s4", folio: t.folio.allergy, body: own.clerk }] : []),
    ...(p.sample >= 10 ? [{ k: "s10", folio: t.folio.clock, dark: true, body: <Clock p={p} lang={lang} /> }] : []),
    { k: "s8", folio: t.folio.week, body: <Week p={p} lang={lang} /> },
    p.repeat ? { k: "s5", folio: t.folio.repeat, body: own ? own.readme : <Repeat p={p} lang={lang} /> } : { k: "s11", folio: t.folio.streak, body: <Streak p={p} lang={lang} /> },
    ...(own || p.notes.length >= 3 ? [{ k: "s6", folio: t.folio.notes, body: own ? own.typos : <Notes p={p} lang={lang} /> }] : []),
    { k: "s7", dark: true, body: <>
      <canvas ref={card} width={1080} height={1500} role="img" aria-label={`${t.diagnosis}: ${diagnosisText(p)}. ${p.finding} ${p.prognosis}`} />
      <div className="acts"><button className="main" onClick={save}>{t.download}</button><button onClick={() => setAt(0)}>{t.again}</button></div>
    </> },
  ];
  const end = pages.length - 1;
  const go = useCallback((by: number) => setAt((v) => Math.max(0, Math.min(end, v + by))), [end]);

  useEffect(() => { void drawCard(card.current!, p, t); }, [p, t]);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === " " && !(e.target as HTMLElement).closest("button,a")) { e.preventDefault(); setPaused((v) => !v); }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [go]);

  function save() {
    card.current!.toBlob((b) => {
      if (!b) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(b); a.download = `${t.file}-2026-${p.user}.png`; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
  }
  function tap(e: MouseEvent<HTMLElement>) {
    if ((e.target as HTMLElement).closest("button,a")) return;
    const r = e.currentTarget.getBoundingClientRect();
    go(e.clientX - r.left < r.width / 3 ? -1 : 1);
  }

  return (
    <div className="story">
      <button className="side" aria-label={t.prev} disabled={!at} onClick={() => go(-1)}>←</button>
      <main className={`stage ${paused ? "paused" : ""} ${pages[at].dark ? "last" : ""}`} onClick={tap}>
        <div className="bars">
          {pages.map((_, i) => <i key={i} className={i < at || at === end ? "done" : i === at ? "now" : ""} onAnimationEnd={() => go(1)} />)}
          <button id="pause" aria-label={paused ? t.resume : t.pause} onClick={() => setPaused(!paused)}>{paused ? "▶" : "❚❚"}</button>
          <a href={chartPath(other, p.user)} hrefLang={other} lang={other} aria-label={LANG_NAME[other]} className="tongue">{other.toUpperCase()}</a>
          <Link href={homePath(lang)} aria-label={t.close} className="close">✕</Link>
        </div>
        {pages.map(({ k, folio, body }, i) => (
          <section key={k} className={`s ${k} ${i === at ? "on" : ""}`} aria-hidden={i !== at}>
            {folio && <div className="folio"><span>{folio}</span><span>{t.sheet} {i}</span></div>}
            {body}
          </section>
        ))}
      </main>
      <button className="side" aria-label={t.next} disabled={at === end} onClick={() => go(1)}>→</button>
    </div>
  );
}
