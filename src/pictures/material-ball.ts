/**
 * An object on a colored studio floor, for words about what a surface is made of.
 *
 * `glsl` must define `vec3 backdrop` and `Material material(vec3 p, inout vec3 n)`. It may define
 * `float shape(vec3 p)`, the object, which rests on the floor at y 0 and is about 1.6 tall.
 */
export const onStudioFloor = (glsl: string) => /* glsl */ `
struct Material {
  vec3 color;
  float metal, rough;
  vec3 glow;   // light added on top
  float coat;  // a thin glossy layer over everything, 0 to 1
  float gloss; // strength of highlights and reflections, normally 1
};
${glsl.includes('float shape(') ? '' : 'float shape(vec3 p) { return length(p - vec3(0., .8, 0.)) - .8; }'}
${glsl}
float map(vec3 p) { return min(shape(p), p.y); }
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.45, 5.2), way = ray(p, from, vec3(0., .78, 0.), 4.6);
  vec3 light = normalize(vec3(-.55, .85, .6));
  float t = march(from, way, 30.);
  vec3 floorColor = backdrop;
  if (t < 0.) return floorColor * .95;
  vec3 at = from + way * t;
  if (at.y < shape(at)) {
    float seen = shadow(at, light, .22), open = occlusion(at, vec3(0., 1., 0.));
    float fade = smoothstep(2., 7., length(at.xz));
    return mix(floorColor * (.32 + .63 * seen) * mix(.35, 1., open), floorColor * .95, fade);
  }
  vec3 n = normalAt(at);
  vec3 flat_ = n;
  Material m = material(at, n);
  float seen = shadow(at + flat_ * .01, light, .12), open = occlusion(at, flat_);
  vec3 back = reflect(way, n);
  float nv = max(dot(n, -way), 0.);
  vec3 f0 = mix(vec3(.04), m.color, m.metal);
  vec3 f = f0 + (max(vec3(1. - m.rough), f0) - f0) * pow(1. - nv, 5.);
  vec3 surrounds = mix(studio(back, m.rough), floorColor * .6, smoothstep(.1 + m.rough * .4, -.25 - m.rough * .4, back.y));
  vec3 direct = shine(n, way, light, m.color, m.metal, mix(1., m.rough, step(.001, m.gloss)));
  vec3 c = direct * vec3(1.15, 1.1, 1.) * seen;
  c += m.color * (1. - m.metal) * mix(floorColor * .3, vec3(.42, .45, .5), n.y * .5 + .5) * open;
  c += surrounds * f * m.gloss * mix(.3, 1., open);
  if (m.coat > 0.) {
    vec3 shell = reflect(way, flat_);
    float edge = .1 + .9 * pow(1. - max(dot(flat_, -way), 0.), 5.);
    c = c * (1. - edge * m.coat) + studio(shell, .02) * edge * m.coat * 2.;
    c += vec3(5.) * m.coat * seen * smoothstep(.9965, .9985, dot(normalize(light - way), flat_));
  }
  return c + m.glow;
}
`;
