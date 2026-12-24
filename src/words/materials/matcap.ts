import { defineWord } from '../../dictionary/word';
import { bust } from '../../pictures/shapes';

export default defineWord({
  name: 'Matcap',
  summary: 'Shading borrowed from a painted ball',
  meaning:
    'Short for material capture. A picture of one shaded ball is used to color a whole object: each spot copies the color from the ball where it faces the same way. Lights are ignored, so it always looks the same.',
  ask: 'Use a matcap: color each point by looking up a painted sphere image using the direction the surface faces relative to the camera. Use no scene lights or shadows.',
  right: ["The object has exactly the ball's colors", 'Shading does not change as the view turns'],
  wrong: ['Cast shadows or light changing in the scene', 'Smooth gray with ordinary lighting'],
  searches:
    'zbrush sculpt clay material capture sphere shading fake lighting cheap wax red clay lit sphere preview toon',
  confusedWith: ['hemisphere-lighting', 'rim-light', 'cel-shading', 'environment-lighting', 'fresnel'],
  order: 35,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
${bust}
float map(vec3 p) { p.xz *= turn(-.4); return bust(p); }
vec3 painted(vec3 n) {
  vec3 c = mix(vec3(.16, .02, .2), vec3(.95, .26, .1), smoothstep(-.65, .6, dot(n, normalize(vec3(-.5, .6, .45)))));
  c = mix(c, vec3(1., .75, .3), smoothstep(.72, .96, dot(n, normalize(vec3(-.5, .62, .6)))));
  c = mix(c, vec3(.1, .75, .85), smoothstep(.45, .9, dot(n, normalize(vec3(.85, -.25, .1)))));
  return mix(c, vec3(1., .97, .85), smoothstep(.975, .988, dot(n, normalize(vec3(-.42, .55, .72)))));
}
vec3 plain(vec3 n) { return vec3(.34) * (.35 + .9 * max(dot(n, normalize(vec3(-.4, .8, .5))), 0.)); }
vec3 picture(vec2 p) {
  vec3 back = mix(vec3(.2, .22, .2), vec3(.34, .37, .33), smoothstep(-1., 1., p.y));
  vec2 b = (p - vec2(-.86, .02)) / .36;
  if (dot(b, b) < 1.) { vec3 n = vec3(b, sqrt(1. - dot(b, b))); return mix(plain(n), painted(n), on); }
  // An arrow from the ball to the statue
  vec2 a = p - vec2(-.33, .02);
  float arrow = min(box(a, vec2(.09, .014), .0), max(abs(a.y) + (a.x - .13), .06 - a.x));
  if (arrow < 0.) return vec3(.9);
  vec3 from = vec3(0., 1.05, 6.), way = ray(p - vec2(.55, 0.), from, vec3(0., .88, 0.), 5.7);
  float t = march(from, way, 12.);
  if (t < 0.) return back;
  vec3 n = normalAt(from + way * t);
  return mix(plain(n), painted(n), on);
}
`,
  },
});
