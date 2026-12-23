import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Film burn',
  summary: 'Orange light leaking over the edges',
  meaning:
    'Old cameras sometimes let stray light in, which burned glowing patches of red, orange and white onto the film, mostly from the edges. It is used for nostalgia, summer memories and dreamy transitions. Also called a light leak.',
  ask: 'Add a film burn: soft red-orange to white-hot patches drifting in slowly from one or two edges, added on top of the picture as light. Leave most of the picture clear and do not flash.',
  right: ['Enters from an edge and fades smoothly inward', 'White-hot core, then yellow, orange and red'],
  wrong: [
    'Rings and spots lined up with the sun (that is lens flare)',
    'The whole picture tinted orange',
    'Fast flickering, which can trigger seizures',
  ],
  searches:
    'light leak leaks orange glow edge old film camera analog polaroid super 8 nostalgic transition summer vintage overlay lomography',
  confusedWith: ['lens-flare', 'halation', 'light-leaking', 'film-grain'],
  order: 53,
  picture: {
    kind: 'scene',
    still: 1.2,
    frames: [0, 1.5, 3, 4.5, 6],
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  float drift = time * .16;
  vec2 p = vec2(uv.x, uv.y);
  float wave = noise(vec2(p.y * 1.7 + drift, drift * .7)) * .6 + noise(vec2(p.y * 4. - drift * 1.4, 4.)) * .16;
  float right = smoothstep(.0, 1., (p.x - .92 + wave * .8) / .5);
  float corner = smoothstep(.72, 0., length((uv - vec2(-.04, 1.02)) * vec2(1., .8)) + .14 * noise(vec2(drift, 9.)));
  float heat = clamp(right * 1.7 + corner * 1.25, 0., 1.4);
  vec3 burn = vec3(1., .1, .015) * smoothstep(0., .45, heat);
  burn += vec3(.5, .42, .02) * smoothstep(.3, .85, heat);
  burn += vec3(.1, .5, .55) * smoothstep(.75, 1.2, heat);
  return screen(1. - (1. - clamp(scene(uv), 0., 1.)) * (1. - clamp(burn, 0., 1.)));
}
`,
      },
    },
  },
});
