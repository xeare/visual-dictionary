import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Radial blur',
  summary: 'Picture streaks outward from the middle',
  meaning:
    'The picture is sharp in the middle and smears outward toward the edges, all from one point. Used for a second it feels like sudden speed or a huge hit.',
  ask: 'Add a radial blur burst: smear the picture outward from one point, sharp in the middle and stronger toward the edges, fading out within about 0.3 seconds. Do not leave it on.',
  right: ['All streaks point at one spot', 'The middle stays sharp'],
  wrong: [
    'Only the moving thing smeared (that is motion blur)',
    'Far things soft but not streaked (that is depth of field)',
  ],
  searches:
    'zoom blur speed boost warp rush dash nitro impact streaks from center tunnel hyperspace adrenaline fast',
  confusedWith: ['motion-blur', 'depth-of-field', 'dolly-zoom', 'chromatic-aberration', 'radial-composition'],
  order: 62,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec2 middle = vec2(.5, .53), out_ = uv - middle;
  float reach = .5 * smoothstep(.1, .55, length(even(out_)));
  vec3 sum = vec3(0.);
  float start = hash(uv * 900.) * .6;
  for (int i = 0; i < 48; i++) sum += scene(middle + out_ * (1. - reach * (float(i) + start) / 48.));
  return screen(sum / 48.);
}
`,
      },
    },
    setting: { sunFrom: [6, 6, 3.5] },
    camera: { from: [6.6, 1.5, 2.1], at: [-0.1, 1.05, 0.05], height: 2.7, width: 3.4 },
  },
});
