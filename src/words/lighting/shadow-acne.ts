import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Shadow acne',
  summary: 'Dark stripes on lit surfaces',
  meaning:
    'A shadow error: surfaces that should be plainly lit are covered in thin dark stripes or speckles, because each surface wrongly casts a shadow on itself.',
  ask: 'Remove the shadow acne (the picture shows the flaw): raise the shadow bias a little, preferably slope-scaled. Stop once the stripes vanish, or shadows detach from their objects.',
  right: ['Regular stripes on the sunny side: this is the flaw', 'Lit surfaces turn clean once it is fixed'],
  wrong: ['Stripes that belong to the texture', 'A gap under objects after the fix (that is Peter-panning)'],
  searches:
    'weird stripes lines on ground zebra pattern moire flickering shadow bug striped artifacts glitch speckles self shadowing bias',
  confusedWith: ['peter-panning', 'blocky-shadows', 'hatching', 'dithering', 'z-fighting'],
  order: 256,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float things(vec3 p) {
  float d = box(p - vec3(-.45, .42, -.25), vec3(.62, .42, .5), .03);
  d = min(d, cylinder(p - vec3(-.45, 1.14, -.25), .3, .3));
  d = min(d, cone(p - vec3(-.45, 1.44, -.25), .4, .62) * .9);
  return min(d, length(p - vec3(.85, .48, .45)) - .48);
}
float map(vec3 p) { return min(things(p), p.y); }

vec3 light, across, up_;
void aim(vec3 l) { light = normalize(l); across = normalize(cross(light, vec3(0., 1., 0.))); up_ = cross(across, light); }
// 0 when something lies between p and the light, ignoring everything closer than from_.
float open_(vec3 p, float from_) {
  float t = from_;
  for (int i = zero; i < 70; i++) {
    float d = things(p + light * t);
    if (d < .002) return 0.;
    t += max(d * .9, .006);
    if (t > 9.) break;
  }
  return 1.;
}

vec3 picture(vec2 p) {
  aim(vec3(-.75, .72, .62));
  vec3 from = vec3(.3, 2.5, 5.8), way = ray(p, from, vec3(.05, .66, 0.), 4.3);
  float t = march(from, way, 60.);
  if (t < 0.) return vec3(.3, .5, .5);
  vec3 at = from + way * t, n = normalAt(at), color = vec3(.62, .66, .7);
  if (at.y > things(at)) color = length(at - vec3(.85, .48, .45)) < .5 ? vec3(.92, .62, .12) : at.y > 1.44 ? vec3(.75, .16, .12) : vec3(.85, .78, .7);
  float nl = dot(n, light), seen = smoothstep(0., .05, nl) * open_(at + n * .01, .02);
  // Each square of the shadow map stores one depth, so a slanted surface dips behind it in half of the square.
  vec2 cell = fract(vec2(dot(at, across), dot(at, up_)) / .085) - .5;
  float behind = dot(cell, vec2(dot(n, across), dot(n, up_))) / max(nl, .08);
  float stripes = smoothstep(-.06, .06, behind) * smoothstep(14., 8., t);
  seen *= mix(1., 1. - stripes, on);
  return color * (vec3(.2, .23, .3) * (.7 + .3 * n.y) * occlusion(at, n) + vec3(.95, .9, .8) * max(nl, 0.) * seen);
}
`,
  },
});
