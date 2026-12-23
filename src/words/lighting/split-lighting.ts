import { defineWord } from '../../dictionary/word';
import { bust } from '../../pictures/shapes';

export default defineWord({
  name: 'Split lighting',
  summary: 'Half the face lit, half black',
  meaning:
    'The lamp stands exactly to one side, so one half of the face is lit and the other half is dark, with the dividing line running down the nose.',
  ask: 'Use split lighting: one hard lamp about 90 degrees to the side, so half the face is lit and half is in shadow. Do not add fill to the dark half.',
  right: ['The dividing line runs down the middle', 'The dark half stays dark'],
  wrong: ['Only a thin bright edge (that is rim light)', 'Light wrapping past the nose onto both cheeks'],
  searches:
    'half face dark two sides good and evil split down middle side light side lighting duality villain album cover noir portrait',
  confusedWith: ['rim-light', 'low-key-lighting', 'two-color-lighting', 'underlighting', 'top-light'],
  order: 202,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
${bust}
float map(vec3 p) { return bust(p); }
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.25, 5.4), way = ray(p, from, vec3(0., 1.17, 0.), 6.4);
  float t = march(from, way, 12.);
  if (t < 0.) return mix(vec3(.86, .44, .05), vec3(.62, .26, .03), smoothstep(.2, 1.6, length(p)));
  vec3 at = from + way * t, n = normalAt(at), color = vec3(.8, .75, .68);
  vec3 light = normalize(mix(vec3(-.15, .35, 1.), vec3(-1., .12, .02), on));
  vec3 c = shine(n, way, light, color, 0., .6) * mix(.95, 1.35, on) * shadow(at + n * .012, light, .03);
  return c + color * vec3(.03, .02, .03) * occlusion(at, n);
}
`,
  },
});
