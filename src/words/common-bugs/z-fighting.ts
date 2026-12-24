import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Z-fighting',
  summary: 'Two surfaces flicker through each other',
  meaning:
    'Two surfaces sit at the same depth, so the computer cannot decide which is in front. They show through each other in jagged stripes that flicker as the camera moves.',
  ask: 'Fix the z-fighting: move the two overlapping surfaces slightly apart or delete the hidden one, and raise the camera\'s near clipping distance. The "with" picture shows the problem.',
  right: ['After the fix, only the front surface shows', 'Nothing flickers while the camera moves'],
  wrong: [
    'Jagged stripes of one surface inside another',
    'Stripes of shadow on a lit surface (that is shadow acne)',
  ],
  searches:
    'flickering textures overlap clipping faces glitching same place coplanar depth buffer zfighting stripes rug floor poster',
  confusedWith: ['shadow-acne', 'sprite-sorting-error', 'pixel-shimmer'],
  order: 10,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 picture(vec2 p) {
  vec3 from = vec3(sin(time * .25) * .25, 1.5, 3.1), way = ray(p, from, vec3(0., -.1, 0.), 1.75);
  if (way.y > -.02) return vec3(.2, .24, .3);
  vec3 q = from + way * (-from.y / way.y);
  float far = length(q - from);
  float board = floor(q.x * 2.2);
  vec3 wood = vec3(.46, .25, .11) * (.75 + .3 * hash(vec2(board, 3.)) + .18 * noise(vec2(q.x * 30., q.z * 3. + board * 9.)));
  wood *= smoothstep(.0, .035, abs(fract(q.x * 2.2) - .5) * -1. + .5);
  vec2 r = q.xz * turn(.22);
  float edge = box(r, vec2(1.35, .95), .04);
  vec3 rug = mix(vec3(.09, .22, .62), vec3(.9, .78, .4), smoothstep(.01, .0, abs(edge + .14) - .035));
  rug = mix(rug, vec3(.75, .12, .14), step(abs(r.x) / 1.1 + abs(r.y) / .72, .72));
  rug *= .88 + .16 * step(.5, fract(r.y * 40.));
  float teeth = abs(fract(q.x * 7. + time * .1) - .5) * (.7 + .8 * noise(q.xz * 5.));
  float who = fract(q.z * 4.2 + q.x * 1.1 + teeth + time * .12) - .5;
  bool shows = edge < 0. && (on < .5 || who > 0.);
  vec3 c = shows ? rug : wood;
  if (edge > 0.) c *= 1. - .3 * smoothstep(.1, 0., edge);
  return mix(c * max(1.25 - .1 * far, .3), vec3(.2, .24, .3), smoothstep(5., 11., far));
}
`,
  },
});
