import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Watercolor',
  summary: 'Washes of paint on paper',
  meaning:
    'Pale washes of color bleed into each other, pool darker at the edges, and fade out into white paper.',
  ask: 'Make it look like watercolor: pale uneven washes, darker pooled edges, paper grain, fading to white paper.',
  right: ['Pale, uneven washes', 'Darker pooled edges and paper grain'],
  wrong: ['Thick, solid strokes (that is painterly)', 'Clean flat fills'],
  searches: 'watercolour wash paper bleed pale soft storybook delicate aquarelle paint',
  confusedWith: ['painterly', 'hand-painted-3d', 'ink-wash', 'ukiyo-e', 'gouache'],
  order: 70,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec2 p = even(uv);
  vec2 bleed = uv + (vec2(noise(p * 9.), noise(p * 9. + 30.)) - .5) * .03;
  vec3 c = screen(calm(bleed + (vec2(noise(p * 40.), noise(p * 40. + 7.)) - .5) * .008, .0165));
  vec2 x = vec2(.009 / aspect, 0.), y = vec2(0., .009);
  float edge = length(scene(bleed + x) - scene(bleed - x)) + length(scene(bleed + y) - scene(bleed - y));
  float wash = noise(p * 4.) * .6 + noise(p * 11.) * .4;
  c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1.35);
  c = mix(c, vec3(1.), .2 + .42 * smoothstep(.3, .8, wash));
  c *= 1. - smoothstep(.12, .7, edge) * .42;
  c *= .95 + .1 * noise(p * 230.);
  float border = min(min(uv.x, 1. - uv.x) * aspect, min(uv.y, 1. - uv.y)) + (noise(p * 7.) - .5) * .16;
  return mix(vec3(.985, .975, .95), c, smoothstep(.02, .1, border));
}`,
      },
    },
  },
});
