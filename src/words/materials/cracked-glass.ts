import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Cracked glass',
  summary: 'Sharp lines spreading from one hit',
  meaning:
    'Glass that was struck but did not fall apart. Straight cracks shoot out from the point of impact, and shorter ones join them in rings like a spider web. Each piece bends the view slightly differently.',
  ask: 'Crack the glass: thin, sharp, bright lines radiating from one impact point, joined by broken rings that get sparser farther out, each shard slightly shifting what is behind it. Keep the pieces in place.',
  right: ['Cracks all start at one point', 'Each shard shifts the picture a little'],
  wrong: [
    'An even net of cracks everywhere (that is crackle glaze)',
    'Pieces flying apart (that is fracture)',
  ],
  searches:
    'broken phone screen shattered window smashed spider web bullet proof windshield crack shards damaged visor',
  confusedWith: ['crackle-glaze', 'fracture', 'surface-imperfections', 'frosted-glass', 'obsidian'],
  order: 113,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
const vec2 hit = vec2(.12, .34);
// Distance to the nearest crack, and a number for the shard.
vec2 cracks(vec2 p) {
  const float n = 15.;
  vec2 q = p - hit;
  float r = length(q), a = (atan(q.y, q.x) / (2. * PI) + .5) * n + .16 * (noise(vec2(r * 7., 3.)) - .5) * smoothstep(0., .4, r);
  float k = floor(a), best = 9., shard = k;
  for (int i = -1; i <= 1; i++) {
    float id = mod(k + float(i), n), at = k + float(i) + .5 + .6 * (hash(vec2(id, 1.)) - .5);
    float reach = .35 + 1.5 * hash(vec2(id, 8.));
    if (r < reach) best = min(best, abs(a - at) * r * 2. * PI / n + .006 * smoothstep(reach * .5, reach, r));
    if (i == 0) shard = a > at ? k + 1. : k;
  }
  shard = mod(shard, n);
  float chord = r * (1. + .1 * cos((a - shard) * 2. * PI / n * 3.));
  float ringAt = log(max(chord, .01) / .05) / .46 + .55 * hash(vec2(shard, 5.)), band = floor(ringAt);
  float near_ = min(fract(ringAt), 1. - fract(ringAt)) * r * .46;
  float line = fract(ringAt) < .5 ? band : band + 1.;
  if (hash(vec2(shard, line + 20.)) > .12 + r * .75) best = min(best, near_);
  return vec2(best, hash(vec2(shard, band)));
}
vec3 wallpaper(vec2 q) {
  vec3 c = mix(vec3(.98, .5, .2), vec3(.15, .12, .5), smoothstep(-.45, .8, q.y));
  c = mix(c, vec3(1., .88, .55), smoothstep(.165, .16, length(q - vec2(.08, -.05))));
  c = mix(c, vec3(.3, .1, .35), step(q.y, -.22 + .12 * sin(q.x * 5. + 1.)));
  c = mix(c, vec3(.1, .05, .2), step(q.y, -.42 + .08 * sin(q.x * 7. + 3.)));
  vec2 i = vec2(q.x, q.y + .68), cell = floor(i.x / .24 + .5) + vec2(0., 3.);
  vec3 icon = .5 + .4 * cos(cell.x * 2. + vec3(0., 2., 4.));
  return mix(c, icon, smoothstep(.004, -.004, box(vec2(i.x - .24 * floor(i.x / .24 + .5), i.y), vec2(.078), .025)) * step(abs(i.x), .36));
}
vec3 picture(vec2 p) {
  vec2 q = p * turn(-.13);
  vec3 desk = vec3(.45, .3, .19) * (.8 + .4 * noise(vec2(p.x * 3., p.y * 45.)));
  desk *= mix(.4, 1., smoothstep(-.05, .16, box(q - vec2(.05, -.05), vec2(.5, .92), .1)));
  float phone = box(q, vec2(.5, .92), .1), screen = box(q, vec2(.455, .875), .07);
  vec2 k = on > .5 ? cracks(q) : vec2(9., .5);
  vec3 c = wallpaper(q + on * .035 * vec2(k.y - .5, fract(k.y * 7.) - .5)) * (1. + on * .5 * (k.y - .5));
  c += .1 * smoothstep(.004, -.004, abs(q.x + q.y * .35 - .1) - .13);
  float near_ = smoothstep(.09, .0, length(q - hit));
  c = mix(c, vec3(.02), .6 * smoothstep(.011, .004, k.x));
  c = mix(c, vec3(.96, .98, 1.), smoothstep(.006, .002, k.x) + .55 * on * near_);
  c = mix(c, vec3(.02), smoothstep(-.004, .004, screen));
  return mix(c, desk, smoothstep(-.004, .004, phone));
}
`,
  },
});
