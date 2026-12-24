import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Transmission',
  summary: 'See through it, like glass',
  meaning:
    'Light passes straight through the material, so you see what is behind it, slightly bent and tinted. Glass, clear plastic and gems do this.',
  ask: 'Use transmission for the glass: show what is behind it, bent toward the edges and slightly tinted, and keep its reflections at full strength.',
  right: ['Things behind it look bent or upside down', 'Highlights stay bright'],
  wrong: [
    'Fading the whole object out, highlights included',
    'A glow with no view through it (that is translucency)',
  ],
  searches: 'glass clear see through transparent window bottle gem crystal ice jewel diamond lens plastic',
  confusedWith: [
    'refraction',
    'translucency',
    'subsurface-scattering',
    'stained-glass',
    'ice-and-frost',
    'dispersion',
    'frosted-glass',
    'inclusions',
    'faceted-gem',
    'bubble-wrap',
  ],
  order: 110,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 behind(vec3 from, vec3 way) {
  // A striped wall and a checkered table
  float wall = (-2.4 - from.z) / way.z, table = -from.y / way.y;
  if (table > 0. && (wall < 0. || table < wall)) {
    vec3 at = from + way * table;
    float check = mod(floor(at.x * 2.2) + floor(at.z * 2.2), 2.);
    return mix(vec3(.75, .72, .66), vec3(.06, .2, .3), check);
  }
  if (wall < 0.) return vec3(.8, .7, .5);
  float x = (from + way * wall).x;
  return mix(vec3(.85, .3, .06), vec3(.95, .72, .3), step(.5, fract(x * 1.15)));
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.35, 5.), way = ray(p, from, vec3(0., .85, 0.), 3.9), middle = vec3(0., .85, 0.);
  float b = dot(from - middle, way), h = b * b - dot(from - middle, from - middle) + .7225;
  vec3 c = behind(from, way);
  if (h < 0.) {
    float table = -from.y / way.y;
    vec2 q = (from + way * table).xz - vec2(.35, -.15);
    if (table > 0. && (from + way * table).z > -2.4) c *= mix(mix(.35, .75, on), 1., smoothstep(.2, 1.1, length(q * vec2(.8, 1.))));
    return c;
  }
  vec3 at = from + way * (-b - sqrt(h)), n = normalize(at - middle), back = reflect(way, n);
  float edge = .04 + .96 * pow(1. - max(dot(n, -way), 0.), 5.);
  vec3 inside = refract(way, n, 1. / 1.45);
  float across = -2. * dot(at - middle, inside);
  vec3 leaves = at + inside * across, n2 = normalize(middle - leaves), exits = refract(inside, n2, 1.45);
  vec3 glass = behind(leaves, dot(exits, exits) < .1 ? reflect(inside, n2) : exits) * vec3(.86, .97, .95);
  vec3 light = normalize(vec3(-.55, .85, .6));
  vec3 solid = shine(n, way, light, vec3(.62, .75, .74), 0., .3) + vec3(.62, .75, .74) * mix(.18, .42, n.y * .5 + .5);
  return mix(mix(solid, glass, on), studio(back, .02), edge) + studio(back, .02) * .05 + vec3(4.) * smoothstep(.993, .997, dot(back, light));
}
`,
  },
});
