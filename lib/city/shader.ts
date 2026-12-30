// The look of the model: matte card and painted wood under one large soft lamp.
// One small shader draws everything, which keeps the start fast on phones.

const SHADOW = /* glsl */ `
precision highp sampler2DShadow;
uniform sampler2DShadow sunShadow;
uniform sampler2D sunDepth;
uniform mat4 sunMatrix;
uniform mat3 sunBasis;
uniform vec4 sunShape;   // map width, map depth, lamp size, widest blur (world units)
uniform ivec2 samples;   // probes, taps
uniform vec3 sunDirection;

vec2 spiral(int i, int n, float turn) {
  float r = sqrt((float(i) + 0.5) / float(n));
  float a = float(i) * 2.39996323 + turn;
  return vec2(cos(a), sin(a)) * r;
}
float grain() {
  #ifdef STEADY
    return 0.0;
  #endif
  return fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
}
// How much of the lamp a point can see. The further the caster, the softer the edge.
float sunlight(vec3 p, vec3 n) {
  vec3 q = (sunMatrix * vec4(p + n * 0.02, 1.0)).xyz;
  if (q.x < 0.0 || q.x > 1.0 || q.y < 0.0 || q.y > 1.0) return 1.0;
  vec3 local = sunBasis * n;
  vec2 slope = local.xy / max(local.z, 0.12) * sunShape.x / sunShape.y;
  float turn = grain() * 6.2831853;
  float near = 0.0;
  float hits = 0.0;
  for (int i = 0; i < samples.x; i++) {
    // More probes near the middle: small things close by matter as much as towers far away
    float k = (float(i) + 0.5) / float(samples.x);
    float r = k * sqrt(k) * sunShape.w;
    float a = float(i) * 2.39996323 + turn;
    vec2 o = vec2(cos(a), sin(a)) * r / sunShape.x;
    float gap = (q.z + dot(o, slope) - textureLod(sunDepth, q.xy + o, 0.0).r) * sunShape.y;
    // Only what stands inside the cone of the lamp can shade this point
    if (gap > 0.05 && gap * sunShape.z * 1.4 + 0.05 > r) { near += gap; hits += 1.0; }
    if (hits > 7.5) break;
  }
  if (hits < 0.5) return 1.0;
  float blur = clamp(near / hits * sunShape.z, 0.03, sunShape.w) / sunShape.x;
  float lit = 0.0;
  // A few samples at the rim first: when they all agree, the rest would say the same
  for (int i = 0; i < 6; i++) {
    float a = float(i) * 1.04719755 + turn;
    vec2 o = vec2(cos(a), sin(a)) * blur;
    lit += textureLod(sunShadow, vec3(q.xy + o, q.z + dot(o, slope) - 0.0008), 0.0);
  }
  if (lit < 0.01 && hits > 7.5) return 0.0;
  if (lit > 5.99 && hits < 2.5) return 1.0;
  lit = 0.0;
  for (int i = 0; i < samples.y; i++) {
    vec2 o = spiral(i, samples.y, turn) * blur;
    lit += textureLod(sunShadow, vec3(q.xy + o, q.z + dot(o, slope) - 0.0008), 0.0);
  }
  return mix(1.0, lit / float(samples.y), min(hits * 0.4, 1.0));
}
`;

const PLACE = /* glsl */ `
invariant gl_Position; // the same in every pass, down to the last bit
vec4 place() {
  vec4 p = vec4(position, 1.0);
  #ifdef USE_INSTANCING
    p = instanceMatrix * p;
  #endif
  return modelMatrix * p;
}
`;

export const modelVertex = /* glsl */ `
attribute float slot;
attribute float sky;
uniform sampler2D palette;
varying vec3 vNormal;
varying vec3 vWorld;
varying vec3 vColor;
varying vec3 vGlow;
varying vec3 vLocal;
varying float vGloss;
varying float vSky;
${PLACE}
vec3 decode(vec3 c) { return c * (c * (c * 0.305306011 + 0.682171111) + 0.012522878); }
void main() {
  vec4 world = place();
  vec3 n = normal;
  vLocal = vec3(position.xz, step(slot, 3.5));
  #ifdef USE_INSTANCING
    n = mat3(instanceMatrix) * n;
    vLocal.z = 0.0;
  #endif
  vNormal = mat3(modelMatrix) * n;
  vWorld = world.xyz;
  int i = int(slot + 0.5);
  vec4 surface = texelFetch(palette, ivec2(i, 0), 0);
  vColor = decode(surface.rgb);
  vGloss = surface.a;
  vGlow = decode(texelFetch(palette, ivec2(i, 1), 0).rgb);
  vSky = sky;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;

export const modelFragment = /* glsl */ `
${SHADOW}
#define LAMPS 8
uniform sampler2D groundLight;
uniform float tile;
uniform vec3 sunColor;
uniform vec3 skyColor;
uniform vec3 bounceColor;
uniform vec3 airTop;
uniform vec3 airLow;
uniform vec3 lampAt[LAMPS];
uniform vec3 lampColor[LAMPS];
uniform float night;
uniform float tint;
uniform float lift;
varying vec3 vNormal;
varying vec3 vWorld;
varying vec3 vColor;
varying vec3 vGlow;
varying vec3 vLocal;
varying float vGloss;
varying float vSky;

// The building that leaves dissolves at the edge of its place, before it reaches the words beside it
uniform vec3 brink;      // where, over how many pixels (the sign says to which side), and how much
float stay() { return mix(1.0, smoothstep(0.0, 1.0, (gl_FragCoord.x - brink.x) / brink.y), brink.z); }

