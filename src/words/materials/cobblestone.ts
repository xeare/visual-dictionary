import { defineWord } from '../../dictionary/word';
import { closeUp } from '../../pictures/close-up';

export default defineWord({
  name: 'Cobblestone',
  summary: 'Rounded stones set in a street',
  meaning:
    'A street paved with small, rounded, hand-set stones with dirt or sand between them. Rows often fan out in curves. Each stone sits at a slightly different height, so the ground looks bumpy and old.',
  ask: 'Pave it with cobblestone: small, rounded, hand-cut stones in curved rows, each a slightly different size, height and grey, with dirt and a little moss in deep gaps. No perfect grid.',
  right: ['Each stone is domed and a little different', 'Dirt sits lower than the stones'],
  wrong: [
    'Flat square tiles in a perfect grid',
    'Dry ground split into plates (that is cracked mud)',
    'Rectangular blocks in level rows (that is brickwork)',
  ],
  searches:
    'old town street road medieval village path paving stones setts pavement european plaza bumpy ground rocks',
  confusedWith: ['brickwork', 'parallax', 'cracked-mud', 'terrazzo', 'material-blending'],
  order: 162,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: closeUp(/* glsl */ `
const float size = .3;
const vec2 center = vec2(.25, -3.2);
// Where p is inside its stone, from -1 to 1 each way, and which stone that is.
vec4 stone(vec2 p) {
  p += .012 * vec2(sin(p.y * 7. + 2. * p.x), sin(p.x * 6. - 3. * p.y)) - center;
  float r = length(p) / size, row = floor(r);
  float along = atan(p.x, p.y) * (row + .5) / 1.12 + hash(vec2(row, 3.)), i = floor(along);
  // The joints between stones wander, so no two are the same length
  float from = i + .3 * hash(vec2(i, row)), to = i + 1. + .3 * hash(vec2(i + 1., row));
  if (along < from) { i -= 1.; to = from; from = i + .3 * hash(vec2(i, row)); }
  return vec4((2. * along - from - to) / (to - from), 2. * fract(r) - 1., i, row);
}
float height(vec2 p) {
  if (on < .5) return .003 * noise(p * 24.);
  vec4 s = stone(p);
  vec2 q = abs(s.xy) / vec2(.9, .88);
  float dome = max(0., 1. - pow(q.x, 3.5) - pow(q.y, 3.5));
  return pow(dome, .7) * (.06 + .025 * hash(s.zw)) + .003 * noise(p * 14.);
}
Look look(vec2 p, float h, inout vec3 n) {
  vec3 dirt = vec3(.15, .125, .1) * (.85 + .3 * noise(p * 12.));
  if (on < .5) return Look(dirt * 1.5, 0., .9);
  vec4 s = stone(p);
  vec3 c = mix(vec3(.27, .285, .31), vec3(.35, .325, .295), hash(s.zw + 7.)) * (.85 + .3 * hash(s.zw + 2.));
  dirt = mix(dirt, vec3(.12, .14, .07), smoothstep(.5, .75, noise(p * 2.)));
  return Look(mix(dirt, c * (.92 + .16 * noise(p * 16.)), smoothstep(.004, .022, h)), 0., .75);
}
`),
  },
});
