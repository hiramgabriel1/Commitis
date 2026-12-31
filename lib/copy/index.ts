import { en } from "./en.ts";
import { es, type Copy } from "./es.ts";

export type { Copy };
export type Lang = "es" | "en";
export const LANGS: Lang[] = ["es", "en"];
/** Cada idioma se anuncia en su propio idioma. */
export const LANG_NAME: Record<Lang, string> = { es: "Ver en español", en: "View in English" };
export const COPY: Record<Lang, Copy> = { es, en };
export const isLang = (s: string): s is Lang => s in COPY;
/** Una ruta con idioma desconocido termina en 404, que se muestra en español. */
export const langOf = (s: unknown): Lang => (s === "en" ? "en" : "es");

// El español vive en la raíz (next.config.ts lo reescribe a /es); el inglés, en /en.
export const homePath = (lang: Lang) => (lang === "es" ? "/" : `/${lang}`);
export const chartPath = (lang: Lang, user: string) => `${lang === "es" ? "" : `/${lang}`}/u/${user}`;
