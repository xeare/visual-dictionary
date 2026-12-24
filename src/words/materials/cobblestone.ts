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
const float size = .165;
// Where p is inside its stone, and which stone that is.
vec4 stone(vec2 p) {
  p += vec2(.1, 1.2);
  float lane = floor(p.x / 1.15 + .5), x = p.x - lane * 1.15;
  float y = (p.y - sqrt(.62 - x * x)) / size, row = floor(y);
  float along = asin(x / .79) * .79 / size + .5 * mod(row, 2.) + .3 * hash(vec2(row, lane));
  return vec4(fract(along) - .5, fract(y) - .5, floor(along) + lane * 50., row);
}
float height(vec2 p) {
  if (on < .5) return .004 * noise(p * 70.);
  vec4 s = stone(p + .012 * (vec2(noise(p * 9.), noise(p * 9. + 40.)) - .5));
  float wide = .4 + .06 * hash(s.zw + 4.);
  float d = box(s.xy, vec2(wide + .03, .45), .28);
  return smoothstep(.03, -.32, d) * 1.25 * smoothstep(.0, .05, .575 - abs(p.x + .1 - floor((p.x + .1) / 1.15 + .5) * 1.15)) * (.045 + .035 * hash(s.zw)) + .006 * noise(p * 32.);
}
Look look(vec2 p, float h, inout vec3 n) {
  if (on < .5) return Look(vec3(.2, .21, .23) * (.8 + .4 * noise(p * 90.)), 0., .8);
  vec4 s = stone(p);
  vec3 c = mix(vec3(.2, .24, .31), vec3(.42, .38, .35), hash(s.zw + 7.)) * (.75 + .5 * hash(s.zw + 2.));
  vec3 dirt = mix(vec3(.09, .06, .035), vec3(.08, .13, .02), smoothstep(.45, .65, noise(p * 3.)));
  return Look(mix(dirt, c * (.8 + .4 * noise(p * 50.)), smoothstep(.012, .03, h)), 0., .55);
}
`),
  },
});
