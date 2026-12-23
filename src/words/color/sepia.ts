import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Sepia',
  summary: 'Brown and cream, like old photos',
  meaning:
    'All color is replaced by shades of one warm brown, from dark chocolate to cream, as in photographs from the 1800s. It says "long ago" straight away, so it suits flashbacks and old documents.',
  ask: 'Tone the picture in sepia: remove all color, then map darks to deep brown and lights to warm cream. Do not leave traces of the original colors showing through a brown tint.',
  right: ['Only browns and creams, no other hue', 'Lights are cream, not white or orange'],
  wrong: ['Blue or green still showing through', 'A plain warm tint over full color (that is color grading)'],
  searches:
    'old photo photograph vintage antique brown western wild west flashback memory past history 1800s nostalgic aged yellowed',
  confusedWith: ['color-grading', 'duotone', 'desaturation', 'monochromatic-palette'],
  order: 26,
  picture: {
    kind: 'scene',
    still: 0,
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  float light = dot(screen(scene(uv)), vec3(.3, .59, .11));
  light = smoothstep(.02, 1., light) * .5 + light * .5;
  vec3 c = mix(vec3(.13, .06, .025), vec3(.62, .4, .22), smoothstep(0., .55, light));
  return mix(c, vec3(.98, .9, .72), smoothstep(.4, 1., light));
}
`,
      },
    },
  },
});
