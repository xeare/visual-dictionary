import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Engraving',
  summary: 'Fine ornament cut into metal',
  meaning:
    'Thin lines are cut into a hard surface to draw scrolls, leaves or lettering. The grooves catch shadow and old polish, so they look dark, while the metal between them stays smooth and shiny.',
  ask: 'Add engraving: fine scrolls and leaves cut as thin, shallow grooves into the metal, dark inside with a small bright lip, following the shape of the object. Leave smooth metal between them.',
  right: ['Lines are sunken, with dark bottoms', 'Smooth, shiny metal between the lines'],
  wrong: ['Raised ornament standing off the surface', 'Flat printed lines with no depth', 'Random scratches'],
  searches:
    'engraved etched carved filigree scrollwork ornate pocket watch gun ring silver decoration pattern inscription runes jewelry floral',
  confusedWith: [
    'damascus-steel',
    'normal-map',
    'decals',
    'panel-lines',
    'filigree',
    'fossil-imprint',
    'circuit-board',
  ],
  order: 144,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.32, .035, .09);
vec3 local(vec3 p) { p.y -= .76; p.xz *= turn(.22); return p; }
float shape(vec3 p) {
  vec3 q = local(p);
  float d = (length(q / vec3(.71, .71, .2)) - 1.) * .2;
  d = min(d, length(vec2(length(q.xy) - .71, q.z)) - .048);
  d = min(d, cylinder(q - vec3(0., .84, 0.), .065, .07) - .015);
  return min(d, length(vec2(length(q.xy - vec2(0., .97)) - .115, q.z)) - .022);
}
float cut(vec2 q) {
  float r = length(q), a = atan(q.y, q.x), sector = PI / 4.;
  float d = min(abs(r - .635), abs(r - .6));
  float near = mod(a, sector) - sector * .5, half_ = mod(a + sector * .5, sector) - sector * .5;
  vec2 v = r * vec2(cos(near), sin(near)), w = r * vec2(cos(half_), sin(half_));
  // A flower in the middle, a ring of scrolls around it, and leaves between them.
  d = min(d, abs(length((v - vec2(.155, 0.)) * vec2(1., 2.4)) - .115) * .6);
  d = min(d, max(abs(v.y), abs(v.x - .15) - .06));
  d = min(d, abs(r - .035));
  vec2 s = v - vec2(.45, 0.);
  float curl = length(s), wind = abs(fract(curl / .052 - atan(s.y, s.x) / (2. * PI)) - .5);
  d = min(d, max((.5 - wind) * .052, curl - .118));
  vec2 leaf = w - vec2(.42, 0.);
  leaf.y = abs(leaf.y);
  d = min(d, abs(length(leaf - vec2(0., -.15)) - .2) + step(.13, abs(leaf.x)) * .1);
  return min(d, max(abs(leaf.y), abs(leaf.x) - .1));
}
float groove(vec2 q) { return smoothstep(.0125, .003, cut(q)); }
Material material(vec3 p, inout vec3 n) {
  vec3 q = local(p);
  float face = on * step(length(q.xy), .655) * step(0., q.z), g = groove(q.xy) * face;
  vec2 slope = vec2(groove(q.xy + vec2(.003, 0.)), groove(q.xy + vec2(0., .003))) * face - g;
  n = normalize(n + vec3(slope, 0.) * .8);
  return Material(mix(vec3(.82, .8, .76), vec3(.03, .025, .02), g), 1. - g * .8, mix(.26, .7, g), vec3(0.), 0., 1.);
}
`),
  },
});
