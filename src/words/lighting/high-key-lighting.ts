import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'High-key lighting',
  summary: 'Bright, cheerful, almost no shadows',
  meaning:
    'Light comes from so many sides that shadows nearly vanish and the background is close to white. It feels clean and cheerful. The name misleads: it means low contrast, not high.',
  ask: 'Use high-key lighting: a pale background and fill light almost as strong as the main light, so shadows are faint. Do not burn the whites out; keep their detail.',
  right: ['Hardly any dark areas', 'White objects still show their form'],
  wrong: [
    'Whites with no detail left',
    'Strong contrast (that is low-key lighting)',
    'A glow around bright things (that is bloom)',
  ],
  searches:
    'bright happy cheerful clean white background product photo advert commercial comedy airy no shadows soft low contrast app store',
  confusedWith: [
    'low-key-lighting',
    'fill-light',
    'bloom',
    'overexposure',
    'pastel-palette',
    'overcast-light',
  ],
  order: 214,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float duck(vec3 p) {
  float d = length((p - vec3(0., .5, 0.)) * vec3(.78, 1.05, 1.)) - .5;
  d = blend(d, capsule(p, vec3(-.45, .6, 0.), vec3(-.78, .95, 0.), .09), .3);
  d = blend(d, length(p - vec3(.36, 1.2, 0.)) - .37, .16);
  vec3 s = vec3(p.xy, abs(p.z));
  return blend(d, length((s - vec3(-.12, .6, .42)) * vec3(.75, 1.2, 1.6)) - .27, .04) * .8;
}
float beak(vec3 p) { return (length((p - vec3(.78, 1.13, 0.)) * vec3(.85, 2., 1.)) - .17) * .55; }
float balls(vec3 p) { return min(length(p - vec3(-1.12, .3, .45)) - .3, length(p - vec3(1.12, .24, .55)) - .24); }
float map(vec3 p) { return min(min(min(duck(p), beak(p)), balls(p)), p.y); }
vec3 picture(vec2 p) {
  vec3 from = vec3(1., 1.5, 5.8), way = ray(p, from, vec3(0., .76, 0.), 4.6), light = normalize(vec3(-.75, .62, .35));
  float t = march(from, way, 40.);
  vec3 backdrop = mix(vec3(.24, .25, .27), vec3(.84, .9, .93), on);
  if (t < 0.) return backdrop;
  vec3 at = from + way * t, n = normalAt(at);
  float open = occlusion(at, n);
  if (at.y < min(min(duck(at), beak(at)), balls(at))) {
    float seen = shadow(at, light, mix(.03, .5, on));
    vec3 c = backdrop * mix(.06 + 1.5 * seen, .86 + .14 * seen, on) * mix(mix(.4, .72, on), 1., open);
    return mix(c, backdrop, smoothstep(1.6, 5., length(at.xz)));
  }
  vec3 color = vec3(.98, .66, .04);
  if (beak(at) < .004) color = vec3(.95, .25, .03);
  else if (balls(at) < .004) color = at.x < 0. ? vec3(.95, .42, .5) : vec3(.3, .72, .8);
  else if (length(vec3(at.xy, abs(at.z)) - vec3(.53, 1.3, .3)) < .085) color = vec3(.03, .02, .03);
  float seen = shadow(at + n * .01, light, mix(.04, .5, on));
  vec3 key = shine(n, way, light, color, 0., .32) * seen;
  vec3 soft = color * (.85 + .15 * n.y) * mix(.7, 1., open);
  return mix(key * 1.05 + soft * .035, key * .22 + soft * .86 + .03, on);
}
`,
  },
});
