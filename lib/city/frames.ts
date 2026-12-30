import type { ShotName } from "./shots";

// When the city stands in a wide place it is seen from a flatter angle. The same conditions choose
// the still picture (in the page), its shape (in globals.css) and the camera of the live scene.
export const ULTRA = "(min-aspect-ratio: 26/10)";
export const WIDE = "(min-aspect-ratio: 2/1), (min-width: 37.5em) and (min-aspect-ratio: 6/10) and (max-aspect-ratio: 109/100)";

export const heroShot = (): ShotName => (matchMedia(ULTRA).matches ? "ultra" : matchMedia(WIDE).matches ? "wide" : "square");

/** The still pictures show a little more than the frame, so shadows can fade out. */
export const BLEED = 0.14;
export const STILL_WIDTHS = [640, 1024, 1536, 2304] as const;
