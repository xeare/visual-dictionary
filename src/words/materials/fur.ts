import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Fur',
  summary: 'Thick coat of short fine hairs',
  meaning:
    'A coat of many short hairs that stand off the skin. The outline turns soft and fuzzy, the roots are darker than the tips, and the hairs lie in one direction. Games often fake it with stacked see-through layers.',
  ask: 'Cover it in fur: dense short hairs that break up the outline, darker at the roots and lighter at the tips, combed in one direction. Do not paint hairs onto a smooth surface.',
  right: ['Fuzzy outline with hairs sticking out', 'Dark between the hairs, light at the tips'],
  wrong: [
    'A crisp, smooth outline with hair painted on',
    'Hairs so thick it looks like spikes or grass',
    'Long flowing locks (that is strand hair)',
  ],
  searches:
    'furry fluffy fuzzy hairy animal coat pelt teddy bear monster soft plush shell texturing cat dog wolf hair short',
  confusedWith: ['strand-hair', 'sheen', 'felt', 'feathers'],
  order: 75,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
const vec3 middle = vec3(0., .66, 0.);
float skin(vec3 p) { return length((p - middle) * vec3(.95, 1.05, 1.)) - .66; }
float map(vec3 p) {
  vec3 q = p - middle;
  q.x = abs(q.x);
  float horns = cone((q - vec3(.34, .48, 0.)), .15, .62);
  float eyes = length(q - vec3(.2, .16, .74)) - .15;
  return min(min(p.y, horns), eyes);
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.35, 5.2), way = ray(p, from, vec3(0., .72, 0.), 4.6), light = normalize(vec3(-.55, .85, .6));
  vec3 wall = vec3(.95, .62, .2), c = wall * .95;
  float t = march(from, way, 30.);
  if (t > 0.) {
    vec3 at = from + way * t, n = normalAt(at), q = at - middle;
    if (at.y < .02 || t > 7.) {
      float under = smoothstep(.0, 1.1, length(at.xz - vec2(.35, -.35)));
      c = mix(wall * mix(.3, .95, under), wall * .95, smoothstep(2., 7., length(at.xz)));
    } else if (q.y > .42) c = vec3(.9, .8, .6) * (.35 + .75 * max(dot(n, light), 0.));
    else {
      vec3 look = normalize(vec3(abs(q.x), q.yz) - vec3(.2, .16, .74));
      c = mix(vec3(.95), vec3(.02), smoothstep(.86, .9, look.z)) * (.5 + .6 * max(dot(n, light), 0.));
      c += smoothstep(.985, .995, dot(n, normalize(light - way)));
    }
  }
  // Walk through the coat, layer by layer, from the outside in.
  float deep = .02 + .24 * on, seen = 1.;
  vec3 sum = vec3(0.);
  float s = 4.1;
  for (int i = zero; i < 84; i++) {
    vec3 at = from + way * s;
    if (t > 0. && s > t) break;
    float d = skin(at) - .02 * (1. - on);
    if (d > deep) { s += max((d - deep) * .8, .012); if (s > 6.8) break; continue; }
    vec3 q = at - middle, n = normalize(q);
    float high = clamp(d / deep, 0., 1.), lit = .4 + .75 * max(dot(n, light) * .7 + .3, 0.);
    if (d <= 0. || on < .5) {
      sum += seen * vec3(.16, .3, .75) * lit * mix(1., .28, on);
      seen = 0.;
      break;
    }
    // Hairs hang down a little, and clump.
    vec3 root = normalize(q + vec3(.0, .34, .0) * high * high * .55);
    root += (vec3(noise(root * 7.), noise(root * 7. + 5.), 0.) - .5) * .12 * high;
    vec3 g = root * 34., cell = floor(g);
    float tall = .45 + .55 * hash(cell + 3.);
    float hair = step(high, tall) * smoothstep(.62 * (1.05 - high / tall), .1 * (1.05 - high / tall), length(fract(g) - .5) - .12);
    if (hair > .02) {
      vec3 tint = mix(vec3(.03, .06, .25), vec3(.34, .62, 1.), high * high * .6 + high * .4) * lit * (.8 + .4 * hash(cell));
      float a = hair * .75;
      sum += seen * a * tint;
      seen *= 1. - a;
    }
    if (seen < .03) break;
    s += .011;
  }
  return c * seen + sum;
}
`,
  },
});
