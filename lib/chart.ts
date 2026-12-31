import { cache } from "react";
import { COPY, type Lang } from "./copy";
import { diagnose } from "./diagnose";
import { examine } from "./exam";
import { CURATED, type Chart } from "./profiles";

/** Expediente completo. Los del archivo salen de la foto fija; el resto se lee de GitHub. */
export const chartFor = cache(async (user: string, lang: Lang): Promise<Chart> => {
  const fixed = CURATED[lang].find((c) => c.user.toLowerCase() === user.toLowerCase());
  if (fixed) return fixed;
  const exam = await examine(user);
  return { ...exam, ...diagnose(exam, lang), job: exam.bio || COPY[lang].noJob };
});
