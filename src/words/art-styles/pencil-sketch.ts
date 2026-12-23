import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Pencil sketch',
  summary: 'Grainy gray strokes on paper',
  meaning:
    'It looks drawn by hand with a soft pencil: grainy gray strokes, outlines gone over twice, scribbled shading that misses the edges, and paper showing through. Crayon and chalk are the same idea in color.',
  ask: 'Make it a pencil sketch: grainy graphite strokes, loose doubled outlines, quick scribbled shading and visible paper, left unfinished at the edges. Not clean ink lines and not a gray photo filter.',
  right: ['Paper grain breaks up every stroke', 'Outlines wobble and overlap', 'Shading misses the edges'],
  wrong: [
    'Crisp black ink lines (that is hatching)',
    'Even outlines and no shading (that is line art)',
    'A photo turned gray',
  ],
  searches:
    'crayon chalk charcoal graphite hand drawn sketchbook doodle scribble rough drawing notebook unfinished concept',
  confusedWith: ['hatching', 'line-art', 'watercolor'],
  order: 87,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: {
      outline: 0.034,
      ambient: 0.9,
      sun: 3.6,
      effect: {
        glsl: /* glsl */ `
float gray(vec2 uv) { return dot(screen(scene(uv)), vec3(.3, .59, .11)); }
// Outlines, found where the frame holds nearly pure black, gone over by an unsteady hand.
float drawn(vec2 uv, float seed) {
  vec2 p = even(uv);
  vec2 slip = (vec2(noise(p * 5. + seed), noise(p * 5. + seed + 31.)) - .5) * .03;
  float ink = 0.;
  for (int i = 0; i < 5; i++) ink += smoothstep(.24, .1, gray(uv + slip + vec2(float(i) - 2., float(i * 2 % 5) - 2.) * .0011));
  return ink / 5.;
}
float stroke(vec2 p, float angle, float count) {
  p += (vec2(noise(p * 5.), noise(p * 5. + 20.)) - .5) * .06;
  vec2 q = vec2(p.x * cos(angle) + p.y * sin(angle), p.y * cos(angle) - p.x * sin(angle));
  float row = floor(q.y * count);
  float press = .55 + .45 * hash(vec2(row, floor(q.x * 5. + hash(vec2(row, 3.)) * 5.)));
  return press * smoothstep(1., .25, abs(fract(q.y * count) - .5) * 2.);
}
vec3 effect(vec2 uv) {
  vec2 p = even(uv);
  float tooth = noise(p * 210.) * .6 + noise(p * 95. + 4.) * .4;
  float dark = 1. - gray(uv + (vec2(noise(p * 6.), noise(p * 6. + 9.)) - .5) * .05);
  float tone = smoothstep(.34, .95, dark);
  float lead = stroke(p, .75, 30.) * tone * 1.5;
  lead = max(lead, stroke(p, .45, 26.) * smoothstep(.6, .9, dark) * 1.5);
  // Left unfinished toward the edges of the paper
  vec2 from = (p - vec2(.47 * aspect, .5)) / vec2(.62, .56);
  lead *= smoothstep(1.02, .72, length(from) + (noise(p * 6.) - .5) * .4 + (stroke(p, .75, 16.) - .5) * .12);
  lead = max(lead, max(drawn(uv, 0.) * .95, drawn(uv, 50.) * .7));
  // Light guide lines from before the real drawing: a circle for the head and the axes through it
  vec2 h = p - vec2(.5 * aspect - .005, .535);
  h += (vec2(noise(p * 4.), noise(p * 4. + 8.)) - .5) * .02;
  float guide = smoothstep(.006, .002, abs(length(h * vec2(1., .97)) - .235)) + smoothstep(.005, .002, abs(h.x - .3 * h.y)) * step(abs(h.y), .4);
  guide += smoothstep(.005, .002, abs(h.y + .15 * h.x + .03)) * step(abs(h.x), .33);
  lead = max(lead, guide * .42);
  lead = smoothstep(tooth * .72, tooth * .72 + .4, lead);
  return mix(vec3(.93, .91, .86) - .05 * tooth, vec3(.15, .15, .18), lead * .92);
}`,
      },
    },
  },
});
