import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Moonlight',
  summary: 'Cool blue night you can read',
  meaning:
    'Night in games and films is not black. A dim, blue light from one side gives clear shapes and shadows, so it feels dark but stays playable.',
  ask: 'Light the night with moonlight: one dim, cool blue light with clear shadows, dark blue surroundings, and shapes that are still readable.',
  right: ['Blue light with visible shadows', 'You can still see where to walk'],
  wrong: ['A night so dark you cannot play', 'A day scene that is only tinted blue'],
  searches: "night blue dark can't see too dark moon midnight stealth day for night nighttime forest spooky",
  confusedWith: [
    'golden-hour',
    'rim-light',
    'starry-sky',
    'day-for-night',
    'night-vision',
    'day-night-cycle',
  ],
  order: 230,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: { sky: [0x03060f, 0x0d1830], ground: 0.75, fog: [9, 40] },
    look: {
      sky: [0x081229, 0x27406e],
      sunFrom: [4.4, 4.6, -2.6],
      sun: 2.3,
      sunColor: 0x86b4ff,
      ambient: 0.62,
      ambientColor: 0x5c86e0,
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec2 q = even(uv - vec2(.8, .83));
  float moon = smoothstep(.062, .055, length(q)), sky = 1. - solid(uv);
  vec3 c = scene(uv) + sky * (vec3(.75, .85, 1.) * moon * (.85 + .3 * noise(q * 60.)) + vec3(.1, .16, .3) * exp(-length(q) * 7.));
  return screen(c);
}
`,
      },
    },
    opposite: { sun: 0.02, ambient: 0.07, ambientColor: 0x5c86e0 },
    camera: { from: [1.6, 2.7, 8.4], at: [0.7, 1.05, -0.4], height: 3.5, width: 4.6 },
  },
});
