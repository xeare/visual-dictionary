import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Fill the frame',
  summary: 'Subject so close it takes over',
  meaning:
    'The subject takes up nearly the whole picture, and may even be cut off by the edges. There is nothing else to look at, so it feels intense and close, and small details become visible.',
  ask: 'Fill the frame: move in until the subject covers at least 80 percent of the picture, letting unimportant parts run off the edges but keeping the eyes in view. Leave almost no background.',
  right: ['Hardly any background left', 'Eyes and expression are large and clear'],
  wrong: ['A small subject lost in a big scene', 'Cutting off the eyes or the thing that matters'],
  searches:
    'close up closeup zoom in tight crop big face portrait boss intro intense detail too far away subject tiny intimate extreme',
  confusedWith: ['negative-space', 'focal-length', 'scale-reference'],
  order: 57,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float edge;
float fill(float d) { return smoothstep(edge, -edge, d); }
vec3 picture(vec2 p) {
  // The same scene from far away or right up close.
  float zoom = mix(.27, 1.12, on);
  edge = .006 / zoom;
  vec2 q = (p - mix(vec2(.1, -.32), vec2(0., .02), on)) / zoom;
  vec3 c = mix(vec3(1., .8, .45), vec3(.95, .45, .2), smoothstep(.2, 4.5, q.y));
  c = mix(c, vec3(1., .95, .75), fill(length(q - vec2(-3., 2.7)) - .75));
  c = mix(c, vec3(.55, .3, .12), fill(q.y - .35 - .12 * sin(q.x * .8)));
  float trunk = box(q - vec2(2.6, .9), vec2(.12, 1.), .02), crown = length(vec2((q.x - 2.6) * .42, (q.y - 2.) * 1.3)) - .6;
  c = mix(c, vec3(.2, .16, .05), fill(min(trunk, crown)));
  float body = box(q - vec2(.0, -1.25), vec2(.62, .9), .45);
  c = mix(c, vec3(.72, .36, .08), fill(body));
  // Mane, ears, face
  float a = atan(q.y, q.x), r = length(q);
  c = mix(c, vec3(.3, .09, .02), fill(r - 1.02 - .07 * sin(a * 17.)));
  c = mix(c, vec3(.5, .17, .03), fill(r - .86 - .06 * sin(a * 13. + 1.)));
  vec2 s = vec2(abs(q.x), q.y);
  c = mix(c, vec3(.8, .43, .1), fill(length(s - vec2(.5, .53)) - .2));
  c = mix(c, vec3(.35, .12, .05), fill(length(s - vec2(.5, .53)) - .11));
  c = mix(c, vec3(.93, .56, .15), fill(length(q * vec2(1.06, .95)) - .64));
  c = mix(c, vec3(1., .86, .6), fill(length(s - vec2(.14, -.3)) - .2));
  c = mix(c, vec3(1., .86, .6), fill(length(s - vec2(.26, .16)) - .15));
  c = mix(c, vec3(.45, .62, .05), fill(length(s - vec2(.25, .13)) - .105));
  c = mix(c, vec3(.02), fill(length((s - vec2(.24, .13)) * vec2(1.7, 1.)) - .085));
  c = mix(c, vec3(1.), fill(length(s - vec2(.265, .17)) - .025));
  c = mix(c, vec3(.2, .06, .04), fill(max(abs(q.x) * .8 - q.y * .75 - .24, q.y + .08)));
  c = mix(c, vec3(.2, .06, .04), fill(box(q - vec2(0., -.3), vec2(.014, .09), .01)));
  c = mix(c, vec3(.2, .06, .04), fill(max(abs(length(s - vec2(.12, -.36)) - .12) - .014, s.y + .37)));
  float spots = length(vec2(fract(s.x * 11.) - .5, fract(s.y * 13. + .5) - .5)) - .2;
  c = mix(c, vec3(.45, .2, .08), fill(max(spots * .09, max(length(s - vec2(.17, -.3)) - .1, .08 - s.x))));
  return c;
}
`,
  },
});
