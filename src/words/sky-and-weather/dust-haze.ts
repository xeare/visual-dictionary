import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Dust haze',
  summary: 'Glowing specks in stale air',
  meaning:
    'Dust hangs in the air, softens everything far away and sparkles where a beam of light passes. It makes a place feel old, dry or abandoned.',
  ask: 'Add dust haze: a thin warm haze in the air, with tiny specks drifting slowly and only lighting up where sunlight passes through.',
  right: ['Specks shine only inside the light beam', 'They drift slowly in random directions'],
  wrong: ['Specks spread evenly everywhere, even in shadow', 'Particles all falling like snow'],
  searches:
    'dusty attic floating particles motes air sunbeam abandoned old desert sand haze barn library particles in light',
  confusedWith: ['god-rays', 'particles', 'volumetric-fog', 'fireflies', 'dust-layer', 'sandstorm'],
  order: 80,
  picture: {
    kind: 'painted',
    still: 2,
    glsl: /* glsl */ `
vec3 picture(vec2 p) {
  // An attic with one round window
  vec2 win = vec2(-.55, .46);
  float gable = p.y + abs(p.x + .1) * .62 - .98;
  vec3 c = vec3(.11, .062, .036) * (.75 + .4 * noise(vec2(p.x * 22., p.y * 1.5))) * mix(.55, 1., smoothstep(.0, .05, abs(fract(p.x * 4.5) - .5)));
  if (gable > 0.) c = vec3(.05, .03, .02) * (.7 + .5 * step(.5, fract(gable * 9.)));
  if (abs(gable) < .035) c = vec3(.075, .04, .022);
  if (p.y < -.55) c = vec3(.13, .075, .042) * (.75 + .4 * noise(vec2(p.x * 3. / (1.6 - p.y), p.y * 50.)));
  // A trunk, boxes and a covered chair
  float trunk = box(p - vec2(.62, -.5), vec2(.3, .17), .03);
  if (trunk < 0.) { c = vec3(.13, .055, .03) * (1. + .3 * noise(p * 20.)); if (abs(p.y + .42) < .012 || abs(abs(p.x - .62) - .2) < .018) c = vec3(.26, .19, .09); }
  float crate = min(box(p - vec2(1.05, -.42), vec2(.16, .24), .01), box((p - vec2(.6, -.24)) * turn(.08), vec2(.17, .09), .01));
  if (crate < 0.) c = vec3(.2, .12, .065) * (.85 + .3 * step(.1, abs(fract(p.y * 8.) - .5)));
  float glass = length(p - win) - .17;
  float bars = min(abs(p.x - win.x), abs(p.y - win.y));
  if (glass < .03) c = vec3(.07, .04, .025);
  if (glass < 0. && bars > .013) c = vec3(1.9, 1.6, 1.15);
  // Where the sunbeam goes
  vec2 way = normalize(vec2(.78, -.68)), q = p - win;
  float along = dot(q, way), across = dot(q, vec2(-way.y, way.x));
  float beam = smoothstep(.0, .06, along) * smoothstep(.02, -.03, abs(across) - .16 - along * .05);
  beam *= smoothstep(.004, .02, abs(across));
  float pool = smoothstep(.03, -.03, length((p - vec2(.87, -.78)) * vec2(.62, 1.7)) - .17);
  c += c * vec3(5.5, 4.2, 2.4) * pool;
  if (on < .5) return c;
  float drift = fbm(vec2(along * 2.2 - time * .06, across * 5. + time * .03));
  c += vec3(.95, .68, .36) * beam * (.16 + .5 * drift) * exp(-along * .35) * .8;
  c = mix(c, vec3(.3, .2, .12), .16);
  for (int i = 0; i < 3; i++) {
    float f = float(i), size = 13. - f * 3.6;
    vec2 g = p * size + vec2(time * (.12 + .05 * f), sin(time * .2 + f) * .5 + f * 4.) , cell = floor(g);
    float r = hash(cell + f * 9.);
    vec2 at = .5 + .32 * vec2(sin(time * (.4 + r) + r * 40.), cos(time * (.3 + r) + r * 70.));
    float d = length(fract(g) - at), speck = smoothstep(.045 + .06 * r, .01, d) * step(.35, r);
    c += vec3(1.6, 1.25, .75) * speck * beam * 1.2;
  }
  return c;
}
`,
  },
});
