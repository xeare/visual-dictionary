import { defineWord } from '../../dictionary/word';
import { closeUp } from '../../pictures/close-up';

export default defineWord({
  name: 'Mycelium',
  summary: 'White threads branching through soil',
  meaning:
    'The hidden body of a fungus: a web of fine white threads that fan out through soil or rotten wood, splitting again and again as they spread. Mushrooms grow up from it.',
  ask: 'Add mycelium: fine, fuzzy white threads spreading from a few centers over dark soil, forking again and again into thinner strands that meet and join. Do not draw straight lines or an even net.',
  right: ['Threads fork and get thinner outward', 'They spread out from a few centers'],
  wrong: [
    'Green tufts (that is moss)',
    'Strings with one center and rings, like a spider web',
    'Cracks cut into the ground',
  ],
  searches:
    'fungus mushroom mold roots network threads infection spreading corruption creep web spores white rot last of us',
  confusedWith: ['moss', 'lightning-arc', 'ice-and-frost', 'marble-veining'],
  order: 241,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: closeUp(/* glsl */ `
// Nearness to a thread of one colony, 0 to 1.
float colony(vec2 p, float seed, float far) {
  p += .05 * vec2(noise(p * 8. + seed), noise(p * 8. + seed + 30.)) + .015 * vec2(noise(p * 30.), noise(p * 30. + 9.));
  float r = length(p), level = log2(max(r, .012) / .05), l = max(floor(level), 0.), t = clamp(level - l, 0., 1.);
  float a = (atan(p.y, p.x) / (2. * PI) + .5), n = 7. * exp2(l), best = 9.;
  for (int i = -1; i <= 1; i++) {
    float id = floor(a * n * 2.) + float(i), kid = mod(id, n * 2.), dad = floor(id * .5);
    float from = (dad + .5 + .55 * (hash(vec2(mod(dad, n), l + seed)) - .5)) / n;
    float to = (id + .5 + .55 * (hash(vec2(kid, l + 1. + seed)) - .5)) / (n * 2.);
    if (hash(vec2(kid, l + seed + 60.)) < .12 * l) continue;
    best = min(best, abs(a - mix(from, to, smoothstep(0., 1., t))) * r * 2. * PI);
  }
  float wide = .0125 / (1. + .32 * level);
  return (smoothstep(wide * 1.5, wide * .3, best) + .16 * smoothstep(.05, 0., best)) * smoothstep(far, far * .55, r + .25 * noise(p * 5. + seed));
}
float threads(vec2 p) {
  float c = max(colony(p - vec2(-.62, -.32), 3., 1.35), colony(p - vec2(.68, .42), 11., 1.1));
  return max(c, colony(p - vec2(.5, -.85), 23., .75));
}
float height(vec2 p) {
  float soil = .09 * fbm(p * 9.) + .012 * noise(p * 45.);
  return soil + on * .014 * threads(p);
}
Look look(vec2 p, float h, inout vec3 n) {
  vec3 soil = mix(vec3(.05, .026, .014), vec3(.13, .075, .04), fbm(p * 20.));
  soil = mix(soil, vec3(.24, .19, .15), smoothstep(.55, .75, fbm(p * 9.)) * .5);
  return Look(mix(soil, vec3(.88, .86, .78), on * clamp(threads(p) * 1.05, 0., 1.)), 0., .95);
}
`),
  },
});
