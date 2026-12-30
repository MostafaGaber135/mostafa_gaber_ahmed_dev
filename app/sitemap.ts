import type { MetadataRoute } from "next";
import { ADDRESS, pathOf, type Locale } from "@/lib/content";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const at = (locale: Locale) => ADDRESS + pathOf(locale);
  const languages = { en: at("en"), ar: at("ar"), "x-default": at("en") };
  return (["en", "ar"] as const).map((locale) => ({ url: at(locale), lastModified: new Date(), alternates: { languages } }));
}
