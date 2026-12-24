import { defineWord } from '../../dictionary/word';
import { cells } from '../../pictures/cells';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Galvanized spangle',
  summary: 'Patchwork of grey crystals on steel',
  meaning:
    'Steel dipped in melted zinc to stop rust. As the zinc cools it freezes into flat crystals, leaving a patchwork of light and dark grey flakes, like frost. Seen on buckets, ducts and street poles.',
  ask: 'Give the steel a galvanized spangle: a patchwork of irregular, flat crystal patches 1 to 3 cm wide, each a slightly different grey and shine, on a smooth dull-silver surface. No bumps and no rust.',
  right: ['Each patch catches the light differently', 'The surface itself stays smooth'],
  wrong: [
    'Dents that bend the surface (that is hammered metal)',
    'Tiny sparkles under paint (those are metal flakes)',
  ],
  searches:
    'zinc bucket duct pipe street pole guard rail trash can grey patches crystal frost pattern steel coating galvanised hot dip',
  confusedWith: ['hammered-metal', 'metal-flakes', 'corrugated-metal', 'rust'],
  order: 147,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
${cells}
vec3 backdrop = vec3(.2, .4, .47);
float wide(float y) { return mix(.52, .78, y / 1.2); }
float shape(vec3 p) {
  float r = length(p.xz), d = max((r - wide(p.y)) * .97, abs(p.y - .62) - .58);
  d = max(d, -max((r - wide(p.y) + .035) * .97, .1 - p.y));
  d = min(d, ring(p - vec3(0., 1.2, 0.), .78, .035));
  d = min(d, ring(p - vec3(0., .1, 0.), .55, .025));
  vec3 q = p - vec3(0., 1.16, 0.);
  q.yz *= turn(-.95);
  d = min(d, max(length(vec2(length(q.xy) - .81, q.z)) - .022, -q.y));
  return min(d, length((vec3(abs(p.x), p.yz) - vec3(.8, 1.13, 0.)) * vec3(1.4, 1., 1.)) - .07);
}
Material material(vec3 p, inout vec3 n) {
  Cell c = cells(p * 6.5 + .35 * noise(p * 14.));
  vec3 tilt = vec3(hash(c.id), hash(c.id + 5.), hash(c.id + 9.)) - .5;
  float feather = sin(dot(c.toward, normalize(tilt)) * 46.) * .1;
  n = normalize(n + on * tilt * .3);
  float grey = mix(.5, .2 + .62 * hash(c.id + 3.) + feather, on);
  return Material(vec3(.94, .98, 1.) * grey, .6, .42, vec3(0.), 0., 1.);
}
`),
  },
});
