import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Rippled sand',
  summary: 'Small wavy ridges combed by wind',
  meaning:
    "Wind or shallow water pushes loose sand into rows of small, wavy ridges a hand's width apart. The ridges split and rejoin like a fingerprint. Low sunlight makes them stand out.",
  ask: 'Add sand ripples: long, thin, wavy ridges about 10 cm apart that fork and rejoin, gentle on the windward side and steep on the other. Do not make them straight or evenly spaced.',
  right: ['Ridges fork and rejoin', 'One side of each ridge is in shade'],
  wrong: [
    'Rings spreading on water (those are ripples)',
    'Straight, even lines like a plowed field',
    'Flat ground split into plates (that is cracked mud)',
  ],
  searches: 'desert dunes beach sand waves lines sahara wind pattern ground wavy ridges low tide mars seabed',
  confusedWith: ['ripples', 'cracked-mud', 'sandstorm', 'corrugated-metal'],
  order: 195,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float ridges(vec2 p) {
  float bend = 3.2 * noise(p * .75) + 1.5 * noise(p * 2.1 + 7.);
  float a = fract(p.y * 2.3 + p.x * .55 + bend);
  return a < .7 ? smoothstep(0., .7, a) : smoothstep(1., .7, a);
}
float dune(vec2 p) { return .5 * noise(p * .35 + 3.); }
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.5, 0.), way = ray(p, from, vec3(0., .72, -3.), 1.9), light = normalize(vec3(-.85, .42, -.25));
  float crest = .43 + .1 * sin(p.x * 1.5 + 1.) + .05 * sin(p.x * 3.7);
  vec3 sky = mix(vec3(.98, .72, .42), vec3(.16, .36, .62), smoothstep(.25, 1.1, p.y));
  if (p.y > crest) return sky;
  float far = min(from.y / max(-way.y + .02, .06), 26.);
  vec2 at = (from + way * far).xz, e = vec2(.02, 0.);
  float h = ridges(at), fade = on * smoothstep(17., 5., far);
  vec2 slope = vec2(ridges(at + e) - h, ridges(at + e.yx) - h) / e.x * .13 * fade;
  slope += vec2(dune(at + e) - dune(at), dune(at + e.yx) - dune(at)) / e.x * .9;
  vec3 n = normalize(vec3(-slope.x, 1., -slope.y));
  float lit = max(dot(n, light), 0.);
  vec3 sand = vec3(.82, .47, .2) * (.9 + .2 * noise(at * 90.)) * mix(1., .72 + .38 * h, fade);
  vec3 c = sand * (vec3(2., 1.65, 1.2) * lit + vec3(.17, .2, .34));
  return mix(c, sky * .95, smoothstep(9., 26., far) * .55);
}
`,
  },
});
