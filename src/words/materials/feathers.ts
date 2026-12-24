import { defineWord } from '../../dictionary/word';
import { closeUp } from '../../pictures/close-up';

export default defineWord({
  name: 'Feathers',
  summary: 'Overlapping soft vanes in rows',
  meaning:
    'Each feather is a soft blade of fine slanted strands on a thin central shaft. They lie in overlapping rows: short and round near the body, long and narrow toward the wing tip.',
  ask: 'Cover it in feathers: overlapping rows of soft, matte blades, each with a thin pale shaft and fine slanted strands, growing longer toward the wing tip, with a few small splits.',
  right: ['A thin shaft down each feather', 'Rows grow longer toward the wing tip'],
  wrong: ['Hard shiny plates with no strands (those are scales)', 'Single hairs with no shape (that is fur)'],
  searches: 'bird wing parrot owl angel griffin phoenix plumage plume eagle chicken down fluffy soft harpy',
  confusedWith: ['scales', 'fur', 'sequins', 'strand-hair'],
  order: 79,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: closeUp(/* glsl */ `
// How raised the feather here is, across it (-1 to 1), down it (0 to 1), and its row.
vec4 feather(vec2 p) {
  p += vec2(.0, .06 * p.x * p.x * 2.);
  float w = log(max(1.75 - p.y, .1)) * 4.3;
  for (int j = 3; j >= 0; j--) {
    float row = floor(w) - float(j), wide = .27 + .012 * row;
    float odd = .5 * mod(row, 2.), x = p.x / wide - odd, id = floor(x);
    float side = (x - id - .5) * 2. + .2 * (hash(vec2(id, row)) - .5), l = (w - row) / (2.3 + .3 * hash(vec2(id, row + 5.)));
    float edge = 1.12 * sqrt(max(1. - pow(l, 3.2), 0.));
    float split = step(.93, noise(vec2(l * 11. - abs(side) * 2.2 + id * 7., row * 3. + step(0., side) * 9.))) * step(.35, abs(side));
    if (l < 1. && abs(side) < edge && split < .5) return vec4(.3 + .7 * l, side / 1.12, l, row + .01 * id);
  }
  return vec4(0.);
}
float height(vec2 p) {
  if (on < .5) return .01 * noise(p * 2.);
  vec4 f = feather(p);
  float barbs = .5 + .5 * sin((f.z * 1.6 - abs(f.y) * .55) * 95.);
  return f.x * .05 * (1. - .55 * f.y * f.y) + .0022 * barbs + .012 * smoothstep(.07, .0, abs(f.y)) * (1. - f.z);
}
vec3 plumage(float row) {
  vec3 c = mix(vec3(.72, .03, .03), vec3(.95, .55, .04), smoothstep(2., 4.2, row));
  c = mix(c, vec3(.08, .42, .2), smoothstep(4.4, 5.2, row));
  return mix(c, vec3(.02, .13, .55), smoothstep(5.4, 6.2, row));
}
Look look(vec2 p, float h, inout vec3 n) {
  vec4 f = feather(p);
  vec3 plain = plumage(log(max(1.75 - p.y - .12 * p.x * p.x, .1)) * 4.3 * 1.25 + .9);
  vec3 c = plumage(floor(f.w) * 1.25 + 1.7) * (.6 + .55 * f.z) * (.85 + .3 * hash(vec2(f.w * 91., 2.)));
  c = mix(c, vec3(.85, .75, .6), .75 * smoothstep(.06, .03, abs(f.y)) * (1. - f.z));
  return Look(mix(plain, c, on), 0., .75);
}
`),
  },
});
