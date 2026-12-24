import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Watercolor',
  summary: 'Washes of paint on paper',
  meaning:
    'Pale washes of color bleed into each other, pool darker at the edges, and fade out into white paper.',
  ask: 'Make it look like watercolor: pale uneven washes, darker pooled edges, paper grain, fading to white paper.',
  right: ['Pale, uneven washes', 'Darker pooled edges and paper grain'],
  wrong: ['Thick, solid strokes (that is painterly)', 'Clean flat fills'],
  searches: 'watercolour wash paper bleed pale soft storybook delicate aquarelle paint',
  confusedWith: ['painterly', 'hand-painted-3d', 'ink-wash', 'ukiyo-e', 'gouache'],
  order: 70,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: { sky: [0x3f9fd0, 0xf3ecd2], sunFrom: [5, 4.6, 4], fog: [14, 46] },
    look: {
      surface: 'toon',
      sun: 3.4,
      ambient: 1.15,
      effect: {
        depth: true,
        glsl: /* glsl */ `
float fbm(vec2 p) { return noise(p) * .55 + noise(p * 2.1 + 9.) * .28 + noise(p * 4.3 + 21.) * .17; }
vec3 at(vec2 uv) { return screen(scene(clamp(uv, .002, .998))); }
float gray(vec3 c) { return dot(c, vec3(.3, .59, .11)); }
vec3 effect(vec2 uv) {
  vec2 p = even(uv);
  float tooth = noise(p * 190.) * .6 + noise(p * 88. + 5.) * .4;
  // A wet edge is never quite where the pencil line was
  vec2 wander = (vec2(fbm(p * 7.), fbm(p * 7. + 40.)) - .5) * .026 + (vec2(noise(p * 46.), noise(p * 46. + 9.)) - .5) * .005;
  vec2 w = uv + wander / vec2(aspect, 1.);
  vec3 c = at(w);
  float light = gray(c), away = distanceAt(w);
  // Look around: pigment collects just inside a dark shape, and bare paper is left just outside it
  float pool = 0., gap = 0.;
  vec3 wet = vec3(0.);
  for (int i = 0; i < 12; i++) {
    float a = float(i) * .5236;
    vec2 way = vec2(cos(a) / aspect, sin(a));
    float change = gray(at(w + way * .0075)) - light;
    pool += smoothstep(.03, .2, change);
    gap += smoothstep(.06, .3, -gray(at(w + way * .005)) + light);
    wet += at(w + way * (.03 + .05 * hash(vec2(i, 3.))));
  }
  pool /= 12.; gap /= 12.; wet /= 12.;
  float far = smoothstep(8.6, 13., away);
  // Far away everything was painted wet into wet
  c = mix(c, wet, .25 + .55 * far);
  light = gray(c);
  c = clamp(mix(vec3(light), c, 1.55), .02, 1.);
  // Paint is a clear stain: more of it is darker and stronger, none of it is white paper
  float puddle = fbm(p * 3.1 + 2.), load = .5 + .85 * puddle;
  // Blooms, where a drop of water pushed the pigment outward
  float bloom = fbm(p * 2.3 + 31.);
  load += .5 * smoothstep(.035, 0., abs(bloom - .57)) * smoothstep(.5, .57, bloom + .03) - .3 * smoothstep(.57, .68, bloom);
  load += 1.5 * smoothstep(.1, .6, pool) * (1. - .6 * far);
  load *= 1. - .85 * smoothstep(.15, .5, gap);
  // Pigment settles into the hollows of the paper
  load *= .86 + .32 * tooth;
  vec3 paper = vec3(.985, .972, .94) * (.965 + .05 * tooth);
  // The painting stops before the paper does
  float border = min(min(p.x, aspect - p.x), min(p.y, 1. - p.y));
  float ragged = border + (fbm(p * 5. + 7.) - .5) * .13;
  float inside = smoothstep(.034, .04, ragged);
  load += inside * 1.1 * smoothstep(.055, .04, ragged);
  vec3 painted = paper * pow(c, vec3(load * .92));
  // A few drops flicked off the brush
  vec2 cell = floor(p * 9.), spot = fract(p * 9.) - .25 - .5 * vec2(hash(cell), hash(cell + 7.));
  float size = .13 * hash(cell + 13.), drop = step(.72, hash(cell + 23.)) * smoothstep(size, size - .02, length(spot));
  vec3 hue = hash(cell + 31.) > .5 ? vec3(.85, .5, .25) : vec3(.4, .62, .75);
  vec3 bare = paper * mix(vec3(1.), hue, drop * (.35 + .4 * smoothstep(size - .05, size - .01, length(spot))));
  return mix(bare, painted, inside);
}`,
      },
    },
    camera: { from: [0.7, 1.55, 7.9], at: [-0.72, 1.62, 0], height: 3.5, width: 4.5 },
  },
});
