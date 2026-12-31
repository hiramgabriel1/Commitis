"use client";
import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { chartPath, COPY, type Lang } from "@/lib/copy";

type State = "idle" | "loading" | "ok" | "missing" | "org" | "busy" | "invalid";

/** Ficha de ingreso. `onBeat` late con cada tecla; `onResult` avisa si hay expediente. */
export function Admit({ lang, id, onBeat, onResult }: { lang: Lang; id: string; onBeat?: () => void; onResult?: (ok: boolean) => void }) {
  const t = COPY[lang].admit;
  const router = useRouter();
  const [value, setValue] = useState("");
  const [state, setState] = useState<State>("idle");
  const turn = useRef(0);
  const locked = state === "loading" || state === "ok";

  async function open(raw: string) {
    // Acepta "@usuario" y también la URL del perfil.
    const user = raw.trim().replace(/^(https?:\/\/)?(www\.)?github\.com\//i, "").replace(/^@/, "").replace(/\/.*$/, "");
    if (!user || locked) return;
    const mine = ++turn.current;
    const end = (s: State) => { if (mine === turn.current) { setState(s); onResult?.(s === "ok"); } };
    setValue(user);
    if (!/^[a-z\d-]{1,39}$/i.test(user)) return end("invalid");
    setState("loading");
    const beat = setInterval(() => onBeat?.(), 420);
    let result: State = "busy";
    try {
      const res = await fetch(`/api/paciente/${user}`);
      result = ((await res.json()) as { state: State }).state;
    } catch { /* sin red: se queda en "busy" */ }
    clearInterval(beat);
    end(result);
    if (result !== "ok" || mine !== turn.current) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => router.push(chartPath(lang, user.toLowerCase())), calm ? 0 : 750);
  }
  function submit(e: FormEvent) { e.preventDefault(); void open(value); }
  const bad = !locked && state !== "idle";

  return (
    <form className={`admit ${state} ${bad ? "bad" : ""}`} onSubmit={submit}>
      <label htmlFor={id}>{t.label}</label>
      <div className="admit-row">
        <span aria-hidden>@</span>
        <input
          id={id} value={value} placeholder={t.placeholder} autoComplete="off" autoCapitalize="none" spellCheck={false}
          aria-describedby={`${id}-msg`} aria-invalid={bad} readOnly={locked}
          onChange={(e) => { setValue(e.target.value); setState("idle"); onBeat?.(); }}
        />
        <button className="btn" disabled={locked}>{state === "loading" ? t.working : t.button}</button>
      </div>
      <p id={`${id}-msg`} className="admit-msg" role="status">
        {(state !== "idle" && t.messages[state]) || <>
          {t.hint}{" "}
          {["hiramgabriel1", "midudev", "torvalds"].map((u, i) => (
            <span key={u}>{i ? (i === 2 ? t.or : ", ") : ""}<button type="button" onClick={() => open(u)}>@{u}</button></span>
          ))}.
        </>}
      </p>
      {state === "ok" && <b className="admit-stamp" aria-hidden>{t.stamp}</b>}
    </form>
  );
}
