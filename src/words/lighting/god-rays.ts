import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'God rays',
  summary: 'Beams hanging in the air',
  meaning:
    'You can see the light itself, streaming through gaps as beams. It makes air feel thick with dust, mist or water.',
  ask: 'Add god rays: visible beams of light from one source, streaming through the gaps between objects.',
  right: ['Beams fanning out from one source', 'Gaps where objects block it'],
  wrong: ['Glow on every bright spot (that is bloom)', 'A flat fog'],
  searches:
    'sunbeams beams shafts light through trees volumetric foggy misty holy atmosphere atmospheric glow dusty sun',
  confusedWith: ['rim-light', 'light-beam', 'aurora'],
  order: 50,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: {
      sky: [0x24586a, 0xa8905e],
      ambient: 0.5,
      sun: 0.3,
      backlight: 0.17,
      ground: 0.62,
      effect: {
        glsl: /* glsl */ `
// Walk from each pixel toward the light, adding up how much of the way is open.
vec3 effect(vec2 uv) {
  vec2 light = vec2(.34 + sin(time * .25) * .06, 1.08);
  float fade = 1. / max(1., pow(aspect / 1.15, 2.));
  vec2 stride = (light - uv) / 64.;
  vec2 at = uv + stride * hash(uv * 913.);
  float open = 0.;
  for (int i = 0; i < 64; i++) {
    bool outside = at.x < 0. || at.x > 1. || at.y < 0. || at.y > 1.;
    float clear = max(outside ? .35 : 1. - solid(at), .62);
    vec2 away = even(at - light);
    open += clear * exp(-dot(away, away) * fade) * (1. - float(i) / 84.);
    at += stride;
  }
  vec2 away = even(uv - light);
  float angle = atan(away.y, away.x);
  float gaps = smoothstep(.34, .68, noise(vec2(angle * 9. + 3., 1.5)) * .65 + noise(vec2(angle * 23., 7.)) * .35);
  float beam = max(0., open / 64. - .03) * (.25 + 1.6 * gaps) * 1.19 + exp(-dot(away, away) * 46.) * .6;
  return screen(scene(uv) * .7 + vec3(1., .74, .38) * mix(1., .5, solid(uv)) * beam);
}`,
      },
    },
  },
});
