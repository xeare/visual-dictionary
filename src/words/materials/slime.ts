import { defineWord } from '../../dictionary/word';
import { cells } from '../../pictures/cells';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Slime',
  summary: 'Wet, glowing, see-through goo',
  meaning:
    'Thick, wet goo that sags, drips and clings. Light passes through it, so thin parts look bright and thick parts look deep, with small air bubbles trapped inside. Classic for monsters, toxic waste and toys.',
  ask: 'Make it slime: thick, glossy, see-through green goo that sags over edges in rounded drips, brighter where thin, with trapped air bubbles and sharp wet highlights. Do not make it look like solid plastic.',
  right: ['Thin parts are brighter than thick ones', 'Bubbles inside and wet highlights'],
  wrong: [
    'Flat green like plastic',
    'Mirror-like and not see-through (that is liquid metal)',
    'Dull and hardened (those are wax drips)',
  ],
  searches:
    'goo ooze nickelodeon ghostbusters toxic waste blob jelly monster sticky gooey alien green sludge gelatinous cube snot',
  confusedWith: ['liquid-metal', 'subsurface-scattering', 'wax-drips', 'soft-body'],
  order: 92,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
${cells}
vec3 backdrop = vec3(.4, .26, .52);
float block(vec3 p) { return box(p - vec3(0., .42, 0.), vec3(.74, .43, .6), .03); }
vec3 spin(vec3 p) { p.xz *= turn(-.4); return p; }
float goo(vec3 q) {
  float d = (length((q - vec3(-.02, .98, 0.)) / vec3(.8, .42, .66)) - 1.) * .42;
  d = blend(d, box(q - vec3(0., .88, 0.), vec3(.8, .06, .66), .06), .12);
  d = blend(d, capsule(q, vec3(-.55, .86, .62), vec3(-.55, .42, .66), .1), .16);
  d = blend(d, length(q - vec3(-.55, .36, .67)) - .125, .1);
  d = blend(d, capsule(q, vec3(-.12, .86, .62), vec3(-.12, .66, .65), .085), .16);
  d = blend(d, capsule(q, vec3(.36, .86, .62), vec3(.36, .22, .66), .09), .16);
  d = blend(d, length(q - vec3(.36, .16, .68)) - .13, .1);
  d = blend(d, capsule(q, vec3(.78, .86, .2), vec3(.8, .5, .2), .1), .16);
  d = blend(d, capsule(q, vec3(.78, .86, -.3), vec3(.8, .32, -.3), .09), .16);
  return blend(d, (length((q - vec3(.5, .0, .85)) * vec3(1., 3.4, 1.4)) - .4) * .4, .14);
}
float shape(vec3 p) { vec3 q = spin(p); return min(block(q), goo(q)) * .85; }
Material material(vec3 p, inout vec3 n) {
  vec3 q = spin(p);
  if (block(q) < goo(q)) return Material(vec3(.5, .47, .45) * (.8 + .4 * noise(q * 20.)), 0., .8, vec3(0.), 0., 1.);
  if (on < .5) return Material(vec3(.12, .48, .03), 0., .75, vec3(0.), 0., .6);
  vec3 way = normalize(p - vec3(0., 1.45, 5.2)), inside = refract(way, n, 1. / 1.3);
  float thick = 0., bubble = 0.;
  for (int i = zero; i < 22; i++) {
    vec3 at = q + spin(inside) * (.02 + .04 * float(i));
    if (goo(at) > 0. || block(at) < 0.) break;
    thick += .04;
    vec3 u = at * 5.5, id = floor(u);
    float r = .08 + .2 * hash(id + 3.), off = length(fract(u) - .5 - .4 * (vec3(hash(id), hash(id + 5.), hash(id + 9.)) - .5));
    if (hash(id + 21.) > .45) bubble = max(bubble, (smoothstep(r, r - .05, off) - .75 * smoothstep(r - .04, r - .1, off)) * exp(-thick * 2.2));
  }
  vec3 glow = mix(vec3(.62, 1.05, .12), vec3(.05, .36, .015), smoothstep(.0, .6, thick));
  glow *= .62 + .4 * smoothstep(-.5, .9, dot(n, normalize(vec3(.5, -.3, .4))));
  return Material(vec3(.02, .1, .0), 0., .06, glow * .8 + vec3(.6, .85, .3) * bubble * .7, 1., 1.6);
}
`),
  },
});
