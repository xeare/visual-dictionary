import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'S-curve',
  summary: 'A winding path leads you in',
  meaning:
    'A river, road or row of things snakes through the picture in an S shape. The eye follows it slowly from front to back, which adds depth and feels calm and graceful, unlike a straight line that rushes there.',
  ask: 'Compose with an S-curve: let a path or river wind from the front corner to the subject in two or three smooth bends that get smaller with distance. Do not run it straight.',
  right: ['One smooth line with at least two bends', 'Bends shrink into the distance and end at the subject'],
  wrong: [
    'A straight road to the subject (that is leading lines)',
    'A curve that leads off the edge of the picture',
    'Sharp zigzags',
  ],
  searches:
    'winding road river snake meander curvy path serpentine bends flowing line landscape elegant graceful guide eye slowly',
  confusedWith: ['leading-lines', 'golden-spiral', 'diagonal-composition'],
  order: 11,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float fill(float d) { return smoothstep(.006, -.006, d); }
vec3 picture(vec2 p) {
  float horizon = .28;
  vec3 c = mix(vec3(1., .86, .62), vec3(.4, .7, .86), smoothstep(horizon, 1., p.y));
  float hills = p.y - horizon - .16 * noise(vec2(p.x * 2.2 + 3., 1.)) - .03;
  c = mix(c, vec3(.36, .52, .6), fill(hills));
  float down = horizon - p.y;
  if (down > 0.) {
    float far_ = .16 / (down + .06);
    c = mix(vec3(.42, .6, .16), vec3(.12, .36, .1), smoothstep(0., 1.2, down));
    c *= .93 + .14 * step(.5, fract(far_ * 3.2));
    float middle = on * .62 * sin(pow(down / 1.28, .62) * 9.6) * pow(down / 1.28, .72) * 1.1;
    float wide = .022 + .24 * down * down + .1 * down;
    float river = (abs(p.x - middle) - wide) * .8;
    c = mix(c, vec3(.75, .68, .42), fill(river - .012 - .03 * down));
    c = mix(c, mix(vec3(.75, .88, .92), vec3(.05, .35, .62), smoothstep(0., 1.1, down)), fill(river));
  }
  // The castle it leads to
  vec2 q = p - vec2(0., horizon);
  float keep = box(q - vec2(0., .11), vec2(.1, .13), .005);
  vec2 s = vec2(abs(q.x) - .13, q.y);
  float tower = box(s - vec2(0., .13), vec2(.04, .17), .004);
  c = mix(c, vec3(.93, .9, .86), fill(min(keep, tower)));
  c = mix(c, vec3(.8, .16, .1), fill(max(abs(s.x) * 1.9 + s.y - .43, .3 - s.y)));
  c = mix(c, vec3(.8, .16, .1), fill(max(abs(q.x) * 1.1 + q.y - .37, .24 - q.y)));
  return mix(c, vec3(.2, .1, .1), fill(box(q - vec2(0., .02), vec2(.03, .06), .02)));
}
`,
  },
});
