import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Color grading',
  summary: 'One overall color mood',
  meaning:
    "The finished picture's colors are shifted together to set a mood, such as orange skin against teal shadows, or a cold, faded look for horror.",
  ask: 'Color grade the final image: push shadows toward teal and highlights toward orange, with slightly stronger contrast, and keep skin and key colors believable.',
  right: ['Shadows and highlights lean toward two different colors', 'It feels like one film'],
  wrong: ['A flat tint over everything', 'Whites and skin turning a strange color'],
  searches:
    'lut filter movie look cinematic teal orange mood film instagram tint colors boring raw post processing',
  confusedWith: [
    'color-temperature',
    'tone-mapping',
    'color-script',
    'posterization',
    'selective-color',
    'retro-anime',
    'synthwave',
    'day-for-night',
    'palette-swap',
    'infrared-film',
    'monochromatic-palette',
    'sepia',
  ],
  order: 20,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec3 c = screen(scene(uv));
  float light = dot(c, vec3(.3, .59, .11));
  c = mix(vec3(light), c, .72);
  // Skin and other warm middle tones keep more of their own color
  float warm = smoothstep(.04, .2, c.r - c.b) * smoothstep(.25, .5, light);
  vec3 own = c;
  c = mix(c * vec3(.62, .9, 1.) + vec3(-.01, .025, .05), c * vec3(1.24, .98, .68) + vec3(.03, .0, -.02), smoothstep(.22, .72, light));
  c = mix(c, own * vec3(1.12, .97, .82), warm * .7);
  return clamp(mix(c, c * c * (3. - 2. * c), .55), 0., 1.);
}
`,
      },
    },
    camera: { from: [2.6, 1.55, 6.3], at: [0.15, 1.3, 0], height: 2, width: 2.6 },
  },
});
