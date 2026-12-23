import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Gouache',
  summary: 'Flat, matte, opaque paint shapes',
  meaning:
    'Gouache is thick, chalky, matte paint. Light and shadow are separate flat patches laid on top of each other with visible brush edges, as in hand-painted backgrounds for classic Japanese animation.',
  ask: 'Use a gouache style: opaque, matte paint in flat overlapping patches, 3 to 5 clear tones per object, crisp but slightly dry brush edges, light over dark. No transparent washes, smooth gradients, gloss or outlines.',
  right: [
    'Three to five flat tones on each cloud, tree and hill',
    'Dry, slightly broken brush edges between tones',
    'Solid, chalky color with no paper showing through',
  ],
  wrong: [
    'See-through washes and bleeding edges (that is watercolor)',
    'Thick shiny ridges of paint (that is impasto)',
    'Smooth airbrushed gradients',
  ],
  searches:
    'ghibli background miyazaki totoro painted clouds anime scenery poster paint tempera matte opaque chalky flat brush landscape storybook illustration',
  confusedWith: ['watercolor', 'painterly', 'flat-vector', 'impasto'],
  order: 71,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
// Turns smooth light into a few flat patches of paint with dry edges
float tones(float t, vec2 p, float many) {
  float brush = noise(p * vec2(9., 15.)) * .6 + noise(p * vec2(75., 24.)) * .28 + noise(p * vec2(26., 95.)) * .12;
  return mix(t, clamp((floor(t * many + (brush - .5) * 1.15) + .5) / many, 0., 1.), on);
}
vec3 pick(vec3 a, vec3 b, vec3 c, vec3 d, float t) {
  return t < .34 ? mix(a, b, t / .34) : t < .67 ? mix(b, c, (t - .34) / .33) : mix(c, d, (t - .67) / .33);
}
// Clumps of round puffs. Returns distance, and light from the upper left.
vec2 clump(vec2 p, vec2 mid, vec2 size, float seed) {
  vec2 found = vec2(9., 0.);
  float top = -9.;
  p += on * .02 * (vec2(noise(p * 17.), noise(p * 17. + 9.)) - .5) + .035 * (vec2(noise(p * 6. + seed), noise(p * 6. + 30.)) - .5);
  for (int i = 0; i < 16; i++) {
    vec2 r = vec2(hash(vec2(float(i), seed)), hash(vec2(seed, float(i) + 2.)));
    float x = r.x * 2. - 1., big = (.2 + .2 * r.y) * size.y * (1.15 - .5 * abs(x));
    vec2 at = mid + vec2(x * size.x, (r.y * 1.1 - .25) * size.y * (1. - x * x * .85));
    vec2 q = (p - at) / big;
    float d = length(q) - 1., high = 1. - dot(q, q);
    found.x = min(found.x, d * big);
    float z = sqrt(max(high, 0.)) * big + r.x * .05;
    if (high > 0. && z > top) {
      top = z;
      vec3 n = vec3(q, sqrt(high));
      found.y = clamp(.18 + .55 * dot(n, normalize(vec3(-.55, .75, .35))) + .5 * (p.y - mid.y) / size.y, 0., 1.);
    }
  }
  return found;
}
vec3 fill(vec3 c, vec3 color, float d) { return mix(c, color, smoothstep(.003, -.003, d)); }
vec3 leaves(float t) { return pick(vec3(.01, .06, .06), vec3(.025, .14, .07), vec3(.1, .3, .06), vec3(.36, .55, .1), t); }
vec3 picture(vec2 p) {
  float drift = .02 * sin(time * .4);
  vec3 c = mix(vec3(.4, .74, .84), vec3(.025, .2, .56), tones(smoothstep(-.35, 1.05, p.y), p * vec2(.25, 1.), 7.));
  // Summer clouds
  for (int i = 0; i < 3; i++) {
    vec2 mid = i == 0 ? vec2(.52, .2) : i == 1 ? vec2(-.95, .02) : vec2(-.55, .68), size = i == 0 ? vec2(.62, .72) : i == 1 ? vec2(.55, .34) : vec2(.24, .2);
    vec2 cloud = clump(p, mid + vec2(drift, 0.), size, 3. + float(i) * 7.);
    float t = tones(cloud.y, p + float(i), 4.);
    c = fill(c, pick(vec3(.2, .36, .58), vec3(.43, .58, .74), vec3(.88, .82, .76), vec3(1.05, 1., .92), t), cloud.x);
  }
  // Mountains, then hills
  float far = p.y + .13 - .2 * noise(vec2(p.x * 2.3 + 4., 1.)) - .05 * noise(vec2(p.x * 9., 2.));
  c = fill(c, mix(vec3(.06, .22, .4), vec3(.2, .44, .54), tones(noise(p * vec2(5., 3.) + p.y * 2.), p, 3.)), far);
  float mid = p.y + .27 - .09 * sin(p.x * 2.4 + 2.2) - .025 * noise(vec2(p.x * 22., 3.));
  c = fill(c, leaves(tones(.3 + .5 * noise(p * vec2(4., 8.)) + .8 * (p.y + .3), p, 4.)), mid);
  float slope = p.y + .43 + .1 * sin(p.x * 1.7 + .4);
  float lit = .74 + .25 * noise(p * vec2(2., 7.)) + .35 * slope;
  // A soft tree shadow across the grass
  lit -= .55 * smoothstep(.06, -.06, length((p - vec2(-.5, -.66)) * vec2(.5, 2.2)) - .3 + .08 * noise(p * 8.));
  c = fill(c, leaves(tones(clamp(lit, 0., 1.), p, 4.)), slope);
  // A path up to a cottage
  vec2 q = p - vec2(.36, -.34);
  float bend = p.x - .37 - .22 * sin((p.y + .45) * 4.2) * smoothstep(-.4, -1., p.y);
  c = fill(c, pick(vec3(.3, .2, .16), vec3(.52, .36, .22), vec3(.78, .6, .38), vec3(.9, .74, .5), tones(.6 + .3 * noise(p * vec2(6., 20.)), p, 4.)), max(abs(bend) - .035 - .16 * smoothstep(-.4, -1.05, p.y), slope + .02));
  c = fill(c, pick(vec3(.42, .36, .42), vec3(.6, .5, .5), vec3(.92, .84, .68), vec3(1., .94, .8), tones(q.x < .07 ? .92 : .22, p, 4.)), box(q, vec2(.17, .1), 0.));
  float roof = max(abs(q.x) * .55 + (q.y - .26), .085 - q.y);
  c = fill(c, pick(vec3(.24, .04, .06), vec3(.4, .07, .06), vec3(.72, .16, .08), vec3(.92, .32, .14), tones(clamp(.75 - q.x * 1.6 + .2 * noise(p * vec2(12., 50.)), 0., 1.), p, 4.)), roof);
  c = fill(c, vec3(.1, .13, .2), min(box(q - vec2(-.08, .015), vec2(.028, .032), 0.), box(q - vec2(.02, -.035), vec2(.026, .065), 0.)));
  // The big tree in front
  float trunk = abs(p.x + .84 + .03 * sin(p.y * 5.)) - .055 - .06 * smoothstep(-.45, -.75, p.y);
  c = fill(c, pick(vec3(.04, .03, .05), vec3(.1, .06, .06), vec3(.28, .16, .09), vec3(.5, .32, .16), tones(clamp(.5 - (p.x + .84) * 6., 0., 1.), p, 4.)), max(max(trunk, p.y - .1), -p.y - .74));
  vec2 crown = clump(p, vec2(-.86, .08), vec2(.42, .46), 21.);
  c = fill(c, leaves(tones(crown.y, p + 4., 4.)), crown.x);
  if (on > .5) {
    // Flicks of grass and small flowers, one dab each
    for (int k = 0; k < 2; k++) {
      vec2 g = p * (k == 0 ? 17. : 24.) + float(k) * 7., id = floor(g), f = fract(g) - .5;
      vec2 r = vec2(hash(id), hash(id + 9.));
      if (p.y < -.52 && r.x > .45) {
        f -= (r - .5) * .5;
        f.x += f.y * (r.y - .5);
        c = fill(c, r.y > .82 ? vec3(1., .93, .75) : r.y > .68 ? vec3(.95, .42, .2) : leaves(r.y * 1.3), (r.y > .68 ? length(f) - .13 : max(abs(f.x) - .05 * (1. - f.y * 2.), abs(f.y) - .36)) / 17.);
      }
    }
    c *= .94 + .1 * noise(p * vec2(160., 50.));
  }
  return c * .97 + .008;
}
`,
  },
});
