import { defineWord } from '../../dictionary/word';
import { closeUp } from '../../pictures/close-up';

export default defineWord({
  name: 'Wrinkled skin',
  summary: 'Creases crossing over thick hide',
  meaning:
    'Thick skin folded into deep creases that cross each other and leave small bumpy islands between. Folds are deepest around eyes and joints. Seen on elephants, old faces and giant monsters.',
  ask: 'Give it wrinkled skin: deep, uneven, matte folds that curve around the eye and joints, crossed by finer creases that leave small irregular bumps. Do not spread one even pattern over everything.',
  right: ['Folds curve around the eye', 'Big folds with finer creases between them'],
  wrong: ['Even rounded pebbles (that is leather grain)', 'Hard separate plates (those are scales)'],
  searches:
    'elephant rhino old face dinosaur dragon monster wrinkles hide creases folds aged grandpa dry gray turtle knuckles',
  confusedWith: ['leather-grain', 'scales', 'cracked-mud', 'tree-bark', 'crumpled-paper'],
  order: 76,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: closeUp(/* glsl */ `
const vec2 eye = vec2(-.1, .12);
vec2 lids(vec2 p) {
  vec2 q = (p - eye) * turn(.18);
  float open = .2 - .62 * q.x * q.x - (q.y < 0. ? .035 : 0.);
  return vec2(abs(q.y) - open, length(q * vec2(.72, 1.)));
}
float crease(float v) { return smoothstep(.0, .3, abs(v - .5) * 2.); }
float height(vec2 p) {
  vec2 l = lids(p), q = p - eye;
  if (l.x < 0.) return -.03 + .06 * sqrt(max(1. - dot(q, q) * 9., 0.));
  float lid = .055 * smoothstep(.13, .05, l.x) * smoothstep(-.005, .03, l.x);
  if (on < .5) return lid;
  float a = atan(q.y, q.x), r = l.y;
  float around = fract(r * 7. + .75 * noise(p * 3.2) + .25 * sin(a * 3.)), fold = pow(abs(sin(around * PI)), .55);
  vec2 w = p + .09 * vec2(noise(p * 7.), noise(p * 7. + 20.));
  float fine = min(crease(noise(vec2(w.x * 15. + w.y * 6., w.y * 4.))), crease(noise(vec2(w.x * 4. + 9., w.y * 15. - w.x * 5.))));
  float close_ = smoothstep(1.35, .3, r);
  return lid + .045 * fold * close_ + .03 * fine * smoothstep(.0, .1, l.x) + .004 * noise(p * 60.);
}
Look look(vec2 p, float h, inout vec3 n) {
  vec2 l = lids(p), q = p - eye - vec2(.02, 0.);
  if (l.x < 0.) {
    float r = length(q);
    vec3 c = mix(vec3(.5, .22, .04), vec3(.18, .06, .015), smoothstep(.06, .17, r)) * (.7 + .5 * noise(vec2(atan(q.y, q.x) * 12., r * 6.)));
    c = mix(c, vec3(.004), smoothstep(.075, .065, r));
    return Look(mix(c, vec3(.05, .03, .02), smoothstep(.16, .18, r)), 0., .06);
  }
  vec3 c = vec3(.34, .29, .27) * (.85 + .3 * noise(p * 4.));
  return Look(c * mix(1., .45 + .6 * smoothstep(.0, .05, h), on), 0., .8);
}
`),
  },
});
