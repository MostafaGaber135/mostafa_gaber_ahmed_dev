import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { content, pathOf, type Locale } from "@/lib/content";
import "./globals.css";

// Alexandria covers Latin and Arabic with one character. Only the two weights in use are hosted here.
// No automatic stand-in fonts: Arial has Arabic letters too and would catch them. See globals.css.
const latin = localFont({
  src: [
    { path: "./fonts/alexandria-latin-400.woff2", weight: "400" },
    { path: "./fonts/alexandria-latin-600.woff2", weight: "600" },
  ],
  variable: "--latin",
  display: "swap",
  adjustFontFallback: false,
});
const arabic = localFont({
  src: [
    { path: "./fonts/alexandria-arabic-400.woff2", weight: "400" },
    { path: "./fonts/alexandria-arabic-600.woff2", weight: "600" },
  ],
  variable: "--arabic",
  display: "swap",
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+0600-06FF, U+0750-077F, U+08A0-08FF, U+FB50-FDFF, U+FE70-FEFF" }],
});

export const metadataFor = (locale: Locale): Metadata => ({
  // The bare domain redirects to www, so www is the one real address
  metadataBase: new URL("https://www.mostafagaberahmed.site"),
  title: content[locale].title,
  description: content[locale].description,
  alternates: { canonical: pathOf(locale), languages: { en: "/", ar: "/ar/", "x-default": "/" } },
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1011" },
  ],
};

/** Each language has its own root, so the saved pages have the right language and direction. */
export default function Shell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={`${latin.variable} ${arabic.variable}`}>
      <body>{children}</body>
    </html>
  );
}
