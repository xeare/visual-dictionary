import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Gold leaf',
  summary: 'Wrinkled, torn sheets of thin gold',
  meaning:
    'Sheets of gold thinner than paper are pressed onto wood, plaster or stone. You can see the overlapping squares, fine wrinkles and small tears where the red or dark base shows through. Also called gilding.',
  ask: 'Apply gold leaf: thin square sheets that overlap unevenly, with fine wrinkles, visible seams and small ragged tears showing a dark red base. Do not make it one smooth, solid gold.',
  right: ['Seams between square sheets', 'Ragged gaps show the base underneath'],
  wrong: [
    'Smooth, solid gold (that is metallic)',
    'Gold only along cracks (that is kintsugi)',
    'Even gold glitter (that is metal flakes)',
  ],
  searches:
    'gilded gilding golden foil gilt temple buddha picture frame wrinkled crinkled torn flaking gold paint luxury klimt icon halo',
  confusedWith: ['metallic', 'kintsugi', 'peeling-paint', 'filigree'],
  order: 12,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.11, .17, .34);
float shape(vec3 p) {
  float d = blend(length(p - vec3(0., .63, 0.)) - .63, length(p - vec3(.03, 1.27, 0.)) - .25, .42);
  return min(d, capsule(p, vec3(.03, 1.45, 0.), vec3(.13, 1.74, 0.), .035)) * .9;
}
Material material(vec3 p, inout vec3 n) {
  if (p.y > 1.54) return Material(vec3(.1, .05, .025), 0., .8, vec3(0.), 0., 1.);
  vec2 u = vec2(atan(p.x, p.z) * 1.35 + .3, p.y * 2.3);
  u.x += .4 * hash(vec2(floor(u.y), 3.));
  u += .1 * (vec2(noise(p * 6.), noise(p * 6. + 5.)) - .5);
  vec2 sheet = floor(u), f = min(fract(u), 1. - fract(u));
  float seam = min(f.x, f.y), ragged = fbm(p * 7. + 3.);
  float hole = max(smoothstep(.62, .65, ragged + .1 * noise(p * 30.)), step(seam, .1 * (ragged - .42) * 3.));
  float leaf = on * (1. - hole);
  vec3 tilt = vec3(hash(sheet), hash(sheet + 7.), hash(sheet + 13.)) - .5;
  vec3 g = p * 11. + 2.5 * noise(p * 4.) + tilt * 9.;
  vec3 crease = vec3(noise(g), noise(g + 11.), noise(g + 23.)) - .5;
  n = normalize(n + leaf * (tilt * .3 + crease * .75));
  float lap = smoothstep(.0, .035, seam);
  vec3 gold = vec3(1., .68, .23) * (.82 + .3 * hash(sheet + 3.)) * mix(.62, 1., lap);
  return Material(mix(vec3(.26, .035, .02), gold, leaf), leaf, mix(.75, .27, leaf), vec3(.1, .055, .01) * leaf, 0., 1.);
}
`),
  },
});
