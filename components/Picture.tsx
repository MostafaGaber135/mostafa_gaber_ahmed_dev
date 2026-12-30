import { STILL_WIDTHS, ULTRA, WIDE } from "@/lib/city/frames";
import type { ShotName } from "@/lib/city/shots";

const DARK = "(prefers-color-scheme: dark)";
const files = (shot: ShotName, theme: string) => STILL_WIDTHS.map((w) => `/city/${shot}-${theme}-${w}.webp ${w}w`).join(", ");
/** Adds the dark condition to every part of a media list. */
const inDark = (media: string) => media.split(", ").map((m) => `${m} and ${DARK}`).join(", ");

/** The city before the 3D arrives, and instead of it when 3D is not wanted or not possible. */
export function CityPicture() {
  const sizes = "(min-aspect-ratio: 11/10) 72vw, 126vw";
  return (
    <picture>
      <source media={inDark(ULTRA)} srcSet={files("ultra", "dark")} sizes="82vw" />
      <source media={ULTRA} srcSet={files("ultra", "light")} sizes="82vw" />
      <source media={inDark(WIDE)} srcSet={files("wide", "dark")} sizes={sizes} />
      <source media={WIDE} srcSet={files("wide", "light")} sizes={sizes} />
      <source media={DARK} srcSet={files("square", "dark")} sizes={sizes} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/city/square-light-1024.webp" srcSet={files("square", "light")} sizes={sizes} alt="" fetchPriority="high" decoding="async" draggable={false} />
    </picture>
  );
}

/** One building, for its project band. */
export function BuildingPicture({ shot }: { shot: ShotName }) {
  const sizes = "(min-aspect-ratio: 22/10) and (min-width: 100em) 38vw, (min-width: 50em) 66vw, 100vw";
  return (
    <picture>
      <source media={DARK} srcSet={files(shot, "dark")} sizes={sizes} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/city/${shot}-light-1024.webp`} srcSet={files(shot, "light")} sizes={sizes} alt="" loading="lazy" decoding="async" draggable={false} />
    </picture>
  );
}
