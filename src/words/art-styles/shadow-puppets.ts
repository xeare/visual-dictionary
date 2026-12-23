import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Shadow puppets',
  summary: 'Jointed cutouts behind a lit screen',
  meaning:
    'The look of an old shadow theater: flat figures with pinned joints and cut-out patterns, held on sticks behind a cloth, with a warm lamp turning them into dark, lacy shadows.',
  ask: 'Use a shadow puppet style: flat black jointed cutouts with lacy pierced holes, thin control sticks, on a warm lamp-lit cloth that darkens toward the edges. Limbs turn only at pinned joints. No shading.',
  right: [
    'Light shining through small cut-out patterns',
    'Separate limb pieces pinned at the joints, with visible sticks',
    'Warm cloth, brightest in the middle',
  ],
  wrong: [
    'Solid black shapes in misty layers (that is silhouette art)',
    'Colored paper with visible edges (that is paper cutout)',
    'Limbs that bend smoothly instead of at joints',
  ],
  searches:
    'wayang kulit indonesia java chinese shadow theater theatre play lotte reiniger prince achmed cutout sticks lantern lace puppet show warm backlit',
  confusedWith: ['silhouette-art', 'silhouette', 'paper-cutout', 'greek-vase-painting'],
  order: 103,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
float seg(vec2 p, vec2 a, vec2 b, float r0, float r1) {
  vec2 q = p - a, w = b - a;
  float t = clamp(dot(q, w) / dot(w, w), 0., 1.);
  return length(q - w * t) - mix(r0, r1, t);
}
// A row of small round holes from a to b
float holes(vec2 p, vec2 a, vec2 b, float count, float r) {
  vec2 w = b - a;
  float t = clamp(floor(dot(p - a, w) / dot(w, w) * count + .5) / count, 0., 1.);
  return length(p - a - w * t) - r;
}
float rosette(vec2 p, float size) {
  float a = mod(atan(p.y, p.x), PI / 3.) - PI / 6.;
  vec2 q = vec2(cos(a), sin(a)) * length(p);
  return min(length((q - vec2(size * .62, 0.)) * vec2(.7, 1.2)) - size * .22, length(p) - size * .2);
}
// The painted leather, or its shadow. Light comes through the holes.
void put(inout vec3 c, float d, float open_, vec3 color) {
  float soft = mix(.0025, .005, on);
  float solid_ = smoothstep(soft, -soft, d) * smoothstep(-soft, soft, on > .5 ? open_ : 1.);
  if (on < .5) color *= 1. - .35 * smoothstep(.006, .0, abs(d + .008));
  c = mix(c, mix(color, c * vec3(.035, .018, .012), on), solid_);
}
void stick(inout vec3 c, vec2 p, vec2 a, vec2 b) {
  float d = seg(p, a, b, .006, .007);
  c = mix(c, mix(vec3(.4, .26, .12), c * vec3(.3, .2, .16), on), smoothstep(.005, -.003, d));
}
vec3 picture(vec2 p) {
  float weave = .93 + .07 * sin(p.x * 420.) * sin(p.y * 420.);
  float lamp = exp(-dot(p - vec2(0., .1), (p - vec2(0., .1)) * vec2(.75, 1.05)) * 1.15) * (1. + .025 * sin(time * 5.) * sin(time * 2.3));
  vec3 cloth = mix(vec3(.12, .02, .005), vec3(1.25, .72, .24), lamp) * weave;
  vec3 c = mix(vec3(.72, .7, .66) * (.96 + .04 * p.y), cloth, on);
  vec3 gold = vec3(.8, .52, .12), red = vec3(.62, .07, .05), blue = vec3(.06, .2, .42), green = vec3(.06, .33, .18), skin = vec3(.75, .5, .28);
  float beat = sin(time * 1.6);
  // Ground and a tree of life in the middle
  float land = p.y + .74 - .015 * sin(p.x * 14.);
  put(c, land, holes(p, vec2(-1.5, -.8), vec2(1.5, -.8), 46., .013), green);
  vec2 q = p - vec2(.02, -.76);
  float leaf_ = max(length(q - vec2(.42, .42)) - .6, length(q - vec2(-.42, .42)) - .6);
  vec2 m = vec2(abs(q.x), q.y);
  float cut = min(holes(m, vec2(.035, .16), vec2(.12, .34), 4., .013), holes(m, vec2(.035, .3), vec2(.13, .5), 5., .013));
  cut = min(cut, min(holes(m, vec2(.03, .5), vec2(.08, .64), 3., .012), rosette(q - vec2(0., .43), .06)));
  put(c, leaf_, cut, red);
  // The hero on the left
  q = p - vec2(-.62, -.72);
  q.y -= .012 * beat;
  vec2 shoulder = vec2(.02, .84), elbow = shoulder + vec2(.2, -.03 + .06 * beat), wrist = elbow + vec2(.17, .15 + .05 * beat);
  stick(c, q, vec2(-.02, -.5), vec2(-.02, .5));
  stick(c, q, wrist, vec2(.3, -.5));
  put(c, min(seg(q, vec2(-.04, .42), vec2(-.17, .2), .05, .035), min(seg(q, vec2(-.17, .2), vec2(-.2, .03), .035, .018), seg(q, vec2(-.2, .015), vec2(-.1, .008), .018, .01))), 1., skin);
  put(c, min(seg(q, vec2(.04, .42), vec2(.17, .24), .05, .035), min(seg(q, vec2(.17, .24), vec2(.13, .03), .035, .018), seg(q, vec2(.13, .015), vec2(.24, .008), .018, .01))), 1., skin);
  float robe = max(abs(q.x + .01) - .07 - .42 * max(.56 - q.y, 0.), abs(q.y - .43) - .15 - .012 * sin(q.x * 60.));
  put(c, robe, min(holes(q, vec2(-.13, .33), vec2(.12, .33), 6., .014), min(holes(q, vec2(-.09, .4), vec2(.08, .4), 4., .012), holes(q, vec2(-.05, .47), vec2(.045, .47), 3., .01))), blue);
  float chest = seg(q, vec2(-.01, .58), vec2(0., .82), .055, .095);
  put(c, chest, min(rosette(q - vec2(0., .76), .055), holes(q, vec2(-.04, .6), vec2(.03, .6), 3., .009)), skin);
  // Face in profile, with a pointed nose and a swept-up crown
  vec2 h = q - vec2(.03, 1.03);
  float face = blend(length(h) - .075, seg(h, vec2(.03, -.01), vec2(.135, -.045), .035, .004), .04);
  face = min(face, seg(h, vec2(-.02, -.04), vec2(-.03, -.15), .035, .035));
  put(c, face, length((h - vec2(.03, .015)) * vec2(.7, 1.6)) - .016, skin);
  float crown = min(seg(h, vec2(-.02, .06), vec2(-.07, .2), .075, .045), seg(h, vec2(-.07, .2), vec2(.02, .33), .045, .006));
  crown = min(crown, min(seg(h, vec2(-.07, .02), vec2(-.17, .1), .04, .025), seg(h, vec2(-.17, .1), vec2(-.15, .2), .025, .004)));
  put(c, crown, min(holes(h, vec2(-.02, .07), vec2(-.07, .2), 4., .014), min(holes(h, vec2(.02, .075), vec2(-.02, .18), 3., .009), length(h - vec2(-.155, .1)) - .011)), gold);
  put(c, seg(q, shoulder, elbow, .038, .028), min(length(q - shoulder) - .01, holes(q, mix(shoulder, elbow, .35), mix(shoulder, elbow, .7), 2., .009)), skin);
  put(c, min(seg(q, elbow, wrist, .029, .018), seg(q, wrist, wrist + vec2(.05, .03), .02, .008)), length(q - elbow) - .009, skin);
  // His sword
  vec2 up = normalize(vec2(.45, .9));
  put(c, min(seg(q, wrist - up * .06, wrist + up * .34, .013, .004), seg(q, wrist + up * .05 + vec2(-.05, .025), wrist + up * .05 + vec2(.05, -.025), .009, .009)), 1., gold);
  // The dragon on the right: a chain of plates, a horned head and a jaw that snaps
  q = p - vec2(.72, -.18);
  stick(c, q, vec2(.02, -.05), vec2(.05, -1.));
  stick(c, q, vec2(-.2, .3), vec2(-.12, -1.));
  for (int i = 13; i >= 0; i--) {
    float t = float(i) / 13.;
    vec2 at = vec2(-.13 + .4 * sin(t * 4.2 + .25), .33 - t * .85 + .03 * sin(time * 1.6 + t * 5.));
    vec2 s = q - at;
    float size = mix(.115, .05, t), a = atan(s.y, s.x);
    float plate = length(s) - size - size * .13 * abs(sin(a * 5.));
    put(c, plate, min(rosette(s, size * .75), length(s) - size * .1), mod(float(i), 2.) < .5 ? green : gold);
  }
  h = q - vec2(-.2, .47);
  float snap = .22 + .12 * beat;
  float skull = blend(length(h * vec2(.85, 1.)) - .1, seg(h, vec2(-.06, 0.), vec2(-.27, .0), .06, .035), .06);
  skull = min(skull, length(h - vec2(-.28, .03)) - .032);
  skull = min(skull, min(seg(h, vec2(.03, .08), vec2(.17, .2), .03, .004), seg(h, vec2(.07, .04), vec2(.24, .1), .026, .004)));
  for (int i = 0; i < 4; i++) skull = min(skull, seg(h, vec2(-.13 - .045 * float(i), -.02), vec2(-.135 - .045 * float(i), -.075), .013, .001));
  put(c, skull, min(min(length((h - vec2(-.04, .035)) * vec2(.8, 1.3)) - .021, length(h - vec2(-.28, .035)) - .01), holes(h, vec2(-.1, .02), vec2(-.22, .012), 3., .009)), green);
  vec2 j = (h - vec2(.0, -.06)) * turn(snap);
  put(c, min(seg(j, vec2(0.), vec2(-.23, -.0), .045, .016), seg(j, vec2(-.2, .0), vec2(-.21, .05), .012, .001)), min(length(j) - .01, holes(j, vec2(-.06, 0.), vec2(-.16, 0.), 3., .009)), red);
  // Edges of the little stage
  if (on > .5) c *= mix(.25, 1., smoothstep(0., .25, min(aspect - abs(p.x), 1. - abs(p.y)) + .02));
  return c;
}
`,
  },
});
