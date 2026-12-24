import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Water droplets',
  summary: 'Glossy water beads clinging to surfaces',
  meaning:
    'Small domes of water sitting on a leaf, glass, or lens. Each bead bends whatever is behind it, casts a crisp tiny shadow, and catches a sharp white glint of light.',
  ask: 'Add water droplets: scatter 12 to 20 varied rounded domes that bend the surface underneath, cast tight bottom shadows with bright inner crescents, and catch sharp specular glints, not flat circles or falling streaks.',
  right: [
    'Each bead magnifies and bends the detail behind it',
    'Crisp tiny shadows and razor-sharp white light glints',
  ],
  wrong: [
    'Flat white dots painted on top without bending the surface',
    'Falling streaks in the air (that is rain)',
  ],
  searches:
    'dew drops beads condensation raindrops leaf lens water wet glass macro morning droplets sweat moisture beading',
  confusedWith: ['refraction', 'rain', 'bubble-wrap'],
  order: 72,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 leaf(vec2 p) {
  // Diagonal macro view of an emerald-green veined leaf
  vec2 q = p * turn(-.42);
  float curve = .065 * sin(q.x * 1.45 + .25);
  float y = q.y - curve;

  // Central midrib vein, slightly thicker toward bottom-left
  float midW = mix(.042, .022, smoothstep(-1.5, 1.5, q.x));
  float mid = abs(y) / midW;
  float midMask = smoothstep(1.25, .45, mid);

  // Branching lateral veins curving gently away from midrib
  float side = sign(y + 1e-5);
  float ay = abs(y);
  float vCoord = q.x * 3.1 - pow(ay, .82) * 2.55 - .22 * sin(ay * 3.5);
  float vFrac = fract(vCoord) - .5;
  float vDist = abs(vFrac);
  float vThick = mix(.085, .04, smoothstep(0., 1.15, ay));
  float latMask = smoothstep(vThick, vThick * .25, vDist) * smoothstep(.01, .06, ay);

  // Pillow undulation between lateral veins for subtle 3D leaf shading
  float pillow = cos(vFrac * PI * 2.) * .5 + .5;
  float ribShade = -sin(vFrac * PI * 2.) * smoothstep(.02, .12, ay) * side;

  // Fine tertiary vein network
  vec2 netUv = vec2(q.x * 14. + ay * 5., y * 14. - q.x * 3.);
  float net1 = abs(sin(netUv.x + noise(netUv * .6) * 2.2));
  float net2 = abs(sin(netUv.y + noise(netUv * .6 + 7.1) * 2.2));
  float fineVeins = (1. - smoothstep(0., .16, min(net1, net2))) * .22;

  // Organic matte leaf pigment with warm sunlit gradient from upper-left
  float grain = fbm(p * 18.) * .14 + noise(p * 52.) * .05;
  float sunGrad = smoothstep(1.3, -1.3, p.x * .6 - p.y * .85);
  vec3 deepGreen = vec3(.025, .17, .055);
  vec3 richGreen = vec3(.065, .34, .095);
  vec3 sunlitGreen = vec3(.16, .48, .12);
  vec3 c = mix(deepGreen, richGreen, .35 + .65 * sunGrad);
  c = mix(c, sunlitGreen, smoothstep(.45, 1., sunGrad) * .55);

  // Apply gentle pillowing and leaf texture
  c *= .88 + .18 * pillow + .08 * ribShade + (grain - .095);

  // Blend tertiary, lateral, and central veins
  vec3 veinCol = mix(vec3(.24, .55, .16), vec3(.44, .72, .22), sunGrad);
  c = mix(c, veinCol, fineVeins * .55);
  c = mix(c, veinCol * (.95 + .15 * sunGrad), latMask * .72);

  // Midrib with cylindrical highlight on upper-left edge and slight underside shade
  vec3 midCol = mix(vec3(.32, .62, .19), vec3(.58, .82, .28), smoothstep(.6, -.6, y / midW));
  c = mix(c, midCol, midMask * .92);
  // Subtle crease shadow right next to midrib
  c *= 1. - .18 * smoothstep(2.2, 1.0, mid) * smoothstep(.4, 1.0, mid) * smoothstep(-.1, .5, -y / midW);

  return c;
}

