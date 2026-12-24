import { defineWord } from '../../dictionary/word';
import { closeUp } from '../../pictures/close-up';

export default defineWord({
  name: 'Filigree',
  summary: 'Lacy curls of thin gold wire',
  meaning:
    'Ornament made by bending thin gold or silver wire into curls and soldering them together, often with tiny beads. It is open, so you see through between the wires. Used for jewelry, lamps and fantasy treasure.',
  ask: 'Decorate it with filigree: thin round metal wires bent into mirrored spirals and petals, joined where they touch, with rows of tiny beads and open gaps between. Do not carve it into a solid plate.',
  right: ['You see through the gaps between wires', 'Curls mirror each other'],
  wrong: ['Lines cut into solid metal (that is engraving)', 'Thick, heavy bars like a fence'],
  searches:
    'gold jewelry ornate wire lace swirls delicate brooch earring elven crown pendant curls fancy decoration antique',
  confusedWith: ['engraving', 'lace', 'gold-leaf', 'perforated-metal', 'art-nouveau'],
  order: 146,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: closeUp(/* glsl */ `
float spiral(vec2 q, float gap, float far) {
  float l = length(q), a = atan(q.y, q.x) / (2. * PI);
  float d = abs(l - gap * (max(floor(l / gap - a + .5), 0.) + a));
  return l > far ? l - far : d;
}
float wires(vec2 p) {
  float r = length(p), d = min(abs(r - .84), min(abs(r - .71), abs(r - .2)));
  float a = atan(p.y, p.x), k = PI / 4.;
  a = abs(mod(a + k * .5, k) - k * .5);
  vec2 q = r * vec2(sin(a), cos(a));
  d = min(d, spiral(q - vec2(.12, .575), .05, .118));
  d = min(d, spiral((q - vec2(.062, .3)) * vec2(1., -1.), .034, .062));
  d = min(d, abs(length(q - vec2(0., .43)) - .055));
  return min(d, max(abs(q.x - .012 - .1 * sin((q.y - .2) * 6.)), max(.2 - q.y, q.y - .71)));
}
float beads(vec2 p) {
  float r = length(p), k = 2. * PI / 44., a = mod(atan(p.y, p.x) + k * .5, k) - k * .5;
  float d = length(r * vec2(cos(a), sin(a)) - vec2(.775, 0.));
  return min(d, length(p) * .3);
}
float metal(vec2 p) {
  float solid = smoothstep(.86, .84, length(p)) * .05;
  float w = wires(p), b = beads(p);
  float open = max(w < .0135 ? .03 + sqrt(.000182 - w * w) * 1.6 : 0., b < .034 ? .03 + sqrt(.00116 - b * b) : 0.);
  return mix(solid, open, on);
}
float height(vec2 p) { return metal(p) + .012 * sin(p.x * 3. + p.y * 2.); }
Look look(vec2 p, float h, inout vec3 n) {
  if (metal(p) > .01) return Look(vec3(1., .66, .22), .85, .27);
  return Look(vec3(.012, .1, .075) * (.85 + .3 * noise(p * 120.)), 0., .95);
}
`),
  },
});
