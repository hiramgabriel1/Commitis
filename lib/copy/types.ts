export type NoteKey =
  | "asleep" | "lastTime" | "final" | "revert" | "please" | "selfTypo" | "temp" | "wip" | "shout" | "fix" | "vague" | "test" | "first"
  | "typo0" | "typo1" | "typo2" | "late" | "novel" | "short0" | "short1" | "short2";
export type VerdictKey =
  | "zero" | "births" | "gap" | "restless" | "night" | "weekend" | "weekday" | "repos" | "repeat" | "fixes" | "readme" | "fever" | "secret" | "low" | "common";
/** `diagnosis` son las líneas de la tarjeta; un guion al final une con la siguiente. */
export type VerdictText = { diagnosis: string[]; label: string; finding: string; recipe: string[]; prognosis: string };
/** Datos ya medidos y con formato, listos para entrar en una frase. */
export type Facts = {
  born: number; dead: number; gap: number; free: number; readmes: number; day: number; repeatMsg: string; repeatN: number;
  night: string; weekend: string; dayShare: string; fixes: string; repos: string; max: string; total: string; peakDate: string;
};
