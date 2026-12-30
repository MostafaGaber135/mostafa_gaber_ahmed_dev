// Statistics with Umami Cloud, and heatmaps and recordings of page use with Microsoft Clarity.
// No cookies: Umami has none, and Clarity's cookies are turned off in its project settings.
// Without an ID, or away from the real address, nothing is loaded and nothing is sent.
import { ADDRESS } from "./content";

type Data = Record<string, string>;
declare global {
  interface Window {
    umami?: { track(name: string, data?: Data): unknown };
    clarity?: { (...args: unknown[]): void; q?: unknown[][] };
  }
}

const ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID ?? "";
const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID ?? "";
const onRealAddress = () => location.hostname === new URL(ADDRESS).hostname;
let waiting: [string, Data][] = [];
let state: "off" | "loading" | "on" = "off";

const send = (name: string, data: Data) => {
  try {
    void Promise.resolve(window.umami?.track(name, data)).catch(() => {});
  } catch {
    // Statistics must never disturb the page
  }
};

export function count(name: string, data: Data) {
  if (state === "on") send(name, data);
  else if (state === "loading" && waiting.length < 30) waiting.push([name, data]);
}

/** Leaves out the browser that has switched Umami off for itself (localStorage umami.disabled). */
function startClarity() {
  if (!CLARITY_ID || window.clarity || !onRealAddress()) return;
  try {
    if (localStorage.getItem("umami.disabled")) return;
  } catch {}
  const queue: unknown[][] = [];
  window.clarity = Object.assign((...args: unknown[]) => void queue.push(args), { q: queue });
  const script = document.createElement("script");
  script.src = `https://www.clarity.ms/tag/${CLARITY_ID}`;
  script.async = true;
  document.head.append(script);
}

/** Called once the page is ready. An ad blocker may stop the script: then nothing is counted. */
export function startCounting() {
  startClarity();
  if (!ID || state !== "off" || !onRealAddress()) return;
  state = "loading";
  const script = document.createElement("script");
  script.src = "https://cloud.umami.is/script.js";
  script.async = true;
  script.dataset.websiteId = ID;
  script.onload = () => {
    state = "on";
    for (const item of waiting) send(...item);
    waiting = [];
  };
  script.onerror = () => {
    state = "off";
    waiting = [];
  };
  document.head.append(script);
}

/** Each section counts once per visit, also when the page is loaded again. */
export function countSections(sections: Iterable<Element>) {
  const KEY = "seen";
  let seen: string[] = [];
  try {
    seen = (sessionStorage.getItem(KEY) ?? "").split(",").filter(Boolean);
  } catch {}
  const watch = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        const name = target.id === "top" ? "opening" : target.id;
        if (!isIntersecting || seen.includes(name) || state === "off") continue;
        seen.push(name);
        count("section_view", { section: name });
        try {
          sessionStorage.setItem(KEY, seen.join());
        } catch {}
      }
    },
    { rootMargin: "0px 0px -35% 0px" },
  );
  for (const s of sections) watch.observe(s);
  return () => watch.disconnect();
}
