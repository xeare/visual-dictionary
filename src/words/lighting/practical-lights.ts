import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Practical lights',
  summary: 'Visible lamps light the scene',
  meaning:
    'Lamps, screens, signs and candles that are visible in the scene and really light it. The viewer sees where the light comes from, so it feels natural.',
  ask: 'Light the scene with practical lights: put visible lamps, signs or screens in it and let their glow light whatever is around them.',
  right: ['Every bright area has a visible source', 'Light is warmest right next to the lamp'],
  wrong: ['Lamps that glow but light nothing', 'Bright areas with no visible source'],
  searches:
    'lamp in scene motivated light cozy room visible bulb desk lamp neon sign tv glow night interior film',
  confusedWith: [
    'point-light',
    'emissive',
    'bloom',
    'cyberpunk',
    'pools-of-light',
    'light-flicker',
    'safe-room',
    'signposting',
  ],
  order: 190,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float shade_(vec3 p) { vec3 q = p - vec3(-.72, 1.42, -.2); return max(abs(length(q.xz) - .3 + q.y * .3) - .012, abs(q.y) - .24) * .9; }
float map(vec3 p) {
  float d = min(p.y, p.z + .95);
  d = min(d, box(p - vec3(-.6, .68, -.2), vec3(.75, .035, .4), .01));
  vec3 q = vec3(abs(p.x + .6) - .66, p.y - .33, abs(p.z + .2) - .32);
  d = min(d, box(q, vec3(.035, .33, .035), .005));
  d = min(d, min(capsule(p, vec3(-.72, .74, -.2), vec3(-.72, 1.3, -.2), .025), cylinder(p - vec3(-.72, .73, -.2), .14, .015) - .01));
  d = min(d, shade_(p));
  // Books, an armchair and a picture frame
  d = min(d, min(box(p - vec3(-.18, .75, -.15), vec3(.17, .03, .12), .005), box(p - vec3(-.16, .81, -.16), vec3(.14, .03, .11), .005)));
  q = p - vec3(.92, 0., -.05);
  q.xz *= turn(.45);
  d = min(d, box(q - vec3(0., .24, 0.), vec3(.42, .26, .38), .08));
  d = min(d, box(q - vec3(0., .72, -.34), vec3(.42, .46, .1), .09));
  d = min(d, box(vec3(abs(q.x) - .46, q.y - .34, q.z), vec3(.08, .34, .38), .07));
  return min(d, box(p - vec3(.3, 1.78, -.93), vec3(.27, .2, .02), .005));
}
vec3 picture(vec2 p) {
  vec3 from = vec3(.1, 1.5, 5.2), way = ray(p, from, vec3(.08, 1.02, 0.), 3.3), bulb = vec3(-.72, 1.4, -.2);
  float t = march(from, way, 20.);
  vec3 at = from + way * t, n = normalAt(at), to = bulb - at;
  float far = length(to);
  to /= far;
  vec3 color = at.y < .01 ? vec3(.2, .11, .07) : at.z < -.9 ? (abs(at.x - .3) < .24 && abs(at.y - 1.78) < .17 ? vec3(.12, .3, .32) : vec3(.2, .27, .28)) : at.x > .25 ? vec3(.5, .14, .06) : at.y > .72 && at.x > -.4 ? vec3(.1, .22, .4) : vec3(.3, .16, .08);
  float open = occlusion(at, n);
  vec3 c = color * vec3(.13, .15, .24) * (.75 + .25 * n.y) * open;
  if (shade_(at) < .004) return mix(vec3(.13, .12, .11), vec3(2.6, 1.5, .62) * (.6 + .5 * smoothstep(.28, 0., abs(at.y - 1.4))), on);
  // The shade lets light out above and below
  float beam = mix(.3, 1.25, smoothstep(.45, .85, abs(to.y)));
  c += on * color * vec3(5., 2.7, 1.05) * max(dot(n, to), 0.) * beam / (.35 + far * far * 1.5) * mix(.35, 1., open);
  float d = length(cross(way, bulb - from));
  return c + on * vec3(.5, .24, .07) * exp(-d * 3.2) * .55;
}
`,
  },
});
