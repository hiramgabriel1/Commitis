// Lee la actividad pública de un usuario de GitHub y la resume en un `Exam`.
// Lo usa también scripts/snapshot.mjs desde Node, por eso los imports llevan extensión.
import type { NoteKey } from "./copy/types.ts";

export const YEAR = 2026;

export type Note = { before: string; mark: string; after: string; note: NoteKey; v?: string | number };
export type Exam = {
  user: string;
  name: string;
  bio: string;
  repos: number;
  /** Contribuciones por día, del 1 de enero al 31 de diciembre. */
  daily: number[];
  born: { name: string; dead: boolean }[];
  bornCount: number;
  deadCount: number;
  langs: { name: string; n: number }[];
  /** Cuántos commits públicos recientes se leyeron, y cuántos hay en el año. */
  sample: number;
  /** null cuando GitHub no dejó buscar commits: no es lo mismo que cero. */
  commits: number | null;
  hours: number[];
  fixes: number;
  readmes: number;
  burst: { n: number; day: number; repo: string; log: [string, string][] } | null;
  repeat: { msg: string; n: number; times: string[] } | null;
  notes: Note[];
};

export type ExamCode = "missing" | "org" | "busy";
export class ExamError extends Error {
  code: ExamCode;
  constructor(code: ExamCode) { super(code); this.code = code; }
}

export const isUsername = (s: string) => /^[a-z\d](?:[a-z\d]|-(?=[a-z\d])){0,38}$/i.test(s);

type Repo = { name: string; fork: boolean; language: string | null; created_at: string; pushed_at: string | null };
type Commit = { sha: string; commit: { message: string; author: { date: string } }; repository: { name: string; private: boolean } };
type User = { login: string; name: string | null; bio: string | null; public_repos: number; type: string };

async function get(url: string): Promise<Response> {
  const token = process.env.GITHUB_TOKEN;
  const api = url.startsWith("https://api.github.com/");
  let res: Response;
  try {
    res = await fetch(url, {
      headers: { "User-Agent": "gh-wrapped", ...(api && token ? { Authorization: `Bearer ${token}` } : {}) },
      signal: AbortSignal.timeout(15_000),
      // `force-cache` guarda también las peticiones con token.
      cache: "force-cache",
      next: { revalidate: 21_600 },
    } as RequestInit);
  } catch {
    throw new ExamError("busy");
  }
  if (res.status === 404) throw new ExamError("missing");
  return res;
}
async function json<T>(url: string): Promise<T> {
  const res = await get(url);
  if (!res.ok) throw new ExamError("busy");
  return res.json() as Promise<T>;
}

async function calendar(user: string): Promise<number[]> {
  const res = await get(`https://github.com/users/${user}/contributions?from=${YEAR}-01-01&to=${YEAR}-12-31`);
  if (!res.ok) throw new ExamError("busy");
  return parseCalendar(await res.text());
}
export function parseCalendar(html: string): number[] {
  const day = new Map<string, number>();
  for (const [tag] of html.matchAll(/<td\b[^>]*data-date="[^"]*"[^>]*>/g)) {
    const date = /data-date="([\d-]+)"/.exec(tag)![1], id = /\bid="([^"]+)"/.exec(tag)?.[1];
    if (id && date.startsWith(`${YEAR}-`)) day.set(id, Math.round((Date.parse(date) - Date.UTC(YEAR, 0, 1)) / 864e5));
  }
  if (!day.size) throw new ExamError("busy"); // GitHub cambió la página o respondió otra cosa
  const daily = Array<number>(365).fill(0);
  for (const [, id, n] of html.matchAll(/<tool-tip[^>]*\bfor="([^"]+)"[^>]*>\s*([\d,]+) contribution/g)) {
    const i = day.get(id);
    if (i !== undefined) daily[i] = Number(n.replaceAll(",", ""));
  }
  return daily;
}

// Mensajes que podrían apuntar a un secreto o a datos personales no se muestran.
const PRIVATE = /token|secret|passw|contrase|credential|api.?key|\bkeys?\b|\.env|https?:|www\.|\S+@\S+|\d{1,3}(\.\d{1,3}){3}|[a-f\d]{16,}|leak|vulnerab|exploit|cve-/i;
const MERGE = /^merge\b/i;

