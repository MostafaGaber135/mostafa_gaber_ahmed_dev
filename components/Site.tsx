"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import type { CityHandle } from "@/lib/city/mount";
import { content, localeOf, pathOf, PROJECTS, type Locale } from "@/lib/content";
import { count, countSections, startCounting } from "@/lib/count";
import About from "./About";
import Band from "./Band";
import Hero, { SectionLinks } from "./Hero";

const LEAVE = 220;
const ARRIVE = 1500;
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
const isCalm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** 3D only where it is welcome and can run well. Everyone else keeps the still pictures. */
function wants3D() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } };
  if (isCalm() || matchMedia("(prefers-reduced-data: reduce), (forced-colors: active)").matches) return false;
  if (nav.connection?.saveData || nav.connection?.effectiveType?.includes("2g")) return false;
  if ((nav.deviceMemory ?? 8) <= 2 || (nav.hardwareConcurrency ?? 8) <= 2) return false;
  return "WebGL2RenderingContext" in window;
}

/** Remembers which section is under the reader's eyes, and returns there after the text has changed. */
function holdPlace() {
  const eye = window.innerHeight * 0.35;
  const sections = [...document.querySelectorAll<HTMLElement>("main section[id]")];
  const section = sections.findLast((s) => s.getBoundingClientRect().top <= eye) ?? sections[0];
  const before = section.getBoundingClientRect();
  const share = (eye - before.top) / before.height;
  return () => {
    const now = section.getBoundingClientRect();
    if (window.scrollY > 0) window.scrollBy({ top: now.top + share * now.height - eye, behavior: "instant" });
  };
}

export default function Site({ initial }: { initial: Locale }) {
  const [locale, setLocale] = useState(initial);
  const opening = useRef<HTMLDivElement>(null);
  const city = useRef<CityHandle | null>(null);
  const shown = useRef(initial);
  const busy = useRef(false);
  const t = content[locale];
  const other: Locale = locale === "en" ? "ar" : "en";

  const show = useCallback(async (next: Locale, push: boolean) => {
    if (busy.current || next === shown.current) return;
    busy.current = true;
    const page = document.documentElement;
    const calm = isCalm();
    if (!calm) {
      page.dataset.swap = "leave";
      await wait(LEAVE);
    }
    if (push) history.pushState(null, "", pathOf(next) + location.search + location.hash);
    const keepPlace = holdPlace();
    flushSync(() => setLocale(next));
    page.lang = next;
    page.dir = next === "ar" ? "rtl" : "ltr";
    document.title = content[next].title;
    keepPlace();
    shown.current = next;
    // The city walks to its other side only now: laying out the page again would interrupt it
    city.current?.turn(next === "ar");
    city.current?.measure();
    if (!calm) {
      page.dataset.swap = "arrive";
      await wait(ARRIVE);
      delete page.dataset.swap;
    }
    busy.current = false;
    // Back or forward may have been pressed in the meantime
    const wanted = localeOf(location.pathname);
    if (wanted !== next) void show(wanted, false);
  }, []);

  useEffect(() => {
    const back = () => void show(localeOf(location.pathname), false);
    window.addEventListener("popstate", back);
    return () => window.removeEventListener("popstate", back);
  }, [show]);

  // The text and the buttons come first. The city follows when the browser has nothing else to do.
  useEffect(() => {
    let left = false;
    let timer = 0;
    const start = () => {
      if (left || city.current || !wants3D()) return;
      const go = async () => {
        try {
          const { mountCity } = await import("@/lib/city/mount");
          if (left || !opening.current) return;
          const handle = await mountCity(opening.current, shown.current === "ar", () => (city.current = null));
          if (left) handle.dispose();
          else city.current = handle;
        } catch {
          // No WebGL here: the still pictures stay
        }
      };
      if ("requestIdleCallback" in window) timer = window.requestIdleCallback(() => void go(), { timeout: 1500 });
      else timer = setTimeout(go, 200) as unknown as number;
    };
    const stop = () => {
      city.current?.dispose();
      city.current = null;
    };
    const again = (e: PageTransitionEvent) => e.persisted && start();
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    window.addEventListener("pagehide", stop);
    window.addEventListener("pageshow", again);
    return () => {
      left = true;
      if ("cancelIdleCallback" in window) cancelIdleCallback(timer);
      window.removeEventListener("load", start);
      window.removeEventListener("pagehide", stop);
      window.removeEventListener("pageshow", again);
      stop();
    };
  }, []);

  // Statistics start last. Links say what they count in data-count: "event:property:value".
  useEffect(() => {
    let stop = () => {};
    const start = () => {
      startCounting();
      stop = countSections(document.querySelectorAll("main section[id]"));
    };
    const timer = setTimeout(() => (document.readyState === "complete" ? start() : window.addEventListener("load", start, { once: true })), 0);
    const click = (e: Event) => {
      if (e.type === "auxclick" && (e as globalThis.MouseEvent).button !== 1) return;
      const what = (e.target as Element).closest<HTMLElement>("[data-count]")?.dataset.count?.split(":");
      if (what) count(what[0], { [what[1]]: what[2] });
    };
    document.addEventListener("click", click);
    document.addEventListener("auxclick", click);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("load", start);
      document.removeEventListener("click", click);
      document.removeEventListener("auxclick", click);
      stop();
    };
  }, []);

  // The bar takes the colour of the section behind it
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>(".bar")!;
    const bands = [...document.querySelectorAll<HTMLElement>("[data-tone]")].filter((e) => e !== bar);
    const update = () => {
      const line = bar.offsetHeight / 2;
      const band = bands.find((b) => {
        const r = b.getBoundingClientRect();
        return r.top <= line && r.bottom > line;
      });
      const tone = band?.dataset.tone ?? "page";
      if (bar.dataset.tone !== tone) bar.dataset.tone = tone;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  /** Get the other language's pictures ready while the visitor reaches for the switch. */
  const prepare = () => {
    for (const img of document.querySelectorAll<HTMLImageElement>(".band-shots img")) {
      const from = `-${locale}-`;
      const to = `-${other}-`;
      const next = new Image();
      next.sizes = img.sizes;
      next.srcset = img.srcset.replaceAll(from, to);
    }
    const { fontFamily } = getComputedStyle(document.body);
    for (const weight of [400, 600]) void document.fonts.load(`${weight} 1em ${fontFamily}`, content[other].name).catch(() => {});
  };
  const change = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (!busy.current) count("language_switch", { to: other });
    void show(other, true);
  };

  return (
    <>
      <a className="skip" href="#sakan">{t.skip}</a>
      <header className="bar" data-tone="page">
        <a className="bar-name swap" href="#top">{t.name}</a>
        <SectionLinks t={t} className="bar-links swap" />
        <a className="bar-language" href={pathOf(other)} hrefLang={other} lang={other} onClick={change} onPointerEnter={prepare} onFocus={prepare}>
          {other === "ar" ? "العربية" : "English"}
        </a>
      </header>
      <main>
        <div className="opening" ref={opening}>
          <Hero t={t} locale={locale} />
          {PROJECTS.map((id) => <Band key={id} id={id} t={t} locale={locale} />)}
          <div className="track" aria-hidden="true" />
        </div>
        <About t={t} locale={locale} />
      </main>
      <footer className="foot swap"><p>{t.noCookies}</p></footer>
    </>
  );
}
