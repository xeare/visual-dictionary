import { defineWord } from '../../dictionary/word';
import { bust } from '../../pictures/shapes';

export default defineWord({
  name: 'Vaporwave',
  summary: 'Pastel statues and old computer windows',
  meaning:
    'A dreamy, ironic take on early 1990s computers and shopping malls: pastel pink and teal, classical statues, checkerboard floors, and windows from old desktop computers floating in empty space.',
  ask: 'Use a vaporwave style: soft pastel pink, lilac and teal gradients, a classical marble bust, a checkerboard floor and floating 1990s computer windows. No neon grid, no dark night sky.',
  right: [
    'Soft pink and teal over everything, even the shadows',
    'Old gray desktop windows floating beside a marble statue',
    'Empty, calm space with a checkerboard floor',
  ],
  wrong: [
    'Dark sky, glowing grid and striped sunset (that is synthwave)',
    'Rainy neon streets (that is cyberpunk)',
    'Natural stone and wall colors',
  ],
  searches:
    'aesthetic pastel pink teal greek statue bust windows 95 retro 90s nineties mall dreamy surreal checkerboard glitchy lofi internet nostalgia macintosh plus',
  confusedWith: ['synthwave', 'cyberpunk', 'glitch'],
  order: 113,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
${bust}
float map(vec3 p) {
  vec3 q = p - vec3(.55, .42, 0.);
  q.xz *= turn(.38 + .1 * sin(time * .5));
  float d = bust(q);
  d = min(d, box(p - vec3(.55, .2, 0.), vec3(.85, .2, .6), .03));
  return min(d, p.y);
}
// An old desktop window: middle, half size, and what it shows
vec3 panel(vec3 c, vec2 p, vec2 mid, vec2 size, float kind) {
  vec2 q = p - mid;
  float d = box(q, size, .0);
  c = mix(c, c * vec3(.62, .5, .75), .7 * smoothstep(.004, -.004, box(q - vec2(.035, -.04), size, 0.)));
  if (d > 0.) return c;
  vec3 w = vec3(.56, .54, .6);
  if (d > -.012) w = q.x / size.x < q.y / size.y ? vec3(.95) : vec3(.12, .1, .18);
  vec2 bar = q - vec2(0., size.y - .075);
  if (box(bar, vec2(size.x - .022, .05), 0.) < 0.) {
    w = mix(vec3(.25, .08, .6), vec3(.95, .35, .7), q.x / size.x * .5 + .5);
    for (int i = 0; i < 3; i++) {
      vec2 b = bar - vec2(size.x - .07 - .085 * float(i), 0.);
      if (box(b, vec2(.034), 0.) < 0.) w = box(b, vec2(.012), 0.) < 0. ? vec3(.1) : vec3(.7);
    }
    if (abs(bar.y) < .012 && bar.x < size.x * .1 && bar.x > -size.x + .06) w = vec3(1.);
  }
  vec2 inside = q + vec2(0., .06), room = size - vec2(.03, .085);
  if (box(inside, room, 0.) < 0.) {
    vec2 u = inside / room;
    if (kind < .5) {
      // A pale sunset over a calm sea
      w = mix(vec3(1., .62, .55), vec3(.35, .55, .95), u.y * .5 + .5);
      w = mix(w, vec3(1., .9, .55), smoothstep(.01, -.01, length(inside - vec2(0., .02)) - .17));
      if (u.y < -.25) w = mix(vec3(.12, .6, .7), vec3(1., .75, .75), step(.55, noise(vec2(u.x * 5., u.y * 40. + time))));
    } else {
      w = vec3(.93, .9, .95);
      float row = floor(u.y * 4.), end = .75 - hash(vec2(row, 3.)) * .9;
      if (abs(fract(u.y * 4.) - .5) < .14 && u.x > -.85 && u.x < end) w = vec3(.2, .15, .35);
    }
  }
  return w;
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.65, 6.6), way = ray(p, from, vec3(0., 1.28, 0.), 4.5), light = normalize(vec3(-.6, .8, .7));
  float high = p.y * .5 + .5;
  vec3 wall = mix(vec3(.45, .46, .47), mix(vec3(1., .5, .62), vec3(.2, .68, .78), smoothstep(.25, 1.05, high)), on);
  vec3 c = wall;
  float t = march(from, way, 14.);
  if (on > .5) c = mix(c, vec3(1., .82, .72), .9 * smoothstep(.012, -.012, length(p - vec2(.42, .33)) - .6));
  if (on > .5 && (t < 0. || (from + way * t).y < .01)) c = panel(c, p, vec2(-.68, .42), vec2(.46, .36), 0.);
  if (t > 0.) {
    vec3 at = from + way * t, n = normalAt(at);
    vec3 color = vec3(.62, .61, .59);
    if (at.y < .01) {
      float check = mod(floor(at.x * 1.6) + floor(at.z * 1.6), 2.);
      color = mix(mix(vec3(.12), vec3(.6), check), mix(vec3(.12, .5, .58), vec3(1., .72, .82), check), on);
    } else color *= .82 + .3 * smoothstep(.35, .6, fbm(at * 5.));
    float lit = max(dot(n, light), 0.) * shadow(at + n * .03, light, .1), open = occlusion(at, n);
    vec3 plain = color * (.95 * lit + .32 * open);
    // Shadows turn violet and teal instead of gray
    vec3 dream = color * (lit * vec3(1.15, .78, .88) + open * mix(vec3(.3, .16, .55), vec3(.12, .5, .62), smoothstep(-.7, .7, n.x)));
    dream += vec3(.1, .5, .55) * pow(1. - max(dot(n, -way), 0.), 3.) * step(.01, at.y);
    c = mix(mix(plain, dream, on), c, at.y < .01 ? smoothstep(6., 13., t) : 0.);
  }
  if (on > .5) c = panel(c, p, vec2(-.72, -.36), vec2(.36, .22), 1.);
  return c;
}
`,
  },
});
