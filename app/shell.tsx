import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { ADDRESS, content, links, pathOf, skills, type Locale } from "@/lib/content";
import "./globals.css";

// Alexandria covers Latin and Arabic with one character. Only the two weights in use are hosted here.
// No automatic stand-in fonts: Arial has Arabic letters too and would catch them. See globals.css.
export const latin = localFont({
  src: [
    { path: "./fonts/alexandria-latin-400.woff2", weight: "400" },
    { path: "./fonts/alexandria-latin-600.woff2", weight: "600" },
  ],
  variable: "--latin",
  display: "swap",
  adjustFontFallback: false,
});
export const arabic = localFont({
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
  metadataBase: new URL(ADDRESS),
  title: content[locale].title,
  description: content[locale].description,
  keywords: ["Mostafa Gaber Ahmed", "مصطفى جابر أحمد", content[locale].role, "Full-Stack Developer", "React", "Next.js", "Node.js", "NestJS", "TypeScript", "PostgreSQL"],
  authors: [{ name: content[locale].name, url: ADDRESS }],
  openGraph: {
    type: "website",
    url: pathOf(locale),
    siteName: content[locale].name,
    title: content[locale].title,
    description: content[locale].description,
    locale: locale === "ar" ? "ar_EG" : "en_US",
    alternateLocale: locale === "ar" ? "en_US" : "ar_EG",
    images: [{ url: `/share-${locale}.jpg`, width: 1200, height: 630, alt: content[locale].title }],
  },
  twitter: { card: "summary_large_image" },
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

/** Tells search engines who this page is about. Only facts that also stand on the page. */
const person = (locale: Locale) => {
  const t = content[locale];
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: ADDRESS + pathOf(locale),
    inLanguage: locale,
    mainEntity: {
      "@type": "Person",
      name: t.name,
      alternateName: content[locale === "en" ? "ar" : "en"].name,
      jobTitle: "Full-Stack Developer",
      description: t.description,
      url: `${ADDRESS}/`,
      email: `mailto:${links.email}`,
      sameAs: [links.linkedin, links.github],
      worksFor: { "@type": "Organization", name: "PentaValue" },
      alumniOf: t.education.items.map((item) => ({ "@type": "EducationalOrganization", name: item.place })),
      knowsLanguage: ["ar", "en"],
      knowsAbout: [...new Set(Object.values(skills).flat())],
    },
  };
};

/** Each language has its own root, so the saved pages have the right language and direction. */
export default function Shell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className={`${latin.variable} ${arabic.variable}`}>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person(locale)) }} />
      </body>
    </html>
  );
}
