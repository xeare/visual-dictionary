import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Peter-panning',
  summary: 'Shadow detached from the feet',
  meaning:
    'A shadow error: the shadow starts a little way off from the object, so things that stand on the ground seem to float. Named after Peter Pan, who lost his shadow.',
  ask: 'Remove the Peter-panning (the picture shows the flaw): lower the shadow bias until every shadow touches the foot of its object, and use a slope-scaled bias to keep stripes away.',
  right: ['A lit gap between feet and shadow: this is the flaw', 'Once fixed, shadow and foot meet'],
  wrong: [
    'Stripes on lit surfaces (that is shadow acne)',
    'A connected shadow that only lacks a dark contact line',
  ],
  searches:
    'shadow not connected detached shadow gap floating hovering offset shadow bug disconnected peter pan bias character floats above ground',
  confusedWith: ['shadow-acne', 'contact-shadows', 'blob-shadow'],
  order: 252,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float man(vec3 p) {
  float d = capsule(p, vec3(0., .72, 0.), vec3(0., 1.1, 0.), .17);
  d = min(d, length(p - vec3(0., 1.52, 0.)) - .23);
  vec3 s = vec3(abs(p.x), p.yz);
  d = min(d, capsule(s, vec3(.1, .07, 0.), vec3(.1, .7, 0.), .075));
  return min(d, capsule(s, vec3(.19, 1.1, 0.), vec3(.42, .72, 0.), .06));
}
float sign_(vec3 p) { return min(box(p - vec3(0., .5, 0.), vec3(.06, .5, .05), .01), box(p - vec3(0., 1.08, 0.), vec3(.44, .24, .05), .02)); }
float things(vec3 p) { return min(man(p - vec3(-.62, 0., .2)), sign_(p - vec3(.62, 0., -.25))); }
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
  aim(vec3(-.62, .62, -.42));
  vec3 from = vec3(0., 3., 5.8), way = ray(p, from, vec3(.2, .66, .25), 4.9);
  float t = march(from, way, 60.);
  vec3 at = from + way * t, n = normalAt(at), color = vec3(.3, .68, .5);
  bool ground = at.y < things(at);
  if (!ground) color = at.x > .1 ? vec3(.8, .5, .22) : at.y > 1.3 ? vec3(.95, .72, .5) : at.y > .62 ? vec3(.85, .16, .12) : vec3(.12, .16, .35);
  float nl = max(dot(n, light), 0.), seen = ground ? open_(at, mix(.02, .85, on)) : open_(at + n * .02, .03);
  return color * (vec3(.27, .29, .36) * (.75 + .25 * n.y) + vec3(1.05, 1., .85) * nl * seen);
}
`,
  },
});
