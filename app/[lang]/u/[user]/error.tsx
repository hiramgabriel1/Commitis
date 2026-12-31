"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { COPY, homePath, langOf } from "@/lib/copy";

export default function Busy({ reset }: { reset: () => void }) {
  const lang = langOf(useParams().lang), t = COPY[lang];
  return (
    <main className="last lost">
      <h1>{t.full.title}</h1>
      <p>{t.full.text}</p>
      <button className="btn" onClick={() => { reset(); location.reload(); }}>{t.full.action}</button>
      <Link href={homePath(lang)}>{t.back}</Link>
    </main>
  );
}
