// Vuelve a tomar la foto fija de los perfiles del archivo: node scripts/snapshot.mjs
import { writeFileSync } from "node:fs";
import { examine } from "../lib/exam.ts";
const users = ["hiramgabriel1", "midudev", "torvalds", "sindresorhus", "antfu", "taylorotwell", "gaearon"];
const out = Object.fromEntries(await Promise.all(users.map(async (u) => [u, { ...(await examine(u)), user: u, daily: undefined }])));
writeFileSync(new URL("../data/exams.json", import.meta.url), JSON.stringify(out, null, 1));
for (const [u, e] of Object.entries(out)) console.log(u, e.sample, "/", e.commits, "nuevos", e.bornCount, e.deadCount, e.langs.map((l) => l.name + l.n).join(" "), "ráfaga", e.burst?.n, "rep", e.repeat?.msg, e.repeat?.n, "\n ", e.notes.map((n) => `${n.before}[${n.mark}]${n.after} → ${n.note}${n.v ? ` ${n.v}` : ""}`).join("\n  "));
