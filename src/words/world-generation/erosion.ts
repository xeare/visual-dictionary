import { defineWord } from '../../dictionary/word';
import { overTerrain } from '../../pictures/terrain';

export default defineWord({
  name: 'Erosion',
  summary: 'Water carves gullies down the slopes',
  meaning:
    'Rain runs downhill, cuts branching channels into the mountain and drops the soil at the bottom. Simulating it is what turns smooth lumps into believable mountains.',
  ask: 'Add erosion to the terrain: simulate water carving branching gullies down the slopes and leaving soil in fans at the bottom, with sharp ridges between the channels.',
  right: ['Channels always run downhill and join up', 'Sharp ridges above, soft slopes below'],
  wrong: ['Smooth cones like piles of sand', 'Random bumps that ignore which way is down'],
  searches:
    'hydraulic erosion mountains look fake smooth lumps rivers gullies ravines realistic terrain weathering rain carved valleys',
  confusedWith: ['terracing', 'fractal-noise', 'heightmap'],
  order: 60,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: overTerrain(
      /* glsl */ `
float valley(float a, float k, float r, float wobble) { return abs(fract(a * k + wobble * (noise(vec2(a * 6., r * 5.)) - .5)) * 2. - 1.); }
float height(vec2 p) {
  vec2 q = p + vec2(.1, .15);
  float r = length(q * vec2(1., 1.12)), base = 1.12 * exp(-r * r * 1.55);
  if (on < .5) return base;
  float a = atan(q.y, q.x) / 6.2832 + .5 + .035 * sin(r * 5.) ;
  float far = 1. - smoothstep(1.15, 1.75, r), start = smoothstep(.04, .5, r);
  float big = valley(a, 9., r, .5), mid = valley(a, 27., r + 3., .8), small = valley(a, 63., r + 9., 1.);
  float cut = (1. - big) * .2 + (1. - mid) * .075 * smoothstep(.2, .6, r) + (1. - small) * .03 * smoothstep(.4, .8, r);
  return max(base + .05 * start * far - cut * start * far, 0.) ;
}
vec3 ground(vec2 p, float h, vec3 n) { vec3 c = mix(vec3(.34, .36, .2), vec3(.45, .34, .26), smoothstep(.08, .4, h)); return mix(c, vec3(.92, .95, 1.), smoothstep(.72, .84, h)); }
`,
      'vec3(.2, .36, .5)',
    ),
  },
});
