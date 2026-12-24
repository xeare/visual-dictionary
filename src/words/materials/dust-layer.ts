import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Dust layer',
  summary: 'Pale film on top, wiped clean',
  meaning:
    'Dust falls straight down, so it settles as a soft grey film on everything that faces up and leaves the sides clean. A finger drawn through it uncovers the real color. It says nobody has been here for years.',
  ask: 'Add a dust layer: a thin, matte, pale grey film only on surfaces facing up, thicker where nothing touches it, hiding color and shine. Add a few clean wiped marks. Do not lighten the sides.',
  right: ['Only upward faces are pale and dull', 'Wiped marks show the clean color'],
  wrong: [
    'Grey spread evenly over every side',
    'Dark stains in corners (that is grime)',
    'Haze floating in the air (that is dust haze)',
  ],
  searches:
    'dusty old attic abandoned untouched forgotten neglected finger drawing wiped grey film books shelf furniture haunted museum',
  confusedWith: ['grime', 'snow-cover', 'dust-haze', 'surface-imperfections'],
  order: 211,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
struct Book { vec3 middle, size; float angle; };
vec3 inBook(vec3 p, Book b) { p -= b.middle; p.xz *= turn(b.angle); return p; }
const Book under = Book(vec3(.03, .2, 0.), vec3(1.18, .2, .86), .16), over = Book(vec3(0., .59, 0.), vec3(1.05, .19, .77), -.2);
float book(vec3 q, vec3 size) {
  float cover = box(q, size, .035), pages = box(q, size - vec3(.05, .05, .05), .01);
  float opening = box(q - vec3(.1, 0., 0.), vec3(size.x + .05, size.y - .045, size.z + .1), .005);
  return min(max(cover, -opening), pages);
}
float map(vec3 p) { return min(p.y, min(book(inBook(p, under), under.size), book(inBook(p, over), over.size))); }
// A smiling face drawn with a finger.
float finger(vec2 p) {
  vec2 q = vec2(abs(p.x), p.y);
  float d = length(vec2(q.x - .2, max(abs(q.y + .2) - .1, 0.)));
  float smile = q.y > .03 ? abs(length(q - vec2(0., .02)) - .4) : length(q - vec2(.4, .03));
  return min(d, smile) - .055 - .012 * noise(p * 14.);
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 4.1, 3.6), way = ray(p, from, vec3(0., .32, .02), 3.7), light = normalize(vec3(-.6, .75, -.25));
  float t = march(from, way, 14.);
  vec3 at = from + way * max(t, 0.), n = normalAt(at);
  float seen = shadow(at + n * .01, light, .15), open = occlusion(at, n);
  vec3 color, a = inBook(at, under), b = inBook(at, over);
  float rough = .4, film = 0.;
  if (at.y < .01) color = vec3(.16, .07, .035) * (.7 + .5 * noise(vec2(at.x * 1.5, at.z * 14.)));
  else {
    bool top = book(b, over.size) < book(a, under.size);
    vec3 q = top ? b : a, size = top ? over.size : under.size;
    color = top ? vec3(.33, .012, .03) : vec3(.012, .06, .16);
    vec2 inset = size.xz - .1;
    if (n.y > .5) color = mix(color, vec3(.6, .4, .12), smoothstep(.014, .006, abs(box(q.xz, inset, .03))));
    if (abs(q.y) < size.y - .046 && q.x > -size.x + .04) { color = vec3(.7, .58, .4) * (.7 + .3 * step(.4, fract(q.y * 42.))); rough = .9; }
    if (top) film = smoothstep(0., .02, finger(q.xz));
    else film = 1.;
  }
  if (at.y < .01) film = .75;
  film *= on * smoothstep(.55, .9, n.y) * (.82 + .3 * (fbm(at.xz * 6.) - .5));
  color = mix(color, vec3(.5, .47, .43) * (.88 + .24 * noise(at.xz * 60.)), film);
  rough = mix(rough, 1., film);
  vec3 c = shine(n, way, light, color, 0., rough) * vec3(1.2, 1.1, .95) * seen + color * vec3(.34, .36, .42) * open;
  return c + studio(reflect(way, n), rough) * .05 * (1. - film) * open;
}
`,
  },
});
