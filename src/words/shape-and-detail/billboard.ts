import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Billboard',
  summary: 'Flat picture that always faces you',
  meaning:
    'A flat card that turns to face the camera wherever you go, so a 2D picture passes for a full object. Used for far trees, grass, sparks and name tags.',
  ask: 'Use billboards: draw each one as a flat picture that always turns to face the camera, upright if it stands on the ground.',
  right: ['Never seen from the side', 'Looks the same from every angle'],
  wrong: ['Turning paper-thin as you walk around it', 'Shadows and light that do not match'],
  searches:
    'flat card sprite tree 2d in 3d impostor paper thin faces camera doom enemies name tag cutout cardboard',
  confusedWith: ['level-of-detail', 'pixel-art', 'pixel-sprites-in-3d'],
  order: 50,
  picture: {
    kind: 'painted',
    still: 2.4,
    frames: [0, 1.2, 2.4, 3.6, 4.8],
    glsl: /* glsl */ `
vec4 treePicture(vec2 q) {
  float leaves = min(min(length(q - vec2(0., 1.3)) - .4, length(q - vec2(-.3, 1.02)) - .3), length(q - vec2(.3, 1.)) - .32) + .04 * sin(q.x * 22.) * sin(q.y * 22.);
  float trunk = box(q - vec2(0., .4), vec2(.075, .4), 0.);
  vec3 c = trunk < leaves ? vec3(.25, .13, .06) : mix(vec3(.08, .3, .08), vec3(.42, .62, .12), smoothstep(-.35, .4, q.y - 1.15 - q.x * .5));
  return vec4(c, step(min(leaves, trunk), 0.));
}
vec3 picture(vec2 p) {
  float a = time * .62;
  vec3 from = vec3(sin(a) * 6., 2.1, cos(a) * 6.), way = ray(p, from, vec3(0., .72, 0.), 3.1);
  vec3 c = mix(vec3(.75, .85, .9), vec3(.3, .55, .8), smoothstep(-.05, .3, way.y));
  float ground = -from.y / way.y;
  vec3 at = from + way * ground;
  if (ground > 0. && ground < 40.) {
    float check = mod(floor(at.x) + floor(at.z), 2.);
    c = mix(mix(vec3(.3, .52, .16), vec3(.36, .6, .2), check), c, smoothstep(6., 26., ground));
  }
  // Farthest first, so nearer cards cover them
  vec2 spots[4] = vec2[4](vec2(-1.25, -.7), vec2(1.2, -.9), vec2(-.55, 1.05), vec2(1.1, .95));
  bool drawn[4] = bool[4](false, false, false, false);
  for (int k = 0; k < 4; k++) {
    int next = -1;
    float farthest = -1.;
    for (int i = 0; i < 4; i++) { float d = length(spots[i] - from.xz); if (!drawn[i] && d > farthest) { farthest = d; next = i; } }
    for (int i = 0; i < 4; i++) if (i == next) {
      drawn[i] = true;
      vec3 foot = vec3(spots[i].x, 0., spots[i].y);
      vec3 face = on > .5 ? normalize(vec3(from.x, 0., from.z) - foot) : vec3(0., 0., 1.);
      vec3 across = vec3(face.z, 0., -face.x);
      if (ground > 0.) { vec3 s = at - foot; c *= mix(.62, 1., smoothstep(.0, .06, abs(dot(s, face)) - .03 + max(abs(dot(s, across)) - .45, 0.))); }
      float t = dot(foot - from, face) / dot(way, face);
      vec3 on_ = from + way * t - foot;
      vec2 q = vec2(dot(on_, across), on_.y);
      if (t < 0.) continue;
      vec4 tree = treePicture(q);
      c = mix(c, tree.rgb, tree.a);
      float frame_ = abs(box(q - vec2(0., .86), vec2(.72, .88), 0.)) - .014;
      c = mix(c, vec3(1.), step(frame_, 0.) * .75);
    }
  }
  return c;
}
`,
  },
});
