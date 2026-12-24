import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Pixel shimmer',
  summary: 'Distant detail sparkles as you move',
  meaning:
    'Fine detail far away, such as grout lines or wires, breaks into dots that crawl and sparkle whenever the camera moves, because each pixel can catch only one tiny spot of it.',
  ask: 'Fix the pixel shimmer: turn on mipmaps and anisotropic filtering for textures, thicken or fade thin lines with distance, and add temporal anti-aliasing. The "with" picture shows the problem.',
  right: ['After the fix, distant lines fade out smoothly', 'A slow camera move causes no sparkle'],
  wrong: ['Crawling dots near the horizon', 'Stair steps on nearby edges only (that needs anti-aliasing)'],
  searches:
    'flickering far away crawling pixels sparkle aliasing distant texture noise mipmaps thin wires fence texture swimming specular',
  confusedWith: ['moire', 'anti-aliasing', 'jitter', 'z-fighting'],
  order: 80,
  picture: {
    kind: 'painted',
    still: 0.4,
    glsl: /* glsl */ `
float grout(vec2 q) { vec2 f = abs(fract(q * 2.4) - .5); return step(.455, max(f.x, f.y)); }
vec3 look(vec2 p) {
  vec3 from = vec3(0., .75, -time * .35), way = ray(p, from, from + vec3(.25, -.17, -1.), 1.3);
  if (way.y > -.004) return mix(vec3(.95, .72, .5), vec3(.3, .42, .62), smoothstep(0., .5, way.y));
  float t = -from.y / way.y;
  vec3 q = from + way * t;
  float line = grout(q.xz), haze = smoothstep(8., 60., t);
  vec2 id = floor(q.xz * 2.4 + .5);
  vec3 tile = vec3(.03, .16, .2) * (.8 + .5 * hash(id) * (1. - haze));
  return mix(mix(tile, vec3(.95, .9, .8), line), vec3(.95, .72, .5), smoothstep(30., 190., t));
}
vec3 sampled(vec2 p) {
  float pixel = 1. / 80.;
  vec2 cell = floor(p / pixel) * pixel;
  if (on > .5) return look(cell + pixel * .5);
  vec3 sum = vec3(0.);
  for (int i = 0; i < 64; i++) sum += look(cell + pixel * (vec2(i & 7, i >> 3) + .5) / 8.);
  return sum / 64.;
}
vec3 picture(vec2 p) {
  vec2 lens = p - vec2(-.42, .52);
  float r = length(lens);
  if (r < .4) return sampled(vec2(.25, .1) + lens * .34);
  if (r < .43) return vec3(1.);
  return sampled(p) * (1. - .4 * smoothstep(.5, .43, r));
}
`,
  },
});
