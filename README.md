# Mostafa Gaber Ahmed — Portfolio

Next.js 16 (App Router) + TypeScript. Every page is pre-rendered to static HTML for the best SEO.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

## Build

```bash
npm run build      # outputs the finished site to /out
```

## Deploy

**Option A: any web server (shared hosting, cPanel, Nginx, Apache)**
Upload the **contents** of `/out` to your site's public folder (for example `public_html`). Done.

**Option B: Vercel or Netlify**
Push this folder to GitHub and import the repo. Build command `npm run build`, output folder `out`.

**Option C: Node server (VPS)**
Remove `output: "export"` from `next.config.ts`, then:
```bash
npm run build
npm start          # serves on port 3000, put Nginx in front of it
```

## SEO included

- Title, description, keywords, canonical URL, Open Graph and Twitter tags (`app/layout.tsx`)
- `robots.txt` and `sitemap.xml` generated at build time
- JSON-LD `Person` structured data so Google understands who you are (`app/page.tsx`)
- Self-hosted fonts, no layout shift, no external requests

After deploying, add the site in **Google Search Console** and submit `https://mostafagaberahmed.site/sitemap.xml`.

## Edit content

All text lives in `lib/data.ts`: projects, experience, skills, and contact info.
If the domain changes, update `site.url` there.