const WORDS = ["commit", "endpoint", "readme", "update", "initial", "feature", "change", "changes", "component", "response", "dependencies", "implement", "implementation", "delete", "message", "package", "version", "refactor", "missing", "support", "documentation", "description", "config", "configuration", "environment", "remove", "authentication", "validation", "button", "improve", "function", "request", "database", "separate", "successfully", "template", "production", "development", "translation", "pagination", "notification", "notifications", "optimize", "first"];
/** Detecta letras cambiadas de lugar, o una letra que falta o se repite en medio. */
export function misspelled(word: string): boolean {
  const w = word.toLowerCase();
  if (w.length < 5 || !/^[a-z]+$/.test(w) || WORDS.includes(w)) return false;
  const sorted = [...w].sort().join("");
  return WORDS.some((ok) => {
    if (ok[0] !== w[0]) return false;
    if (ok.length === w.length) {
      if ([...ok].sort().join("") !== sorted) return false;
      const diff = [...ok].flatMap((c, i) => (c === w[i] ? [] : [i]));
      return diff.length === 2 && diff[1] - diff[0] === 1;
    }
    const [long, short] = ok.length > w.length ? [ok, w] : [w, ok];
    if (long.length - short.length !== 1 || ok.length < 6 || long.startsWith(short)) return false;
    let i = 0;
    while (long[i] === short[i]) i++;
    if (long.slice(i + 1) !== short.slice(i)) return false;
    return ok.length > w.length || long[i] === long[i - 1];
  });
}

const RULES: [RegExp, NoteKey][] = [
  [/^(asdf\w*|\.+|-+|x+|a+|aaa+|qwe\w*)$/i, "asleep"],
  [/ahora s[ií]|por fin|finally|this time|de verdad/i, "lastTime"],
  [/^final\b|\bfinal\W*$/i, "final"],
  [/^revert/i, "revert"],
  [/\b(please|por favor|plz)\b/i, "please"],
  [/\btypos?\b/i, "selfTypo"],
  [/\b(temp|temporary|temporal|hack|workaround|todo)\b/i, "temp"],
  [/^wip\b/i, "wip"],
  [/!{2,}\s*$/, "shout"],
  [/^(fix|fixes|fixed|bug|bugfix|arreglo)\W*$/i, "fix"],
  [/^(update|updates|updated|changes?|changed|cambios?|edit|misc|stuff|minor)\W*$/i, "vague"],
  [/^(tests?|testing|prueba)\W*$/i, "test"],
  [/^(first|initial|frist) commit\W*$/i, "first"],
];
export function readNotes(list: { msg: string; time: string }[]): Note[] {
  const out: Note[] = [], used = new Set<string>(), seen = new Set<string>();
  const add = (n: Note, kind: string) => {
    const key = (n.before + n.mark + n.after).toLowerCase();
    if (out.length < 5 && !used.has(kind) && !seen.has(key)) { used.add(kind); seen.add(key); out.push(n); }
  };
  const plain = (msg: string, note: NoteKey, v?: string | number): Note => ({ before: cut(msg, 44), mark: "", after: "", note, v });
  const typoNotes: NoteKey[] = ["typo0", "typo1", "typo2"];
  let typos = 0;
  const wrong = new Set<string>();
  for (const { msg } of list) {
    const m = [...msg.matchAll(/[a-z]+/gi)].find((x) => misspelled(x[0]) && !wrong.has(x[0].toLowerCase()));
    if (!m || typos > 2) continue;
    wrong.add(m[0].toLowerCase());
    const before = msg.slice(0, m.index), after = msg.slice(m.index + m[0].length);
    add({ before: before.length > 18 ? `…${before.slice(-16)}` : before, mark: m[0], after: cut(after, 16), note: typoNotes[typos] }, `typo${typos++}`);
  }
  for (const [re, note] of RULES) { const hit = list.find((c) => re.test(cut(c.msg, 44))); if (hit) add(plain(hit.msg, note), note); }
  const late = list.find((c) => c.time < "05:00" && c.time >= "01:00");
  if (late) add(plain(late.msg, "late", late.time), "late");
  const novel = list.find((c) => c.msg.length > 100);
  if (novel) add(plain(novel.msg, "novel", novel.msg.length), "novel");
  const short = [...list].filter((c) => c.msg.length > 1).sort((a, b) => a.msg.length - b.msg.length);
  (["short0", "short1", "short2"] as const).forEach((note, i) => { if (out.length < 4 && short[i]) add(plain(short[i].msg, note), note); });
  return out;
}
const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

