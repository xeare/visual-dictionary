import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Embers',
  summary: 'Glowing specks drift up from fire',
  meaning:
    'Tiny burning bits float up from a fire, sway in the warm air, turn from yellow to dark red and go out. They make the air around a fire feel hot and alive.',
  ask: 'Add embers above the fire: small glowing specks that rise slowly, sway from side to side, dim from yellow to red and go out, not sparks shooting out in straight lines.',
  right: [
    'They sway while they rise',
    'They shrink and redden before going out',
    'Different sizes and speeds',
  ],
  wrong: [
    'Bits bursting out all at once (that is a particle burst)',
    'Air above the fire that looks empty and cold',
  ],
  searches:
    'floating sparks orange dots campfire bonfire ash glowing specks drifting up fireflies lava forge burning air cozy hell volcano',
  confusedWith: ['particles', 'smoke-and-fire', 'charring'],
  order: 23,
  picture: {
    kind: 'painted',
    still: 1.4,
    frames: [0.6, 1, 1.4, 1.8, 2.2],
    glsl: /* glsl */ `
vec3 picture(vec2 p) {
  vec3 c = mix(vec3(.16, .022, .035), vec3(.028, .008, .035), smoothstep(-.8, .8, p.y));
  // A wide bed of fire along the bottom
  float up = p.y + 1.;
  vec2 q = vec2(p.x * 3.4, up * 1.25 - time * 1.4);
  float lick = fbm(q + vec2(fbm(q * 1.1 + 4.) * 1.1, 0.)) + .07 * sin(p.x * 9. + 1.) * sin(p.x * 3.7);
  float heat = lick * 2.1 - .12 - up * 1.75;
  c += vec3(.5, .09, .015) * exp(-up * 1.9);
  c = mix(c, vec3(.75, .09, .01), smoothstep(.12, .3, heat));
  c = mix(c, vec3(1.1, .36, .03), smoothstep(.3, .52, heat));
  c = mix(c, vec3(1.3, .85, .25), smoothstep(.55, .85, heat));
  if (on < .5) return c;
  for (int i = 0; i < 44; i++) {
    float f = float(i), life = 2.6 + 2.2 * hash(vec2(f, 1.)), beat = time / life + hash(vec2(f, 2.)), part = fract(beat), n = floor(beat) + f;
    vec2 at = vec2((hash(vec2(n, 3.)) * 2. - 1.) * aspect, -.72 + part * (1.15 + .75 * hash(vec2(f, 4.))));
    at.x += .13 * sin(part * (7. + 6. * hash(vec2(f, 5.))) + f) * pow(part, .6);
    float size = (.019 + .026 * pow(hash(vec2(f, 6.)), 2.)) * (1. - .5 * part), d = length((p - at) * vec2(1., 1.15));
    float lit = smoothstep(1., .8, part) * smoothstep(0., .06, part);
    vec3 color = mix(vec3(1.4, .85, .25), vec3(1., .12, .02), smoothstep(.1, .85, part));
    c += color * .5 * exp(-d / size * .75) * lit;
    c = mix(c, color, smoothstep(size, size * .6, d) * lit);
  }
  return c;
}
`,
  },
});
