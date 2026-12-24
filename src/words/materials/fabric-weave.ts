import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Fabric weave',
  summary: 'Threads crossing over and under',
  meaning:
    'Cloth is made of two sets of threads that pass over and under each other. Up close you see each thread bulge where it comes to the top and dive where it goes beneath. Coarse cloth such as burlap shows it most.',
  ask: 'Show the fabric weave: two sets of round threads crossing at right angles, each passing over one and under the next, with shading where they dive. Keep the threads small and matte.',
  right: ['Each thread goes over, then under', 'Small dark gaps where threads meet'],
  wrong: [
    'A flat printed checkerboard',
    'Loops shaped like a V (that is a knitted look)',
    'Threads so big the cloth looks like a basket',
  ],
  searches:
    'cloth threads woven linen canvas burlap denim cotton textile warp weft close up macro basket flat looking clothes',
  confusedWith: [
    'knitted-look',
    'embroidery',
    'sheen',
    'tiling',
    'quilting',
    'chainmail',
    'denim',
    'lace',
    'wicker',
    'carbon-fiber',
  ],
  order: 72,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float bump(float x) { return sqrt(max(1. - x * x * 4.6, 0.)); }
// Height of the top thread, and 1 if it is one of the upright ones.
vec2 weave(vec2 u) {
  vec2 cell = floor(u), f = fract(u) - .5;
  float up = mod(cell.x + cell.y, 2.) * 2. - 1.;
  float a = bump(f.x) * .55 + up * .42 * cos(PI * f.y) - step(.46, abs(f.x)) * 2.;
  float b = bump(f.y) * .55 - up * .42 * cos(PI * f.x) - step(.46, abs(f.y)) * 2.;
  return a > b ? vec2(a, 1.) : vec2(b, 0.);
}
float fold(vec2 p) { return .5 + .5 * sin(p.x * 2.1 + p.y * 1.5 + .5 * sin(p.y * 1.7) + .6); }
vec3 picture(vec2 p) {
  vec2 q = p;
  q.x += .07 * fold(p);
  q *= turn(.42);
  vec2 u = q / .115, f = fract(u) - .5, step_ = vec2(.02, 0.);
  vec2 w = weave(u);
  vec2 slope = vec2(weave(u + step_).x - weave(u - step_).x, weave(u + step_.yx).x - weave(u - step_.yx).x) / .04;
  slope = clamp(slope, -3., 3.) * turn(-.42) * on;
  vec2 big = vec2(fold(p + vec2(.01, 0.)) - fold(p), fold(p + vec2(0., .01)) - fold(p)) / .01;
  vec3 n = normalize(vec3(-slope * .6 - big * .42, 1.)), light = normalize(vec3(-.55, .6, .75));
  float along = w.y > .5 ? u.y + f.x * 1.1 : u.x + f.y * 1.1;
  float twist = .82 + .26 * smoothstep(-.4, .6, sin(along * 19.));
  vec3 thread = (w.y > .5 ? vec3(.05, .16, .38) : vec3(.4, .55, .7)) * twist * mix(.12, 1., smoothstep(-.3, .7, w.x));
  vec3 cloth = mix(vec3(.17, .29, .47), thread, on);
  return cloth * (.22 + 1.15 * max(dot(n, light), 0.)) * mix(.75, 1.1, fold(p));
}
`,
  },
});
