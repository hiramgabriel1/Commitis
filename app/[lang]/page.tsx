import { Admit } from "@/components/Admit";
import { Archive } from "@/components/Archive";
import { Hero } from "@/components/Hero";
import { Outbreak } from "@/components/Outbreak";
import { Symptoms } from "@/components/Symptoms";
import { notFound } from "next/navigation";
import { COPY, isLang } from "@/lib/copy";
import { CURATED } from "@/lib/profiles";
import { Tape } from "@/components/Tape";

export default async function Home({ params }: { params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const t = COPY[lang];
  // Al navegador solo viaja lo que la carpeta muestra.
  const cards = CURATED[lang].map(({ user, name, job, daily, diagnosis, finding }) => ({ user, name, job, daily, diagnosis, finding }));
  return (
    <>
      <Hero lang={lang} />
      <main>
        <Tape lang={lang} />
        <Symptoms lang={lang} />
        <Outbreak lang={lang} />
        <Archive lang={lang} cards={cards} />
        <section className="last">
          <h2>{t.last}</h2>
          <Admit lang={lang} id="alta" />
        </section>
      </main>
      <footer className="foot">
        <p>{t.legal}</p>
        <a href="#inicio">{t.back}</a>
      </footer>
    </>
  );
}
