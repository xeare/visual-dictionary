import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Rule of odds',
  summary: 'Three in a group, not four',
  meaning:
    'Groups of three or five look more natural and interesting than two or four. The brain pairs up even numbers and stops looking, while an odd group always keeps one in the middle.',
  ask: 'Apply the rule of odds: group repeated props in threes or fives, varying their size and spacing, with one leading. Avoid even numbers that split into neat pairs.',
  right: ['Three or five in a group', 'One reads as the middle or the leader'],
  wrong: [
    'Pairs standing side by side',
    'Three identical ones at exactly even spacing',
    'So many that nobody counts them',
  ],
  searches:
    'odd number three five group cluster props trees rocks placement how many looks artificial even pairs decorating arrangement',
  confusedWith: ['triangular-composition', 'set-dressing', 'rule-of-thirds', 'big-medium-small'],
  order: 21,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float fill(float d) { return smoothstep(.006, -.006, d); }
vec3 pear(vec3 c, vec2 p, vec2 foot, float s, float lean, vec3 tint) {
  vec2 q = (p - foot) / s;
  c = mix(c, c * .45, fill((length(vec2((q.x - .25) * .55, (q.y - .02) * 3.)) - .42) * s * .5));
  q *= turn(lean);
  float d = blend(length(q - vec2(0., .42)) - .42, length(q - vec2(0., .95)) - .22, .5);
  float shade = smoothstep(-.35, .75, dot(q - vec2(0., .5), normalize(vec2(-1., .7))) + .3);
  c = mix(c, vec3(.22, .1, .03), fill(box((q - vec2(.02, 1.25)) * turn(.25), vec2(.028, .13), .02) * s));
  c = mix(c, mix(tint * vec3(.42, .5, .3), tint, shade), fill(d * s));
  return mix(c, vec3(1., 1., .85), fill((length((q - vec2(-.17, .56)) * vec2(1.5, 1.)) - .08) * s) * .7);
}
vec3 picture(vec2 p) {
  vec3 c = mix(vec3(.13, .2, .27), vec3(.24, .34, .4), smoothstep(1.2, 0., length(p - vec2(-.5, .4))));
  c = mix(c, mix(vec3(.62, .1, .1), vec3(.42, .05, .07), smoothstep(-.3, -1., p.y)), fill(p.y + .3));
  vec3 green = vec3(.72, .75, .1), gold = vec3(.98, .68, .1);
  if (on < .5) {
    c = pear(c, p, vec2(-.78, -.42), .74, .05, green);
    c = pear(c, p, vec2(-.36, -.62), .5, .16, gold);
    c = pear(c, p, vec2(.36, -.42), .74, .05, green);
    return pear(c, p, vec2(.8, -.62), .5, .16, gold);
  }
  c = pear(c, p, vec2(-.12, -.42), .74, .05, green);
  c = pear(c, p, vec2(.56, -.52), .56, -.2, gold);
  return pear(c, p, vec2(-.56, -.62), .5, .16, gold);
}
`,
  },
});
