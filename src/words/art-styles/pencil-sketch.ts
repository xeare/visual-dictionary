import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Pencil sketch',
  summary: 'Grainy gray strokes on paper',
  meaning:
    'It looks drawn by hand with a soft pencil: grainy gray strokes, outlines gone over twice, scribbled shading that misses the edges, and paper showing through.',
  ask: 'Make it a pencil sketch: grainy graphite strokes, loose doubled outlines, quick scribbled shading and visible paper, left unfinished at the edges. Not clean ink lines and not a gray photo filter.',
  right: ['Paper grain breaks up every stroke', 'Outlines wobble and overlap', 'Shading misses the edges'],
  wrong: [
    'Crisp black ink lines (that is hatching)',
    'Even outlines and no shading (that is line art)',
    'A photo turned gray',
  ],
  searches:
    'charcoal graphite hand drawn sketchbook doodle scribble rough drawing notebook unfinished concept',
  confusedWith: ['hatching', 'line-art', 'watercolor', 'chalkboard', 'crayon'],
  order: 87,
  picture: {
    kind: 'scene',
    still: 0.5,
    camera: { from: [2.6, 1.7, 6.9], at: [-0.2, 1.3, 0], height: 2.75, width: 3.4 },
    look: {
      ambient: 0.85,
      sun: 3.6,
      sunFrom: [5, 4.6, 3.4],
      effect: {
        depth: true,
        glsl: /* glsl */ `
float gray(vec2 uv) { return dot(screen(scene(uv)), vec3(.3, .59, .11)); }
// Where one thing stops and another starts, by distance first and color second.
float edgeAt(vec2 uv, float reach) {
  float here = 1. / distanceAt(uv), sum = 0.;
  vec3 c = screen(scene(uv));
  for (int i = 0; i < 6; i++) {
    float a = float(i) * .5236;
    vec2 o = vec2(cos(a) / aspect, sin(a)) * reach, u = uv + o, v = uv - o;
    float bump = abs(1. / distanceAt(u) + 1. / distanceAt(v) - 2. * here) / here;
    vec3 c1 = screen(scene(u)), c2 = screen(scene(v));
    vec3 h = abs(c1 / (dot(c1, vec3(1.)) + .1) - c2 / (dot(c2, vec3(1.)) + .1));
    sum += max(max(smoothstep(.012, .045, bump), smoothstep(.12, .3, h.r + h.g + h.b)), abs(solid(u) - solid(v)));
  }
  return smoothstep(.1, .55, sum / 6.);
}
// The same line drawn by an unsteady hand.
float drawn(vec2 uv, float seed, float slip) {
  vec2 p = even(uv);
  uv += (vec2(noise(p * 6. + seed), noise(p * 6. + seed + 31.)) - .5) * slip;
  float press = .35 + .75 * noise(p * 5. + seed + 50.);
  return edgeAt(uv, .0021) * press;
}
float stroke(vec2 p, float angle, float count) {
  p += (vec2(noise(p * 4.), noise(p * 4. + 20.)) - .5) * .05;
  vec2 q = vec2(p.x * cos(angle) + p.y * sin(angle), p.y * cos(angle) - p.x * sin(angle));
  float row = floor(q.y * count);
  float press = .45 + .55 * hash(vec2(row, floor(q.x * 6. + hash(vec2(row, 3.)) * 5.)));
  return press * smoothstep(.95, .3, abs(fract(q.y * count) - .5) * 2.);
}
vec3 effect(vec2 uv) {
  vec2 p = even(uv);
  float tooth = noise(p * 260.) * .55 + noise(p * 120. + 4.) * .45;
  vec2 loose = uv + (vec2(noise(p * 7.), noise(p * 7. + 9.)) - .5) * .018;
  float dark = 1. - gray(loose), away = distanceAt(uv);
  // The page fades out before the scene does
  vec2 from = (p - vec2(.5 * aspect, .5)) / vec2(.66, .58);
  float kept = smoothstep(1.05, .7, length(from) + (noise(p * 5.) - .5) * .45);
  float near = smoothstep(9.5, 7.5, away) * solid(uv);
  float lead = stroke(p, .85, 62.) * smoothstep(.36, .9, dark) * .62;
  lead += stroke(p, .55, 55.) * smoothstep(.6, .88, dark) * .5;
  lead *= kept * mix(.3, 1., near);
  // Every outline is gone over again, not quite in the same place
  float lines = max(max(drawn(uv, 0., .006), drawn(uv, 50., .016) * .75), drawn(uv, 90., .026) * .4);
  lead = max(lead, lines * mix(.5, 1., near) * mix(.35, 1., kept));
  lead = max(lead, smoothstep(.12, .07, gray(uv)) * near * .85);
  // Light guide lines from before the real drawing
  vec2 h = p - vec2(.5 * aspect, .49);
  h += (vec2(noise(p * 4.), noise(p * 4. + 8.)) - .5) * .02;
  float guide = smoothstep(.0035, .001, abs(length(h) - .165)) + smoothstep(.003, .001, abs(h.x + .1 * h.y)) * step(abs(h.y + .12), .42);
  guide += smoothstep(.003, .001, abs(h.y + .05)) * step(abs(h.x), .25) + smoothstep(.003, .001, abs(p.y - .175)) * step(abs(h.x), .42);
  lead = max(lead, guide * .34);
  // Graphite only touches the high spots of the paper
  lead *= .45 + .85 * smoothstep(.25, .62, tooth + lead * .35);
  return mix(vec3(.965, .955, .93) - .035 * tooth, vec3(.2, .2, .225), clamp(lead, 0., .94));
}`,
      },
    },
  },
});
