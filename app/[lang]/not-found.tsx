import Link from "next/link";
import { lang as rootLang } from "next/root-params";
import { COPY, homePath, langOf } from "@/lib/copy";

export default async function NotFound() {
  const lang = langOf(await rootLang()), t = COPY[lang].lost;
  return (
    <main className="last lost">
      <h1>{t.title}</h1>
      <p>{t.text}</p>
      <Link className="btn" href={homePath(lang)}>{t.action}</Link>
    </main>
  );
}
