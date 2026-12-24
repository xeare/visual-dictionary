import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Iridescence',
  summary: 'Rainbow colors that shift with angle',
  meaning:
    "The color changes depending on the angle you look from, like a soap bubble, an oil slick or a beetle's shell.",
  ask: "Make it iridescent: shift the reflection's color through the rainbow as the viewing angle changes, strongest toward the edges.",
  right: ['Bands of color that move with the camera', 'Colors sit in the shine, not in the surface'],
  wrong: ['A fixed rainbow painted on', 'One flat tint'],
  searches:
    'rainbow soap bubble oil slick beetle pearl hologram holographic shifting colors pearlescent cd color changing',
  confusedWith: [
    'fresnel',
    'clear-coat',
    'chromatic-aberration',
    'dispersion',
    'metal-flakes',
    'opalescence',
    'heat-tint',
    'rainbow',
    'mother-of-pearl',
    'chitin',
    'holographic-foil',
  ],
  order: 80,
  picture: {
    kind: 'painted',
    still: 1.2,
    glsl: /* glsl */ `
vec3 room(vec3 way) {
  vec3 c = mix(vec3(.02, .03, .07), vec3(.07, .1, .2), way.y * .5 + .5);
  c += vec3(2.) * smoothstep(.02, -.02, box(vec2(atan(way.x, way.z) + .8, way.y - .45), vec2(.24, .24), .02));
  return c + vec3(.8) * smoothstep(.02, -.02, box(vec2(atan(way.x, way.z) - 2.2, way.y + .5), vec2(.14, .1), .02));
}
vec3 bubble(vec2 p, vec2 middle, float r, vec3 under) {
  vec2 q = (p - middle) / r;
  float d = dot(q, q);
  if (d > 1.) return under;
  float z = sqrt(1. - d), film = 1. - z;
  vec3 n = vec3(q, z);
  float thick = 5.5 * film + 1.5 * fbm(q * 2.2 + vec2(time * .15, q.y * 1.5)) - q.y * 1.1;
  vec3 colors = .5 + .5 * cos(2. * PI * (thick * .55 + vec3(0., .33, .67)));
  vec3 mirror = room(reflect(vec3(0., 0., -1.), n));
  float edge = .1 + .9 * pow(film, 1.6);
  vec3 plainEdge = vec3(.42, .5, .6) * edge * .8;
  return under * (1. - edge * .3) + mirror * .55 + mix(plainEdge, colors * (edge * 1.1 + .06), on);
}
vec3 picture(vec2 p) {
  vec3 c = mix(vec3(.03, .05, .11), vec3(.01, .012, .03), length(p) * .7);
  c = bubble(p, vec2(-.02, .02 + .02 * sin(time)), .74, c);
  c = bubble(p, vec2(.86, .56 + .02 * sin(time + 1.)), .24, c);
  return bubble(p, vec2(-.9, -.6 + .02 * sin(time + 2.)), .28, c);
}
`,
  },
});
