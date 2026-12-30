import type { Metadata } from "next";
import { content } from "@/lib/content";
import { arabic, latin } from "./shell";

export const metadata: Metadata = { title: "404", robots: { index: false } };

/** An address that leads nowhere has no language, so this page speaks both. */
export default function NotFound() {
  return (
    <html lang="en" className={`${latin.variable} ${arabic.variable}`}>
      <body>
        <main className="lost">
          <h1>{content.en.lost.title}</h1>
          <p>{content.en.lost.text}</p>
          <p><a className="button" href="/">{content.en.lost.back}</a></p>
          <div lang="ar" dir="rtl">
            <h2>{content.ar.lost.title}</h2>
            <p>{content.ar.lost.text}</p>
            <p><a className="button" href="/ar/">{content.ar.lost.back}</a></p>
          </div>
        </main>
      </body>
    </html>
  );
}
