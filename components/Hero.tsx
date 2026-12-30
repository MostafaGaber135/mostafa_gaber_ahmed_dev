import type { CSSProperties, SyntheticEvent } from "react";
import { links, PROJECTS, type Locale, type Text } from "@/lib/content";
import { SPOTS } from "@/lib/city/spots";
import { CityPicture } from "./Picture";
import { whole } from "./whole";

/** Position of a building in each still picture. In Arabic the picture is mirrored, so left becomes right. */
const spotStyle = (i: number, locale: Locale) => {
  const vars: Record<string, string> = {};
  for (const [name, places] of Object.entries(SPOTS)) {
    const [x, y, w, h] = places[i];
    vars[`--${name}-x`] = `${locale === "ar" ? 100 - x - w : x}%`;
    vars[`--${name}-y`] = `${y}%`;
    vars[`--${name}-w`] = `${w}%`;
    vars[`--${name}-h`] = `${h}%`;
  }
  return vars as CSSProperties;
};

/** The name stands above its building. Where the bar is in the way, it comes down just far enough to be read. */
const keepNameClear = ({ currentTarget: spot }: SyntheticEvent<HTMLElement>) => {
  const bar = document.querySelector(".bar")?.getBoundingClientRect().bottom ?? 0;
  const gap = 8;
  const needed = Math.max(0, bar) + spot.querySelector("span")!.offsetHeight + gap * 2;
  spot.style.setProperty("--drop", `${Math.max(0, needed - spot.getBoundingClientRect().top)}px`);
};

export default function Hero({ t, locale }: { t: Text; locale: Locale }) {
  return (
    <section className="hero" id="top" aria-label={t.name}>
      <div className="hero-text swap">
        <SectionLinks t={t} className="hero-links" />
        <h1>{t.name}</h1>
        <p className="role">{whole(t.role)}</p>
        <p className="lead">{t.lead}</p>
        <p className="status">{whole(t.status)}</p>
        <div className="actions">
          <a className="button" href="#sakan">{t.seeProjects}</a>
          <a className="button quiet" href={links.cvFullStack} download data-count="cv_download:version:full-stack">{t.downloadCv}</a>
        </div>
      </div>
      <div className="stage">
        <div className="frame still"><div><CityPicture /></div></div>
        <nav className="frame spots" aria-label={t.city}>
          <div>
            {PROJECTS.map((id, i) => (
              <a className="spot" key={id} href={`#${id}`} data-count={`scene_open:building:${id}`} style={spotStyle(i, locale)} draggable={false} onPointerEnter={keepNameClear} onPointerMove={keepNameClear} onFocus={keepNameClear}><span>{t.names[id]}</span></a>
            ))}
          </div>
        </nav>
      </div>
    </section>
  );
}

export function SectionLinks({ t, className }: { t: Text; className: string }) {
  return (
    <nav className={className} aria-label={t.nav.label}>
      <a href="#sakan">{t.nav.projects}</a>
      <a href="#experience">{t.nav.experience}</a>
      <a href="#contact">{t.nav.contact}</a>
    </nav>
  );
}
