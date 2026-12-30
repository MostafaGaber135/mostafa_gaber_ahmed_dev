import type { CSSProperties } from "react";
import { links, PROJECTS, type Locale, type Text } from "@/lib/content";
import { SPOTS } from "@/lib/city/spots";
import { CityPicture } from "./Picture";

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

/** Keeps words such as "full-time" and "Full-Stack" on one line. */
const whole = (text: string) => text.split(/(\w+-\w+)/).map((part, i) => (i % 2 ? <span className="whole" key={i}>{part}</span> : part));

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
              <a className="spot" key={id} href={`#${id}`} data-count={`scene_open:building:${id}`} style={spotStyle(i, locale)} draggable={false}><span>{t.names[id]}</span></a>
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
