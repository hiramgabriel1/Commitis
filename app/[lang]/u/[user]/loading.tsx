import { lang } from "next/root-params";
import { COPY, langOf } from "@/lib/copy";

export default async function Loading() {
  return (
    <main className="reading" role="status">
      <svg viewBox="0 0 220 60" aria-hidden><path pathLength={1} d="M2 38h50l8-8 8 8h14l8-32 12 48 8-16h16l10-10 10 10h72" /></svg>
      {COPY[langOf(await lang())].admit.messages.loading}
    </main>
  );
}
