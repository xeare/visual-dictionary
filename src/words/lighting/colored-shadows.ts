import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Colored shadows',
  summary: 'Shade turns blue or violet',
  meaning:
    'Outdoors, shade is lit by the blue sky, so it is not grey. Artists shift shadows toward blue or violet while sunlit areas stay warm, which looks fresh instead of dirty.',
  ask: 'Use colored shadows: shift all shaded areas toward cool blue-violet while lit areas stay warm. Do not make shade a darker, greyer version of the same color.',
  right: ['Shade has its own clear hue', 'Sunlit areas keep their warm color'],
  wrong: ['Grey or black shadows that look dirty', 'The whole picture tinted (that is color grading)'],
  searches:
    'purple shadows blue shadows cool shadows warm light hue shift tinted muddy dirty grey shadow painterly impressionist stylized anime background',
  confusedWith: ['color-grading', 'color-temperature', 'hemisphere-lighting', 'color-bleeding'],
  order: 85,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 tilted(vec3 p) { p -= vec3(-.35, 0., -.3); p.xy *= turn(.2); return p; }
float canopy(vec3 p) {
  vec3 q = tilted(p) - vec3(0., 1.25, 0.);
  float d = max(length(q) - 1.32, .62 - q.y);
  return max(d, -(length(q) - 1.28));
}
float pole(vec3 p) { vec3 q = tilted(p); return min(capsule(q, vec3(0., -.3, 0.), vec3(0., 2.6, 0.), .035), length(q - vec3(0., 2.62, 0.)) - .07); }
float ball(vec3 p) { return length(p - vec3(1.05, .3, .75)) - .3; }
float towel(vec3 p) { vec3 q = p - vec3(-.1, .015, .75); q.xz *= turn(-.25); return box(q, vec3(.62, .02, .34), .01); }
float map(vec3 p) { return min(min(min(canopy(p) * .7, pole(p)), min(ball(p), towel(p))), p.y); }
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 3.1, 7.), way = ray(p, from, vec3(.1, .82, .1), 4.2), light = normalize(vec3(-.42, .85, -.12));
  float t = march(from, way, 60.);
  vec3 at = from + way * t, n = normalAt(at), color = vec3(.93, .7, .36);
  if (at.y < min(min(canopy(at), pole(at)), min(ball(at), towel(at)))) {
    vec2 g = at.xz * vec2(1.2, 3.4);
    n = normalize(n + .16 * vec3(noise(g + vec2(.2, 0.)) - noise(g - vec2(.2, 0.)), 0., noise(g + vec2(0., .2)) - noise(g - vec2(0., .2))));
  } else if (canopy(at) < .004) {
    vec3 q = tilted(at);
    color = mod(floor(atan(q.z, q.x) / PI * 5. + .5), 2.) < .5 ? vec3(.9, .1, .07) : vec3(.95, .9, .8);
  } else if (ball(at) < .004) color = sin(atan(at.z - .75, at.x - 1.05) * 3. + 1.) > 0. ? vec3(.95, .9, .8) : vec3(.05, .55, .5);
  else if (towel(at) < .004) color = mod(floor(at.x * 7. + at.z * 1.8), 2.) < .5 ? vec3(.95, .9, .8) : vec3(.95, .42, .12);
  float seen = shadow(at + n * .015, light, .03) * smoothstep(0., .12, dot(n, light));
  vec3 dull = color * .3 * vec3(1., .97, .9);
  vec3 cool = mix(vec3(.17, .13, .62), color * vec3(.45, .4, 1.1), .45);
  cool *= luma(dull) / luma(cool) * 1.05;
  float open = mix(.75, 1., occlusion(at, n));
  return mix(mix(dull, cool, on) * open, color * vec3(1.02, .98, .88) * (.55 + .5 * max(dot(n, light), 0.)), seen);
}
`,
  },
});
