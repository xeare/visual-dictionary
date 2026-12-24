/**
 * A square block of land seen from a corner, cut off at the sides like a model on a table. The GLSL
 * given must define `float height(vec2 p)`, about 0 to 1 for p from -1.5 to 1.5, and
 * `vec3 ground(vec2 p, float h, vec3 n)`, its color. `height` runs up to 200 times per pixel: keep it cheap.
 */
export const overTerrain = (glsl: string, backdrop: string) => /* glsl */ `
${glsl}
vec3 picture(vec2 p) {
  vec3 from = vec3(2.9, 2.75, 3.6), way = ray(p, from, vec3(0., .12, 0.), 2.75);
  vec3 a = (vec3(-1.5, -.3, -1.5) - from) / way, b = (vec3(1.5, 1.25, 1.5) - from) / way;
  vec3 first = min(a, b), last = max(a, b);
  float near = max(first.x, max(first.y, first.z)), far = min(last.x, min(last.y, last.z));
  vec3 c = ${backdrop} * (1.1 - .3 * length(p));
  if (near > far) return c;
  float t = near + .0005, before = t, d = 1.;
  for (int i = zero; i < 140; i++) {
    vec3 q = from + way * t;
    d = q.y - height(q.xz);
    if (d < .002 || t > far) break;
    before = t;
    t += max(d * .4, .004);
  }
  if (d >= .002 || t > far) return c;
  // Steep cliffs are overshot a little, so close in on the surface.
  for (int i = zero; i < 7; i++) {
    float middle = .5 * (before + t);
    vec3 m = from + way * middle;
    if (m.y < height(m.xz)) t = middle; else before = middle;
  }
  vec3 q = from + way * t;
  float side = max(abs(q.x), abs(q.z));
  if (side > 1.497 && d < -.004) {
    float deep = height(q.xz) - q.y;
    vec3 soil = mix(vec3(.3, .17, .09), vec3(.16, .1, .07), smoothstep(.04, .5, deep + .06 * noise(q.xz * 9.)));
    return soil * (abs(q.x) > abs(q.z) ? .75 : 1.1);
  }
  vec2 e = vec2(.006, 0.);
  float h = height(q.xz);
  vec3 n = normalize(vec3(h - height(q.xz + e), e.x, h - height(q.xz + e.yx)));
  vec3 light = normalize(vec3(-.75, .72, .42));
  float lit = 1., s = .03;
  for (int i = zero; i < 60; i++) {
    vec3 at = q + light * s;
    float gap = at.y - height(at.xz);
    lit = min(lit, .5 + 5. * gap / s);
    if (lit < 0. || at.y > 1.25) break;
    s += clamp(gap * .5, .008, .1);
  }
  return ground(q.xz, h, n) * (vec3(1.25, 1.12, .92) * max(dot(n, light), 0.) * clamp(lit, 0., 1.) + vec3(.24, .3, .4) * (.6 + .4 * n.y));
}
`;
