import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Color inversion',
  summary: 'Every color flips to its opposite',
  meaning:
    'Every color channel is reversed like a photographic film negative: bright skies turn dark amber-brown, black shadows glow white, blue becomes orange, and yellow turns deep indigo. Games and anime often flash it for time-stops, psychic shocks, or heavy super moves.',
  ask: 'Apply full-screen color inversion: subtract each display RGB channel from 1.0 so brightness and hues flip like a film negative, keeping full detail instead of crushing to black-and-white silhouettes or stepped bands.',
  right: [
    'Bright skies and highlights turn dark while black shadows and eyes glow pure white',
    'Every hue flips to its exact complement—blue to orange, yellow to indigo, green to magenta',
  ],
  wrong: [
    'Stark black-and-white silhouettes with burst lines and no color (that is an impact frame)',
    'Smooth gradients reduced to flat stepped bands without flipping brightness (that is posterization)',
    'Shifting hues while leaving shadows dark and skies bright',
  ],
  searches:
    'negative invert inverted opposite film photo complement jojo za warudo time stop psychedelic reversed xray flash psychic shock super move surreal flip',
  confusedWith: ['impact-frame', 'posterization', 'infrared-film'],
  order: 28,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      sky: [0x1c98ff, 0x9ef0ff],
      fog: [24, 65],
      sunFrom: [4.8, 6.2, 4.5],
      sunColor: 0xfff6e5,
      sun: 3.2,
      ambientColor: 0x90c8f8,
      ambient: 0.9,
      ground: 1.0,
    },
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec3 c = screen(scene(uv));
  return 1. - c;
}
`,
      },
    },
    camera: { from: [2.3, 1.05, 5.4], at: [0.15, 1.4, 0], height: 2.45, width: 3.15 },
  },
});
