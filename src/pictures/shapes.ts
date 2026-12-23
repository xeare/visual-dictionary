/** GLSL distances to objects that more than one painted picture shows. All stand on the floor at y 0. */

/** A chess pawn, 1.3 tall. */
export const pawn = /* glsl */ `
float pawn(vec3 p) {
  float foot = cylinder(p - vec3(0., .07, 0.), .36, .04) - .035;
  float body = cone(p, .34, 1.5) + .0;
  body = max(body, p.y - .95);
  float collar = cylinder(p - vec3(0., .92, 0.), .19, .008) - .025;
  return blend(min(blend(foot, body, .16), collar), length(p - vec3(0., 1.1, 0.)) - .215, .05);
}
`;

/** Head and shoulders of a statue facing the camera, 1.75 tall. */
export const bust = /* glsl */ `
float bust(vec3 p) {
  vec3 q = p - vec3(0., 1.2, 0.);
  float d = length((q - vec3(0., .08, -.03)) * vec3(1.05, .92, .95)) - .43;
  d = blend(d, length((q - vec3(0., -.24, .1)) * vec3(1.1, 1., 1.)) - .24, .2);
  d = blend(d, capsule(q, vec3(0., .06, .4), vec3(0., -.1, .5), .035), .1);
  vec3 s = vec3(abs(q.x), q.yz);
  d = blend(d, capsule(s, vec3(.07, .13, .4), vec3(.27, .12, .31), .035), .08);
  d = max(d, -(length(s - vec3(.165, .02, .46)) - .075));
  d = min(d, length(s - vec3(.16, .02, .33)) - .07);
  d = blend(d, capsule(s, vec3(0., -.215, .345), vec3(.09, -.21, .31), .024), .035);
  d = blend(d, length((s - vec3(.43, -.02, -.04)) * vec3(1.7, 1., 1.)) - .1, .04);
  d = blend(d, capsule(p, vec3(0., .5, -.05), vec3(0., .95, -.03), .19), .12);
  return blend(d, box(p - vec3(0., .22, -.05), vec3(.78, .26, .3), .24), .22) * .85;
}
`;

/** Rounded studs spread evenly over a ball, from 0 between them to 1 on top. */
export const studs = /* glsl */ `
float studs(vec3 n) {
  const float rows = 9.;
  float row = floor(acos(clamp(n.y, -1., 1.)) / PI * rows), nearest = 9.;
  for (int j = -1; j <= 1; j++) {
    float r = row + float(j);
    if (r < 0. || r >= rows) continue;
    float down = (r + .5) / rows * PI, count = max(3., floor(sin(down) * rows * 2.));
    float around = atan(n.z, n.x) / (2. * PI) * count + .5 * mod(r, 2.);
    for (int i = -1; i <= 1; i++) {
      float a = (floor(around) + float(i) + .5 - .5 * mod(r, 2.)) / count * 2. * PI;
      nearest = min(nearest, length(n - vec3(sin(down) * cos(a), cos(down), sin(down) * sin(a))));
    }
  }
  float d = clamp(1. - nearest * nearest / .0225, 0., 1.);
  return sqrt(d) * smoothstep(0., .25, d);
}
`;
