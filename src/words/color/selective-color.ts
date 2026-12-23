import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Selective color',
  summary: 'One bright color in black-and-white',
  meaning:
    'The entire scene is drained to black-and-white except for a single chosen color kept at full strength. That lone splash of color pulls the eye straight to the key subject, like a bright scarf or crimson cloak in a monochrome world.',
  ask: 'Use selective color: drain the frame to crisp black-and-white while keeping only one chosen hue band (about 20 to 30 degrees wide) at full saturation, with no color leaking into skin or background.',
  right: [
    'Everything outside the chosen hue is clean, neutral black-and-white',
    'The single colored element pops immediately at a glance',
  ],
  wrong: [
    'All colors shifted toward one tint instead of drained (that is color grading)',
    'Faint color bleeding onto skin, ground, or nearby props',
  ],
  searches:
    'sin city color pop splash monochrome accent isolated black white saboteur schindler noir desaturated one color grayscale highlight',
  confusedWith: ['color-grading', 'color-script', 'accent-color'],
  order: 22,
  picture: {
    kind: 'scene',
    still: 0.7,
    setting: {
      sky: [0x2a76c8, 0xb8dcf0],
      fog: [22, 65],
      sunFrom: [4.5, 6.2, 5.0],
      sun: 3.1,
      ambient: 0.95,
      ground: 1.0,
    },
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec3 c = screen(scene(uv));
  float hi = max(c.r, max(c.g, c.b));
  float lo = min(c.r, min(c.g, c.b));
  float d = hi - lo;
  float sat = hi > .001 ? d / hi : 0.;
  // Isolate only the vivid golden-yellow hue band (the scarf) while draining everything else
  float h = d > .001 && c.r >= c.g && c.g > c.b ? (c.g - c.b) / d : -1.;
  float hueMask = smoothstep(.59, .65, h) * (1. - smoothstep(.88, .96, h));
  float satMask = smoothstep(.56, .68, sat);
  float keep = solid(uv) * hueMask * satMask;
  float luma = dot(c, vec3(.299, .587, .114));
  float mono = clamp(mix(luma, luma * luma * (3. - 2. * luma), .45), 0., 1.);
  vec3 accent = clamp(mix(vec3(luma), c, 1.24), 0., 1.);
  return mix(vec3(mono), accent, keep);
}
`,
      },
    },
    camera: { from: [1.65, 1.3, 4.7], at: [-0.2, 1.04, 0.05], height: 2.0, width: 2.68 },
  },
});
