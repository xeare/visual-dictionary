import { defineWord } from '../../dictionary/word';
import { closeUp } from '../../pictures/close-up';

export default defineWord({
  name: 'Fossil imprint',
  summary: 'Ancient shell shape left in stone',
  meaning:
    'The shape of a creature or leaf that was buried in mud long ago and turned to stone. Only its form remains, in the same stone color: ribs, spirals and veins, worn soft and partly broken.',
  ask: 'Add a fossil imprint: the worn relief of a ribbed spiral shell, in the same stone as the slab around it, with flaked rock layers near it. Do not give it its own color.',
  right: ['Shell and rock are the same stone', 'Worn ribs catch the side light'],
  wrong: [
    'A real shell lying on top',
    'Something trapped in clear stone (those are inclusions)',
    'Crisp tool-cut lines (that is engraving)',
  ],
  searches:
    'ammonite dinosaur prehistoric shell spiral rock bones trilobite archaeology ancient museum slab limestone jurassic',
  confusedWith: ['inclusions', 'engraving', 'bone', 'cracked-mud'],
  order: 191,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: closeUp(/* glsl */ `
float shell(vec2 p, float size) {
  p /= size;
  float r = length(p), a = atan(p.y, p.x) / (2. * PI) + .5, whole = log(max(r, .001) / .062) / .6 - a;
  float turns = floor(whole) + a, across = fract(whole);
  if (turns > 3.35) return 0.;
  if (turns < -.5) return .02 * size;
  float body = sqrt(max(1. - pow(abs(2. * across - 1.), 2.4), 0.));
  float ribs = .5 + .5 * sin(turns * 2. * PI * 9. - across * 2.6);
  return size * r * .22 * body * (.72 + .28 * ribs * smoothstep(.05, .4, body)) + .02 * body * size;
}
float height(vec2 p) {
  float layers = .035 * smoothstep(-.01, .01, fbm(p * 1.7 + 3.) - .5 + .25 * p.x) + .025 * smoothstep(-.01, .01, fbm(p * 2.1 + 9.) - .62 + .22 * p.y);
  float rock = layers + .02 * fbm(p * 9.);
  float a = shell((p - vec2(-.22, .02)) * turn(.5), .84), b = shell((p - vec2(.98, -.62)) * turn(2.4), .3);
  return rock + on * max(a, b) * (.8 + .3 * noise(p * 14.));
}
Look look(vec2 p, float h, inout vec3 n) {
  vec3 c = mix(vec3(.47, .38, .27), vec3(.6, .53, .41), fbm(p * 3.)) * (.8 + .4 * noise(p * 80.));
  return Look(c, 0., .85);
}
`),
  },
});
