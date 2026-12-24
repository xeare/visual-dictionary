import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Pattern break',
  summary: 'One odd one out',
  meaning:
    'Many matching things in a regular pattern, and one that is different: another color, direction or shape. The eye jumps to it at once. The more even the rest are, the stronger it works.',
  ask: 'Use a pattern break: repeat matching elements in an even arrangement, then make exactly one clearly different in direction, color or shape, where the player should look. Keep all the others the same.',
  right: ['You see the odd one instantly', 'Exactly one thing breaks the pattern'],
  wrong: ['Several different ones, so none stands out', 'A difference so small you must search for it'],
  searches:
    'odd one out different stands out unique among many repetition rhythm repeating crowd individual rebel secret door hint anomaly',
  confusedWith: ['accent-color', 'visual-hierarchy', 'tiling', 'poisson-disk-scattering'],
  order: 56,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float fill(float d) { return smoothstep(.006, -.006, d); }
vec3 picture(vec2 p) {
  vec3 c = mix(vec3(.25, .62, .78), vec3(.4, .76, .86), p.y * .5 + .5);
  const float gap = .43;
  vec2 cell = floor(p / gap + .5), q = p - cell * gap;
  float odd = on * step(length(cell - vec2(1., 0.)), .1);
  if (odd > .5) q.x = -q.x;
  q /= .165;
  // A rubber duck facing right.
  float ripple = abs(length(vec2(q.x * .8, (q.y + .62) * 2.4)) - .95) - .05;
  c = mix(c, vec3(.75, .92, .96), fill(ripple * .16) * .8);
  float body = blend(length(vec2(q.x * .72, q.y + .28)) - .52, length(q - vec2(-.62, .02)) - .16, .4);
  float head = length(q - vec2(.36, .42)) - .37;
  float beak = max(length(vec2((q.x - .74) * .8, (q.y - .34) * 1.5)) - .2, .62 - q.x);
  vec3 coat = mix(vec3(1., .74, .06), vec3(.88, .07, .1), odd);
  c = mix(c, vec3(1., .33, .02), fill(beak * .165));
  c = mix(c, coat, fill(min(body, head) * .165));
  c = mix(c, coat * .72, fill((length(vec2((q.x + .12) * .8, (q.y + .25) * 1.4)) - .24) * .165));
  return mix(c, vec3(.02), fill((length(q - vec2(.47, .5)) - .065) * .165));
}
`,
  },
});
