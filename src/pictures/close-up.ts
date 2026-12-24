/**
 * A bumpy surface filling the picture, seen straight on and lit from the upper left, for words about
 * relief: threads, bricks, cracks. For a surface on an object, use material-ball.ts instead.
 *
 * `glsl` must define `float height(vec2 p)`, how far the surface sticks out in the same units as p
 * (0 to about .15), and `Look look(vec2 p, float h, inout vec3 n)`, what it is made of there. Bumps
 * too fine for `height`, which is called about 25 times a pixel, can be added to n.
 */
export const closeUp = (glsl: string) => /* glsl */ `
struct Look { vec3 color; float metal, rough; };
${glsl}
vec3 picture(vec2 p) {
  const vec2 e = vec2(.003, 0.);
  float h = height(p);
  vec3 n = normalize(vec3(height(p - e) - height(p + e), height(p - e.yx) - height(p + e.yx), 2. * e.x));
  vec3 light = normalize(vec3(-.55, .6, .62)), way = normalize(vec3(p * .3, -1.));
  float seen = 1., shut = 0.;
  for (int i = zero; i < 14; i++) {
    float t = .008 + .014 * float(i);
    seen = min(seen, 1. - smoothstep(.0, .014, height(p + light.xy * t) - h - light.z * t));
  }
  for (int i = zero; i < 7; i++) {
    float a = float(i) * 2.4, r = .015 + .009 * float(i);
    shut += clamp((height(p + r * vec2(cos(a), sin(a))) - h) / r, 0., 1.5);
  }
  float open = 1. / (1. + shut * .3);
  Look l = look(p, h, n);
  vec3 back = reflect(way, n), f = mix(vec3(.04), l.color, l.metal);
  f += (max(vec3(1. - l.rough), f) - f) * pow(1. - max(dot(n, -way), 0.), 5.);
  vec3 c = shine(n, way, light, l.color, l.metal, l.rough) * vec3(1.12, 1.06, .98) * seen;
  c += l.color * (1. - l.metal) * vec3(.36, .39, .44) * open;
  return c + studio(back, l.rough) * f * mix(.25, 1., open);
}
`;
