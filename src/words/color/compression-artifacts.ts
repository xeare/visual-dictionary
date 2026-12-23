import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Compression artifacts',
  summary: 'Blocky, smudged, like a bad JPEG',
  meaning:
    'When a picture or video file is squeezed too small, it breaks into little squares, smooth areas turn into flat steps, and a buzzing smudge appears around sharp edges. Usually a flaw, sometimes a joke or a "found footage" look.',
  ask: 'Remove the compression artifacts: export at higher quality or bit rate so no 8-pixel squares, stepped skies or smudges around edges show. The "with" picture shows the problem, exaggerated.',
  right: ['Edges are clean and skies are smooth', 'No grid of squares when you look closely'],
  wrong: [
    'A visible grid of little squares',
    'Every square one flat color (that is pixel art or censoring)',
    'Whole strips shifted sideways (that is glitch)',
  ],
  searches:
    'jpeg jpg artifacts blocky video low quality bitrate macroblocking pixelated squares deep fried meme bad stream buffering ugly export',
  confusedWith: ['glitch', 'color-banding', 'pixel-art', 'posterization'],
  order: 29,
  picture: {
    kind: 'scene',
    still: 0,
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec2 size = vec2(1. / aspect, 1.) / 26., cell = floor(uv / size), f = fract(uv / size);
  vec3 a = screen(scene((cell + vec2(.2, .2)) * size)), b = screen(scene((cell + vec2(.8, .2)) * size));
  vec3 c = screen(scene((cell + vec2(.2, .8)) * size)), d = screen(scene((cell + vec2(.8, .8)) * size));
  vec3 mid = (a + b + c + d) * .25;
  // Each square keeps its average, a coarse slope and one or two ripples.
  vec3 across = (b + d - a - c) * .5, up = (c + d - a - b) * .5;
  float busy = length(across) + length(up) + length(a - d) * .5;
  vec3 kept = floor(mid * 13. + .5) / 13. + floor(across * 5. + .5) / 5. * (f.x - .5) + floor(up * 5. + .5) / 5. * (f.y - .5);
  vec2 k = floor(f * 8.) + .5;
  float ripple = cos(k.x * 3.1416 * .625) * (hash(cell) - .3) + cos(k.y * 3.1416 * .5) * (hash(cell + 9.) - .3);
  kept += ripple * .24 * smoothstep(.16, .55, busy);
  // Sharp edges survive, badly.
  vec3 fine = screen(scene((cell + (floor(f * 8.) + .5) / 8.) * size));
  kept = mix(kept, fine, smoothstep(.12, .5, busy) * .55);
  // Color is stored for bigger squares, so it spills over the edges.
  vec2 wide = (floor(uv / size / 2.) + .5) * size * 2.;
  vec3 hue = screen(scene(wide));
  float light = dot(kept, vec3(.3, .59, .11));
  return clamp(light + mix(kept - light, hue - dot(hue, vec3(.3, .59, .11)), .55), 0., 1.);
}
`,
      },
    },
  },
});
