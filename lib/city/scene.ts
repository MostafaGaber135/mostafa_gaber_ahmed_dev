import {
  BufferAttribute,
  BufferGeometry,
  DataTexture,
  DepthTexture,
  Group,
  InstancedMesh,
  LessEqualCompare,
  LinearFilter,
  Matrix3,
  Matrix4,
  Mesh,
  NearestFilter,
  NoBlending,
  Object3D,
  OrthographicCamera,
  PerspectiveCamera,
  PlaneGeometry,
  RedFormat,
  Scene,
  ShaderMaterial,
  Sphere,
  Texture,
  UnsignedIntType,
  Vector2,
  Vector3,
  Vector4,
  WebGLRenderer,
  WebGLRenderTarget,
} from "three";
import { BLEED } from "./frames";
import { GLASS, OFFICE_WINDOWS, paint, rgb, SAKAN_WINDOWS, SLOT, type Theme } from "./palette";
import { depthFragment, depthVertex, floorFragment, floorVertex, modelFragment, modelVertex, shadeFragment, shadeVertex } from "./shader";
import { basis, buildingPoints, LENS, SHOTS, solve, tileX, type Box, type ShotName } from "./shots";
import type { Solid } from "./solid";
import { CLOCK, HALF, hand, LEDGER, LINE, person, PITCH, QUEUE, sheet, STOPS, TILES, trainCar } from "./tiles";

export type View = {
  shot: ShotName;
  box: Box;
  /** Where the words begin, when they stand beside the building: a place on the screen and the side of the building. */
  brink?: { x: number; side: 1 | -1 };
};
/** One stretch of the way: from one stop of the camera to the next. */
export type Leg = readonly [from: View, to: View];
export type CityOptions = {
  theme: Theme;
  rtl: boolean;
  /** Phones start one quality step lower. */
  small: boolean;
  onRest?: (links: Box[]) => void;
  /** The device cannot keep up, even at the lowest quality. */
  onWeak?: () => void;
};

// Pixel ratio (ordinary screens get a little more than they show, which calms edges and shadows),
// size of the shadow map, and samples per point
const QUALITY = [
  { least: 1.6, most: 2, map: 2048, probes: 26, taps: 40 },
  { least: 1.25, most: 2, map: 1024, probes: 20, taps: 28 },
  { least: 1, most: 1.6, map: 1024, probes: 16, taps: 20 },
  { least: 1, most: 1.35, map: 1024, probes: 9, taps: 10 },
] as const;
/** The camera stands still while a building works: the eye has time to look, so shadows get finer. */
const STEADY = { probes: 30, taps: 48 };
/** When nothing moves there is time to do it properly, on every device. */
const REST = { probes: 40, taps: 96 };
/** Milliseconds for one frame: smooth, and hopeless. */
const GOOD = 14;
const HOPELESS = 45;
const MAX_PIXELS = 5_200_000;

// Day and night. Colours are linear light.
const LIGHT = {
  light: { sun: [0.82, 0.77, 0.7], sky: [0.5, 0.53, 0.57], bounce: [0.4, 0.375, 0.35], top: [0.62, 0.74, 0.86], low: [0.9, 0.9, 0.88], cast: 0.3, touch: 0.3 },
  dark: { sun: [0.13, 0.155, 0.22], sky: [0.05, 0.058, 0.078], bounce: [0.03, 0.032, 0.04], top: [0.05, 0.07, 0.12], low: [0.13, 0.15, 0.2], cast: 0.5, touch: 0.5 },
} as const;

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const glide = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const settle = (t: number) => 1 - (1 - t) ** 4;
/** Starts gently, then takes a long time to come to rest. */
const arrive = (t: number) => 1 - (1 - clamp(t) ** 1.7) ** 3.2;

const INTRO = 2;
const TURN = 1.5;
const WINDOWS_FIRST = 14;
const WINDOWS_LAST = 38;
const SHEETS = 12;
const SHEETS_FIRST = 3;
const STEP = 1.15;
const STEPS = 6;
const WAITING = 6;
/** The train: seconds at each stop, and tiles' units per second between them. */
const DWELL = 0.55;
const SPEED = 2.6;

/** Lets the browser answer the visitor between two steps of work. */
const pause = () => new Promise<void>((done) => setTimeout(done));

/** Same shuffle every time, so the still picture and the live scene agree. */
function shuffled(n: number, seed: number) {
  const list = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    seed = (seed * 16807) % 2147483647;
    const j = seed % (i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

function geometryOf(solid: Solid, sky?: Uint8Array) {
  const count = solid.slot.length;
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(solid.position), 3));
  g.setAttribute("normal", new BufferAttribute(Int8Array.from(solid.normal, (v) => Math.round(v * 127)), 3, true));
  g.setAttribute("slot", new BufferAttribute(Uint8Array.from(solid.slot), 1));
  g.setAttribute("sky", new BufferAttribute(sky?.length === count ? sky : new Uint8Array(count).fill(235), 1, true));
  g.boundingSphere = new Sphere(); // never asked for: nothing here is left out by distance
  g.setIndex(new BufferAttribute(count > 65535 ? new Uint32Array(solid.index) : new Uint16Array(solid.index), 1));
  return g;
}

