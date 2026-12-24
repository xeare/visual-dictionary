import { defineWord } from '../../dictionary/word';
import { closeUp } from '../../pictures/close-up';

export default defineWord({
  name: 'Crumpled paper',
  summary: 'Paper covered in sharp random creases',
  meaning:
    'Paper that was squeezed into a ball and flattened again. Sharp creases run in all directions and split the sheet into small flat pieces, each tilted a little, so each has its own shade.',
  ask: 'Make it crumpled paper: sharp, straight creases at random angles that meet in points and split the sheet into flat, slightly tilted pieces with different shades. Do not use soft, rounded waves.',
  right: ['Sharp creases that meet in points', 'Each flat piece has its own shade'],
  wrong: [
    'Soft rounded folds like cloth',
    'Neat planned folds (that is papercraft)',
    'Grey smudges on a flat sheet',
  ],
  searches:
    'wrinkled paper creased scrunched trash ball old letter note map folded parchment notebook ruined wrapper',
  confusedWith: ['papercraft', 'paper-cutout', 'wrinkled-skin', 'cloth'],
  order: 75,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: closeUp(/* glsl */ `
float fold(vec2 p, float a, float often, float seed) {
  float v = dot(p, vec2(cos(a), sin(a))) * often + seed;
  return abs(fract(v) - .5) / often;
}
float creases(vec2 p) {
  float h = 0.;
  vec2 q = p;
  for (int i = 0; i < 7; i++) {
    float k = float(i), a = k * 2.4 + .7, f = fold(q, a, 1.25 + .5 * k, hash(vec2(k, 3.)));
    h += f * (.62 - .045 * k);
    q += vec2(sin(a), cos(a)) * f * .9;
  }
  return h * .21;
}
float sheet(vec2 p) { return box((p + .012 * on * vec2(noise(p * 5.), noise(p * 5. + 7.))) * turn(-.12), vec2(.98, .84), .01); }
float height(vec2 p) {
  float d = sheet(p);
  return d > 0. ? 0. : .03 + on * creases(p);
}
Look look(vec2 p, float h, inout vec3 n) {
  if (sheet(p) > 0.) return Look(vec3(.13, .2, .3) * (.9 + .2 * noise(p * 70.)), 0., .8);
  vec2 q = p * turn(-.12) + on * .05 * vec2(creases(p + .1), creases(p));
  vec3 c = vec3(.88, .85, .76);
  c = mix(c, vec3(.35, .52, .75), smoothstep(.007, .003, abs(fract(q.y * 6.5 + .2) - .5) / 6.5) * step(q.y, .62) * .8);
  c = mix(c, vec3(.8, .2, .2), smoothstep(.007, .003, abs(q.x + .68)) * .8);
  return Look(c, 0., .85);
}
`),
  },
});
