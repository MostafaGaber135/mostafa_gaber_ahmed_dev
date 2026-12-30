import { projectInfo, type Locale, type ProjectId, type Text } from "@/lib/content";
import { BuildingPicture } from "./Picture";
import { whole } from "./whole";

const DESKTOP = [640, 960, 1440, 2160, 2880];
const PHONE = [360, 540, 780, 1170];
/** The same three layouts as in globals.css. */
const ONE_ROW = "(min-aspect-ratio: 22/10) and (min-width: 100em)";

/** One project, as wide as the page and in its own colour. */
export default function Band({ id, t, locale }: { id: ProjectId; t: Text; locale: Locale }) {
  const p = t.projects[id];
  const { url, stack } = projectInfo[id];
  const files = (kind: string, widths: number[]) => widths.map((w) => `/shots/${id}-${kind}-${locale}-${w}.webp ${w}w`).join(", ");
  return (
    <section className={`band band-${id}`} id={id} data-tone={id} aria-labelledby={`${id}-name`}>
      <div className="band-grid">
        <div className="band-words swap">
          <h2 id={`${id}-name`}>{p.name}</h2>
          <p className="line">{p.line}</p>
          <h3>{t.hardPart}</h3>
          <p className="hard">{whole(p.hard)}</p>
          <ul className="facts">{p.facts.map((fact) => <li key={fact}>{whole(fact)}</li>)}</ul>
          <p className="stack">
            <span>{t.builtWith}</span> {stack.map((name, i) => <span key={name}><bdi>{name}</bdi>{i < stack.length - 1 ? (locale === "ar" ? "، " : ", ") : ""}</span>)}
          </p>
          <div className="demo">
            <a className="button" href={url} target="_blank" rel="noopener" data-count={`demo_open:project:${id}`}>{t.openDemo}<span className="hidden"> {p.name}, {t.newTab}</span></a>
            <a className="to-screens" href={`#${id}-screens`}>{t.screens}</a>
            {p.note && <p>{p.note}</p>}
          </div>
        </div>
        <div className="stage-column" data-shot={id}>
          <div className="stage">
            <div className="frame still"><div><BuildingPicture shot={id} /></div></div>
          </div>
        </div>
        <div className="band-shots swap" id={`${id}-screens`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="desktop" src={`/shots/${id}-desktop-${locale}-1440.webp`} srcSet={files("desktop", DESKTOP)} sizes={`${ONE_ROW} 36vw, (min-width: 35em) 72vw, 94vw`} width={2880} height={1800} alt={p.desktop} loading="lazy" decoding="async" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="phone" src={`/shots/${id}-phone-${locale}-780.webp`} srcSet={files("phone", PHONE)} sizes={`${ONE_ROW} 11vw, (min-width: 35em) 21vw, min(80vw, 24rem)`} width={1170} height={2532} alt={p.phone} loading="lazy" decoding="async" />
        </div>
      </div>
    </section>
  );
}
