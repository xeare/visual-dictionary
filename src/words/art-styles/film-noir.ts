import { defineWord } from '../../dictionary/word';
import { bust } from '../../pictures/shapes';

export default defineWord({
  name: 'Film noir',
  summary: 'Black-and-white, hard shadows, window-blind stripes',
  meaning:
    'The look of 1940s crime films: black-and-white, one hard light, and most of the picture lost in black. Light through window blinds often cuts stripes across the wall and faces.',
  ask: 'Use a film noir style: black-and-white, one hard low light, 60 to 70 percent of the frame in near-black, and window-blind stripes across walls and faces. No soft fill light, no color.',
  right: [
    'Bright stripes from window blinds bending over faces and walls',
    'Deep black shadows that swallow half the subject',
    'Fine film grain and drifting smoke',
  ],
  wrong: [
    'Even gray everywhere, with no true black',
    'Dark shape with no lit side (that is a silhouette)',
    'Drawn in two flat tones with dots (that is manga or 1-bit)',
  ],
  searches:
    'detective black and white movie 1940s 40s venetian blinds sin city white night la noire hardboiled crime moody chiaroscuro shadows fedora trench coat smoke mystery',
  confusedWith: ['silhouette', 'crushed-blacks', '1-bit', 'manga', 'silhouette-art'],
  order: 101,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
${bust}
vec2 near(vec2 a, float d, float id) { return d < a.x ? vec2(d, id) : a; }
// x is distance; y is 1 wall, 2 skin, 3 coat, 4 hat, 5 hat band
vec2 world(vec3 p) {
  vec2 d = vec2(p.z + 1.1, 1.);
  p.xz *= turn(.42);
  d = near(d, bust(p), p.y < .8 ? 3. : 2.);
  // Turned-up collar
  vec3 q = p - vec3(0., .72, -.04);
  float wide = .34 + q.y * .4;
  // Open in a V at the throat
  float open_ = max(abs(q.x) - .05 - .5 * (q.y + .16), -q.z);
  d = near(d, max(max(abs(length(q.xz) - wide) - .03, abs(q.y) - .2), -open_) * .75, 3.);
  q = p - vec3(0., 1.47, -.02);
  q.yz *= turn(-.12);
  q.xy *= turn(.07);
  float out_ = length(q.xz * vec2(1.08, 1.));
  d = near(d, (max(out_ - .72, abs(q.y - .1 * out_ * out_) - .012) - .012) * .8, 4.);
  float crown = max(out_ - .46 + q.y * .16, abs(q.y - .21) - .21);
  crown = max(crown, -(length((q - vec3(0., .56, .05)) * vec3(1.6, 1., .7)) - .2)) - .02;
  d = near(d, crown * .8, q.y < .13 ? 5. : 4.);
  return d;
}
float map(vec3 p) { return world(p).x; }
vec3 picture(vec2 p) {
  vec3 from = vec3(.1, 1.35, 5.4), way = ray(p - vec2(.22, 0.), from, vec3(0., 1.22, 0.), 4.6);
  float t = march(from, way, 12.);
  vec3 at = from + way * t, n = normalAt(at);
  float id = world(at).y;
  vec3 color = id < 1.5 ? vec3(.2, .34, .3) : id < 2.5 ? vec3(.8, .5, .36) : id < 3.5 ? vec3(.5, .34, .18) : id < 4.5 ? vec3(.2, .11, .07) : vec3(.05, .03, .03);
  float open = occlusion(at, n);
  if (on < .5) {
    vec3 soft = normalize(vec3(.3, .8, .9));
    return color * (.5 + .25 * n.y + .55 * max(dot(n, soft), 0.) * mix(.6, 1., shadow(at + n * .03, soft, .5))) * open;
  }
  vec3 light = normalize(vec3(-.82, .34, .62));
  float lit = max(dot(n, light), 0.) * shadow(at + n * .02, light, .02);
  // Follow the light back to the window it came through
  vec2 window = (at + light * (2.6 - at.z) / light.z).xy - vec2(-3.6, 2.75);
  float slat = abs(fract(window.y * 3.1) - .5);
  float blinds = smoothstep(.13, .17, slat) * smoothstep(1.55, 1.5, abs(window.x)) * smoothstep(1.35, 1.3, abs(window.y)) * smoothstep(.03, .045, abs(window.x + .3));
  float gray = luma(color) * 1.5 + .12;
  float c = gray * lit * blinds * 3.4 + gray * .05 * open * (.4 + .6 * max(dot(n, normalize(vec3(.7, .3, .6))), 0.));
  // A thin edge of light from behind keeps the hat readable
  c += id > 1.5 ? .3 * pow(1. - max(dot(n, -way), 0.), 4.) * max(n.x * .7 + n.y * .4, 0.) : 0.;
  vec2 s = p - vec2(.75 + .1 * sin(p.y * 3. - time * .8) * (p.y + 1.), 0.);
  c += .16 * exp(-pow(abs(s.x) / (.07 + .09 * (p.y + 1.)), 2.)) * smoothstep(.25, .8, fbm(vec2(s.x * 6., p.y * 2. - time * .4))) * smoothstep(-1., -.3, p.y);
  c *= .8 + .4 * hash(floor(p * 240.) + floor(time * 8.));
  return vec3(c * smoothstep(2.1, .7, length(p)));
}
`,
  },
});
