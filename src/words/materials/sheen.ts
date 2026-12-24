import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Sheen',
  summary: 'Soft glow on cloth edges',
  meaning:
    'Tiny fibers standing up on velvet, felt or peach skin catch light at the edges, so the outline of the cloth looks pale and soft.',
  ask: 'Add sheen to the cloth: a soft, pale glow where the surface turns away from the camera, as if tiny fibers catch the light.',
  right: ['Folds and edges look pale and dusty', 'The middle stays deep in color'],
  wrong: ['Hard shiny highlights on cloth', 'A bright neon edge (that is Fresnel)'],
  searches: 'velvet fabric cloth fuzzy peach fuzz felt soft material suede moss dusty edges cushion velour',
  confusedWith: [
    'fresnel',
    'roughness',
    'subsurface-scattering',
    'fur',
    'fabric-weave',
    'quilting',
    'sequins',
  ],
  order: 70,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.6, .42, .3);
float shape(vec3 p) {
  // A cushion with a button
  vec3 q = p - vec3(0., .72, 0.);
  q.xy *= turn(.12);
  q.yz *= turn(.32);
  float edge = max(abs(q.x), abs(q.y));
  float thick = .42 * sqrt(max(0., 1. - pow(edge / .86, 4.))) * (1. - .28 * exp(-dot(q.xy, q.xy) * 26.));
  thick += .012 * sin(atan(q.y, q.x) * 13.) * exp(-dot(q.xy, q.xy) * 9.);
  return max(box(q, vec3(.86, .74, .5), .14), abs(q.z) - thick) * .62;
}
Material material(vec3 p, inout vec3 n) {
  float facing = max(dot(n, normalize(vec3(0., 1.45, 5.2) - p)), 0.);
  float fibers = .8 + .4 * noise(p * 70.);
  return Material(vec3(.2, .012, .07), 0., 1., vec3(1., .42, .62) * pow(1. - facing, 1.7) * .95 * fibers * on, 0., 0.);
}
`),
  },
});
