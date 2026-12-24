import { defineWord } from '../../dictionary/word';
import { closeUp } from '../../pictures/close-up';

export default defineWord({
  name: 'Brickwork',
  summary: 'Staggered rows of bricks and mortar',
  meaning:
    'Baked clay blocks laid in level rows, each row shifted by half a brick so joints never line up from one row to the next. Sunken grey mortar fills the gaps. Color varies from brick to brick, and bricks fan out around arches.',
  ask: 'Build it in brickwork: rows of rectangular bricks shifted by half a brick each row, recessed pale mortar joints about 1 cm wide, and slight color changes between bricks. Fan the bricks around arches.',
  right: ['Joints are staggered from row to row', 'Mortar sits lower than the bricks'],
  wrong: [
    'Joints lined up in a plain grid',
    'Rounded uneven stones (that is cobblestone)',
    'A brick photo with no depth',
  ],
  searches:
    'brick wall red house chimney building masonry mortar pub warehouse alley fireplace castle arch blocks',
  confusedWith: ['cobblestone', 'tiling', 'concrete', 'normal-map'],
  order: 161,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: closeUp(/* glsl */ `
const vec2 window_ = vec2(0., .1);
float opening(vec2 p) { p -= window_; return p.y > 0. ? length(p) - .4 : abs(p.x) - .4; }
// Distance past the edge of the nearest brick, and which brick.
vec3 brick(vec2 p) {
  vec2 q = p - window_;
  float r = length(q);
  if (q.y > 0. && r < .67) {
    float a = atan(q.y, q.x) / PI * 13.;
    return vec3(box(vec2((fract(a) - .5) * PI * r / 13., r - .54), vec2(PI * r / 26. - .012, .115), .015), floor(a), 90.);
  }
  vec2 u = p / vec2(.36, .135);
  u.x += .5 * mod(floor(u.y), 2.);
  vec2 f = (fract(u) - .5) * vec2(.36, .135);
  float d = box(f, vec2(.168, .056), .015);
  if (q.y > 0.) d = max(d, .682 - r);
  return vec3(d, floor(u));
}
float height(vec2 p) {
  float hole = opening(p);
  if (hole < 0.) {
    float bars = min(min(abs(p.x), abs(p.y - .1)), min(abs(p.y + .42), -hole - .02));
    return bars < .028 ? -.04 : -.075;
  }
  return on * (.028 * smoothstep(.004, -.012, brick(p).x + .008 * (noise(p * 30.) - .5)) + .005 * noise(p * 40.));
}
Look look(vec2 p, float h, inout vec3 n) {
  if (opening(p) < 0.) return Look(h > -.05 ? vec3(.8, .78, .7) : vec3(.03, .09, .14), 0., h > -.05 ? .5 : .06);
  vec3 b = brick(p);
  vec3 c = mix(vec3(.42, .1, .05), vec3(.62, .22, .1), hash(b.yz)) * (.7 + .5 * hash(b.yz + 3.));
  c = mix(vec3(.55, .5, .43), c, smoothstep(.006, .016, h)) * (.8 + .4 * noise(p * 60.));
  return Look(mix(vec3(.5, .16, .08) * (.93 + .14 * noise(p * 12.)), c, on), 0., .85);
}
`),
  },
});
