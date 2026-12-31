import daily from "@/data/daily.json";
import exams from "@/data/exams.json";
import { LANGS, type Lang } from "./copy";
import type { Exam } from "./exam";
import type { Verdict } from "./diagnose";

/** Todo lo que necesita una historia: datos, diagnóstico y ocupación. */
export type Chart = Exam & Verdict & { job: string };

// Foto fija de datos públicos de GitHub, tomada el 31 de diciembre de 2026.
// Estos diagnósticos están escritos a mano y mandan sobre los automáticos.
type Handmade = Pick<Chart, "user" | "name" | "repos" | "daily"> & Record<Lang, Verdict & { job: string }>;
const d = daily as Record<string, number[]>;

const HANDMADE: Handmade[] = [
  {
    user: "hiramgabriel1", name: "hiram.dev", repos: 164, daily: d.hiramgabriel1,
    es: {
      job: "Backend Developer",
      diagnosis: ["Primer-", "commitis", "crónica"],
      finding: "22 repos nuevos. 17 no pasaron del primer día.",
      stats: [["22", "repos abiertos"], ["17", "de un solo día"], ["41", "días sin pulso"]],
      recipe: ["Terminar 1 repo antes de abrir otro.", "Endpoint: escribirlo 10 veces al día.", "README: una edición cada 8 horas."],
      prognosis: "Pronóstico: abre otro repo el lunes.",
    },
    en: {
      job: "Backend Developer", diagnosis: ["Chronic", "first-", "commitis"],
      finding: "22 new repos. 17 never made it past day one.",
      stats: [["22", "repos opened"], ["17", "one-day repos"], ["41", "days, no pulse"]],
      recipe: ["Finish 1 repo before opening another.", "Endpoint: write it 10 times a day.", "README: one edit every 8 hours."],
      prognosis: "Prognosis: opens a new repo on Monday.",
    },
  },
  {
    user: "midudev", name: "Miguel Ángel Durán", repos: 256, daily: d.midudev,
    es: {
      job: "Divulgador y programador",
      diagnosis: ["Navidad", "no", "detectada"],
      finding: "Su día más activo del año fue el 26 de diciembre.",
      stats: [["279", "el 26 de dic"], ["336", "días activos"], ["48", "días seguidos"]],
      recipe: ["Turrón: 2 porciones, lejos del teclado.", "Cerrar la laptop antes del brindis.", "Repetir en Año Nuevo."],
      prognosis: "Pronóstico: hoy también hace commit.",
    },
    en: {
      job: "Educator and programmer", diagnosis: ["Christmas", "not", "detected"],
      finding: "The busiest day of the year was December 26.",
      stats: [["279", "on Dec 26"], ["336", "active days"], ["48", "days in a row"]],
      recipe: ["Nougat: 2 servings, away from the keys.", "Close the laptop before the toast.", "Repeat on New Year's."],
      prognosis: "Prognosis: is committing today too.",
    },
  },
  {
    user: "torvalds", name: "Linus Torvalds", repos: 13, daily: d.torvalds,
    es: {
      job: "Creador de Linux y Git",
      diagnosis: ["Alergia", "al", "descanso"],
      finding: "11 días libres en todo el año. Nunca más de 3 seguidos.",
      stats: [["11", "días libres"], ["104", "días seguidos"], ["548", "en domingo"]],
      recipe: ["Vacaciones: 1 semana, vía oral.", "Domingos: solo mirar el kernel.", "No responder correos en ayunas."],
      prognosis: "Pronóstico: mergea durante la siesta.",
    },
    en: {
      job: "Creator of Linux and Git", diagnosis: ["Allergic", "to", "rest"],
      finding: "11 days off all year. Never more than 3 in a row.",
      stats: [["11", "days off"], ["104", "days in a row"], ["548", "on Sundays"]],
      recipe: ["Vacation: 1 week, taken orally.", "Sundays: look at the kernel, no touching.", "No email before breakfast."],
      prognosis: "Prognosis: merges during naps.",
    },
  },
  {
    user: "sindresorhus", name: "Sindre Sorhus", repos: 1149, daily: d.sindresorhus,
    es: {
      job: "Mantiene mil paquetes",
      diagnosis: ["Repositis", "múltiple", "severa"],
      finding: "1,149 repos públicos. Tres por cada día del año.",
      stats: [["1149", "repos públicos"], ["384", "en un día"], ["93", "días seguidos"]],
      recipe: ["No publicar paquetes de una línea.", "Adoptar un hobby sin package.json.", "Contar repos solo para dormir."],
      prognosis: "Pronóstico: esto ya es un paquete.",
    },
    en: {
      job: "Maintains a thousand packages", diagnosis: ["Severe", "multiple", "repositis"],
      finding: "1,149 public repos. Three for every day of the year.",
      stats: [["1149", "public repos"], ["384", "in one day"], ["93", "days in a row"]],
      recipe: ["No publishing one-line packages.", "Adopt a hobby without a package.json.", "Count repos only to fall asleep."],
      prognosis: "Prognosis: this is already a package.",
    },
  },
  {
    user: "antfu", name: "Anthony Fu", repos: 393, daily: d.antfu,
    es: {
      job: "Vue, Vite y Vitest",
      diagnosis: ["Martes", "agudo", "recurrente"],
      finding: "Un martes suyo rinde nueve domingos.",
      stats: [["1256", "en martes"], ["138", "en domingo"], ["211", "en un día"]],
      recipe: ["Repartir el martes en toda la semana.", "Lunes: calentar antes de empezar.", "Mantener los domingos así."],
      prognosis: "Pronóstico: recae el próximo martes.",
    },
    en: {
      job: "Vue, Vite and Vitest", diagnosis: ["Acute", "recurring", "Tuesday"],
      finding: "One Tuesday here is worth nine Sundays.",
      stats: [["1256", "on Tuesdays"], ["138", "on Sundays"], ["211", "in one day"]],
      recipe: ["Spread Tuesday across the week.", "Monday: warm up before starting.", "Keep Sundays exactly as they are."],
      prognosis: "Prognosis: relapses next Tuesday.",
    },
  },
  {
    user: "taylorotwell", name: "Taylor Otwell", repos: 13, daily: d.taylorotwell,
    es: {
      job: "Creador de Laravel",
      diagnosis: ["Taqui-", "commitia", "artesanal"],
      finding: "53 contribuciones al día, contando domingos.",
      stats: [["53", "al día"], ["609", "en un día"], ["89", "días seguidos"]],
      recipe: ["Bajar a 20 al día, con comida.", "Un café menos por release.", "Dejar un bug para mañana."],
      prognosis: "Pronóstico: ya subió otro.",
    },
    en: {
      job: "Creator of Laravel", diagnosis: ["Artisanal", "tachy-", "commitia"],
      finding: "53 contributions a day, Sundays included.",
      stats: [["53", "a day"], ["609", "in one day"], ["89", "days in a row"]],
      recipe: ["Cut down to 20 a day, with food.", "One less coffee per release.", "Leave a bug for tomorrow."],
      prognosis: "Prognosis: just pushed another one.",
    },
  },
  {
    user: "gaearon", name: "Dan Abramov", repos: 303, daily: d.gaearon,
    es: {
      job: "Coautor de Redux",
      diagnosis: ["Paciente", "sano,", "sospechoso"],
      finding: "61 días sin tocar GitHub. Salió a la calle.",
      stats: [["61", "días sin pulso"], ["113", "días activos"], ["9", "días seguidos"]],
      recipe: ["Seguir igual.", "Compartir el método con el resto.", "Regresar solo si hay algo que decir."],
      prognosis: "Pronóstico: alta médica.",
    },
    en: {
      job: "Co-author of Redux", diagnosis: ["Healthy", "patient,", "suspicious"],
      finding: "61 days without touching GitHub. Went outside.",
      stats: [["61", "days, no pulse"], ["113", "active days"], ["9", "days in a row"]],
      recipe: ["Carry on.", "Share the method with everyone else.", "Return only with something to say."],
      prognosis: "Prognosis: discharged.",
    },
  },
];

const build = (lang: Lang): Chart[] =>
  HANDMADE.map(({ es, en, ...h }) => ({ ...(exams as unknown as Record<string, Exam>)[h.user], ...h, ...{ es, en }[lang] }));
export const CURATED = Object.fromEntries(LANGS.map((lang) => [lang, build(lang)])) as Record<Lang, Chart[]>;