vec3 picture(vec2 p) {
  vec3 c = leaf(p);
  if (on < .5) return c;

  // Light from upper-left
  vec3 L = normalize(vec3(-.56, .64, .52));
  vec3 V = vec3(0., 0., 1.);
  vec3 H = normalize(L + V);

  // 16 varied droplets: (x, y, radius, stretch/tilt seed)
  // Carefully placed over midrib and lateral veins so refraction is unmistakable
  vec4 drops[16];
  drops[0]  = vec4(-.14,  .12, .225,  .15); // Hero center droplet right across midrib
  drops[1]  = vec4( .46, -.16, .185, -.25); // Large lower-right hero across lateral vein
  drops[2]  = vec4(-.66, -.26, .165,  .30); // Large lower-left hero
  drops[3]  = vec4( .34,  .46, .145, -.12); // Large upper-right droplet
  drops[4]  = vec4(-.72,  .42, .118,  .22); // Medium upper-left
  drops[5]  = vec4( .95,  .24, .125, -.18); // Medium far-right
  drops[6]  = vec4(-.06, -.54, .115,  .08); // Medium bottom-center
  drops[7]  = vec4(-1.05, .04, .105, -.28); // Medium far-left
  drops[8]  = vec4( .82, -.56, .098,  .20); // Medium bottom-right
  drops[9]  = vec4(-.38,  .62, .082, -.15); // Small-medium top
  drops[10] = vec4( .14, -.18, .072,  .35); // Small-medium near center
  drops[11] = vec4(-.46, -.66, .068, -.22); // Small bottom-left
  drops[12] = vec4( .66,  .08, .062,  .12); // Small mid-right
  drops[13] = vec4( .08,  .72, .056, -.30); // Small top-right
  drops[14] = vec4(-1.02,-.52, .054,  .18); // Small far-bottom-left
  drops[15] = vec4(1.06, -.22, .052, -.10); // Small far-right-low

  // Pass 1: Cast shadows and focused caustic glow on the leaf surface
  for (int i = 0; i < 16; i++) {
    vec2 ctr = drops[i].xy;
    float r = drops[i].z;
    float ang = drops[i].w;
    vec2 d = (p - ctr) * turn(ang);
    vec2 s = d * vec2(1., 1.07);

    // Offset shadow opposite light (toward bottom-right)
    vec2 shOff = vec2(.24, -.28) * r;
    float shDist = length(s - shOff) / (r * 1.06);
    float shadowMask = smoothstep(1.18, .72, shDist);
    // Tight contact rim darkening right beneath the droplet edge
    float contact = smoothstep(1.14, .94, length(s) / r);
    float dark = max(shadowMask * .62, contact * .48);
    c *= 1. - dark;

    // Tiny focused emerald-gold caustic patch inside the cast shadow
    vec2 caustOff = vec2(.36, -.42) * r;
    float caustDist = length(s - caustOff) / (r * .58);
    float caust = smoothstep(1., .15, caustDist) * smoothstep(.85, 1.08, length(s) / r);
    c += vec3(.22, .48, .12) * caust * .65;
  }

  // Pass 2: Render each plump refracting water dome
  for (int i = 0; i < 16; i++) {
    vec2 ctr = drops[i].xy;
    float r = drops[i].z;
    float ang = drops[i].w;
    vec2 rel = p - ctr;
    vec2 s = (rel * turn(ang)) * vec2(1., 1.07);
    float uLen = length(s) / r;
    if (uLen >= 1.03) continue;

    vec2 u = s / r;
    float r2 = min(dot(u, u), 1.);
    float z = sqrt(max(1. - r2, 0.));
    // Rotate normal back into screen space
    vec2 nxy = (u * vec2(1., 1.07)) * turn(-ang);
    vec3 N = normalize(vec3(nxy, z * .68));

    // Refract and magnify the leaf underneath (convex lens distortion)
    // Strongest bending near the curved edges of the dome
    float lens = .46 + .32 * r2;
    vec2 refrUv = ctr + rel * lens - N.xy * r * .55;
    vec3 inside = leaf(refrUv);

    // Characteristic droplet internal light distribution:
    // Upper-left interior darkens slightly (refracting sky/dark edge),
    // Lower-right interior glows brightly (light focused through the dome)
    float alongL = dot(normalize(vec2(nxy.x, nxy.y) + 1e-5), L.xy) * smoothstep(.05, .85, uLen);
    float darkTop = smoothstep(.05, .85, alongL) * smoothstep(.15, .95, uLen);
    float brightBot = smoothstep(-.05, .88, -alongL) * smoothstep(.18, .92, uLen);

    inside *= 1. - .52 * darkTop;
    // Bright luminous yellow-green internal caustic crescent on lower-right
    inside += vec3(.26, .58, .16) * brightBot * (1. - .35 * smoothstep(.82, 1., uLen)) * 1.15;
    // Subtle crisp water clarity / boost in the center
    inside *= 1.08;

    // Fresnel rim reflection (cool bright sky sheen at grazing angles)
    float fresnel = pow(1. - z, 3.2);
    vec3 skyTint = vec3(.78, .92, .98);
    inside = mix(inside, skyTint, fresnel * .42);

    // Subtle dark meniscus outline right at the very edge for crisp separation
    float rimLine = smoothstep(.86, .98, uLen);
    inside *= 1. - .32 * rimLine * (1. - brightBot * .7);

    // Primary razor-sharp white specular sun glint on upper-left
    float specMain = pow(max(dot(N, H), 0.), 180.);
    // Crisp window-like secondary highlight patch slightly softer
    vec2 glintPos = vec2(-.36, .38);
    float glintDot = smoothstep(.19, .05, length(u - glintPos));
    float glintSmall = smoothstep(.09, .02, length(u - vec2(-.18, .54)));
    // Tiny faint secondary internal reflection dot on lower-right
    float bounceDot = smoothstep(.11, .02, length(u - vec2(.42, -.44))) * .38;

    inside += vec3(1., 1., .98) * (specMain * 2.2 + glintDot * 1.35 + glintSmall * .75 + bounceDot);

    float edge = smoothstep(1.01, .94, uLen);
    c = mix(c, inside, edge);
  }

  return c;
}
`,
  },
});