// Distances along the train line
const LINE_AT: number[] = [];
let lineLength = 0;
LINE.forEach(([x, z], i) => {
  const [nx, nz] = LINE[(i + 1) % LINE.length];
  LINE_AT.push(lineLength);
  lineLength += Math.hypot(nx - x, nz - z);
});
function onLine(distance: number): [number, number] {
  const d = ((distance % lineLength) + lineLength) % lineLength;
  let i = LINE_AT.length - 1;
  while (LINE_AT[i] > d) i--;
  const j = (i + 1) % LINE.length;
  const len = (j ? LINE_AT[j] : lineLength) - LINE_AT[i];
  const t = (d - LINE_AT[i]) / len;
  return [mix(LINE[i][0], LINE[j][0], t), mix(LINE[i][1], LINE[j][1], t)];
}
const nearest = (x: number, z: number) => {
  let best = 0;
  let far = Infinity;
  for (let d = 0; d < lineLength; d += 0.02) {
    const [a, b] = onLine(d);
    const gap = Math.hypot(a - x, b - z);
    if (gap < far) [far, best] = [gap, d];
  }
  return best;
};
const PLATFORM = { front: nearest(0, 10), back: nearest(0, -10) };
const STOP_AT = STOPS.map(([x, z]) => nearest(x, z));

export class City {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(18, 1, 10, 200);
  private sun = new OrthographicCamera(-1, 1, 1, -1, 1, 80);
  private sunMap!: WebGLRenderTarget;
  private sunProbe: WebGLRenderTarget;
  private depth = new ShaderMaterial({ vertexShader: depthVertex, fragmentShader: depthFragment, colorWrite: false });
  private tiles: Group[] = [];
  private materials: ShaderMaterial[] = [];
  private trash: { dispose(): void }[] = [];
  private palette: DataTexture;
  private paints = { light: paint("light"), dark: paint("dark") };
  private shared;
  private lookAt = 0;
  private sheets!: InstancedMesh;
  private people!: InstancedMesh;
  private train!: InstancedMesh;
  private hands: { mesh: Mesh; side: number; kind: number }[] = [];
  private dummy = new Object3D();

  private legs: Leg[] = [];
  /** The building in front of the visitor, or -1. */
  private near = -1;
  private from: Box[] | null = null;
  private width = 1;
  private height = 1;
  private fitted = "";
  private fittedLevel = -1;
  private level: number;

  private frame = 0;
  private timer = 0;
  private last = 0;
  private active = false;
  private sunDirty = true;
  private shadeDirty = true;
  private shadeScene = new Scene();
  private shadeMap = new WebGLRenderTarget(512, 256, { depthBuffer: false, format: RedFormat });
  private paletteDirty = true;
  private slow = { sum: 0, count: 0, skip: 4 };
  /** Frame time before the last step down; -1 when stepping down has proved useless. */
  private before = 0;
  /** The camera stands still. */
  private steady = false;
  /** This device can hold the finer shadows at such a moment. */
  private fine = true;

