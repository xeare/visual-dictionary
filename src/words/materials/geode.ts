import { defineWord } from '../../dictionary/word';
import { cells } from '../../pictures/cells';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Geode',
  summary: 'Plain rock hiding a crystal hollow',
  meaning:
    'A dull round stone that is hollow inside, with crystals growing inward from the shell. Cut one open and you see rough rock, then thin pale bands, then a cave of glittering points, often purple.',
  ask: 'Make it a geode: a rough dull rock cut open to show a thin banded white-and-blue rim and a hollow packed with sharp, glassy, purple crystal points aimed at the center. Keep the outside plain.',
  right: ['Crystals point toward the middle', 'A dull shell and a pale banded rim'],
  wrong: ['Rings filling the stone with no hollow (that is banded agate)', 'Crystals stuck on the outside'],
  searches:
    'amethyst crystal cave purple rock cut open sparkly druzy quartz gem cluster mineral hollow stone treasure mining',
  confusedWith: ['banded-agate', 'faceted-gem', 'inclusions', 'metal-flakes'],
  order: 189,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
${cells}
vec3 backdrop = vec3(.78, .72, .3);
const vec3 middle = vec3(0., .84, 0.);
vec3 face = normalize(vec3(.12, .22, 1.));
float outside(vec3 q) { return length(q * vec3(.9, 1.05, 1.)) - .84 - .1 * (noise(q * 3.) - .5) - .035 * noise(q * 10.); }
float hollow(vec3 q) { return length(q * vec3(.88, 1.08, 1.)) - .52 - .16 * (noise(q * 2.6 + 4.) - .5); }
float shape(vec3 p) {
  vec3 q = p - middle;
  float d = max(outside(q), dot(q, face) - .22);
  if (on > .5) d = max(d, -(hollow(q) + .13 * abs(noise(q * 9.) - .5)));
  return d * .75;
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = p - middle;
  vec3 rock = vec3(.25, .19, .15) * (.6 + .8 * fbm(q * 7.));
  if (dot(q, face) < .205 && outside(q) > -.03) return Material(rock, 0., .9, vec3(0.), 0., 1.);
  float deep = hollow(q) + .02 * noise(q * 14.);
  if (dot(q, face) > .205) {
    vec3 c = deep > .22 ? rock : deep > .16 ? vec3(.85, .82, .78) : deep > .12 ? vec3(.2, .3, .5) : deep > .075 ? vec3(.9, .88, .9) : vec3(.42, .2, .62);
    return Material(mix(rock * 1.15, c, on), 0., mix(.9, .3, on), vec3(0.), 0., 1.);
  }
  Cell c = cells(q * 10.);
  vec3 lean = vec3(hash(c.id), hash(c.id + 4.), hash(c.id + 8.)) - .5;
  // Each crystal is a five-sided point.
  float side = (floor(atan(c.toward.y, c.toward.x) / (2. * PI) * 5. + hash(c.id)) + .5 - hash(c.id)) / 5. * 2. * PI;
  n = normalize(vec3(-cos(side), -sin(side), .75) + lean * .8);
  float bright = clamp(hash(c.id + 2.) * .5 + .5 * hash(vec2(side, c.id.x + c.id.y)), 0., 1.);
  vec3 violet = mix(vec3(.12, .015, .3), vec3(.5, .2, .85), bright) * smoothstep(-.02, .12, c.edge + .06);
  return Material(violet, 0., .08, violet * .35 + vec3(.9, .75, 1.) * pow(bright, 14.), 0., 2.2);
}
`),
  },
});
