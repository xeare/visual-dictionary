import { defineWord } from '../../dictionary/word';
import { pawn } from '../../pictures/shapes';

export default defineWord({
  name: 'Area light',
  summary: 'Large glowing panel, soft light',
  meaning:
    'Light from a surface with real size, like a window or a studio softbox. It wraps around objects, gives soft shadows and shows up as a shape in reflections.',
  ask: "Use an area light: light the scene from a large glowing panel, so light wraps around objects, shadows soften with distance, and shiny things reflect the panel's shape.",
  right: ['Shadows sharp at the base, blurry farther away', "Reflections show the panel's shape"],
  wrong: ['Tiny round highlights from a big window', 'Hard shadows everywhere'],
  searches:
    'softbox window light studio panel rectangle rect light tv screen soft shadows product photo neon tube',
  confusedWith: ['soft-shadows', 'spot-light', 'fill-light'],
  order: 160,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
${pawn}
float map(vec3 p) { return min(p.y, min(pawn(p - vec3(.05, 0., .1)), length(p - vec3(1.35, .42, .3)) - .42)); }
vec3 picture(vec2 p) {
  vec3 from = vec3(.1, 1.75, 5.8), way = ray(p, from, vec3(.05, .7, 0.), 3.3);
  // The panel, or a tiny bulb in its place
  vec3 middle = vec3(-1.75, 1.2, .55), across = normalize(vec3(.42, 0., -1.)), out_ = normalize(cross(vec3(0., 1., 0.), across)) * -1.;
  if (out_.x < 0.) out_ = -out_;
  vec2 size = mix(vec2(.04), vec2(.62, .95), on);
  float t = march(from, way, 20.), panel = dot(middle - from, out_) / dot(way, out_);
  vec3 q = from + way * panel - middle;
  float shape = on > .5 ? box(vec2(dot(q, across), q.y), size, .03) : length(cross(way, middle - from)) - .09;
  if (panel > 0. && (t < 0. || panel < t) && shape < 0.) return vec3(3.);
  vec3 distance_ = vec3(.05, .052, .065);
  if (t < 0.) return distance_;
  vec3 at = from + way * t, n = normalAt(at), sum = vec3(0.);
  bool ground = at.y < .012;
  vec3 color = ground ? vec3(.55, .52, .5) : at.x > .9 ? vec3(.03, .03, .035) : vec3(.8, .38, .1);
  const int rays = 12;
  for (int i = zero; i < rays; i++) {
    vec2 r = (vec2(hash(p * 311. + float(i)), hash(p * 173. + float(i) * 1.7)) + vec2(i % 4, i / 4)) / vec2(4., 3.) * 2. - 1.;
    vec3 to = middle + across * r.x * size.x + vec3(0., r.y * size.y, 0.) - at;
    float far = length(to);
    to /= far;
    sum += max(dot(n, to), 0.) / (1.6 + far * far * .55) * shadow(at + n * .01, to, .015);
  }
  vec3 c = color * (vec3(3.6, 3.4, 3.1) * .95 * sum / float(rays) + .07 * occlusion(at, n));
  vec3 back = reflect(way, n);
  float meet = dot(middle - at, out_) / dot(back, out_);
  vec3 m = at + back * meet - middle;
  float seen = meet > 0. ? smoothstep(.03, -.03, on > .5 ? box(vec2(dot(m, across), m.y), size, .03) : length(vec2(dot(m, across), m.y)) - .1) : 0.;
  c = mix(c, distance_, smoothstep(5.5, 9.5, t));
  return c + (ground ? 0. : 1.) * vec3(2.4) * seen * (.12 + .88 * pow(1. - max(dot(n, -way), 0.), 5.)) * (at.x > .9 ? 1.6 : .8);
}
`,
  },
});