  private goal = 0;
  private progress = 0;
  /** Begins just below zero: the first frames stand still, on top of the picture they replace. */
  private intro = -0.05;
  private side: number;
  private turning = { from: 0, to: 0, t: 1 };
  private night: number;
  private nightGoal: number;
  private look = { x: 0, y: 0, gx: 0, gy: 0 };
  private tint = [1, 1, 1];
  private chosen = -1;
  private acts = [-1, -1, -1];
  private trainAt: number;
  private trainMove: { from: number; to: number; t: number; time: number; halts?: number[][] } | null = null;
  private stops = [0, 0, 0, 0, 0, 0];
  /** How many people have checked in; the lights they turned on stay on. */
  private checked = 0;
  private clockFrom: number;
  private windowOrder: number[];
  private officeOrder = shuffled(OFFICE_WINDOWS, 91);
  /** Set to freeze the clock for still pictures. */
  private frozen = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private options: CityOptions,
  ) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "default", failIfMajorPerformanceCaveat: true });
    this.renderer.setClearColor(0, 0);
    this.renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production"; // reading the log blocks the page
    this.level = options.small ? 1 : 0;
    this.side = options.rtl ? 1 : 0;
    this.night = this.nightGoal = options.theme === "dark" ? 1 : 0;
    this.trainAt = options.rtl ? PLATFORM.back : PLATFORM.front;
    // The still picture shows ten past ten; its mirror image is ten to two.
    this.clockFrom = options.rtl ? 13 * 60 + 50 : 10 * 60 + 10;
    this.windowOrder = shuffled(SAKAN_WINDOWS, 23);
    if (options.rtl) this.windowOrder = this.windowOrder.map((k) => (k < 18 ? k : k ^ 1));

    this.palette = new DataTexture(new Uint8Array(256 * 2 * 4), 256, 2);
    this.palette.magFilter = this.palette.minFilter = NearestFilter;

    this.sunProbe = new WebGLRenderTarget(384, 384, { depthTexture: new DepthTexture(384, 384, UnsignedIntType) });
    this.makeSunMap();

    const ground = new Texture();
    ground.flipY = false;
    const vec = () => ({ value: new Vector3() });
    this.shared = {
      palette: { value: this.palette },
      groundLight: { value: ground },
      sunShadow: { value: this.sunMap.depthTexture },
      sunDepth: { value: this.sunProbe.depthTexture },
      sunMatrix: { value: new Matrix4() },
      sunBasis: { value: new Matrix3() },
      sunShape: { value: new Vector4(1, 79, 0.085, 0.95) },
      samples: { value: [14, 28] },
      sunDirection: vec(),
      sunColor: vec(),
      skyColor: vec(),
      bounceColor: vec(),
      airTop: vec(),
      airLow: vec(),
      night: { value: 0 },
      area: { value: new Vector4(-20, -10, 40, 20) },
    };
    this.trash.push(this.palette, ground, this.sunProbe, this.depth, this.shadeMap);
  }

  /** Builds the city in small steps, so the page stays responsive, and compiles without blocking. */
  async load(light: { sky: readonly Uint8Array[]; ground: HTMLImageElement }) {
    this.shared.groundLight.value.image = light.ground;
    this.shared.groundLight.value.needsUpdate = true;
    for (let i = 0; i < TILES.length; i++) {
      await pause();
      await this.buildTile(i, light.sky[i]);
    }
    await pause();
    this.buildMoving();
    await pause();
    await Promise.all([this.renderer.compileAsync(this.scene, this.camera), this.renderer.compileAsync(this.shadeScene, this.sun)]);
  }

  /** Draws a few frames out of sight and picks the quality this device can hold. False when even the lowest is too slow. */
  async tune() {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const cost = async (frames: number) => {
      await pause();
      const start = performance.now();
      for (let i = 0; i < frames; i++) {
        this.sunDirty = true;
        this.draw();
      }
      const script = performance.now() - start;
      const done = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0)!;
      gl.flush();
      while (gl.clientWaitSync(done, 0, 0) === gl.TIMEOUT_EXPIRED && performance.now() - start < 1500) await new Promise((next) => setTimeout(next));
      gl.deleteSync(done);
      return { all: (performance.now() - start) / frames, script: script / frames };
    };
    let before = Infinity;
    this.fit();
    this.update(0);
    await this.warmUp();
    for (;;) {
      this.fit();
      this.update(0);
      await cost(1); // the first one also prepares memory, so it does not count
      const [a, b] = [await cost(1), await cost(1)].sort((x, y) => x.all - y.all);
      const all = Math.min(a.all, b.all);
      const script = Math.min(a.script, b.script);
      if (document.hidden || all <= GOOD) return true;
      if (all > before * 0.92) {
        // The last step did not help: keep the better picture
        this.level--;
        this.fit();
        return before < HOPELESS;
      }
      // Fewer pixels only help when the graphics chip is what takes the time, not the script
      if (this.level === QUALITY.length - 1 || script > Math.max(GOOD * 0.7, all * 0.5)) return all < HOPELESS;
      before = all;
      this.level++;
    }
  }

  /** The first drawing prepares everything on the graphics chip. Tile by tile it never holds the page for long. */
  private async warmUp() {
    const shown = this.tiles.map((t) => t.visible);
    const r = this.renderer;
    for (const [target, camera, depth] of [[this.sunMap, this.sun, true], [null, this.camera, false]] as const) {
      for (let i = 0; i < this.tiles.length; i++) {
        await pause();
        this.tiles.forEach((t, k) => (t.visible = k === i));
        if (depth) this.scene.overrideMaterial = this.depth;
        r.setRenderTarget(target);
        r.render(this.scene, camera);
        r.setRenderTarget(null);
        this.scene.overrideMaterial = null;
      }
    }
    this.tiles.forEach((t, k) => (t.visible = shown[k]));
    this.sunDirty = true;
    await pause();
  }

  private makeSunMap() {
    const size = QUALITY[this.level].map;
    if (this.sunMap?.width === size) return;
    this.sunMap?.depthTexture?.dispose();
    this.sunMap?.dispose();
    const depthTexture = new DepthTexture(size, size, UnsignedIntType);
    depthTexture.compareFunction = LessEqualCompare;
    depthTexture.magFilter = depthTexture.minFilter = LinearFilter;
    this.sunMap = new WebGLRenderTarget(size, size, { depthTexture });
    if (this.shared) this.shared.sunShadow.value = depthTexture;
    this.sunDirty = true;
  }

  private async buildTile(i: number, sky: Uint8Array) {
    const { solid, lamps } = TILES[i]();
    await pause();
    const spots = Array.from({ length: 8 }, (_, k) => lamps[k] ?? [0, 0, 0, 0, 0, 0]);
    const material = new ShaderMaterial({
      vertexShader: modelVertex,
      fragmentShader: modelFragment,
      uniforms: {
        ...this.shared,
        tile: { value: i },
        tint: { value: 1 },
        lift: { value: 1 },
        brink: { value: new Vector3(0, 1, 0) },
        lampAt: { value: spots.map(([x, y, z]) => new Vector3(x, y, z)) },
        lampColor: { value: spots.map(([, , , r, g, b]) => new Vector3(r, g, b)) },
      },
      userData: { lamps: spots },
    });
    const group = new Group();
    group.add(this.mesh(solid, material, sky));
    this.scene.add(group);
    this.tiles.push(group);
    this.materials.push(material);
  }

  private buildMoving() {
    const many = (solid: Solid, count: number, tile: number) => {
      const g = geometryOf(solid);
      const m = new InstancedMesh(g, this.materials[tile], count);
      m.frustumCulled = false;
      this.trash.push(g, m);
      this.tiles[tile].add(m);
      return m;
    };
    this.sheets = many(sheet(), SHEETS * 2, 0);
    this.people = many(person(SLOT.personA), (WAITING + STEPS) * 2, 1);
    this.train = many(trainCar(), 3, 2);

    const parts = [hand(0.72, 0.13, 0.16, 0.02, SLOT.hand), hand(1.1, 0.085, 0.2, 0.05, SLOT.hand), hand(1.16, 0.03, 0.3, 0.08, SLOT.second)];
    parts.forEach((solid, kind) => {
      for (const side of [1, -1]) {
        const mesh = this.mesh(solid, this.materials[1]);
        mesh.position.set(0, CLOCK.y, CLOCK.z * side);
        mesh.rotation.y = side > 0 ? 0 : Math.PI;
        this.tiles[1].add(mesh);
        this.hands.push({ mesh, side, kind });
      }
    });

    const floor = new ShaderMaterial({
      vertexShader: floorVertex,
      fragmentShader: floorFragment,
      uniforms: { area: this.shared.area, shade: { value: this.shadeMap.texture }, tiles: { value: new Vector4(0, 0, 0, HALF - 0.1) }, tilesShown: { value: [1, 1, 1] }, strength: { value: new Vector2() }, picture: { value: new Vector4() }, gone: { value: new Vector2(-1000, 1) }, brink: { value: new Vector3(0, 1, 0) } },
      blending: NoBlending,
      depthWrite: false,
    });
    const plane = new PlaneGeometry(160, 160).rotateX(-Math.PI / 2);
    const mesh = new Mesh(plane, floor);
    mesh.position.y = -0.66;
    mesh.renderOrder = -1;
    mesh.layers.set(1);
    this.camera.layers.enable(1);
    this.scene.add(mesh);
    this.materials.push(floor);

    const page = new PlaneGeometry(1, 1);
    const shade = new ShaderMaterial({ vertexShader: shadeVertex, fragmentShader: shadeFragment, uniforms: this.shared, depthTest: false, depthWrite: false });
    const sheetOfPaper = new Mesh(page, shade);
    sheetOfPaper.frustumCulled = false;
    this.shadeScene.add(sheetOfPaper);
    this.trash.push(plane, page, shade, ...this.materials);
  }

  private mesh(solid: Solid, material: ShaderMaterial, sky?: Uint8Array) {
    const g = geometryOf(solid, sky);
    this.trash.push(g);
    const m = new Mesh(g, material);
    m.frustumCulled = false;
    return m;
  }

  // ── What the page tells the city ──────────────────────────────────────────────────────────────

  /** Size of the canvas, and the way of the camera through the page. */
  layout(width: number, height: number, legs: Leg[]) {
    this.legs = legs;
    this.width = width;
    this.height = height;
    this.wake();
  }

  /** Place on the way: 0 is the opening, 1 the first project, 2 the second. */
  scroll(place: number, jump = false) {
    this.goal = clamp(place, 0, this.legs.length);
    if (jump) this.progress = this.goal;
    // Each building does its work when it arrives, from both directions
    const near = Math.round(this.goal) - 1;
    const here = near >= 0 && Math.abs(this.goal - near - 1) < 0.45 ? near : -1;
    if (here !== this.near) {
      this.near = here;
      if (here >= 0) this.play(here);
    }
    this.wake();
  }

  /** Walk around to the other side of the city. The page calls layout() with the new places right after. */
  face(rtl: boolean, animate: boolean) {
    const to = rtl ? 1 : 0;
    if (to === this.turning.to && this.turning.t < 1) return;
    this.from = animate ? this.legs.flatMap((_, i) => [this.boxOf(i * 2), this.boxOf(i * 2 + 1)]) : null;
    this.turning = { from: this.side, to, t: animate ? 0 : 1 };
    if (!animate) this.side = to;
    this.sendTrain(rtl ? PLATFORM.back : PLATFORM.front, animate ? 2.6 : 0, true);
    this.sunDirty = true;
    this.wake();
  }

  theme(theme: Theme) {
    this.nightGoal = theme === "dark" ? 1 : 0;
    this.wake();
  }

  pointer(x: number, y: number) {
    this.look.gx = clamp(x, -1.6, 1.6);
    this.look.gy = clamp(y, -1, 1);
    this.wake();
  }

  /** Bring one building forward and let it do its work; -1 for none. */
  highlight(i: number) {
    this.chosen = i;
    if (i >= 0) this.play(i);
    this.wake();
  }

  play(i: number) {
    if (i === 2) {
      if (this.trainMove || this.turning.t < 1) return;
      this.stops.fill(0);
      this.runLine();
    } else if (this.acts[i] < 0 || (i === 1 && this.acts[1] > STEP * STEPS)) {
      this.acts[i] = 0;
    }
    this.wake();
  }

  /** Off when the city is out of view or the tab is hidden. */
  run(active: boolean) {
    if (active === this.active) return;
    this.active = active;
    cancelAnimationFrame(this.frame);
    clearTimeout(this.timer);
    this.frame = 0;
    if (active) this.wake();
  }

  dispose() {
    this.run(false);
    this.sunMap.depthTexture?.dispose();
    this.sunMap.dispose();
    this.sunProbe.depthTexture?.dispose();
    for (const item of this.trash) item.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  /** The browser gave the graphics memory back after taking it: draw everything again. */
  restore() {
    this.sunDirty = this.paletteDirty = this.shadeDirty = true;
    this.wake();
  }

  /** One frame in a fixed state, for the still pictures. */
  still(progress: number, intro: number, done: boolean) {
    this.frozen = true;
    this.progress = this.goal = progress;
    this.intro = intro;
    if (done) {
      this.acts = [99, 99, -1];
      this.checked = STEPS;
      this.stops.fill(1);
    }
    this.fit();
    this.update(0);
    this.draw(REST);
  }

  // ── Motion ────────────────────────────────────────────────────────────────────────────────────

  private wake() {
    if (this.frame || !this.active || this.frozen) return;
    clearTimeout(this.timer);
    this.last = 0;
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (time: number) => {
    this.frame = 0;
    const real = this.last ? time - this.last : 16;
    this.last = time;
    const moving = this.update(Math.min(real, 100) / 1000);
    if (this.fit(!moving)) this.applyCamera();
    this.draw(!moving ? REST : this.steady && this.fine ? STEADY : QUALITY[this.level]);
    if (moving) {
      this.watch(real);
      this.frame = requestAnimationFrame(this.tick);
    } else {
      this.slow = { sum: 0, count: 0, skip: 2 };
      this.options.onRest?.(this.links());
      // At rest only the clock works: one new picture each second
      this.timer = window.setTimeout(() => {
        this.sunDirty = true; // the hands have shadows too
        this.wake();
      }, 1000 - (Date.now() % 1000));
    }
  };

  /** Lower the quality when frames take too long, and give up only when nothing helps. */
  private watch(ms: number) {
    const s = this.slow;
    if (s.skip > 0) {
      s.skip--;
      return;
    }
    s.sum += Math.min(ms, 400);
    s.count++;
    const mean = s.sum / s.count;
    if (s.count < (mean > 60 ? 6 : 24)) return;
    if (mean > 21) {
      if (this.steady && this.fine) {
        this.fine = false;
      } else if (this.before > 0 && mean > this.before * 0.88) {
        this.level--;
        this.before = -1;
      } else if (this.before >= 0 && this.level < QUALITY.length - 1) {
        this.before = mean;
        this.level++;
      } else if (mean > 90) {
        this.options.onWeak?.();
      }
      s.skip = 4;
    } else if (this.before > 0) {
      this.before = 0; // it helped
    }
    s.sum = s.count = 0;
  }

  private update(dt: number) {
    let moving = false;
    const follow = (now: number, goal: number, rate: number, snap: number) => {
      if (Math.abs(goal - now) < snap) return goal;
      moving = true;
      return mix(now, goal, 1 - Math.exp(-dt * rate));
    };

    if (!this.frozen) {
      if (this.intro < 1) {
        this.intro = Math.min(1, this.intro + dt / INTRO);
        moving = true;
      }
      const before = this.progress;
      this.progress = follow(this.progress, this.goal, 10, 0.0004);
      if (this.progress !== before) this.sunDirty = true;
      this.look.x = follow(this.look.x, this.look.gx, 5, 0.002);
      this.look.y = follow(this.look.y, this.look.gy, 5, 0.002);
      if (this.turning.t < 1) {
        const turn = this.turning;
        turn.t = Math.min(1, turn.t + dt / TURN);
        this.side = mix(turn.from, turn.to, glide(turn.t));
        if (turn.t === 1) this.from = null;
        this.sunDirty = moving = true;
      }
      // Up to here the camera moves. What follows happens in front of a camera that may stand still.
      if (this.steady === moving) {
        this.steady = !moving;
        this.slow = { sum: 0, count: 0, skip: 2 };
      }
      const night = this.night;
      this.night = follow(this.night, this.nightGoal, 5, 0.004);
      if (night !== this.night) this.paletteDirty = true;
      this.tint = this.tint.map((t, i) => follow(t, this.chosen < 0 || this.chosen === i ? 1 : 0, 8, 0.004));
    }

    if (this.act(dt)) this.sunDirty = this.paletteDirty = moving = true;
    if (this.turnHands()) moving = true;
    this.applyLight();
    this.applyCamera();
    return moving;
  }

  /** The work of each building: lights and sheets, people checking in, the train on its line. */
  private act(dt: number) {
    let busy = false;
    const length = [4.4, STEP * STEPS + 0.2];
    for (const i of [0, 1]) {
      if (this.acts[i] >= 0 && this.acts[i] < length[i] && !this.frozen) {
        this.acts[i] += dt;
        busy = true;
      }
    }
    if (this.trainMove) {
      const m = this.trainMove;
      m.t = m.time ? Math.min(1, m.t + dt / m.time) : 1;
      if (m.halts) {
        const now = m.t * m.time;
        const [start, end, a, b] = m.halts.findLast(([from]) => from <= now) ?? m.halts[0];
        this.trainAt = mix(a, b, smooth(clamp((now - start) / (end - start))));
      } else this.trainAt = mix(m.from, m.to, smooth(m.t));
      busy = true;
      if (m.t === 1) this.trainMove = null;
    }
    if (!busy && this.sheets.userData.ready) return false;
    this.sheets.userData.ready = true;

    const put = (mesh: InstancedMesh, k: number, x: number, y: number, z: number, turn: number, scale: number, tilt = 0) => {
      const d = this.dummy;
      d.position.set(x, y, z);
      d.rotation.set(0, turn, tilt, "YXZ");
      d.scale.setScalar(Math.max(scale, 0.0001));
      d.updateMatrix();
      mesh.setMatrixAt(k, d.matrix);
      mesh.instanceMatrix.needsUpdate = true;
    };

    // Each sheet leaves the door and lands on the pile. Nothing is ever taken away.
    const t = Math.max(0, this.acts[0]);
    for (let k = 0; k < SHEETS; k++) {
      const go = k < SHEETS_FIRST ? 1 : clamp((t - 0.3 - (k - SHEETS_FIRST) * 0.36) / 0.8);
      const e = smooth(go);
      const twist = Math.sin(k * 5.3) * 0.16;
      const x = mix(0.35, LEDGER.x + Math.sin(k * 3.1) * 0.03, e);
      const z = mix(2.05, LEDGER.z + Math.cos(k * 4.7) * 0.025, e);
      const y = mix(0.55, LEDGER.y + k * 0.047, e) + Math.sin(go * Math.PI) * 0.42;
      const size = go ? mix(0.35, 1, settle(clamp(go * 2))) : 0;
      put(this.sheets, k * 2, x, y, z, twist + (1 - e) * 0.9, size, Math.sin(go * Math.PI) * 0.3);
      put(this.sheets, k * 2 + 1, x, y, -z, Math.PI - twist - (1 - e) * 0.9, size, -Math.sin(go * Math.PI) * 0.3);
    }

    // Everyone in the queue moves up one place, then waits
    const step = clamp(this.acts[1], 0, STEP * STEPS) / STEP;
    const moved = Math.floor(step) + smooth(clamp((step % 1) / 0.6));
    const [a, b, c] = QUEUE;
    const first = b[0] - a[0];
    const total = first + a[1] - c[1];
    for (let k = 0; k < WAITING + STEPS; k++) {
      const d = total - 1 - k * 0.5 + moved * 0.5;
      const x = a[0] + Math.min(d, first);
      const z = a[1] - Math.max(0, d - first);
      const size = smooth(clamp(d / 0.3)) * (1 - smooth(clamp((d - total + 0.12) / 0.12)));
      const hop = Math.abs(Math.sin((step % 1) * Math.PI * 2)) * (step % 1 > 0 && step % 1 < 0.6 ? 0.02 : 0);
      put(this.people, k * 2, x, 0.1 + hop, z, 0, size);
      put(this.people, k * 2 + 1, x, 0.1 + hop, -z, 0, size);
    }

    const way = this.trainMove && this.trainMove.to < this.trainMove.from ? -1 : 1;
    for (let k = 0; k < 3; k++) {
      const at = this.trainAt + (k - 1) * 1.08;
      const [x0, z0] = onLine(at - 0.34);
      const [x1, z1] = onLine(at + 0.34);
      put(this.train, k, (x0 + x1) / 2, 0.19, (z0 + z1) / 2, Math.atan2(z0 - z1, x1 - x0), 1);
    }
    if (this.trainMove) {
      STOP_AT.forEach((at, i) => {
        const gap = (((this.trainAt + way * 1.6 - at) * way) % lineLength + lineLength) % lineLength;
        if (gap < 1.4) this.stops[i] = Math.max(this.stops[i], smooth(gap / 1.4));
      });
    }
    this.paletteDirty = true;
    return busy;
  }

  /** Once around the line, with a halt at every station. */
  private runLine() {
    const way = this.side > 0.5 ? -1 : 1;
    const from = this.trainAt;
    const ahead = STOP_AT.map((at) => ((((at - from) * way) % lineLength) + lineLength) % lineLength).sort((a, b) => a - b);
    let time = 0;
    let last = 0;
    const halts = [...ahead.filter((d) => d > 0.2 && d < lineLength - 0.2), lineLength].map((d) => {
      const start = time;
      const end = start + 0.55 + (d - last) / SPEED;
      const leg = [start, end, from + way * last, from + way * d];
      last = d;
      time = end + DWELL;
      return leg;
    });
    this.trainMove = { from, to: from + way * lineLength, t: 0, time: time - DWELL, halts };
  }

  private sendTrain(to: number, time: number, loop = false) {
    // Around the shorter end, past the camera, when the city turns
    const from = loop ? this.trainAt - Math.floor(this.trainAt / lineLength) * lineLength : this.trainAt;
    let goal = to;
    if (loop && this.turning.to === 0 && goal > from) goal -= lineLength;
    if (loop && this.turning.to === 1 && goal < from) goal += lineLength;
    this.trainMove = { from, to: goal, t: 0, time };
  }

  private turnHands() {
    const now = new Date();
    const seconds = now.getSeconds();
    const real = now.getHours() * 60 + now.getMinutes() + seconds / 60;
    const e = this.frozen ? 0 : settle(clamp(this.intro * 1.15 - 0.15));
    const angle = (minutes: number, per: number) => ((minutes % per) / per) * Math.PI * 2;
    const way = (from: number, to: number) => from + (((to - from + Math.PI) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    const start = this.clockFrom;
    const second = this.frozen ? 0 : (seconds / 60) * Math.PI * 2;
    const hour0 = angle(start, 720);
    const minute0 = angle(start, 60);
    const turns = [mix(hour0, way(hour0, angle(real, 720)), e), mix(minute0, way(minute0, angle(real, 60)), e), mix(0, second, e)];
    for (const { mesh, kind } of this.hands) mesh.rotation.z = -turns[kind];
    return !this.frozen && e < 1;
  }

  // ── Picture ───────────────────────────────────────────────────────────────────────────────────

  private applyLight() {
    const u = this.shared;
    const n = this.night;
    const blend = (key: "sun" | "sky" | "bounce" | "top" | "low") =>
      LIGHT.light[key].map((v, i) => mix(v, LIGHT.dark[key][i], n)) as [number, number, number];
    u.sunColor.value.set(...blend("sun"));
    u.skyColor.value.set(...blend("sky"));
    u.bounceColor.value.set(...blend("bounce"));
    u.airTop.value.set(...blend("top"));
    u.airLow.value.set(...blend("low"));
    u.night.value = n;
    u.sunDirection.value.set(-0.62, 0.98, 0.66 * (1 - 2 * this.side)).normalize();
    this.materials.slice(0, 3).forEach((m, i) => {
      m.uniforms.tint.value = this.tint[i];
      m.uniforms.lift.value = this.chosen === i ? mix(1, 1.06, this.tint[i] - Math.max(...this.tint.filter((_, k) => k !== i)) + 0) : 1;
    });
    const floor = this.materials[3].uniforms;
    floor.strength.value.set(mix(LIGHT.light.cast, LIGHT.dark.cast, n), mix(LIGHT.light.touch, LIGHT.dark.touch, n));

    if (this.paletteDirty) this.applyPalette();
  }

  private applyPalette() {
    this.paletteDirty = false;
    const n = this.night;
    const data = this.palette.image.data as Uint8Array;
    for (let i = 0; i < data.length; i++) data[i] = mix(this.paints.light[i], this.paints.dark[i], n);
    const tone = (kind: keyof typeof GLASS) => {
      const { light, dark } = GLASS[kind];
      const now = (key: "off" | "on" | "glow") => rgb(light[key]).map((v, k) => mix(v, rgb(dark[key])[k], n));
      return { off: now("off"), on: now("on"), glow: now("glow") };
    };
    const set = (slot: number, glass: ReturnType<typeof tone>, on: number, gloss: number) => {
      for (let k = 0; k < 3; k++) {
        data[slot * 4 + k] = mix(glass.off[k], glass.on[k], on);
        data[(256 + slot) * 4 + k] = glass.glow[k] * on;
      }
      data[slot * 4 + 3] = gloss * 255 * (1 - on * 0.6);
    };
    const t = Math.max(0, this.acts[0]);
    const [sakan, office, station] = [tone("sakan"), tone("office"), tone("station")];
    this.windowOrder.forEach((k, i) => {
      const on = i < WINDOWS_FIRST ? 1 : i < WINDOWS_LAST ? smooth(clamp((t - (i - WINDOWS_FIRST) * 0.15) / 0.5)) : 0;
      set(SLOT.sakanWindow + k, sakan, on, 0.9);
    });
    const checked = clamp(this.acts[1], 0, STEP * STEPS) / STEP;
    this.checked = Math.max(this.checked, checked);
    this.officeOrder.forEach((k, i) => {
      const late = i - 30;
      const on = late < 0 ? 0.85 : late < STEPS * 3 ? smooth(clamp((this.checked - Math.floor(late / 3) - 0.6) / 0.35)) : 0;
      set(SLOT.officeWindow + k, office, on * (0.75 + (k % 4) * 0.08), 0.9);
    });
    const passing = clamp(1 - Math.abs((checked % 1) - 0.3) / 0.3);
    if (this.acts[1] > 0 && this.acts[1] < STEP * STEPS) {
      for (let k = 0; k < 3; k++) data[SLOT.gate * 4 + k] = mix(data[SLOT.gate * 4 + k], [15, 118, 110][k], passing);
    }
    this.stops.forEach((on, i) => set(SLOT.station + i, station, on, 0));
    this.palette.needsUpdate = true;
  }

  private boxOf(i: number): Box {
    const now = this.legs[i >> 1][i & 1].box;
    const old = this.from?.[i];
    if (!old || this.turning.t >= 1) return now;
    const e = glide(this.turning.t);
    return { x: mix(old.x, now.x, e), y: mix(old.y, now.y, e), w: mix(old.w, now.w, e), h: mix(old.h, now.h, e) };
  }

  private applyCamera() {
    if (!this.legs.length) return;
    const leg = Math.min(this.legs.length - 1, Math.floor(this.progress));
    const a = SHOTS[this.legs[leg][0].shot];
    const b = SHOTS[this.legs[leg][1].shot];
    const boxA = this.boxOf(leg * 2);
    const boxB = this.boxOf(leg * 2 + 1);
    // From one building to the next the tiles close up and the camera steps back a little, so it passes through one city
    const visit = a.focus.length === 1;
    // First sideways, then closer: this keeps the building clear of the words that arrive beside it
    const p = this.progress - leg;
    const e = smooth(clamp(p / 0.8));
    const closer = smooth(clamp((p - 0.2) / 0.8));
    const place = smooth(clamp(p / 0.6));
    const rigA = solve(a, a.aspect);
    const rigB = solve(b, b.aspect);
    const start = 1 - arrive(this.intro);
    const between = visit ? Math.sin(e * Math.PI) : 0;
    const box = { x: mix(boxA.x, boxB.x, place), y: mix(boxA.y, boxB.y, place), w: mix(boxA.w, boxB.w, place), h: mix(boxA.h, boxB.h, place) };

    // The angle for English, then walked around to the mirrored one for Arabic
    const quiet = visit ? 0.65 : 1 - 0.35 * e;
    const own = mix(a.turn, b.turn, e) - start * 13;
    const turn = mix(own, 180 - own, this.side) - this.look.x * 7 * quiet;
    const rise = clamp(mix(a.rise, b.rise, e) + start * 5 + this.look.y * 3.5 * quiet, 9, 60);
    const { right, up, back } = basis(turn, rise);
    const flip = 1 - 2 * this.side;
    const drawn = between * 0.62; // how far the gaps have closed
    const tileAt = (i: number) => mix(tileX(a, i), tileX(b, i), e) * (1 - drawn) + (i - 1) * PITCH * drawn;
    const pivot = visit ? mix(tileAt(a.focus[0]), tileAt(b.focus[0]), e) : mix(rigA.pivot, rigB.pivot, e);
    this.lookAt = pivot;
    const r = mix(rigA.right, rigB.right, e) * flip;
    const h = mix(rigA.up, rigB.up, e);
    const d = rigA.back ** (1 - closer) * rigB.back ** closer * (1 + start * 0.12) * (1 + between * 0.3);
    const at = (k: number) => (k === 0 ? pivot : 0) + right[k] * r + up[k] * h;
    const cam = this.camera;
    cam.position.set(at(0) + back[0] * d, at(1) + back[1] * d, at(2) + back[2] * d);
    cam.up.set(0, 1, 0);
    cam.lookAt(at(0), at(1), at(2));
    cam.aspect = box.w / box.h;
    cam.near = Math.max(4, d - 34);
    cam.far = d + 60;
    cam.setViewOffset(box.w, box.h, -box.x, -box.y, this.width, this.height);
    cam.updateMatrixWorld();

    // Tiles part when one of them comes forward
    const single = p < 0.015 && visit ? a : closer > 0.985 ? b : null;
    const brink = visit ? this.legs[leg][1].brink : undefined;
    const ratio = this.renderer.getPixelRatio();
    const shown: number[] = [];
    this.tiles.forEach((tile, i) => {
      tile.position.x = tileAt(i);
      const coming = b.focus.includes(i);
      tile.visible = (!single || single.focus.includes(i)) && (coming || !brink || e < 0.97);
      shown.push(tile.visible ? 1 : 0);
      const u = this.materials[i].uniforms;
      u.brink.value.set((brink?.x ?? 0) * ratio, 130 * ratio * (brink?.side ?? 1), brink && !coming ? smooth(clamp(p / 0.12)) : 0);
      (this.materials[i].userData.lamps as number[][]).forEach(([x, y, z], k) => u.lampAt.value[k].set(x + tile.position.x, y, z));
    });
    const floor = this.materials[3].uniforms;
    floor.tiles.value.set(this.tiles[0].position.x, this.tiles[1].position.x, this.tiles[2].position.x, HALF - 0.1);
    floor.tilesShown.value = shown;
    if (brink) floor.gone.value.set((tileAt(a.focus[0]) + tileAt(b.focus[0])) / 2, 1 - smooth(clamp((e - 0.55) / 0.35)));
    else floor.gone.value.set(-1000, 1);
    floor.brink.value.set((brink?.x ?? 0) * ratio, 130 * ratio * (brink?.side ?? 1), brink ? smooth(clamp(Math.min(p, 1 - p) / 0.12)) : 0);
    const px = this.renderer.getPixelRatio();
    const reach = (0.5 + BLEED) * px;
    floor.picture.value.set((box.x + box.w / 2) * px, (this.height - box.y - box.h / 2) * px, box.w * reach, box.h * reach);
    this.aimSun();
  }

  private aimSun() {
    const near = this.tiles.filter((t) => t.visible && Math.abs(t.position.x - this.lookAt) < 27);
    const xs = near.map((t) => t.position.x);
    const lo = Math.min(...xs);
    const hi = Math.max(...xs);
    const mid = (lo + hi) / 2;
    const radius = Math.min(26, (hi - lo) / 2 + 8.6);
    const sun = this.sun;
    const dir = this.shared.sunDirection.value;
    sun.left = sun.bottom = -radius;
    sun.right = sun.top = radius;
    sun.position.set(mid + dir.x * 40, 4 + dir.y * 40, dir.z * 40);
    sun.up.set(1, 0, 0);
    sun.lookAt(mid, 4, 0);
    sun.updateProjectionMatrix();
    sun.updateMatrixWorld();
    const u = this.shared;
    u.sunMatrix.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(sun.projectionMatrix).multiply(sun.matrixWorldInverse);
    u.sunBasis.value.setFromMatrix4(sun.matrixWorldInverse);
    if (Math.abs(u.sunShape.value.x - radius * 2) > 0.001) this.sunDirty = true;
    u.sunShape.value.x = radius * 2;
    const reach = HALF + 8;
    const old = u.area.value.x + u.area.value.z;
    u.area.value.set(lo - reach, -reach, hi - lo + 2 * reach, 2 * reach);
    if (Math.abs(u.area.value.x + u.area.value.z - old) > 0.001) this.shadeDirty = true;
  }

  private draw({ probes, taps }: { probes: number; taps: number } = QUALITY[this.level]) {
    if (!this.legs.length) return;
    const r = this.renderer;
    this.shared.samples.value = [probes, taps];
    if (this.sunDirty) {
      this.sunDirty = false;
      this.shadeDirty = true;
      this.scene.overrideMaterial = this.depth;
      for (const map of [this.sunMap, this.sunProbe]) {
        r.setRenderTarget(map);
        r.render(this.scene, this.sun);
      }
      this.scene.overrideMaterial = null;
      r.setRenderTarget(null);
    }
    if (this.shadeDirty) {
      this.shadeDirty = false;
      r.setRenderTarget(this.shadeMap);
      r.render(this.shadeScene, this.sun);
      r.setRenderTarget(null);
    }
    // Depth first, so that only what can be seen is painted: painting is the slow part
    this.scene.overrideMaterial = this.depth;
    this.camera.layers.disable(1);
    r.render(this.scene, this.camera);
    this.scene.overrideMaterial = null;
    this.camera.layers.enable(1);
    r.autoClear = false;
    r.render(this.scene, this.camera);
    r.autoClear = true;
  }

  /**
   * Gives the canvas its size. That empties it, so it happens in the same step as the next drawing.
   * It also takes long enough to be seen, so a change of quality waits here until nothing moves.
   */
  private fit(rest = true) {
    const size = `${this.width} ${this.height}`;
    if (size === this.fitted && (!rest || this.level === this.fittedLevel)) return false;
    const q = QUALITY[this.level];
    const want = clamp(window.devicePixelRatio || 1, q.least, q.most);
    this.fitted = size;
    this.fittedLevel = this.level;
    this.makeSunMap();
    this.renderer.setDrawingBufferSize(this.width, this.height, Math.min(want, Math.sqrt(MAX_PIXELS / (this.width * this.height))));
    return true;
  }

  /** Where each building stands on the page, for the links that sit over the picture. */
  links(): Box[] {
    const v = new Vector3();
    return this.tiles.map((tile, i) => {
      let [l, t, r, b] = [Infinity, Infinity, -Infinity, -Infinity];
      for (const [x, y, z] of buildingPoints(i)) {
        v.set(x + tile.position.x, y, z).project(this.camera);
        const px = (v.x * 0.5 + 0.5) * this.width;
        const py = (0.5 - v.y * 0.5) * this.height;
        [l, r, t, b] = [Math.min(l, px), Math.max(r, px), Math.min(t, py), Math.max(b, py)];
      }
      return { x: l, y: t, w: r - l, h: b - t };
    });
  }

  /** For the picture script. */
  get size() {
    return { width: this.width, height: this.height, lens: LENS, canvas: this.canvas };
  }
}
