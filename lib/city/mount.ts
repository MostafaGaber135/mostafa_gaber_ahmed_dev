import { heroShot } from "./frames";
import { loadLight } from "./light";
import { City } from "./scene";
import { contain, SHOTS, type Box, type ShotName } from "./shots";

export type CityHandle = {
  /** Walk to the other side of the city. Call measure() once the page has changed direction. */
  turn(rtl: boolean): void;
  measure(): void;
  dispose(): void;
};

/**
 * Puts the live city on top of the still pictures inside `opening`, and connects it to the page.
 * Everything here is loaded after the page is ready. When it stops, the still pictures come back.
 */
export async function mountCity(opening: HTMLElement, rtl: boolean, onGone: () => void): Promise<CityHandle> {
  const find = (name: string) => opening.querySelector<HTMLElement>(name)!;
  const track = find(".track");
  const heroStage = find(".hero .stage");
  const bandColumn = find(".stage-column");
  const bandStage = bandColumn.querySelector<HTMLElement>(".stage")!;
  const spots = [...opening.querySelectorAll<HTMLElement>(".spot")];
  const dark = matchMedia("(prefers-color-scheme: dark)");
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const stop = new AbortController();
  const { signal } = stop;

  const sky = document.createElement("div");
  sky.className = "sky";
  const canvas = document.createElement("canvas");
  sky.append(canvas);

  let gone = false;
  const dispose = () => {
    if (gone) return;
    gone = true;
    stop.abort();
    delete opening.dataset.city;
    sky.remove();
    track.removeAttribute("style");
    for (const spot of spots) for (const name of ["--x", "--y", "--w", "--h"]) spot.style.removeProperty(name);
    city.dispose();
  };
  const giveUp = () => {
    dispose();
    onGone();
  };

  const city = new City(canvas, {
    theme: dark.matches ? "dark" : "light",
    rtl,
    small: matchMedia("(max-width: 60em), (pointer: coarse)").matches,
    onWeak: giveUp,
    onRest: (places) => place(places),
  });

  // Where the scene is pinned, and how far the page scrolls between the opening and the project
  let from = 0;
  let to = 1;
  const progress = () => (window.scrollY - from) / (to - from);

  const measure = () => {
    const y = window.scrollY;
    const width = track.clientWidth;
    const height = sky.offsetHeight;
    const top = parseFloat(getComputedStyle(bandColumn).paddingTop); // the room for the bar
    const visible = parseFloat(getComputedStyle(track).minHeight);
    const hero = heroStage.getBoundingClientRect();
    const column = bandColumn.getBoundingClientRect();
    const stage = bandStage.getBoundingClientRect();

    from = Math.max(0, hero.bottom + y - visible);
    to = Math.max(from + 60, column.top + y);
    const release = Math.max(to, column.bottom + y - stage.height - top);
    track.style.top = `${from}px`;
    track.style.height = `${release - from + height}px`;

    const at = (rect: DOMRect, boxTop: number, shot: ShotName): { shot: ShotName; box: Box } => ({
      shot,
      box: contain({ x: rect.left, y: boxTop, w: rect.width, h: rect.height }, SHOTS[shot].aspect),
    });
    city.layout(width, height, [at(hero, hero.top + y - from, heroShot()), at(stage, top, "sakan")]);
    city.scroll(progress());
  };

  /** Keep the links over the buildings, also after the camera has moved. */
  const place = (places: Box[]) => {
    if (progress() > 0.01) return;
    const rect = heroStage.getBoundingClientRect();
    const origin = sky.getBoundingClientRect();
    places.forEach((b, i) => {
      const spot = spots[i];
      spot.style.setProperty("--x", `${b.x + origin.left - rect.left}px`);
      spot.style.setProperty("--y", `${b.y + origin.top - rect.top}px`);
      spot.style.setProperty("--w", `${b.w}px`);
      spot.style.setProperty("--h", `${b.h}px`);
    });
  };

  try {
    await city.load(await loadLight());
  } catch (error) {
    dispose();
    throw error;
  }
  const nothing = { turn() {}, measure() {}, dispose };
  if (gone) return nothing;

  track.append(sky);
  measure();
  city.scroll(progress(), true);
  if (!(await city.tune())) {
    dispose();
    throw new Error("Too slow for 3D");
  }
  if (gone) return nothing;
  city.scroll(progress(), true);
  city.run(true);
  // The first frame is the still picture, drawn live. They change places between two screen refreshes.
  requestAnimationFrame(() => {
    if (gone) return;
    opening.dataset.city = "live";
  });

  // ── The page moves the city ───────────────────────────────────────────────────────────────────
  let queued = 0;
  const remeasure = () => {
    cancelAnimationFrame(queued);
    queued = requestAnimationFrame(() => !gone && measure());
  };
  const sizes = new ResizeObserver(remeasure);
  for (const item of [opening, heroStage, bandStage]) sizes.observe(item);
  signal.addEventListener("abort", () => sizes.disconnect());
  window.addEventListener("resize", remeasure, { signal });
  window.addEventListener("scroll", () => city.scroll(progress()), { signal, passive: true });

  let near = true;
  const work = () => city.run(near && !document.hidden);
  const seen = new IntersectionObserver(([entry]) => {
    near = entry.isIntersecting;
    work();
  });
  seen.observe(sky);
  signal.addEventListener("abort", () => seen.disconnect());
  document.addEventListener("visibilitychange", work, { signal });

  dark.addEventListener("change", () => city.theme(dark.matches ? "dark" : "light"), { signal });
  calm.addEventListener("change", () => calm.matches && giveUp(), { signal });

  // A mouse turns the model a little. A finger can drag it sideways; up and down always scrolls.
  window.addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "mouse" && near) city.pointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    },
    { signal, passive: true },
  );
  document.documentElement.addEventListener("pointerleave", () => city.pointer(0, 0), { signal });
  for (const stage of [heroStage, bandStage]) {
    let start = 0;
    stage.addEventListener("pointerdown", (e) => (start = e.clientX), { signal, passive: true });
    stage.addEventListener("pointermove", (e) => e.pointerType !== "mouse" && city.pointer(((start - e.clientX) / stage.clientWidth) * 3, 0), { signal, passive: true });
    for (const end of ["pointerup", "pointercancel"]) stage.addEventListener(end, (e) => (e as PointerEvent).pointerType !== "mouse" && city.pointer(0, 0), { signal, passive: true });
  }

  // The mouse or the keyboard highlights a building. A finger on the model often only wants to scroll, so it has to tap.
  spots.forEach((spot, i) => {
    let finger = false;
    const on = () => city.highlight(i);
    const off = () => {
      city.highlight(-1);
      delete spot.dataset.tapped;
    };
    spot.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && on(), { signal });
    spot.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && off(), { signal });
    spot.addEventListener("focus", () => spot.matches(":focus-visible") && on(), { signal });
    spot.addEventListener("blur", off, { signal });
    spot.addEventListener("pointerdown", (e) => (finger = e.pointerType !== "mouse"), { signal, passive: true });
    spot.addEventListener(
      "click",
      () => {
        if (!finger) return;
        on();
        spot.dataset.tapped = "";
        setTimeout(off, 1400);
      },
      { signal },
    );
  });

  // The browser may take the graphics memory away at any time
  canvas.addEventListener(
    "webglcontextlost",
    (e) => {
      e.preventDefault();
      delete opening.dataset.city;
      city.run(false);
    },
    { signal },
  );
  canvas.addEventListener(
    "webglcontextrestored",
    () => {
      city.restore();
      work();
      requestAnimationFrame(() => !gone && (opening.dataset.city = "live"));
    },
    { signal },
  );

  return { turn: (next) => city.face(next, true), measure, dispose };
}
