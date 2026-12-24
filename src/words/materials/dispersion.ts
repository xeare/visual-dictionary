import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Dispersion',
  summary: 'Glass splits light into a rainbow',
  meaning:
    'Glass bends each color of light by a slightly different amount, so white light goes in and a rainbow comes out. It gives prisms their spectrum and cut diamonds their colored flashes, often called fire.',
  ask: 'Add dispersion to the glass: bend red least and violet most, so white light leaves as a rainbow fan and bright edges seen through it get colored fringes. Keep the colors in spectrum order.',
  right: ['Colors in rainbow order, red to violet', 'The fan widens with distance from the glass'],
  wrong: [
    'Colors in a random order',
    'Rainbow film on the surface that shifts with angle (that is iridescence)',
    'Color fringes over the whole picture (that is chromatic aberration)',
  ],
  searches:
    'prism rainbow pink floyd dark side of the moon diamond fire gem crystal spectrum split light refraction colors chandelier',
  confusedWith: [
    'iridescence',
    'chromatic-aberration',
    'transmission',
    'refraction',
    'rainbow',
    'faceted-gem',
  ],
  order: 114,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 spectrum(float t) {
  vec3 c = mix(vec3(1., .03, .02), vec3(1., .35, .0), smoothstep(0., .22, t));
  c = mix(c, vec3(1., .85, .02), smoothstep(.18, .38, t));
  c = mix(c, vec3(.05, .8, .12), smoothstep(.36, .54, t));
  c = mix(c, vec3(.02, .3, 1.), smoothstep(.54, .74, t));
  return mix(c, vec3(.4, .04, .85), smoothstep(.74, 1., t));
}
float line(vec2 p, vec2 a, vec2 b) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)); }
vec3 picture(vec2 p) {
  vec3 c = vec3(.012, .014, .03) + vec3(.02, .025, .05) * smoothstep(1.4, 0., length(p));
  vec2 q = p - vec2(0., -.06);
  // Distance to an upright triangle.
  float tri = max(abs(q.x) * .866 + q.y * .5, -q.y) - .36;
  vec2 enter = vec2(-.345, .06), leave = vec2(.33, .09);
  float inside = smoothstep(.006, -.006, tri);
  c += inside * (vec3(.05, .08, .12) + .16 * vec3(.5, .75, 1.) * smoothstep(-.16, 0., tri));
  // White light in from the left.
  float in_ = line(p, vec2(-3., -.72), enter);
  c += vec3(1.) * smoothstep(.034, .02, in_) + vec3(.25) * exp(-in_ * 16.);
  // Inside, and out to the right.
  float across = clamp((p.x - enter.x) / (leave.x - enter.x), 0., 1.);
  float far_ = max(p.x - leave.x, 0.);
  float wide = mix(.021, .021 + .05 * across + .34 * far_, on);
  float mid = p.x < leave.x ? mix(enter.y, leave.y, across) : leave.y - .42 * far_;
  float t = (mid - p.y) / wide * .5 + .5;
  float beam = smoothstep(-.06, .04, t) * smoothstep(1.06, .96, t) * step(enter.x, p.x);
  vec3 light = mix(vec3(1.), spectrum(clamp(t, 0., 1.)) * 1.15, on * smoothstep(.0, .5, p.x - enter.x));
  c = mix(c, light * (p.x < leave.x ? .75 : 1.), beam);
  c = mix(c, vec3(.75, .9, 1.), smoothstep(.014, .004, abs(tri)) * .9);
  return c;
}
`,
  },
});
