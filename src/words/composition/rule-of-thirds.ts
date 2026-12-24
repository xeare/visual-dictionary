import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Rule of thirds',
  summary: 'Subject placed on a one-third line',
  meaning:
    'Divide the frame into a 3x3 grid and place the subject on a one-third line instead of dead center, with the horizon on the upper or lower third. It leaves breathing room ahead of the subject and feels balanced and cinematic.',
  ask: 'Compose using the rule of thirds: place the main subject on a vertical 1/3 line facing into the open two-thirds and set the horizon on the upper or lower 1/3, not dead center.',
  right: [
    'Subject rests on a one-third vertical line',
    'Open space sits in front of where the subject faces',
    'Horizon aligns with the lower or upper third',
  ],
  wrong: [
    'Subject stuck stiffly dead center like a bullseye',
    'Horizon slicing the frame awkwardly in half',
    'Subject facing tightly into the nearest screen edge',
  ],
  searches:
    'off center framing grid 3x3 third balance cinematic shot layout composition camera placement horizon dead center bullseye lead room',
  confusedWith: [
    'lead-room',
    'leading-lines',
    'value-contrast',
    'golden-spiral',
    'asymmetrical-balance',
    'rule-of-odds',
    'over-the-shoulder',
  ],
  order: 5,
  picture: {
    kind: 'scene',
    still: 0.4,
    setting: {
      sky: [0x4c8ed0, 0xd8eefc],
      cardSky: [0x3277bd, 0xc9e7fa],
    },
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec3 c = screen(scene(uv));
  vec2 px = vec2(1.) / texel;
  vec2 d = min(abs(uv - 1. / 3.), abs(uv - 2. / 3.)) * px;
  float line = max(smoothstep(1.6, 0.5, d.x), smoothstep(1.6, 0.5, d.y));
  float shadow = max(smoothstep(3.0, 1.0, d.x), smoothstep(3.0, 1.0, d.y));
  float dotDist = length((uv - vec2(1. / 3., 2. / 3.)) * vec2(aspect, 1.));
  float dot = smoothstep(.016, .010, dotDist);
  float halo = smoothstep(.024, .014, dotDist);
  c = mix(c, vec3(.05, .08, .12), max(shadow * .22, halo * .25));
  c = mix(c, vec3(1.), line * .42);
  c = mix(c, vec3(1., .96, .82), dot * .82);
  return c;
}
`,
      },
    },
    camera: ({ aspect, on }) => {
      const height = 3.15;
      const dist = 7.4;
      const shiftX = on ? (height * aspect) / 6 : 0;
      return {
        from: [-0.12 + shiftX, on ? 0.52 : 1.35, 0.1 + dist],
        at: [-0.12 + shiftX, on ? 0.9 : 0.96, 0.1],
        height,
        width: height * 0.9,
      };
    },
  },
});
