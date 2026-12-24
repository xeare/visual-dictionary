import { defineWord } from '../../dictionary/word';
import { closeUp } from '../../pictures/close-up';

export default defineWord({
  name: 'Chainmail',
  summary: 'Small metal rings linked together',
  meaning:
    'A sheet made of thousands of small metal rings, each looped through its neighbors. It hangs and folds like heavy cloth. Rows of rings lean opposite ways, which gives it a woven look.',
  ask: 'Use chainmail: small round metal rings, each linked through four neighbors, with rows leaning in alternating directions, dark gaps between them, hanging in heavy folds. Do not paint circles on a flat sheet.',
  right: ['Every ring passes through its neighbors', 'Dark gaps show between the rings'],
  wrong: [
    'Rings side by side that never link',
    'Overlapping plates (those are scales)',
    'Threads instead of rings (that is fabric weave)',
  ],
  searches:
    'knight armor medieval chain mail maille rings links hauberk coif metal shirt soldier linked mesh',
  confusedWith: ['scales', 'fabric-weave', 'knitted-look', 'sequins', 'perforated-metal'],
  order: 78,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: closeUp(/* glsl */ `
const float size = .17;
vec2 hang(vec2 p) { return p + vec2(.05 * sin(p.y * 2.3 + p.x * 1.4), .03 * sin(p.x * 3.1)); }
float hem(vec2 p) { return hang(p).y + .62; }
float rings(vec2 p) {
  vec2 u = hang(p) / size;
  float row = floor(u.y * 2. + .5), best = 0.;
  for (int j = -1; j <= 1; j++) {
    float r = row + float(j), odd = mod(r, 2.), x = floor(u.x - .5 * odd + .5);
    if (r * .5 * size < -.6) continue;
    for (int i = -1; i <= 1; i++) {
      vec2 q = u - vec2(x + float(i) + .5 * odd, r * .5);
      float off = abs(length(q) - .4);
      if (off < .085) best = max(best, .16 + sqrt(.0072 - off * off) + (odd * 2. - 1.) * q.y * .3);
    }
  }
  return best * size;
}
float folds(vec2 p) { return .05 * sin(p.x * 4.6 + .6 * sin(p.y * 2.)); }
float height(vec2 p) {
  float sheet = hem(p) > 0. ? .03 : 0.;
  return folds(p) + mix(sheet, rings(p), on);
}
Look look(vec2 p, float h, inout vec3 n) {
  vec3 cloth = vec3(.3, .02, .025) * (.8 + .4 * noise(p * vec2(160., 160.)));
  bool metal = on > .5 ? rings(p) > .001 : hem(p) > 0.;
  if (metal) return Look(vec3(.62, .65, .7), .75, .32);
  return Look(cloth * (hem(p) > -.06 && on > .5 ? .5 : 1.), 0., .9);
}
`),
  },
});
