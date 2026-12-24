import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Leading lines',
  summary: 'Lines that point at the subject',
  meaning:
    'Roads, fences, rivers and light shafts are arranged to point toward the important thing, so the eye goes there without being told.',
  ask: 'Compose with leading lines: angle paths, walls, cables or light so they converge on the point of interest, and remove lines that lead away from it.',
  right: ['Your eye lands on the subject first', 'Several lines meet in one place'],
  wrong: ['Lines crossing the view and leading out of it', 'An arrow or marker doing the job'],
  searches:
    'path road points toward guide eye composition level design where to go player lost fence direction landmark attention',
  confusedWith: [
    'rule-of-thirds',
    'value-contrast',
    'scale-reference',
    'diagonal-composition',
    'one-point-perspective',
    'radial-composition',
    's-curve',
    'branching-paths',
  ],
  order: 10,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 picture(vec2 p) {
  vec2 goal = vec2(.22, .1);
  vec3 c = mix(vec3(.98, .7, .42), vec3(.3, .42, .66), smoothstep(-.05, 1., p.y));
  // Clouds: rays out of the tower, or level bands
  vec2 d = p - goal - vec2(0., .1);
  float rays = noise(vec2(atan(d.y, d.x) * 7., length(d) * .8)), level = noise(vec2(p.x * .9, p.y * 9. + p.x * -2.));
  c = mix(c, vec3(1., .86, .74), smoothstep(.5, .75, mix(level, rays, on)) * smoothstep(.08, .4, p.y) * .75);
  float hill = .02 + .08 * noise(vec2(p.x * 2. + 3., 1.));
  c = mix(c, vec3(.36, .4, .5), smoothstep(.005, -.005, p.y - hill));
  // The tower
  vec2 q = p - goal;
  float tower = min(box(q - vec2(0., .1), vec2(.055 - q.y * .05, .24), 0.), max(abs(q.x) - (.52 - q.y) * .5, max(.33 - q.y, q.y - .52)));
  c = mix(c, vec3(.1, .07, .12), step(tower, 0.));
  c = mix(c, vec3(3., 1.9, .6), step(box(q - vec2(0., .2), vec2(.014, .03), .01), 0.));
  if (p.y < 0.) {
    float deep = 1. / (.055 - p.y);
    vec3 field = mix(vec3(.2, .3, .1), vec3(.32, .4, .13), noise(vec2(p.x * deep * 2., deep * 3.)));
    float x = (p.x - goal.x) * deep, z = deep;
    float road, fence, furrow;
    if (on > .5) {
      float bend = x + .05 * sin(z * .9);
      road = abs(bend + .15) - .62;
      fence = min(abs(bend - 1.05), abs(bend + 1.4)) - .035;
      furrow = smoothstep(.25, .5, abs(fract(x * 1.5) - .5)) * step(1.2, abs(x));
    } else {
      float across = p.y + .42 + .1 * p.x;
      road = (abs(across) - .1) * 6.;
      fence = (min(abs(across - .2 + .02 * p.x), abs(across + .24)) - .007) * 6.;
      furrow = smoothstep(.25, .5, abs(fract((p.y - .16 * p.x) * 16. * (1.2 + p.y)) - .5));
    }
    c = field * mix(1., .72, furrow);
    c = mix(c, vec3(.76, .6, .4), smoothstep(.04, -.04, road));
    c = mix(c, vec3(.95, .9, .8), smoothstep(.03, 0., fence));
    c = mix(c, vec3(.36, .4, .5), smoothstep(-.1, 0., p.y) * .6);
  }
  return c;
}
`,
  },
});
