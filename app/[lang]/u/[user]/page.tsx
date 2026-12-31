import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Story } from "@/components/Story";
import { chartFor } from "@/lib/chart";
import { isLang } from "@/lib/copy";
import { diagnosisText } from "@/lib/diagnose";
import { ExamError } from "@/lib/exam";

type Props = { params: Promise<{ lang: string; user: string }> };

// La página se arma en cada visita; lo que se guarda 6 horas son las respuestas de GitHub.
// Así un expediente incompleto por límite de consultas se corrige solo.
async function load({ params }: Props) {
  await connection();
  const { lang, user } = await params;
  if (!isLang(lang)) notFound();
  try {
    return { lang, profile: await chartFor(user, lang) };
  } catch (e) {
    if (e instanceof ExamError && e.code !== "busy") notFound();
    throw e;
  }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { profile: c } = await load(props);
  // Los expedientes son de personas reales: se comparten por enlace, no por buscadores.
  return { title: `@${c.user}: ${diagnosisText(c)}`, description: c.finding, robots: { index: false } };
}

export default async function Page(props: Props) {
  return <Story {...await load(props)} />;
}
