import { links, skills, type Locale, type Text } from "@/lib/content";
import CopyEmail from "./CopyEmail";
import { whole } from "./whole";

/** What comes after the projects: quiet, in the colours of the page. */
export default function About({ t, locale }: { t: Text; locale: Locale }) {
  const list = (names: string[]) => names.map((name, i) => <span key={name}><bdi>{name}</bdi>{i < names.length - 1 ? (locale === "ar" ? "، " : ", ") : ""}</span>);
  const [first, ...others] = t.jobs;
  const e = t.education;
  const c = t.contact;
  return (
    <>
      <section className="part" id="experience" aria-labelledby="experience-title">
        <div className="part-grid swap">
          <h2 id="experience-title">{t.experience}</h2>
          <div>
            <article className="job">
              <header>
                <h3>{first.company}</h3>
                <p>{first.when}</p>
              </header>
              <ol className="steps">
                {t.steps.map((step, i) => (
                  <li key={step.role}>
                    {i > 0 && <span className="promoted">{t.promoted}</span>}
                    <strong>{step.role}</strong>
                    <span className="when">{step.when}</span>
                  </li>
                ))}
              </ol>
              <ul className="done">{first.done.map((d) => <li key={d}>{whole(d)}</li>)}</ul>
            </article>
            {others.map((job) => (
              <article className="job" key={job.company}>
                <header>
                  <h3>{job.company}</h3>
                  <p>{job.when}</p>
                </header>
                <p className="job-role">{job.role}</p>
                <ul className="done">{job.done.map((d) => <li key={d}>{whole(d)}</li>)}</ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="part" id="skills" aria-labelledby="skills-title">
        <div className="part-grid swap">
          <h2 id="skills-title">{t.skills.title}</h2>
          <dl className="skills">
            <dt>{t.skills.backend}</dt><dd>{list(skills.backend)}</dd>
            <dt>{t.skills.frontend}</dt><dd>{list(skills.frontend)}</dd>
            <dt>{t.skills.tools}</dt><dd>{list(skills.tools)}</dd>
          </dl>
        </div>
      </section>

      <section className="part" id="education" aria-labelledby="education-title">
        <div className="part-grid swap">
          <h2 id="education-title">{e.title}</h2>
          <div className="education">
            {e.items.map((item) => (
              <div key={item.name}>
                <h3>{item.name}</h3>
                <p>{item.place}{locale === "ar" ? "، " : ", "}{item.when}</p>
                {item.more && <p>{item.more}</p>}
              </div>
            ))}
            <div>
              <h3>{e.languages}</h3>
              <p>{e.spoken}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="part contact" id="contact" aria-labelledby="contact-title">
        <div className="swap">
          <h2 id="contact-title">{c.title}</h2>
          <p className="email"><a href={`mailto:${links.email}`} dir="ltr" data-count="contact_click:way:email">{links.email.split("@")[0]}@<wbr />{links.email.split("@")[1]}</a></p>
          <div className="actions">
            <CopyEmail t={t} />
            <a className="button quiet" href={links.linkedin} target="_blank" rel="noopener" data-count="contact_click:way:LinkedIn">LinkedIn<span className="hidden"> {t.newTab}</span></a>
            <a className="button quiet" href={links.github} target="_blank" rel="noopener" data-count="contact_click:way:GitHub">GitHub<span className="hidden"> {t.newTab}</span></a>
          </div>
          <h3>{c.cv}</h3>
          <div className="actions">
            <a className="button quiet" href={links.cvFullStack} download data-count="cv_download:version:full-stack">{c.fullStack}</a>
            <a className="button quiet" href={links.cvFrontend} download data-count="cv_download:version:frontend">{c.frontend}</a>
          </div>
        </div>
      </section>
    </>
  );
}
