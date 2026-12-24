import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Banded agate',
  summary: 'Colored rings nested inside cut stone',
  meaning:
    'A stone that filled a hollow layer by layer. Sliced open, it shows wavy bands of color that follow the outer edge inward, one inside the other, often with a pocket of crystals in the middle.',
  ask: 'Make it banded agate: many thin, wavy layers of different widths and colors, nested one inside the other and echoing the outer edge, on a polished cut face with a rough outer rind.',
  right: ['Bands follow each other without ever crossing', 'Rough rind around a glossy cut face'],
  wrong: [
    'Perfect circles, like a target',
    'Brown stripes along a plank (that is wood grain)',
    'Forking lines (that is marble veining)',
  ],
  searches:
    'agate geode slice coaster crystal rings layers stone stripes colorful cut rock onyx malachite jasper concentric mineral',
  confusedWith: ['wood-grain', 'marble-veining', 'damascus-steel', 'geode'],
  order: 185,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.72, .3, .09);
vec3 local(vec3 p) { p.y -= .83; p.xz *= turn(.38); return p; }
float rim(vec2 q) { vec2 way = normalize(q + .0001); return .86 + .16 * (noise(way * 1.7 + 3.) - .5) + .05 * (noise(way * 5. + 9.) - .5); }
float shape(vec3 p) {
  vec3 q = local(p);
  vec2 w = vec2(length(q.xy * vec2(.9, 1.06)) - rim(q.xy), abs(q.z) - .17) + .04;
  return (min(max(w.x, w.y), 0.) + length(max(w, 0.)) - .04) * .8;
}
vec3 layer(float k) {
  float h = hash(vec2(k, 4.7));
  vec3 c = mix(vec3(.01, .05, .2), vec3(.03, .24, .5), smoothstep(.0, .4, h));
  return mix(c, vec3(.78, .88, .92), smoothstep(.5, .85, h));
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = local(p);
  float depth = length(q.xy * vec2(.9, 1.06)) / rim(q.xy);
  float wavy = depth + (.16 * (noise(q.xy * 3.2 + 2.) - .5) + .05 * (noise(q.xy * 9.) - .5)) * smoothstep(1., .75, depth);
  float v = wavy * 17., k = floor(v);
  vec3 bands = mix(layer(k - 1.), layer(k), smoothstep(0., .16, fract(v)));
  float pocket = smoothstep(.2, .17, wavy);
  vec3 crystal = vec3(.5, .62, .75) + .5 * step(.6, noise(q.xy * 34.));
  vec3 cut = mix(vec3(.06, .27, .48), mix(bands, crystal, pocket), on);
  float rind = smoothstep(.93, .955, depth + .02 * noise(q.xy * 20.));
  return Material(mix(cut, vec3(.2, .13, .09) * (.6 + .8 * noise(p * 16.)), rind), 0., mix(.25, .95, rind), vec3(0.), .6 * (1. - rind), 1.);
}
`),
  },
});
