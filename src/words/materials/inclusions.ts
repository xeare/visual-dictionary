import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Inclusions',
  summary: 'Things trapped inside clear stone',
  meaning:
    'Anything caught inside a clear material while it formed: an insect in amber, air bubbles in glass, or specks and tiny cracks in a crystal. They sit at different depths, so they shift against each other as you move.',
  ask: 'Add inclusions: small bubbles, specks and one clear trapped object at different depths inside the transparent material, tinted by it and bent by its surface. Do not place them on the outside.',
  right: ['Objects sit at different depths inside', 'They take on the color of the material around them'],
  wrong: [
    'Marks lying on the surface (those are decals)',
    'Perfectly clean glass (that is transmission)',
    'Everything at one depth, like a printed picture',
  ],
  searches:
    'insect in amber mosquito jurassic park fossil bug trapped bubbles inside glass resin crystal specks flaws impurities gem bubble seeded',
  confusedWith: ['transmission', 'decals', 'opalescence', 'geode', 'fossil-imprint'],
  order: 111,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.7, .7, .64);
const vec3 middle = vec3(0., .8, 0.);
float lump(vec3 q) { return (length(q / vec3(1.02, .8, .62)) - 1.) * .62 + .02 * sin(q.x * 5. + 1.) * sin(q.y * 4.); }
float shape(vec3 p) { return lump(p - middle) * .9; }
float leg(vec3 q, vec3 a, vec3 b, vec3 c) { return min(capsule(q, a, b, .017), capsule(q, b, c, .012)); }
float insect(vec3 q) {
  q.xy *= turn(-.55);
  q /= 1.2;
  float d = length((q - vec3(0., -.21, 0.)) * vec3(1.5, 1., 1.4)) - .165;
  d = min(d, length((q - vec3(0., .03, 0.)) * vec3(1.3, 1., 1.3)) - .09);
  d = min(d, length(q - vec3(0., .175, 0.)) - .075);
  q.x = abs(q.x);
  d = min(d, leg(q, vec3(.05, .07, 0.), vec3(.22, .16, .08), vec3(.31, .34, .0)));
  d = min(d, leg(q, vec3(.05, .03, 0.), vec3(.27, .03, .09), vec3(.42, -.08, .0)));
  d = min(d, leg(q, vec3(.05, -.01, 0.), vec3(.23, -.13, .08), vec3(.33, -.36, .0)));
  return min(d, leg(q, vec3(.02, .2, 0.), vec3(.05, .29, .03), vec3(.12, .32, .03))) * 1.2;
}
float bubbles(vec3 q) {
  float d = length(q - vec3(.62, .22, .05)) - .07;
  d = min(d, length(q - vec3(.5, .4, -.1)) - .04);
  d = min(d, length(q - vec3(-.6, -.2, .12)) - .055);
  d = min(d, length(q - vec3(-.7, .08, -.05)) - .03);
  return min(d, length(q - vec3(.35, -.52, .05)) - .045);
}
Material material(vec3 p, inout vec3 n) {
  vec3 way = normalize(p - vec3(0., 1.45, 5.2)), inside = refract(way, n, 1. / 1.25), q = p - middle;
  float t = .02, hit = 0.;
  for (int i = zero; i < 60; i++) {
    vec3 at = q + inside * t;
    if (lump(at) > 0.) break;
    float bug = insect(at), air = bubbles(at);
    if (on > .5 && min(bug, air) < .004) { hit = bug < air ? 1. : 2.; break; }
    t += clamp(on > .5 ? min(bug, air) : .05, .008, .05);
  }
  vec3 at = q + inside * t;
  float thick = hit > 0. ? t + .5 : t;
  vec3 amber = vec3(1.25, .74, .2) * exp(-vec3(.16, .75, 1.9) * thick);
  amber *= .7 + .55 * smoothstep(-.7, .8, dot(normalize(q), normalize(vec3(.6, -.7, .3))));
  if (hit == 1.) amber *= .05 + .13 * smoothstep(.0, .06, insect(at + vec3(-.05, .06, .05)));
  if (hit == 2.) amber *= .35 + 1.5 * smoothstep(.0, .05, bubbles(at + vec3(.035, -.035, -.035)) + .035);
  return Material(vec3(0.), 0., .1, amber, 1., 1.);
}
`),
  },
});
