import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Texel density',
  summary: 'Texture pixels sized the same everywhere',
  meaning:
    'How many texture pixels cover each bit of surface. When it is uneven, one crate looks blocky and the one beside it razor sharp, and they seem to come from different games.',
  ask: 'Match the texel density: give every object the same number of texture pixels per meter, about 512 for modern looks or 16 for pixel art. Scale the texture area with object size.',
  right: ['Texture pixels are the same size on every object', 'Big and small objects look equally sharp'],
  wrong: ['One blocky object beside a sharp one', 'One small texture stretched over a big object'],
  searches:
    'blurry texture resolution mismatch pixel size uneven blocky pixels per meter mixels crate low res next to high res',
  confusedWith: ['detail-texture', 'pixel-art', 'texture-stretching', 'tiling', 'level-of-detail'],
  order: 182,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.52, .42, .66);
vec3 place(vec3 p, vec3 at, float a) { p -= at; p.xz *= turn(a); return p; }
vec3 big(vec3 p) { return place(p, vec3(-.42, .62, -.25), .45); }
vec3 mid(vec3 p) { return place(p, vec3(.78, .4, .1), -.35); }
vec3 small(vec3 p) { return place(p, vec3(.12, .23, .95), .2); }
float shape(vec3 p) {
  return min(box(big(p), vec3(.62), .01), min(box(mid(p), vec3(.4), .01), box(small(p), vec3(.23), .01)));
}
vec3 crate(vec2 u, float wide, float texel) {
  vec2 k = floor(u / texel), q = (k + .5) * texel;
  float edge = wide - max(abs(q.x), abs(q.y)), border = max(texel, .085);
  float plank = floor((q.x + wide) / (max(texel, .05) * 3.));
  bool line = fract((q.x + wide) / (max(texel, .05) * 3.)) < .34;
  float grain = hash(k + 7.) * .35 + .3 * hash(vec2(plank, 5.)) + .5;
  if (edge < border) return vec3(.5, .24, .07) * (grain + .2);
  if (abs(q.x - q.y) < max(texel, .06)) return vec3(.62, .33, .1) * (grain + .15);
  return line ? vec3(.2, .08, .03) : vec3(.82, .5, .18) * grain;
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = big(p), m = n;
  float a = .45, wide = .62, texel = .155;
  if (box(mid(p), vec3(.4), .01) < .004) { q = mid(p); a = -.35; wide = .4; texel = .0125; }
  if (box(small(p), vec3(.23), .01) < .004) { q = small(p); a = .2; wide = .23; texel = .0767; }
  if (on > .5) texel = .0385;
  m.xz *= turn(a);
  vec3 s = abs(m);
  vec2 u = s.y > s.x && s.y > s.z ? q.xz : s.x > s.z ? q.zy : q.xy;
  return Material(crate(u, wide, texel), 0., .85, vec3(0.), 0., 1.);
}
`),
  },
});
