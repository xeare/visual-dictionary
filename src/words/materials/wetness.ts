import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Wetness',
  summary: 'Darker, shiny ground with puddles',
  meaning:
    'Rain makes rough surfaces darker and shinier, and water gathers in the low spots as flat puddles that mirror the lights.',
  ask: 'Make the ground wet: darken it, lower its roughness, and add flat puddles in the low spots that reflect lights and sky.',
  right: ['Color gets darker and shine gets sharper', 'Puddles sit in low spots and mirror lights'],
  wrong: ['Everything equally shiny like plastic', 'Shiny ground that has not turned darker'],
  searches:
    'rain wet floor street puddle puddles after rain night city neon road asphalt damp soaked reflections shiny ground',
  confusedWith: [
    'glossy-reflections',
    'water-reflections',
    'roughness',
    'cyberpunk',
    'puddles',
    'wet-shoreline',
    'water-stains',
  ],
  order: 220,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
vec3 street(vec3 from, vec3 way) {
  // Buildings with lit windows, and three signs, on a wall far down the road
  float t = (-9. - from.z) / way.z;
  if (t < 0.) return vec3(.01, .012, .03);
  vec2 q = (from + way * t).xy;
  float block_ = floor(q.x * .55), tall = 2.4 + 3.4 * hash(vec2(block_, 2.));
  vec3 c = mix(vec3(.07, .03, .12), vec3(.01, .012, .04), smoothstep(0., 7., q.y));
  if (q.y < tall) {
    c = vec3(.012, .013, .025);
    vec2 w = vec2(q.x * 2.2, q.y * 1.7), f = abs(fract(w) - .5);
    c += vec3(1.1, .7, .3) * step(.62, hash(floor(w))) * step(f.x, .28) * step(f.y, .3) * step(.9, q.y);
  }
  float s = 1e3;
  c += vec3(4., .25, .9) * smoothstep(.05, -.02, abs(box(q - vec2(-2.3, 1.5), vec2(.75, .42), .1)) - .06);
  c += vec3(.2, 2.6, 3.6) * smoothstep(.05, -.02, abs(length(q - vec2(.6, 1.9)) - .55) - .07);
  c += vec3(3.6, 1.9, .3) * smoothstep(.05, -.02, box(q - vec2(3.1, 1.5), vec2(.14, .95), .06));
  return c;
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.35, 4.), way = ray(p, from, vec3(0., .72, -4.), 2.3);
  if (way.y > -.012 || from.y / -way.y * way.z < -13.) return street(from, way);
  vec3 at = from + way * (from.y / -way.y);
  if (at.z < -9.) return street(from, way);
  float grain = noise(at.xz * 60.) * .6 + noise(at.xz * 25.) * .4, low = fbm(at.xz * vec2(.62, .5) + 5.);
  float line_ = smoothstep(.09, .07, abs(at.x)) * step(.45, fract(at.z * .32));
  vec3 dry = mix(vec3(.1, .1, .11), vec3(.42, .38, .28), line_) * (.65 + .6 * grain);
  float puddle = smoothstep(.535, .57, low);
  vec3 sum = vec3(0.), wide = vec3(0.);
  const int rays = 14;
  for (int i = zero; i < rays; i++) {
    vec2 r = vec2(hash(p * 311. + float(i)), hash(p * 173. + float(i) * 1.7)) - .5;
    float rough = mix(.24, .012, puddle * on);
    sum += street(at, reflect(way, normalize(vec3(r.x * rough * .5, 1., r.y * rough * 1.6))));
    wide += street(at, reflect(way, normalize(vec3(r.x * .5, 1., r.y))));
  }
  vec3 lit = wide / float(rays);
  vec3 c = dry * (.32 + lit * 1.1);
  float edge = .12 + .88 * pow(1. + way.y, 4.);
  return mix(c, dry * .1 + sum / float(rays) * mix(edge * .75, edge, puddle), on);
}
`,
  },
});
