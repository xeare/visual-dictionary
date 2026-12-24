import { defineWord } from '../../dictionary/word';
import { bust } from '../../pictures/shapes';

export default defineWord({
  name: 'Hologram',
  summary: 'See-through figure made of light lines',
  meaning:
    'A person or object shown as a see-through projection in one color, with thin horizontal lines sliding through it and glowing edges, like a video call in a science fiction film.',
  ask: 'Make it a hologram: see-through, tinted one color, with thin horizontal scan lines slowly moving through it and brighter edges. Do not make it only transparent, which looks like a ghost.',
  right: [
    'You can see the background through it',
    'Fine lines moving steadily',
    'Edges brighter than the middle',
  ],
  wrong: [
    'Only see-through, which reads as a ghost',
    'Only bright edges on a solid thing (that is Fresnel)',
    'Constant flicker that is tiring to watch',
  ],
  searches:
    'projection sci-fi blue transparent person scanlines star wars message projector ghost futuristic interface lines see through hud cyber',
  confusedWith: [
    'fresnel',
    'translucency',
    'transmission',
    'x-ray-silhouette',
    'energy-shield',
    'diegetic-interface',
    'ghost-placement',
    'holographic-foil',
  ],
  order: 142,
  picture: {
    kind: 'painted',
    still: 1,
    glsl: /* glsl */ `
${bust}
float figure(vec3 p) { vec3 q = p - vec3(0., .3, 0.); q.xz *= turn(.4 + .25 * sin(time * .6)); return bust(q); }
float base(vec3 p) { return min(cylinder(p - vec3(0., .07, 0.), .92, .07) - .02, cylinder(p - vec3(0., .16, 0.), .72, .05) - .01); }
float map(vec3 p) { return min(min(p.y, base(p)), on > .5 ? 1e3 : figure(p)); }
vec3 room(vec3 from, vec3 way) {
  // Wall panels with lit strips, so there is something to see through the figure
  float t = (-2.6 - from.z) / way.z;
  vec3 at = from + way * t;
  vec2 panel = abs(fract(vec2(at.x * .8 + .5, at.y * .62)) - .5);
  vec3 c = vec3(.1, .055, .14) * (max(panel.x, panel.y) > .47 ? .45 : 1.);
  c = mix(c, vec3(1.1, .42, .14), smoothstep(.055, .035, abs(abs(at.x) - .62)) * step(.35, at.y) * step(at.y, 2.9));
  return c;
}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.75, 5.6), way = ray(p, from, vec3(0., 1.08, 0.), 3.7), light = normalize(vec3(-.5, .75, .6));
  float t = march(from, way, 9.);
  vec3 c = room(from, way);
  if (t > 0. && (from + way * t).z > -2.6) {
    vec3 at = from + way * t, n = normalAt(at), color = vec3(.1, .055, .13);
    if (base(at) < .006) color = vec3(.12, .13, .17);
    else if (at.y > .02) color = vec3(.62, .55, .48);
    c = color * (1.1 * max(dot(n, light), 0.) * shadow(at + n * .01, light, .1) + .42 * occlusion(at, n));
    if (base(at) < .006 && n.y > .8 && length(at.xz) < .6) c = mix(c, vec3(.25, 1.3, 1.6), .85 * on);
    if (at.y < .01) c += vec3(.02, .16, .2) * on * exp(-1.6 * (length(at.xz) - .9));
  }
  if (on < .5) return c;
  // Light spilling up from the projector
  float cone_ = smoothstep(.75 + .22 * p.y, .3, abs(p.x)) * smoothstep(-.85, -.7, p.y) * smoothstep(1.1, -.4, p.y);
  c += vec3(.02, .13, .17) * cone_;
  float s = 3.8;
  bool hit = false;
  for (int i = zero; i < 90; i++) {
    float d = figure(from + way * s);
    if (d < .002) { hit = true; break; }
    s += d * .9;
    if (s > 8.) break;
  }
  if (!hit) return c;
  vec3 at = from + way * s, e = vec3(.002, 0., 0.);
  vec3 n = normalize(vec3(figure(at + e.xyy) - figure(at - e.xyy), figure(at + e.yxy) - figure(at - e.yxy), figure(at + e.yyx) - figure(at - e.yyx)));
  float rim = pow(1. - max(dot(n, -way), 0.), 1.6), lines = smoothstep(.25, .6, abs(fract(at.y * 20. - time * .6) - .5) * 2.);
  float shade = .12 + .85 * max(dot(n, light), 0.);
  vec3 glow = vec3(.1, .85, 1.15) * (shade * shade * 1.25 + 1.5 * rim);
  return c * .62 + glow * mix(.3, 1., lines);
}
`,
  },
});
