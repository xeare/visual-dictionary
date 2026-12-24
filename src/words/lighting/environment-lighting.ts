import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Environment lighting',
  summary: 'Lit by the whole surroundings',
  meaning:
    'The sky and landscape around an object light it from every side and show up in its reflections, so it looks like it belongs in that place.',
  ask: 'Use image-based environment lighting: light the scene with a panorama of its surroundings, for both soft light and reflections, matching the sky you see.',
  right: ['Shiny things reflect the actual surroundings', "Undersides pick up the ground's color"],
  wrong: ['Shiny objects reflecting plain gray', 'An object that looks pasted onto the background'],
  searches:
    'hdri hdr ibl image based lighting skybox sky light reflections ambient surroundings cubemap pasted on gray flat',
  confusedWith: ['global-illumination', 'metallic', 'mirror-reflections', 'matcap'],
  order: 120,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 outside(vec3 way, float blur) {
  // Sunset over dark hills
  vec3 sun = normalize(vec3(.62, .13, -.75));
  float y = way.y;
  vec3 sky = mix(vec3(1.35, .5, .16), vec3(.1, .16, .42), smoothstep(-.05 - blur * .5, .5 + blur * .5, y));
  sky += vec3(2.2, .9, .3) * pow(max(dot(way, sun), 0.), mix(9., 3., blur)) + vec3(9., 6., 3.) * smoothstep(.994 - blur * .3, .998, dot(way, sun)) * (1. - blur);
  float streaks = smoothstep(.45, .75, fbm(vec2(atan(way.x, -way.z) * 3., y * 17.))) * smoothstep(.02, .14, y) * smoothstep(.6, .3, y) * (1. - blur);
  sky = mix(sky, vec3(1.7, .55, .42), streaks * .55);
  float hill = .07 + .07 * sin(atan(way.x, way.z) * 5.) + .03 * sin(atan(way.x, way.z) * 13.);
  vec3 land = mix(vec3(.05, .035, .05), vec3(.12, .075, .04), smoothstep(0., -.6, y));
  return mix(sky, land, smoothstep(.01 + blur * .5, -.01 - blur * .5, y - hill * (1. - blur)));
}
float which;
float map(vec3 p) {
  float a = length(p - vec3(-.92, .82, 0.)) - .82, b = length(p - vec3(.92, .82, 0.)) - .82;
  which = step(b, a);
  return min(min(a, b), p.y);
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.35, 5.6), way = ray(p, from, vec3(0., .86, 0.), 3.6);
  float t = march(from, way, 12.);
  if (t < 0.) return outside(way, 0.);
  vec3 at = from + way * t, n = normalAt(at);
  float open = occlusion(at, n);
  map(at);
  if (at.y < .012) return mix(vec3(.12, .085, .06) * (.75 + .4 * noise(at.xz * 24.)) * mix(.35, 1.3, open), outside(way, 0.), smoothstep(8., 13., t));
  vec3 back = reflect(way, n);
  float edge = pow(1. - max(dot(n, -way), 0.), 5.);
  if (which < .5) return mix(vec3(.3) * (.75 + .25 * n.y) + .12 * edge, outside(back, 0.) * .92, on);
  vec3 light = normalize(vec3(.62, .13, -.75));
  vec3 fromAll = outside(n, .9) * .8 + vec3(1.1, .5, .2) * pow(max(dot(n, light) * .5 + .5, 0.), 3.);
  return vec3(.82) * mix(vec3(.38) * (.8 + .2 * n.y), fromAll * mix(.4, 1., open), on);
}
`,
  },
});
