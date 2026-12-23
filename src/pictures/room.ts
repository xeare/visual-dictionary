/**
 * A room with two blocks in it, where light really bounces from surface to surface.
 *
 * `glsl` must define `vec3 wall(vec3 p, vec3 n)`, the color of a surface, and
 * `vec3 lamp(vec3 p, vec3 n, vec2 random)`, the light arriving straight from a source, which can
 * call `clear(from, way, far)` to see whether anything is in between. `bounces` is how many times
 * light may bounce, and `depth` is how many times it has. The room spans x -1.6 to 1.6, y 0 to 2.2 and z -2 to 4.
 */
export const inRoom = (glsl: string) => /* glsl */ `
void slab(vec3 from, vec3 way, vec3 middle, vec3 size, float angle, inout float t, inout vec3 n) {
  vec3 o = from - middle, d = way;
  o.xz *= turn(angle);
  d.xz *= turn(angle);
  vec3 m = 1. / d, near_ = -m * o - abs(m) * size, far_ = -m * o + abs(m) * size;
  float a = max(max(near_.x, near_.y), near_.z), b = min(min(far_.x, far_.y), far_.z);
  if (a > b || a < .001 || a > t) return;
  t = a;
  n = -sign(d) * step(near_.yzx, near_) * step(near_.zxy, near_);
  n.xz *= turn(-angle);
}
float hit(vec3 from, vec3 way, out vec3 n) {
  vec3 low = (vec3(-1.6, 0., -2.) - from) / way, high = (vec3(1.6, 2.2, 4.) - from) / way, far_ = max(low, high);
  float t = min(far_.x, min(far_.y, far_.z));
  n = -sign(way) * step(far_, far_.yzx) * step(far_, far_.zxy);
  slab(from, way, vec3(-.55, .62, -.9), vec3(.38, .62, .38), .35, t, n);
  slab(from, way, vec3(.62, .34, -.2), vec3(.34, .34, .34), -.4, t, n);
  return t;
}
float clear(vec3 from, vec3 way, float far) { vec3 n; return step(far, hit(from, way, n)); }
int depth;
${glsl}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.1, 3.9), way = ray(p, from, vec3(0., 1.06, 0.), 2.35), n;
  vec3 first = from + way * hit(from, way, n), firstN = n, sum = vec3(0.);
  const int paths = 48;
  for (int i = zero; i < paths; i++) {
    vec3 at = first, face = firstN, carried = vec3(1.);
    for (int j = 0; j <= bounces; j++) {
      depth = j;
      // Evenly spread over the paths, and shifted for every pixel so no pattern shows.
      vec2 r = fract(vec2(.7548777, .5698403) * (float(i) + 1.) * (1. + float(j)) + vec2(hash(vec3(p * 97., float(j))), hash(vec3(p * 71. + 9., float(j)))));
      carried *= wall(at, face);
      sum += carried * lamp(at + face * .002, face, r);
      // Leave in a random direction, likelier straight out.
      float a = r.x * 2. * PI, z = r.y * 2. - 1.;
      vec3 out_ = normalize(face + vec3(sqrt(1. - z * z) * vec2(cos(a), sin(a)), z) * .999), next;
      float t = hit(at + face * .002, out_, next);
      at += out_ * t;
      face = next;
    }
  }
  return sum / float(paths);
}
`;
