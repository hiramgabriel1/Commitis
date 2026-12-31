// Pruebas rápidas sin red: node scripts/check.mjs
import assert from "node:assert/strict";
import { isUsername, misspelled, readNotes, summarize, parseCalendar } from "../lib/exam.ts";
import { diagnose as inLang } from "../lib/diagnose.ts";
import { COPY } from "../lib/copy/index.ts";
const diagnose = (e) => inLang(e, "es");
for (const w of ["frist", "endpoitn", "endpint", "ednpoint", "udpate", "inital"]) assert(misspelled(w), w);
for (const w of ["first", "update", "updated", "updates", "fixed", "commits", "features", "featured", "changed", "changer", "delete", "deleted", "config", "configs", "messages", "requests", "function", "functions", "remote", "removed"]) assert(!misspelled(w), w);
for (const u of ["a", "tj", "hiramgabriel1", "a-b"]) assert(isUsername(u), u);
for (const u of ["", "-a", "a-", "a--b", "a/b", "../x", "a".repeat(40)]) assert(!isUsername(u), u);
const user = { login: "x", name: null, bio: null, public_repos: 0, type: "User" };
const commit = (sha, date, message, priv = false) => ({ sha, commit: { message, author: { date } }, repository: { name: "r", private: priv } });
const empty = summarize(user, [], Array(365).fill(0), [], 0);
assert.equal(diagnose(empty).diagnosis[0], "Paciente");
const secret = summarize(user, [], Array(365).fill(1), [commit("1", "2026-03-01T10:00:00Z", "add api key abc"), commit("2", "2026-03-01T10:01:00Z", "x", true), commit("3", "2026-03-01T10:02:00Z", "mail a@b.co"), ...Array.from({ length: 5 }, (_, i) => commit(`k${i}`, `2026-03-01T1${i > 2 ? 1 : 0}:1${i}:00Z`, `rotate TOKEN ${i}`))], 8);
assert(!/api key|a@b|TOKEN/.test(JSON.stringify(secret)), "un mensaje sensible llegó al expediente");
assert.equal(secret.sample, 7);
assert.equal(new Set(readNotes([{ msg: "fix", time: "10:00" }, { msg: "fix", time: "10:00" }]).map((n) => n.before)).size, 1);
const other = summarize(user, [], Array(365).fill(0), [commit("z", "2026-05-01T10:00:00Z", "commit ajeno")], 1);
assert.equal(other.sample, 0, "un commit sin actividad registrada no es suyo");
assert.throws(() => parseCalendar("<html></html>"));
const limited = summarize(user, [], Array(365).fill(1), [], null);
assert.notEqual(diagnose(limited).diagnosis[0], "Secretitis", "sin búsqueda no se puede afirmar que trabaja en privado");
for (const lang of ["es", "en"]) for (const e of [empty, secret, limited]) { const v = inLang(e, lang); assert(!/undefined|NaN/.test(JSON.stringify(v))); assert.equal(v.stats.length, 3); assert.equal(v.recipe.length, 3); }
// Las listas que se leen por posición deben medir lo mismo en los dos idiomas.
const shape = (v) => (Array.isArray(v) ? v.map(shape) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)])) : typeof v);
assert.deepEqual(shape(COPY.en), shape(COPY.es));
console.log("ok");
