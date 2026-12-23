import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Triangular composition',
  summary: 'Subjects arranged as a triangle',
  meaning:
    'The main things in the picture form the corners of a triangle, usually with the most important one at the top. A wide base feels stable, and the eye travels from corner to corner without leaving the picture.',
  ask: 'Use a triangular composition: put the most important character at the top point and the others lower on both sides, so the group forms one clear triangle. Do not line them up at one height.',
  right: ['You could draw one big triangle around the group', 'The leader is at the top point'],
  wrong: ['Everyone in a row at the same height', 'The shape is only there if you count tiny details'],
  searches:
    'triangle pyramid group pose team shot party heroes poster renaissance painting stable grouping characters lineup boring row',
  confusedWith: ['symmetry', 'visual-hierarchy', 'rule-of-odds'],
  order: 19,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float fill(float d) { return smoothstep(.006, -.006, d); }
float person(vec2 p, vec2 foot, float tall) {
  vec2 q = (p - foot) / tall;
  return min(box(q - vec2(0., .36), vec2(.16, .36), .14), length(q - vec2(0., .86)) - .145) * tall;
}
vec3 picture(vec2 p) {
  vec3 c = mix(vec3(.98, .55, .3), vec3(.42, .16, .4), smoothstep(-.5, 1., p.y));
  c = mix(c, vec3(1., .8, .5), fill(length(p - vec2(.0, .1)) - .62) * .55);
  float ground = p.y + .55 + .03 * sin(p.x * 3.);
  // The rock is there for both; only where people stand changes.
  float rock = max(max(abs(p.x) * .8 + p.y * .75 - .32, p.y - .02), -p.y - .8);
  c = mix(c, vec3(.2, .08, .22), fill(min(ground, rock)));
  vec2 lead = mix(vec2(0., -.57), vec2(0., .0), on);
  vec2 left = mix(vec2(-.58, -.57), vec2(-.62, -.57), on), right = mix(vec2(.58, -.57), vec2(.62, -.57), on);
  if (on < .5) c = mix(c, vec3(.2, .08, .22), fill(ground));
  float guide = abs(max(abs(p.x) * .8 + (p.y - .1) * .56 - .42, -p.y - .64));
  c = mix(c, vec3(1.), on * smoothstep(.014, .006, guide) * .85);
  float cape = max(abs(p.x - lead.x + .03) - .13 - (lead.y + .42 - p.y) * .35, abs(p.y - lead.y - .24) - .2);
  c = mix(c, vec3(.75, .06, .08), fill(cape));
  c = mix(c, vec3(1., .74, .12), fill(person(p, lead, .6)));
  c = mix(c, vec3(.08, .45, .6), fill(person(p, left, .6)));
  c = mix(c, vec3(.2, .55, .25), fill(person(p, right, .6)));
  return c;
}
`,
  },
});