/** Resume los datos crudos. Separado de la red para poder probarlo. */
export function summarize(user: User, repos: Repo[], daily: number[], raw: Commit[], commits: number | null): Exam {
  const own = repos.filter((r) => !r.fork);
  const now = Date.now(), DAY = 864e5;
  const born = own.filter((r) => r.created_at.startsWith(`${YEAR}-`)).map((r) => {
    const t = Date.parse(r.created_at);
    return { name: r.name, dead: now - t > DAY && Date.parse(r.pushed_at ?? r.created_at) - t < DAY };
  });
  const active = own.filter((r) => r.pushed_at?.startsWith(`${YEAR}-`) && r.language);
  const tally = new Map<string, number>();
  for (const r of active.length ? active : own) if (r.language) tally.set(r.language, (tally.get(r.language) ?? 0) + 1);

  // La búsqueda acepta el correo que diga el commit, aunque sea de otra persona.
  // Solo cuentan los commits de días en que GitHub sí registra actividad suya (±1 por zona horaria).
  const real = (date: string) => {
    const i = Math.round((Date.parse(date.slice(0, 10)) - Date.UTC(YEAR, 0, 1)) / DAY);
    return [i - 1, i, i + 1].some((d) => daily[d] > 0);
  };
  const unique = [...new Map(raw.filter((c) => !c.repository.private && real(c.commit.author.date)).map((c) => [c.sha, c])).values()];
  const list = unique
    .map((c) => {
      const date = c.commit.author.date;
      return { at: Date.parse(date), date, time: date.slice(11, 16), msg: c.commit.message.split("\n")[0].trim(), repo: c.repository.name };
    })
    .filter((c) => c.msg && !MERGE.test(c.msg))
    .sort((a, b) => a.at - b.at);
  const hours = Array<number>(24).fill(0);
  list.forEach((c) => hours[Number(c.time.slice(0, 2))]++);

  // La ventana de 3 horas con más commits.
  let from = 0, best = [0, 0];
  list.forEach((c, i) => { while (c.at - list[from].at > 3 * 36e5) from++; if (i + 1 - from > best[1] - best[0]) best = [from, i + 1]; });
  const hot = list.slice(best[0], best[1]);
  const inRepo = new Map<string, number>();
  hot.forEach((c) => inRepo.set(c.repo, (inRepo.get(c.repo) ?? 0) + 1));

  const shown = list.filter((c) => !PRIVATE.test(c.msg));
  const same = new Map<string, typeof list>();
  shown.forEach((c) => { const k = c.msg.toLowerCase(); same.set(k, [...(same.get(k) ?? []), c]); });
  const top = [...same.values()].sort((a, b) => b.length - a.length)[0];

  return {
    user: user.login, name: user.name || user.login, bio: cut((user.bio ?? "").replace(/\s+/g, " ").trim(), 46), repos: user.public_repos, daily,
    born: born.slice(0, 22), bornCount: born.length, deadCount: born.filter((b) => b.dead).length,
    langs: [...tally].map(([name, n]) => ({ name, n })).sort((a, b) => b.n - a.n).slice(0, 5),
    sample: list.length, commits, hours,
    fixes: list.filter((c) => /^(hot|bug)?fix/i.test(c.msg)).length,
    readmes: list.filter((c) => /readme/i.test(c.msg)).length,
    burst: hot.length >= 5
      ? {
          n: hot.length, day: Math.round((Date.parse(hot[0].date.slice(0, 10)) - Date.UTC(YEAR, 0, 1)) / DAY),
          repo: [...inRepo].sort((a, b) => b[1] - a[1])[0][0],
          log: hot.filter((c) => !PRIVATE.test(c.msg)).slice(0, 20).map((c) => [c.time, cut(c.msg, 80)]),
        }
      : null,
    repeat: top && top.length >= 3 ? { msg: cut(top[0].msg, 40), n: top.length, times: top.slice(-7).map((c) => c.date.slice(5, 10)) } : null,
    notes: readNotes([...shown].reverse()),
  };
}

export async function examine(name: string): Promise<Exam> {
  if (!isUsername(name)) throw new ExamError("missing");
  const id = name.toLowerCase();
  const user = await json<User>(`https://api.github.com/users/${id}`);
  if (user.type !== "User") throw new ExamError("org");
  const q = `https://api.github.com/search/commits?q=author:${id}+author-date:${YEAR}-01-01..${YEAR}-12-31&sort=author-date&order=desc&per_page=100`;
  type Found = { total_count: number | null; items: Commit[] };
  // Sin token GitHub permite 10 búsquedas por minuto: se lee una sola página.
  const search = async (page: number): Promise<Found> => {
    // Es la consulta con el límite más estricto. Si falla, el expediente sale sin hojas de commits.
    try {
      const res = await get(`${q}&page=${page}`);
      if (res.ok) return (await res.json()) as Found;
      console.warn(`Búsqueda de commits: ${res.status} para ${id}`);
    } catch { /* se trata igual que un límite */ }
    return { total_count: null, items: [] };
  };
  const [repos, daily, first] = await Promise.all([
    json<Repo[]>(`https://api.github.com/users/${id}/repos?type=owner&sort=created&per_page=100`),
    calendar(id),
    search(1),
  ]);
  const more = process.env.GITHUB_TOKEN && (first.total_count ?? 0) > 100
    ? await Promise.all([2, 3].filter((p) => (p - 1) * 100 < first.total_count!).map(search))
    : [];
  return summarize(user, repos, daily, [first, ...more].flatMap((f) => f.items), first.total_count);
}
