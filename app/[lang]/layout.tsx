import type { Metadata, Viewport } from "next";
import { Caveat_Brush, Courier_Prime, Public_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { COPY, LANGS, langOf } from "@/lib/copy";
import "../globals.css";

const type = Courier_Prime({ weight: ["400", "700"], subsets: ["latin"], variable: "--f-type" });
const form = Public_Sans({ subsets: ["latin"], variable: "--f-form" });
const pen = Caveat_Brush({ weight: "400", subsets: ["latin"], variable: "--f-pen" });

type Props = { children: ReactNode; params: Promise<{ lang: string }> };

export const generateStaticParams = () => LANGS.map((lang) => ({ lang }));
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title, description } = COPY[langOf((await params).lang)];
  return { title, description };
}
export const viewport: Viewport = { themeColor: "#f8d3d6" };

export default async function Layout({ children, params }: Props) {
  return (
    <html lang={langOf((await params).lang)} className={`${type.variable} ${form.variable} ${pen.variable}`}>
      <body>{children}</body>
    </html>
  );
}
