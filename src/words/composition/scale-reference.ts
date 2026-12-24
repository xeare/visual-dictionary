import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Scale reference',
  summary: 'Tiny people show how huge',
  meaning:
    'Size only makes sense next to something familiar. A person, a door, a car or a flock of birds tells you at once whether something is a toy or a mountain.',
  ask: 'Add a scale reference: place familiar things such as people, doors, railings and birds next to the large object, at their true size.',
  right: ['You can tell the size at a glance', 'Familiar things sit right beside it'],
  wrong: ['A giant that looks like a toy', 'Doors or people at the wrong size'],
  searches:
    'big huge giant statue looks small toy size massive epic colossal person for scale banana shadow of the colossus',
  confusedWith: [
    'leading-lines',
    'aerial-perspective',
    'negative-space',
    'visual-hierarchy',
    'fill-the-frame',
    'landmark',
    'vantage-point',
  ],
  order: 50,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 picture(vec2 p) {
  vec3 c = mix(vec3(.82, .72, .6), vec3(.38, .55, .66), smoothstep(-.6, .9, p.y));
  c = mix(c, vec3(.68, .62, .58), step(p.y, -.42 + .16 * noise(vec2(p.x * 1.6 + 2., 1.))));
  // A stone head, half buried
  vec2 q = p - vec2(-.12, -.08);
  float head = box(q, vec2(.42 - .07 * q.y, .74), .24), light = clamp(.62 - q.x * .75 + q.y * .1, .2, 1.1);
  if (head < 0. && p.y > -.72) {
    c = vec3(.5, .42, .35) * light * (.82 + .3 * fbm(p * 6.));
    vec2 s = vec2(abs(q.x - .04), q.y);
    float brow = box(q - vec2(.04, .22), vec2(.34, .055), .04);
    float eye = box(s - vec2(.19, .12), vec2(.1, .05), .03);
    float nose = box(q - vec2(.04, -.02), vec2(.075 + .05 * smoothstep(.1, -.2, q.y), .22), .04);
    float mouth = box(q - vec2(.04, -.4), vec2(.17, .025), .02);
    c *= mix(.32, 1., smoothstep(-.02, .03, eye));
    c *= mix(1.3, 1., smoothstep(0., .02, brow));
    if (nose < 0.) c *= q.x < .06 ? 1.35 : .62;
    c *= mix(.3, 1., smoothstep(-.01, .03, mouth));
    c *= mix(.75, 1., smoothstep(.0, .03, abs(q.y - .48) + .02 * noise(q * 20.)));
  }
  float ground = p.y + .7 - .03 * sin(p.x * 3.);
  if (ground < 0.) c = vec3(.62, .46, .28) * (.8 + .3 * noise(vec2(p.x * 9., p.y * 40.))) * mix(.6, 1., smoothstep(-.0, -.12, ground + .02 * step(.42, abs(q.x)))) ;
  if (on > .5) {
    // Two people, a rope ladder and birds
    for (int i = 0; i < 3; i++) {
      float f = float(i);
      vec2 at = i == 2 ? vec2(-.2, .652) : vec2(.56 + .09 * f, -.72 - .02 * f), h = p - at;
      float d = min(length(h - vec2(0., .088)) - .0135, min(box(h - vec2(0., .05), vec2(.014, .025), .006), box(vec2(abs(h.x) - .008, h.y - .012), vec2(.005, .016), .0)));
      c = mix(c, i == 1 ? vec3(.6, .04, .03) : vec3(.03, .05, .12), smoothstep(.004, -.002, d));
      if (i < 2) c = mix(c, c * .55, smoothstep(.01, 0., box(h - vec2(.05, -.004), vec2(.05, .004), 0.)));
    }
    float ladder = min(abs(abs(p.x + .1) - .018) - .0025, max(abs(p.x + .1) - .018, abs(fract(p.y * 26.) - .5) / 26. - .0022));
    if (p.y < .64 && p.y > -.7) c = mix(c, vec3(.08, .04, .02), smoothstep(.003, 0., ladder));
    for (int i = 0; i < 7; i++) {
      vec2 h = p - vec2(.42 + .12 * float(i) - .04 * float(i % 2), .55 + .17 * hash(vec2(i, 3.)));
      c = mix(c, vec3(.05), smoothstep(.006, .0, abs(h.y - .5 * abs(h.x) + 6. * h.x * h.x) ) * step(abs(h.x), .034));
    }
  }
  return c;
}
`,
  },
});
