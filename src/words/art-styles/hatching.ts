import { defineWord } from '../../dictionary/word';
import type { Shot } from '../../pictures/picture';

const shot: Shot = { from: [2.5, 1.55, 6.5], at: [-0.1, 1.2, 0], height: 2.3, width: 2.85 };
const reach = Math.hypot(...shot.from.map((v, axis) => v - shot.at[axis]!));
/** How far the camera tips down, as a sine. */
const sink = (shot.from[1] - shot.at[1]) / reach;

export default defineWord({
  name: 'Hatching',
  summary: 'Shadows drawn with lines',
  meaning:
    'Shading is made of thin pen strokes instead of solid tones. Darker areas get more lines, crossed over each other, like an old engraving.',
  ask: 'Use hatching: build shadows from thin parallel ink lines, crossing them where it is darkest, and leave lit areas as bare paper.',
  right: ['Lines you can count', 'Lines cross where it is darkest', 'Bare paper where light hits'],
  wrong: ['Outlines with empty shapes (that is line art)', 'Shadows made of dots (that is halftone)'],
  searches:
    'pen ink lines strokes crosshatch cross hatching engraving etching sketch drawn scratchy banknote old book manga',
  confusedWith: ['line-art', 'halftone', 'ink-wash', 'woodcut', 'manga', 'pencil-sketch'],
  order: 85,
  picture: {
    kind: 'scene',
    still: 0.5,
    camera: shot,
    look: {
      outline: 0.018,
      ambient: 0.62,
      sun: 3.7,
      sunFrom: [5.2, 4.8, 3.2],
      effect: {
        depth: true,
        glsl: /* glsl */ `
// How far a surface stands out from the ground behind it, so lines can bend around round things.
float relief(vec2 uv) {
  float half_ = max(${shot.height.toFixed(2)}, ${shot.width.toFixed(2)} / aspect) / 2. / ${reach.toFixed(3)};
  float down = (${sink.toFixed(4)} - (uv.y * 2. - 1.) * half_ * ${Math.sqrt(1 - sink ** 2).toFixed(4)}) / ${shot.from[1].toFixed(2)};
  return 1. / distanceAt(uv) - max(down, 0.);
}
// One set of slightly unsteady pen strokes, each lifting off now and then.
float strokes(vec2 p, float angle, float bend, float weight) {
  p += (vec2(noise(p * 7.), noise(p * 7. + 20.)) - .5) * .01;
  float across = (p.x * sin(angle) + p.y * cos(angle)) * 74. + bend;
  float along = p.x * cos(angle) - p.y * sin(angle);
  float swell = weight * (.8 + .4 * noise(vec2(along * 9., floor(across) * 3.7)));
  return smoothstep(swell + .1, swell - .1, abs(fract(across) - .5) * 2.) * smoothstep(.02, .12, weight);
}
vec3 effect(vec2 uv) {
  vec2 p = even(uv);
  float light = dot(screen(scene(uv)), vec3(.3, .59, .11)), dark = 1. - light;
  float bend = relief(uv) * 330. * step(.5, solid(uv));
  dark = mix(.12 + .12 * uv.y, dark, step(.5, solid(uv)));
  float ink = strokes(p, .62, bend, .5 * smoothstep(.36, .74, dark));
  ink = max(ink, strokes(p, -.72, -bend, .5 * smoothstep(.62, .85, dark)));
  ink = max(ink, strokes(p, 1.45, bend * .5, .5 * smoothstep(.76, .92, dark)));
  ink = max(ink, smoothstep(.86, .92, dark));
  vec3 paper = vec3(.965, .945, .89) * (.98 + .03 * noise(p * 200.));
  return mix(paper, vec3(.1, .09, .12), ink);
}
`,
      },
    },
  },
});
