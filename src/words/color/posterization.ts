import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Posterization',
  summary: 'Flat color bands instead of gradients',
  meaning:
    'Smooth blends of color and brightness across the whole picture are reduced to a few flat steps, like a screen-printed poster. Even skies and soft shadows break into sharp, contour-like bands of solid color.',
  ask: 'Apply posterization to the final image: quantize colors into 4 to 6 flat levels per channel so gradients step into crisp bands, with no dithering dots and no outlines.',
  right: [
    'Skies and shadows step into crisp, flat color bands',
    'Edges stay sharp at full resolution with no speckles',
  ],
  wrong: [
    'Speckled dot patterns between bands (that is dithering)',
    'Dark ink outlines with a still-smooth sky (that is cel shading)',
  ],
  searches:
    'banding color banding poster screen print silkscreen limited palette quantize quantization low bit depth 8 bit gif contours stepped gradient flat bands retro graphic',
  confusedWith: [
    'cel-shading',
    'ligne-claire',
    'dithering',
    'color-grading',
    'stained-glass',
    'risograph',
    'duotone',
    'color-inversion',
    'pop-art',
    'compression-artifacts',
    'terracing',
  ],
  order: 25,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      sky: [0x1b24b0, 0xffa855],
      fog: [22, 60],
      sunFrom: [5.5, 3.0, 4.2],
      sunColor: 0xffcfa0,
      sun: 3.3,
      ambientColor: 0x7a88cc,
      ambient: 0.9,
      ground: 0.95,
    },
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec3 c = screen(scene(uv));
  float l = dot(c, vec3(.299, .587, .114));
  float lq = floor(l * 5. + .5) / 5.;
  vec3 chroma = (c - l) * (l > .001 ? lq / l : 0.);
  vec3 cq = floor(chroma * 7. + .5) / 7.;
  return clamp(vec3(lq) + cq, 0., 1.);
}
`,
      },
    },
    camera: { from: [2.1, 0.55, 4.9], at: [0.3, 1.62, 0], height: 2.55, width: 3.1 },
  },
});
