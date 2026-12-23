import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Game Boy style',
  summary: 'Four shades of green, chunky pixels',
  meaning:
    'The look of the first handheld consoles from 1989: a tiny screen of big square pixels that can only show four shades of murky green, from pale lime to almost black.',
  ask: 'Use an original Game Boy style: render at 160x144 with hard square pixels and only these four greens: #0f380f, #306230, #8bac0f, #9bbc0f. Dark outlines, sparing checker dithering, no other shades.',
  right: [
    'Exactly four greens in the whole picture',
    'Large, sharp square pixels',
    'Subject told apart by outline and contrast, not hue',
  ],
  wrong: [
    'More colors than four (that is pixel art)',
    'Pure black and white (that is 1-bit)',
    'A green tint over a smooth, sharp picture',
  ],
  searches:
    'gameboy game boy dmg green screen handheld nintendo pokemon red 4 colors four color palette lcd retro portable pea soup 8 bit monochrome',
  confusedWith: ['pixel-art', '1-bit', 'limited-palette', 'dithering'],
  order: 51,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: { surface: 'toon', outline: 0.036, pixelRows: 108, sunFrom: [4.8, 4.6, 4.6] },
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec2 dot_ = floor(uv / texel);
  uv = (dot_ + .5) * texel;
  vec3 c = screen(scene(uv));
  float light = dot(c, vec3(.36, .5, .14));
  // Sky, hills and grass stay pale so the fighter stands out
  if (solid(uv) < .5 || (c.g > .3 && c.g > c.r * .97 && c.g > c.b * 1.08)) light = mix(light, 1.02, .66);
  float check = mod(dot_.x + dot_.y, 2.) - .5;
  float level = floor(clamp(pow(light, .95) * 3.7 + check * .34, 0., 3.));
  vec3 green = level < .5 ? vec3(15., 56., 15.) : level < 1.5 ? vec3(48., 98., 48.) : level < 2.5 ? vec3(110., 145., 25.) : vec3(155., 188., 15.);
  return green / 255.;
}`,
      },
    },
  },
});
