import FrameMeter from "@/components/FrameMeter";
import CopyButton from "@/components/CopyButton";
import { experience, projects, site, stack, type Project } from "@/lib/data";

const toneBg: Record<Project["tone"], string> = {
  accent: "linear-gradient(135deg, color-mix(in srgb, var(--accent) 22%, var(--surface)), var(--surface))",
  "accent-2": "linear-gradient(135deg, color-mix(in srgb, var(--accent-2) 24%, var(--surface)), var(--surface))",
  ok: "linear-gradient(135deg, color-mix(in srgb, var(--ok) 20%, var(--surface)), var(--surface))",
  mix: "linear-gradient(135deg, color-mix(in srgb, var(--accent) 14%, var(--surface)), color-mix(in srgb, var(--accent-2) 14%, var(--surface)))",
};

function Mock({ tone, index }: { tone: Project["tone"]; index: number }) {
  const line = "var(--line)";
  const edge = tone === "mix" ? "var(--accent)" : `var(--${tone})`;
  const layouts = [
    <div key="a" className="ui" style={{ gridTemplateColumns: "1fr 2fr" }}>
      <div style={{ background: line, borderRadius: 4 }} />
      <div style={{ display: "grid", gap: 8, gridTemplateRows: "1fr 2fr" }}>
        <div style={{ background: line, borderRadius: 4 }} />
        <div style={{ border: `1px solid ${edge}`, borderRadius: 4 }} />
      </div>
    </div>,
    <div key="b" className="ui" style={{ gridTemplateRows: "1fr 1fr 1fr" }}>
      <div style={{ background: line, borderRadius: 4, width: "70%" }} />
      <div style={{ border: `1px solid ${edge}`, borderRadius: 4 }} />
      <div style={{ background: line, borderRadius: 4, width: "45%" }} />
    </div>,
    <div key="c" className="ui" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
      <div style={{ background: line, borderRadius: 4 }} />
      <div style={{ background: line, borderRadius: 4 }} />
      <div style={{ border: `1px solid ${edge}`, borderRadius: 4 }} />
    </div>,
    <div key="d" className="ui" style={{ placeItems: "center" }}>
      <div style={{ width: "60%", height: "60%", border: `1px dashed ${edge}`, borderRadius: "50%" }} />
    </div>,
  ];
  return (
    <div className="shot" style={{ background: toneBg[tone] }} aria-hidden="true">
      <div className="bar"><i /><i /><i /></div>
      {layouts[index % layouts.length]}
    </div>
  );
}

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: site.role,
  url: site.url,
  email: `mailto:${site.email}`,
  address: { "@type": "PostalAddress", addressCountry: "EG" },
  sameAs: [site.github, site.linkedin],
  knowsAbout: ["React", "Next.js", "TypeScript", "Redux Toolkit", "Tailwind CSS", "Node.js", "PostgreSQL", "Vitest", "Playwright", "Frontend Development"],
  worksFor: { "@type": "Organization", name: "PentaValue" },
  alumniOf: [
    { "@type": "CollegeOrUniversity", name: "Egyptian E-Learning University" },
    { "@type": "EducationalOrganization", name: "ITI – Information Technology Institute" },
  ],
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <nav>
        <div className="wrap">
          <a className="logo" href="#top" aria-label="Mostafa Gaber, home">MG<span>/</span>dev</a>
          <div className="nav-links">
            <a className="hide-sm" href="#work">work</a>
            <a className="hide-sm" href="#stack">stack</a>
            <a className="hide-sm" href="#path">path</a>
            <a className="btn" href="#contact">contact</a>
          </div>
        </div>
      </nav>

      <main className="wrap" id="top">
        <header className="hero">
          <div>
            <p className="label status"><span className="dot" />Available for freelance &amp; full-time</p>
            <h1>
              <span className="tag">&lt;</span>{site.shortName}<span className="tag"> /&gt;</span>
              <br />
              <span className="accent">Frontend</span> Developer
            </h1>
            <p className="lede">
              I build production React, Next.js and TypeScript apps and own features end to end, from component
              architecture and permission logic to API integration, testing and production fixes.
            </p>
            <div className="cta">
              <a className="btn primary" href="#work">View projects →</a>
              <a className="btn" href="#contact">Get in touch</a>
              <a className="btn" href={site.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
            </div>
          </div>
          <aside className="meter" aria-label="Highlights">
            <FrameMeter />
            <div className="vitals">
              <div className="vital"><b className="good">50+</b><small>modules in PentaFlow</small></div>
              <div className="vital"><b className="good">40+</b><small>production bugs fixed</small></div>
              <div className="vital"><b className="good">600+</b><small>tests in Sakan</small></div>
            </div>
          </aside>
        </header>

        <section id="work" aria-labelledby="work-title">
          <div className="sec-head">
            <div><p className="label">01 · selected work</p><h2 id="work-title">Things I&apos;ve shipped</h2></div>
          </div>
          <div className="work">
            {projects.map((p, i) => (
              <article className="proj" key={p.title}>
                <Mock tone={p.tone} index={i} />
                <div className="proj-body">
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  <p className="metric">▲ {p.highlight}</p>
                  {p.points && (
                    <ul className="points">{p.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>
                  )}
                  <ul className="chips" aria-label="Tech stack">
                    {p.stack.map((s) => <li className="chip" key={s}>{s}</li>)}
                  </ul>
                  {p.link ? (
                    <a className="btn self-start" href={p.link} target="_blank" rel="noopener noreferrer">
                      Live demo ↗<span className="sr-only"> for {p.title}</span>
                    </a>
                  ) : p.note ? (
                    <span className="label">{p.note}</span>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="stack" aria-labelledby="stack-title">
          <div className="sec-head"><div><p className="label">02 · toolchain</p><h2 id="stack-title">What I build with</h2></div></div>
          <div className="stack">
            {stack.map((g) => (
              <div key={g.group}>
                <h3>{g.group}</h3>
                <ul>{g.items.map(([n, d]) => <li key={n}>{n}{d && <span>{d}</span>}</li>)}</ul>
              </div>
            ))}
          </div>
        </section>

        <section id="path" aria-labelledby="path-title">
          <div className="sec-head"><div><p className="label">03 · experience</p><h2 id="path-title">Where I&apos;ve worked</h2></div></div>
          <ol className="timeline">
            {experience.map((e) => (
              <li className="row" key={e.title}>
                <div className="when">{e.when}</div>
                <div>
                  <h3>{e.title}</h3>
                  {e.roles?.map(([r, w]) => <p className="role" key={r}>{r}<span>{w}</span></p>)}
                  {e.text && <p>{e.text}</p>}
                  {e.points && <ul className="points">{e.points.map((pt) => <li key={pt}>{pt}</li>)}</ul>}
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section id="contact" className="contact" aria-labelledby="contact-title">
          <div>
            <p className="label">04 · contact</p>
            <h2 id="contact-title">Let&apos;s build something <span className="accent">fast</span>.</h2>
            <p className="muted narrow">Open to frontend roles and freelance projects. Based in Egypt, working in Arabic (native) and English (B2).</p>
          </div>
          <div className="term">
            <div><span className="p">~$</span> echo $EMAIL</div>
            <div className="addr">{site.email}</div>
            <div><span className="p">~$</span> echo $PHONE</div>
            <div className="addr">{site.phone}</div>
            <div className="links">
              <CopyButton text={site.email} />
              <a className="btn" href={site.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
              <a className="btn" href={site.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
            </div>
          </div>
        </section>

        <footer>
          <span>© {new Date().getFullYear()} {site.name}</span>
          <span>Built with Next.js &amp; TypeScript</span>
        </footer>
      </main>
    </>
  );
}
