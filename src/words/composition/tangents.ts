import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Tangents',
  summary: 'Edges that awkwardly just touch',
  meaning:
    'A tangent is when the edges of two separate things just touch, so they seem stuck together and depth disappears: a moon balanced on a roof, a pole growing from a head. It is usually a mistake.',
  ask: 'Remove the tangents: where the edges of two objects just touch, either overlap them clearly or leave a clear gap. The "with" picture shows the problem, with each touching point circled.',
  right: ['Things clearly overlap or clearly have a gap', 'You can tell at once what is in front'],
  wrong: [
    'The moon seems to sit on the roof',
    'The horizon runs into the top of the head',
    'The subject touches the edge of the picture',
  ],
  searches:
    'edges touching kissing awkward overlap pole out of head lines line up flat confusing depth layout mistake touching border',
  confusedWith: ['depth-layering', 'figure-ground', 'clipping'],
  order: 26,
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
  vec3 c = mix(vec3(.2, .24, .5), vec3(.05, .07, .22), smoothstep(-.2, 1., p.y));
  vec2 moon = mix(vec2(.72, .44), vec2(.4, .64), on);
  c = mix(c, vec3(1., .93, .7), fill(length(p - moon) - .22));
  // Hills whose edge either passes behind the shoulders or meets the top of the head.
  float ridge = mix(-.27, -.005, on);
  c = mix(c, vec3(.1, .3, .36), fill(p.y - ridge - .025 * sin(p.x * 4. + 2.2)));
  float house = box(p - vec2(.4, -.22), vec2(.3, .36), .0), roof = max(abs(p.x - .4) * .75 + p.y - .42, .12 - p.y);
  c = mix(c, vec3(.5, .2, .24), fill(house));
  c = mix(c, vec3(.25, .08, .14), fill(roof));
  vec2 w = vec2(abs(p.x - .4) - .13, p.y + .1);
  c = mix(c, vec3(1., .75, .25), fill(box(w, vec2(.06, .08), .01)));
  // A lamp post, clear of the walker or growing out of the hat.
  float post = mix(-.95, -.4, on);
  float pole = box(p - vec2(post, .16), vec2(.016, .52), .0);
  if (on > .5) pole = max(pole, -.02 - p.y);
  c = mix(c, vec3(.03, .03, .08), fill(min(pole, box(p - vec2(post, .7), vec2(.07, .05), .02))));
  c = mix(c, vec3(1., .85, .45), fill(box(p - vec2(post, .69), vec2(.045, .035), .01)));
  c = mix(c, vec3(.03, .12, .13), fill(p.y + .56));
  c = mix(c, vec3(.95, .42, .2), fill(person(p, vec2(-.4, -.62), .6)));
  float marks = min(length(p - vec2(-.4, .0)), length(p - vec2(.4, .42)));
  return mix(c, vec3(1., .12, .2), on * smoothstep(.02, .012, abs(marks - .115)));
}
`,
  },
});
