import { heroShot } from "./frames";
import { loadLight } from "./light";
import { City, type Leg, type View } from "./scene";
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
  const bands = [...opening.querySelectorAll<HTMLElement>(".stage-column")].map((column) => ({
    column,
    stage: column.querySelector<HTMLElement>(".stage")!,
    shot: column.dataset.shot as ShotName,
  }));
  const stages = [heroStage, ...bands.map((b) => b.stage)];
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
    onRest: (places) => cover(places),
  });

  // The way through the page. The scene is pinned to the screen while one stage hands over to the next.
  // Where screenshots stand between two projects, it leaves with the first and comes back with the second.
  type Stretch = { from: number; to: number };
  type Pin = { begin: number; top: number; end: number };
  let way: Stretch[] = [];
  let pins: Pin[] = [];
  let pinned = -1;

  const place = () => {
    const y = window.scrollY;
    const i = Math.max(0, way.findLastIndex((s) => y >= s.from));
    return i + Math.min(1, Math.max(0, (y - way[i].from) / (way[i].to - way[i].from)));
  };
  const follow = (jump = false, moved = false) => {
    const next = Math.max(0, pins.findLastIndex((p) => window.scrollY >= p.begin));
    if (next !== pinned || moved) {
      jump ||= next !== pinned;
      pinned = next;
      track.style.top = `${pins[next].top}px`;
      track.style.height = `${pins[next].end - pins[next].top + sky.offsetHeight}px`;
    }
    city.scroll(place(), jump);
  };

  const measure = () => {
    const y = window.scrollY;
    const visible = parseFloat(getComputedStyle(track).minHeight);
    const hero = heroStage.getBoundingClientRect();
    const at = (rect: DOMRect, boxTop: number, shot: ShotName): View => ({
      shot,
      box: contain({ x: rect.left, y: boxTop, w: rect.width, h: rect.height }, SHOTS[shot].aspect),
    });
    const start = Math.max(0, hero.bottom + y - visible);
    const legs: Leg[] = [];
    way = [];
    pins = [{ begin: -1, top: start, end: 0 }];
    let leaves = start;
    let last: View = at(hero, hero.top + y - start, heroShot());
    bands.forEach(({ column, stage, shot }, i) => {
      const top = parseFloat(getComputedStyle(column).paddingTop); // the room for the bar
      const outer = column.getBoundingClientRect();
      const rect = stage.getBoundingClientRect();
      const rests = Math.max(leaves + 60, outer.top + y);
      const beside = rect.width < track.clientWidth * 0.7;
      const right = rect.left + rect.width / 2 > track.clientWidth / 2;
      const view: View = { ...at(rect, top, shot), brink: beside ? { x: right ? rect.left : rect.right, side: right ? 1 : -1 } : undefined };
      let from = leaves;
      if (i > 0 && rests - leaves > visible * 1.15) {
        // Far apart: arrive together with the band, once the building before is out of sight
        from = Math.max(rests - visible, leaves + last.box.y + last.box.h);
        last = at(rect, top, last.shot);
        pins.push({ begin: from, top: rests, end: 0 });
      }
      legs.push([last, view]);
      way.push({ from, to: rests });
      leaves = Math.max(rests, outer.bottom + y - rect.height - top);
      pins[pins.length - 1].end = leaves;
      last = view;
    });
    city.layout(track.clientWidth, sky.offsetHeight, legs);
    follow(false, true);
  };

  /** Keep the links over the buildings, also after the camera has moved. */
  const cover = (places: Box[]) => {
    if (place() > 0.01) return;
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
    await new Promise((done) => setTimeout(done));
    await city.load(await loadLight());
  } catch (error) {
    dispose();
    throw error;
  }
  const nothing = { turn() {}, measure() {}, dispose };
  if (gone) return nothing;

  track.append(sky);
  measure();
  if (!(await city.tune())) {
    dispose();
    throw new Error("Too slow for 3D");
  }
  if (gone) return nothing;
  follow(true);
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
  for (const item of [opening, ...stages]) sizes.observe(item);
  signal.addEventListener("abort", () => sizes.disconnect());
  window.addEventListener("resize", remeasure, { signal });
  window.addEventListener("scroll", () => follow(), { signal, passive: true });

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
  for (const stage of stages) {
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
