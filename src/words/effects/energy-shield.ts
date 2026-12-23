import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Energy shield',
  summary: 'Glowing bubble you see through',
  meaning:
    'A see-through bubble protects a character: nearly clear in the middle, bright at the rim, with a glowing line where it touches the ground and other objects.',
  ask: 'Add an energy shield: a bubble about 10% visible in the middle, brighter toward its rim, with a glowing line wherever it cuts the ground or objects. Not an even tint.',
  right: ['Clear in the middle, bright at the rim', 'A bright ring where it meets the ground'],
  wrong: [
    'An evenly tinted ball that looks pasted on',
    'No line where it touches the floor',
    'A glow that hugs the body (that is an aura)',
  ],
  searches:
    'force field bubble barrier dome protect sphere halo overshield sci-fi magic ward intersection glow transparent ball invincible defense',
  confusedWith: ['fresnel', 'aura', 'soft-particles', 'hologram', 'portal'],
  order: 130,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      sky: [0x3a2f6b, 0xd98a6a],
      ambient: 0.75,
      sun: 1.5,
      ground: 0.62,
      effect: { glsl: bubble(0), depth: true },
    },
    look: { effect: { glsl: bubble(1), depth: true } },
    camera: { from: [1.4, 2.5, 8.2], at: [0.1, 1.02, 0], height: 3.05, width: 3.9 },
  },
});

/** A ball around the fighter, worked out from the same viewpoint the scene is drawn with. */
function bubble(good: 0 | 1) {
  return /* glsl */ `
vec3 effect(vec2 uv) {
  vec3 from = vec3(1.4, 2.5, 8.2), target = vec3(.1, 1.02, 0.), middle = vec3(.1, .72, .1);
  float radius = 1.62;
  vec3 ahead = normalize(target - from), right = normalize(cross(ahead, vec3(0., 1., 0.))), up = cross(right, ahead);
  float tall = max(3.05, 3.9 / aspect) / 2. / length(target - from);
  vec2 p = (uv * 2. - 1.) * vec2(aspect, 1.) * tall;
  vec3 way = normalize(ahead + right * p.x + up * p.y);
  float seen = distanceAt(uv) / dot(way, ahead);
  vec3 c = scene(uv), there = from + way * seen;
  float b = dot(middle - from, way), miss = length(from + way * b - middle);
  if (miss > radius) return screen(c);
  float half_ = sqrt(radius * radius - miss * miss);
  vec3 blue = vec3(.1, .65, 1.3);
  if (seen < b - half_) return screen(c);
#if ${good} == 0
  return screen(mix(c, blue * .75, .42));
#else
  float rim = pow(miss / radius, 7.);
  c = mix(c, blue, .08) + blue * rim * .95;
  if (seen > b + half_) c += blue * rim * .35;
  // Whatever lies close to the bubble's surface lights up.
  float touch = abs(length(there - middle) - radius);
  c += blue * .8 * exp(-touch * 9.);
  c = mix(c, vec3(.85, 1.2, 1.3), smoothstep(.065, .035, touch));
  c = mix(c, vec3(.7, 1.15, 1.3), smoothstep(.978, .99, miss / radius) * .85);
  return screen(c);
#endif
}`;
}
