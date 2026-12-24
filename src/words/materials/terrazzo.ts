import { defineWord } from '../../dictionary/word';
import { cells } from '../../pictures/cells';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Terrazzo',
  summary: 'Colorful stone chips set in floor',
  meaning:
    'Chips of marble, glass or stone are mixed into cement, then ground flat and polished. The result is a smooth surface scattered with sharp-edged specks of many sizes and colors. Common on floors, counters and pots.',
  ask: 'Make it terrazzo: sharp-edged stone chips in four or five colors and mixed sizes, scattered at random in a pale base and ground perfectly flat, with a polished finish. Do not raise the chips.',
  right: [
    'Angular chips in mixed sizes and a few colors',
    'One smooth, polished surface across chips and base',
  ],
  wrong: [
    'Raised pebbles',
    'Chips fitted tightly into a picture (that is a mosaic)',
    'The same patch repeating (that is tiling)',
  ],
  searches:
    'speckled floor chips confetti stone counter bathroom retro italian seventies airport marble pieces granite sprinkles spotted pot',
  confusedWith: ['mosaic', 'marble-veining', 'scattering', 'cobblestone', 'concrete'],
  order: 187,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
${cells}
vec3 backdrop = vec3(.78, .43, .38);
float pot(vec3 p) {
  float d = cylinder(p - vec3(0., .5, 0.), .68 + .1 * (p.y - .5), .46) - .04;
  return max(d, -(cylinder(p - vec3(0., 1.05, 0.), .62, .16))) * .95;
}
float cactus(vec3 p) {
  vec3 q = p - vec3(0., 1.2, 0.);
  float ribs = abs(sin(atan(q.x, q.z) * 7.)) * length(q.xz);
  return (length(q * vec3(1., 1.05, 1.)) - .46 - .09 * ribs) * .8;
}
float shape(vec3 p) { return min(pot(p), cactus(p)); }
vec3 chip(float h) {
  if (h < .22) return vec3(.55, .11, .045);
  if (h < .42) return vec3(.03, .17, .14);
  if (h < .62) return vec3(.75, .4, .06);
  if (h < .8) return vec3(.05, .08, .2);
  return vec3(.42, .36, .33);
}
Material material(vec3 p, inout vec3 n) {
  if (cactus(p) < pot(p)) {
    float rib = abs(sin(atan(p.x, p.z) * 7.));
    return Material(mix(vec3(.02, .12, .05), vec3(.1, .36, .13), rib), 0., .6, vec3(0.), 0., 1.);
  }
  if (p.y < 1. && length(p.xz) < .635) return Material(vec3(.06, .035, .02), 0., 1., vec3(0.), 0., 1.);
  Cell big = cells(p * 5.2 + 1.), small = cells(p * 12. + 6.);
  vec3 c = vec3(.78, .74, .68);
  c = mix(c, chip(hash(small.id + 3.)), on * step(.35, hash(small.id)) * smoothstep(.16, .19, small.edge));
  float size = .1 + .16 * hash(big.id + 8.);
  c = mix(c, vec3(.78, .74, .68), on * smoothstep(size - .06, size - .04, big.edge) * step(.3, hash(big.id)));
  c = mix(c, chip(hash(big.id + 3.)), on * step(.3, hash(big.id)) * smoothstep(size, size + .015, big.edge));
  return Material(c, 0., .3, vec3(0.), .6, 1.);
}
`),
  },
});
