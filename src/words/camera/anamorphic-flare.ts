import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Anamorphic flare',
  summary: 'Long blue streaks across lights',
  meaning:
    'Widescreen film lenses smear bright lights into long, thin horizontal lines, usually blue. It instantly says science fiction or big-budget film.',
  ask: 'Add anamorphic flares: stretch bright lights into long, thin horizontal blue streaks, only on the brightest sources, and always level with the screen.',
  right: ['Streaks are perfectly horizontal', 'Only the brightest lights have them'],
  wrong: ['Streaks in every direction (that is a starburst)', 'Streaks on ordinary white objects'],
  searches: 'blue horizontal line streak lens sci fi headlights cinematic widescreen star trek light smear',
  confusedWith: ['lens-flare', 'bloom'],
  order: 70,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 picture(vec2 p) {
  // A car facing us on a wet night road
  vec3 c = mix(vec3(.035, .03, .06), vec3(.008, .01, .03), smoothstep(-.2, .9, p.y));
  float road = -.34;
  if (p.y < road) c = vec3(.018, .02, .03) * (1. + .5 * noise(vec2(p.x * 8., p.y * 60.)));
  for (int i = 0; i < 9; i++) {
    float f = float(i), x = -1.25 + f * .31;
    c += (.5 + .5 * cos(6.28 * (f * .23 + vec3(0., .3, .6)))) * .22 * smoothstep(.022, .012, length(p - vec2(x, -.2 + .35 * hash(vec2(f, 2.)))));
  }
  vec2 q = p - vec2(0., -.22);
  float body = min(box(q, vec2(.62, .16), .07), box(q - vec2(0., .2), vec2(.4 - .35 * (q.y - .2), .17), .08));
  float wheels = box(vec2(abs(q.x) - .47, q.y + .2), vec2(.09, .09), .03);
  if (min(body, wheels) < 0.) c = vec3(.012, .012, .018) + vec3(.04, .05, .08) * smoothstep(-.03, 0., body) * step(0., q.y);
  if (box(q - vec2(0., .22), vec2(.32 - .3 * (q.y - .22), .1), .05) < 0.) c = vec3(.02, .03, .05) + .03 * step(.1, fract(q.x * 2. + q.y));
  if (box(q - vec2(0., -.05), vec2(.24, .035), .02) < 0.) c = vec3(.03) * step(.5, fract(q.y * 60.));
  for (int i = -1; i <= 1; i += 2) {
    vec2 h = q - vec2(float(i) * .46, .015);
    float d = length(h);
    c += vec3(3.4, 3.3, 3.) * smoothstep(.062, .045, d) + vec3(.6, .65, .8) * exp(-d * 13.) * .8;
    if (p.y < road) c += vec3(.5, .5, .5) * exp(-abs(h.x) * 14.) * smoothstep(-.85, -.3, p.y) * (.5 + .7 * noise(vec2(p.x * 30., p.y * 40.)));
    float thin = exp(-abs(h.y) * 95.) + .22 * exp(-abs(h.y) * 20.);
    c += on * vec3(.16, .5, 1.9) * thin * exp(-abs(h.x) * .95) * 1.15;
    c += on * vec3(1.) * exp(-abs(h.y) * 170.) * exp(-abs(h.x) * 3.6);
  }
  return c;
}
`,
  },
});
