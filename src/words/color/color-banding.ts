import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Color banding',
  summary: 'Smooth gradients break into visible rings',
  meaning:
    'An unwanted flaw where smooth gradients like twilight skies, fog, or dim halos break into visible concentric rings or stair-step stripes. It happens when there are too few brightness steps between shades, especially in low-contrast dark areas.',
  ask: 'Fix the color banding: add subtle dithering (about 1/255 noise) or use 10-bit+ precision so gradients blend smoothly, without blurring detail or adding visible grain. The "with" picture shows the problem.',
  right: [
    'After the fix, twilight skies and soft halos blend seamlessly',
    'Fine silhouettes and details stay sharp with no visible grain',
  ],
  wrong: [
    'Concentric contour rings slicing through soft skies, fog, or vignettes',
    'Heavy visible speckle patterns replacing the bands (that is dithering)',
  ],
  searches:
    'banding contouring false contouring stripes rings 8-bit gradient staircase compression sky ugly steps bit depth low precision artifact',
  confusedWith: ['dithering', 'tone-mapping', 'compression-artifacts'],
  order: 28,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 dusk(vec2 q) {
  // Smooth twilight sky from deep indigo overhead to muted teal-blue mist at the horizon
  float h = clamp((q.y + .22) / 1.25, 0., 1.);
  vec3 c = mix(vec3(.075, .175, .24), vec3(.007, .016, .048), pow(h, .72));
  // Soft radial mist halo around the moon
  vec2 moon = vec2(.16, .34);
  float d = length(q - moon);
  c += vec3(.14, .25, .31) * exp(-d * 1.95);
  c += vec3(.22, .31, .34) * exp(-d * 5.2);
  // Subtle horizon mist band
  c += vec3(.055, .11, .14) * exp(-abs(q.y + .22) * 5.5);
  // Gentle outer vignette that also bands at low bit depth
  c *= mix(1., .42, smoothstep(.55, 1.75, length(q * vec2(.82, 1.))));
  return c;
}
vec3 picture(vec2 p) {
  float horizon = -.22;
  bool water = p.y < horizon;
  vec2 q = water ? vec2(p.x, horizon * 2. - p.y) : p;
  vec3 c = dusk(q);
  if (water) {
    // Calm misty lake reflection, slightly darker and softly stretched
    c *= vec3(.72, .80, .86);
    float shimmer = exp(-abs(p.x - .16) * 4.2) * exp(-(horizon - p.y) * 2.8);
    c += vec3(.09, .15, .18) * shimmer;
  } else {
    // Crisp moon disc at the center of the halo
    float disc = smoothstep(.082, .072, length(p - vec2(.16, .34)));
    c = mix(c, vec3(.62, .68, .69), disc);
  }
  // Distant silhouetted lakeside hills framing the horizon
  float leftHill = horizon + .24 * smoothstep(.25, -1.35, p.x) * (.72 + .28 * sin(p.x * 3.8 + 1.1));
  float rightHill = horizon + .18 * smoothstep(-.15, 1.35, p.x) * (.75 + .25 * sin(p.x * 4.5 - .6));
  float ridge = max(leftHill, rightHill);
  float land = smoothstep(.006, -.004, p.y - ridge) * smoothstep(horizon - .006, horizon + .004, p.y);
  c = mix(c, vec3(.004, .008, .015), land);
  if (on > .5) {
    // Low bit-depth quantization in display space produces unmistakable concentric contour bands
    vec3 s = pow(clamp(c, 0., 1.), vec3(1. / 2.2));
    s = floor(s * 18. + .5) / 18.;
    c = pow(s, vec3(2.2));
  }
  return c;
}
`,
  },
});
