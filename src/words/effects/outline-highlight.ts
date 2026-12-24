import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Outline highlight',
  summary: 'Bright line around one object',
  meaning:
    'A thin bright line hugs the outside of one object to say "you can use this" or "this is your target". Everything else stays plain, so your eye goes straight to it.',
  ask: 'Add an outline highlight: a thin, bright, even line around only the object the player can use right now. Remove it when they turn away, and never outline everything at once.',
  right: ['One even line all the way around', 'Only one object has it', 'The object itself looks unchanged'],
  wrong: [
    'Everything outlined like a drawing (that is line art)',
    'A soft cloud of light (that is an aura)',
    'Light on one edge only (that is rim light)',
  ],
  searches:
    'selected selection border glow around item pick up loot interact usable hover target lock chest highlight which object can i use',
  confusedWith: ['line-art', 'rim-light', 'aura', 'x-ray-silhouette', 'button-states', 'marquee-selection'],
  order: 145,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 inChest(vec3 p) { vec3 q = p - vec3(.02, 0., .3); q.xz *= turn(-.32); return q; }
float chest(vec3 p) {
  vec3 q = inChest(p);
  float low = box(q - vec3(0., .25, 0.), vec3(.5, .25, .33), .03);
  float lid = max(length(vec2(q.z, (q.y - .5) * 1.15)) - .33, abs(q.x) - .5) * .85;
  lid = max(lid, .52 - q.y);
  float bands = max(max(length(vec2(q.z, (q.y - .5) * 1.15)) - .355, .5 - q.y) * .85, abs(abs(q.x) - .3) - .05);
  bands = min(bands, box(vec3(abs(q.x) - .3, q.y - .25, q.z), vec3(.05, .25, .352), .01));
  return min(min(low, lid), min(bands, box(q - vec3(0., .5, .35), vec3(.075, .1, .04), .015)));
}
float barrel(vec3 p) { vec3 q = p - vec3(-1.2, 0., -.25); return cylinder(q - vec3(0., .5, 0.), .3 + .1 * (1. - pow(abs(q.y - .5) / .5, 2.)), .48) * .8 - .015; }
float crate(vec3 p) { vec3 q = p - vec3(1.2, 0., -.2); q.xz *= turn(.4); return box(q - vec3(0., .4, 0.), vec3(.4), .02); }
float map(vec3 p) { return min(min(p.y, p.z + 1.25), min(chest(p), min(barrel(p), crate(p)))); }
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.75, 5.2), at0 = vec3(0., .46, 0.), way = ray(p, from, at0, 3.65), light = normalize(vec3(-.45, .8, .55));
  float t = march(from, way, 14.);
  vec3 at = from + way * t, n = normalAt(at), color = vec3(.09, .14, .13);
  float isChest = step(chest(at), .006);
  if (isChest > .5) {
    vec3 q = inChest(at);
    float metal = max(step(abs(abs(q.x) - .3), .056), step(abs(q.x), .08) * step(abs(q.y - .5), .105) * step(.33, q.z));
    color = mix(vec3(.27, .11, .04) * (.8 + .3 * step(.08, fract(q.y * 7.))), vec3(.5, .34, .1), metal);
  } else if (barrel(at) < .006) {
    color = abs(abs(at.y - .5) - .24) < .045 ? vec3(.12, .13, .15) : vec3(.24, .12, .05) * (.8 + .3 * step(.1, fract(atan(at.z + .25, at.x + 1.2) * 3.)));
  } else if (crate(at) < .006) {
    vec3 q = at - vec3(1.2, .4, -.2);
    q.xz *= turn(.4);
    vec2 face = abs(n.y) > .7 ? q.xz : vec2(abs(q.x) > .39 ? q.z : q.x, q.y);
    float frame = step(.29, max(abs(face.x), abs(face.y)));
    color = vec3(.3, .18, .07) * (frame > .5 ? 1.25 : .8 + .15 * step(.1, fract(face.x * 6.)));
  } else if (at.y < .01) {
    vec2 tile = abs(fract(at.xz * 1.3) - .5);
    color = vec3(.1, .15, .15) * (max(tile.x, tile.y) > .475 ? .6 : 1.);
  } else {
    vec2 b = at.xy * vec2(1.4, 2.8);
    b.x += .5 * mod(floor(b.y), 2.);
    vec2 in_ = abs(fract(b) - .5);
    color = vec3(.07, .12, .12) * (in_.x > .475 || in_.y > .45 ? .6 : .9 + .25 * hash(floor(b)));
  }
  vec3 c = color * (1.15 * max(dot(n, light), 0.) * shadow(at + n * .01, light, .12) + .5 * occlusion(at, n));
  if (on < .5 || isChest > .5) return c;
  // How close this line of sight passes by the chest, measured on screen
  float near_ = 1e3, far_ = 3.;
  for (int i = zero; i < 70; i++) {
    float d = chest(from + way * far_);
    near_ = min(near_, d / far_);
    far_ += max(d * .8, .01);
    if (far_ > 7.5) break;
  }
  float edge = near_ * 3.65;
  c += vec3(1., .75, .15) * .22 * exp(-edge * 22.);
  return mix(c, vec3(1.7, 1.45, .5), smoothstep(.034, .028, edge));
}
`,
  },
});