vec3 encode(vec3 c) { return max(1.055 * pow(max(c, 0.0), vec3(0.416666667)) - 0.055, 0.0); }

void main() {
  vec3 n = normalize(vNormal);
  float facing = dot(n, sunDirection);
  float sun = facing > 0.0 ? facing * sunlight(vWorld, n) : 0.0;

  float open = vSky;
  if (vLocal.z > 0.5) {
    vec2 uv = vLocal.xy / 8.2 + 0.5;
    open = texture2D(groundLight, vec2((clamp(uv.x, 0.004, 0.996) + tile) / 3.0, uv.y)).r;
  }
  // Light from the sky, plus light that comes back up from the ground and the walls around
  vec3 soft = mix(bounceColor, skyColor, n.y * 0.5 + 0.5) * open + bounceColor * 0.22 * (1.0 - open);
  vec3 light = sunColor * sun + soft;

  if (night > 0.0) {
    for (int i = 0; i < LAMPS; i++) {
      vec3 to = lampAt[i] - vWorld;
      float d2 = dot(to, to);
      float fall = max(1.0 - d2 / 9.0, 0.0);
      light += lampColor[i] * night * max(dot(n, to) / sqrt(d2) * 0.8 + 0.2, 0.0) * fall * fall / (0.35 + d2) * (0.35 + 0.65 * open);
    }
  }
  vec3 color = vColor * light;

  if (vGloss > 0.0) {
    vec3 view = normalize(cameraPosition - vWorld);
    vec3 mirror = reflect(-view, n);
    float edge = 0.05 + 0.95 * pow(1.0 - max(dot(n, view), 0.0), 4.0);
    vec3 air = mix(airLow, airTop, smoothstep(-0.25, 0.55, mirror.y));
    color = mix(color, air * (0.4 + 0.6 * open), clamp(edge * vGloss, 0.0, 1.0));
  }
  color += vGlow * (0.55 + 0.45 * open);

  // A building that is not chosen gives its colour back to the model
  float grey = dot(color, vec3(0.2126, 0.7152, 0.0722));
  color = mix(vec3(grey) * 0.75 + skyColor * 0.12, color, tint) * lift;
  gl_FragColor = vec4(encode(color) + (grain() - 0.5) / 255.0, 1.0) * stay();
}
`;

export const depthVertex = /* glsl */ `
${PLACE}
void main() { gl_Position = projectionMatrix * viewMatrix * place(); }
`;
export const depthFragment = /* glsl */ `void main() {}`;

// The shadow of the model on the page, seen from above. Worked out once for each position of the
// sun, in a small picture: smoother than working it out for every pixel, and far quicker.
export const shadeVertex = /* glsl */ `
uniform vec4 area;       // corner and size of the ground in the picture
varying vec3 vWorld;
void main() {
  vWorld = vec3(area.x + (position.x + 0.5) * area.z, -0.66, area.y + (position.y + 0.5) * area.w);
  gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
}
`;
export const shadeFragment = /* glsl */ `
#define STEADY
${SHADOW}
varying vec3 vWorld;
void main() { gl_FragColor = vec4(1.0 - sunlight(vWorld, vec3(0.0, 1.0, 0.0))); }
`;

// The page itself catches this shadow, on any background colour.
export const floorVertex = /* glsl */ `
varying vec3 vWorld;
void main() {
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`;
export const floorFragment = /* glsl */ `
uniform sampler2D shade;
uniform vec4 area;
uniform vec4 tiles;      // x of each tile, and half a tile
uniform vec3 tilesShown;
uniform vec2 strength;   // cast shadow, contact shadow
uniform vec2 gone;       // the ground before this place belongs to the building that leaves: how much shadow it still has
uniform vec4 picture;    // centre and half size of the still picture, in pixels
varying vec3 vWorld;
// The building that leaves dissolves at the edge of its place, before it reaches the words beside it
uniform vec3 brink;      // where, over how many pixels (the sign says to which side), and how much
float stay() { return mix(1.0, smoothstep(0.0, 1.0, (gl_FragCoord.x - brink.x) / brink.y), brink.z); }
void main() {
  float away = 1e3;
  float touch = 0.0;
  for (int i = 0; i < 3; i++) {
    if (tilesShown[i] < 0.5) continue;
    vec2 d = abs(vWorld.xz - vec2(tiles[i], 0.0)) - tiles.w;
    float dist = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
    away = min(away, dist);
    touch = max(touch, exp(-max(dist, 0.0) * 2.2) * 0.7 + exp(-max(dist, 0.0) * 0.55) * 0.3);
  }
  // Gone before the edge of the still picture, so nothing is cut there and nothing changes when 3D starts
  vec2 rim = 1.0 - smoothstep(0.72, 1.0, abs(gl_FragCoord.xy - picture.xy) / picture.zw);
  float fade = (1.0 - smoothstep(2.0, 7.5, away)) * rim.x * rim.y * stay();
  if (fade <= 0.0) discard;
  float dim = texture2D(shade, (vWorld.xz - area.xy) / area.zw).r;
  fade *= mix(gone.y, 1.0, smoothstep(gone.x - 1.5, gone.x + 1.5, vWorld.x));
  float a = 1.0 - (1.0 - dim * strength.x * fade) * (1.0 - touch * strength.y * fade);
  float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  gl_FragColor = vec4(0.0, 0.0, 0.0, a + (grain - 0.5) / 255.0 * step(0.004, a));
}
`;
