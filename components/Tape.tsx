import { COPY, type Lang } from "@/lib/copy";

// Mensajes de commit reales de @hiramgabriel1 en 2026.
const REAL = ["feat: error", "frist commit", "fix", "feat: solves", "fix: removed clerk", "feat: endpoitn to save reports", "changed", "fix: is following", "feat: changed to ts", "hotfix: failed by bunjs", "feat: final details", "fix: ignore files"];

export function Tape({ lang }: { lang: Lang }) {
  const row = (hidden?: boolean) => (
    <ul aria-hidden={hidden}>{REAL.map((m) => <li key={m}>{m}</li>)}</ul>
  );
  return <div className="tape" role="group" aria-label={COPY[lang].tape}><div>{row()}{row(true)}</div></div>;
}
