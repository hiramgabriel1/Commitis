import { chartFor } from "@/lib/chart";
import { ExamError } from "@/lib/exam";

/** Revisa si hay expediente y deja los datos en caché para la página. */
export async function GET(_: Request, { params }: { params: Promise<{ user: string }> }) {
  try {
    await chartFor((await params).user, "es"); // el idioma no cambia los datos
    return Response.json({ state: "ok" });
  } catch (e) {
    if (!(e instanceof ExamError)) console.error(e);
    const state = e instanceof ExamError ? e.code : "busy";
    return Response.json({ state }, { status: state === "busy" ? 503 : 404 });
  }
}
