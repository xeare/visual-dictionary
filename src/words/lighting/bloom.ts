import { defineWord } from '../../dictionary/word';
import { night } from '../../pictures/settings';

export default defineWord({
  name: 'Bloom',
  summary: 'Bright things glow outward',
  meaning:
    'Light from bright things spills past their edges as a soft halo, so they look too bright to look at.',
  ask: 'Add bloom: a soft halo spilling out from bright things only, without blurring the rest of the picture.',
  right: ['Soft halo around bright things only', 'Halo stays outside the shape'],
  wrong: ['The whole picture going blurry', 'A bright color with no halo (that is emissive)'],
  searches: 'glow glowing halo neon bright haze dreamy shine shiny lightsaber magic laser',
  confusedWith: [
    'emissive',
    'god-rays',
    'retro-anime',
    'synthwave',
    'halation',
    'lens-dirt',
    'high-key-lighting',
    'light-beam',
    'overexposure',
    'emissive-mask',
  ],
  order: 30,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: { ...night, glow: { sword: [0x18c8ff, 2.4], scarf: [0xff5a1e, 1.5] } },
    look: {
      effect: {
        glsl: /* glsl */ `
// Only light brighter than white spreads.
vec3 effect(vec2 uv) {
  vec3 halo = vec3(0.);
  float total = 0.;
  float turn = hash(floor(even(uv) * 600.)) * .75;
  for (int i = 0; i < 150; i++) {
    float along = (float(i) + .5) / 150.;
    float angle = float(i) * 2.39996 + turn;
    vec2 at = uv + vec2(cos(angle) / aspect, sin(angle)) * sqrt(along) * along * .26;
    float weight = exp(-along * 2.4);
    halo += min(max(bright(at) - 1., 0.), vec3(1.6)) * weight;
    total += weight;
  }
  return screen(scene(uv) + halo / total * 2.1);
}`,
      },
    },
  },
});
