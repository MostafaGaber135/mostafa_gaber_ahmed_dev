# Mostafa Gaber Ahmed, portfolio

https://mostafagaberahmed.com

A static site in English (`/`) and Arabic (`/ar/`), with a small 3D city made of three projects. Next.js, TypeScript and plain CSS. The only other library is `three`, for the city.

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # writes the finished site to out/
```

## Where things are

| What | Where |
| --- | --- |
| All texts, links and the site address | `lib/content.ts` |
| Page sections | `components/` |
| Styles | `app/globals.css` |
| Title, share image, structured data | `app/shell.tsx` |
| The 3D city | `lib/city/` |
| CV files | `public/cv/` (keep the file names) |
| Project screenshots | `public/shots/` |

## The city

Every shape is built in code; there are no downloaded models. `lib/city/tiles.ts` holds the buildings, `palette.ts` the colours for day and night, `shots.ts` the camera positions, `scene.ts` the movement and `mount.ts` the connection with the page.

The 3D loads after the text, over a still picture of the same scene. The still picture stays when the visitor asks for less motion or less data, when WebGL is missing, or when the device is too slow.

After changing a shape, a colour or a camera position:

```bash
node scripts/bake-light.mts        # only after changing a shape
npm i --no-save esbuild playwright
node scripts/render-stills.mjs     # draws the still pictures again
```

## Visitor statistics

Umami Cloud, without cookies. Set `NEXT_PUBLIC_UMAMI_WEBSITE_ID` in the Vercel project (Settings, Environment Variables, Production) and deploy again. Without it nothing is loaded. It only counts on `mostafagaberahmed.com`, never on localhost or previews.

Microsoft Clarity (heatmaps and recordings) needs `NEXT_PUBLIC_CLARITY_ID` in Vercel (Production). Cookies must stay off in the Clarity project, because the footer says so.

Events: `section_view`, `demo_open`, `cv_download`, `contact_click`, `language_switch`, `scene_open`. To see where visitors come from, share links such as `https://mostafagaberahmed.com/?utm_source=company-name`.

## Deploy

Vercel builds the site from the `main` branch after each push. The folder `out/` is not in git.

## Licences

Typeface: Alexandria, SIL Open Font License (`app/fonts/ALEXANDRIA-LICENSE.txt`).
