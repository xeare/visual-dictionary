import { defineWord } from '../../dictionary/word';
import { bust } from '../../pictures/shapes';

export default defineWord({
  name: 'Underlighting',
  summary: 'Light aimed up from below',
  meaning:
    'A main light aimed upward from below the subject, like a flashlight under a chin. Because it reverses natural overhead light, undersides glow brightly while tops fall into shadow and shadows loom upward, giving an eerie or threatening mood.',
  ask: 'Use underlighting: place the main light below the subject aimed 45 to 70 degrees upward so undersides glow and shadows climb behind it, without a stronger overhead light canceling the effect.',
  right: [
    'Undersides of chin, brow and ledges glow while tops stay dark',
    'Cast shadows stretch upward onto walls or ceilings behind it',
  ],
  wrong: [
    'Bright light only on the outer edge (that is rim light)',
    'An overhead light washing out the dark top and upward shadows',
  ],
  searches:
    'uplighting uplight monster lighting horror flashlight under chin campfire spooky eerie villain ominous floor grate upward shadows dramatic scary low light',
  confusedWith: ['rim-light', 'spot-light', 'silhouette', 'top-light', 'split-lighting'],
  order: 215,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
${bust}
float pedestal(vec3 p) {
  float base = box(p - vec3(0., .11, -.05), vec3(.44, .13, .25), .025);
  float trim = box(p - vec3(0., .22, -.05), vec3(.48, .035, .28), .015);
  return min(base, trim);
}
float statue(vec3 p) {
  vec3 b = p - vec3(0., .19, 0.);
  b.xz *= turn(-.1);
  return blend(bust(b), pedestal(p), .025);
}
float map(vec3 p) {
  return min(statue(p), min(p.y, p.z + .58));
}
float pointShadow(vec3 p, vec3 dir, float maxT, float soft) {
  float seen = 1., t = .035;
  for (int i = zero; i < 40; i++) {
    if (t >= maxT - .04) break;
    float d = map(p + dir * t);
    seen = min(seen, .5 + .5 * d / (soft * t));
    if (seen < 0.) break;
    t += clamp(d, .02, .22);
  }
  seen = clamp(seen, 0., 1.);
  return seen * seen * (3. - 2. * seen);
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.35, 4.7), way = ray(p, from, vec3(0., 1.35, 0.), 3.05);
  float t = march(from, way, 18.);
  if (t < 0.) return vec3(.015, .032, .055);
  vec3 at = from + way * t, n = normalAt(at);
  float open = occlusion(at, n);

  bool isFloor = at.y < .01;
  bool isWall = !isFloor && at.z < -.56;
  bool isPed = !isFloor && !isWall && at.y < .235;

  // Moody dark teal-indigo stone chamber with sculpted limestone bust
  vec3 color;
  float rough;
  if (isFloor) {
    float grain = .92 + .16 * noise(at.xz * 7.);
    color = vec3(.08, .14, .2) * grain;
    rough = .46;
  } else if (isWall) {
    float blocks = .93 + .11 * smoothstep(.03, .08, abs(fract(at.y * 1.45) - .5));
    float grain = .92 + .16 * fbm(at.xy * 2.4);
    color = vec3(.1, .19, .27) * blocks * grain;
    rough = .82;
  } else if (isPed) {
    color = vec3(.16, .22, .28) * (.94 + .12 * noise(at * 8.));
    rough = .62;
  } else {
    color = vec3(.64, .58, .52) * (.96 + .08 * noise(at * 9.));
    rough = .58;
  }

  // Only one thing changes: the lamp moves from overhead (without) to low below (with)
  vec3 lamp = mix(vec3(.12, 2.66, .86), vec3(.12, .18, .86), on);
  vec3 diff = lamp - at;
  float dist = length(diff);
  vec3 to = diff / dist;

  // Cool teal-indigo chamber ambient so dark tops keep readable form
  vec3 amb = color * mix(vec3(.03, .06, .105), vec3(.055, .1, .16), .5 + .5 * n.y) * mix(.4, 1., open);

  // Same warm amber-gold lamp in both views, tuned to preserve sculpted detail
  float falloff = 2.35 / (dist * dist + 1.5);
  float sh = pointShadow(at + n * .022, to, dist, .042);
  vec3 direct = shine(n, way, to, color, 0., rough) * vec3(2.15, 1.28, .55) * falloff * sh;
  return amb + direct;
}
`,
  },
});
