import { defineWord } from '../../dictionary/word';
import { closeUp } from '../../pictures/close-up';

export default defineWord({
  name: 'Detail texture',
  summary: 'Fine grain that appears up close',
  meaning:
    'A second, tiny repeating texture laid over the main one. From far away you do not notice it. Up close, where the main texture turns blurry, it adds crisp grain so surfaces still look sharp.',
  ask: 'Add a detail texture: a fine grain tiled many times over the base texture, affecting both color and bumps, fading in only near the camera. Keep it neutral so the base colors do not change.',
  right: ['Surfaces stay crisp right next to the camera', 'Overall colors stay the same'],
  wrong: [
    'Blurry smears up close',
    'Grain so strong that you see it repeat (that is tiling)',
    'Specks over the whole image (that is film grain)',
  ],
  searches:
    'blurry texture up close low resolution wall smooth muddy crisp sharp grain pores micro detail normal zoomed in',
  confusedWith: ['texel-density', 'tiling', 'normal-map', 'film-grain', 'surface-imperfections'],
  order: 182,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: closeUp(/* glsl */ `
float gap(vec2 p) {
  p.x += .55 * step(p.y, -.12);
  float joint = min(abs(p.y + .12), abs(p.x - .35));
  return joint + .03 * (noise(p * 3.) - .5);
}
float height(vec2 p) {
  float base = .07 * smoothstep(.0, .16, gap(p)) + .05 * noise(p * 2.4) + .02 * noise(p * 5.);
  float fine = .011 * noise(p * 26.) + .008 * noise(p * 55.) + .006 * noise(p * 110.);
  fine -= .014 * smoothstep(.72, .85, noise(p * 21. + 5.));
  return base + on * fine;
}
Look look(vec2 p, float h, inout vec3 n) {
  vec3 c = mix(vec3(.4, .29, .19), vec3(.6, .47, .31), noise(p * 2.1 + 4.) * .6 + noise(p * 4.7) * .4);
  c = mix(c, vec3(.25, .33, .14), smoothstep(.5, .85, noise(p * 1.9 + 9.)) * .7);
  c *= mix(.45, 1., smoothstep(-.01, .13, gap(p)));
  c *= 1. + on * (.55 * (noise(p * 62.) - .5) + .35 * (noise(p * 120.) - .5));
  return Look(c, 0., .85);
}
`),
  },
});
