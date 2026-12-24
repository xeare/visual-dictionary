import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Paper cutout',
  summary: 'Stacked layers of cut paper',
  meaning:
    'Everything looks cut from sheets of colored paper with scissors and stacked in layers. You see paper grain, a pale cut edge around each piece, and the shadow it drops on the sheet behind.',
  ask: 'Use a paper cutout style: flat, grainy colored paper in stacked layers, each piece with a thin pale cut edge and a soft shadow on the layer behind. No ink outlines or shading inside pieces.',
  right: [
    'Each piece drops a shadow on the one behind',
    'A thin pale edge where the paper was cut',
    'Fine paper grain in every color',
  ],
  wrong: [
    'Flat shapes with no edge, grain or shadow (that is flat vector)',
    'Dark lines around the pieces (that is ligne claire)',
    'Rounded, dented shapes (that is claymation)',
  ],
  searches:
    'papercraft paper craft cut out construction paper collage layered scissors cardboard diorama pop-up book tearaway paper mario south park handmade shadow box',
  confusedWith: [
    'flat-vector',
    'claymation',
    'parallax',
    'ligne-claire',
    'parallax-scrolling',
    'felt',
    'papercraft',
    'shadow-puppets',
    'crumpled-paper',
  ],
  order: 18,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
float slab(vec2 p, float low, float high, float wideLow, float wideHigh) {
  float w = mix(wideLow, wideHigh, clamp((p.y - low) / (high - low), 0., 1.));
  return max(abs(p.x) - w, abs(p.y - (low + high) * .5) - (high - low) * .5);
}
float rod(vec2 p, vec2 a, vec2 b, float r) { return capsule(vec3(p, 0.), vec3(a, 0.), vec3(b, 0.), r); }
// The fighter in pieces, standing on 0,0 and about 2 tall
float boots(vec2 p) { return min(box(p - vec2(-.13, .16), vec2(.1, .2), .04), box(p - vec2(.15, .16), vec2(.1, .2), .04)); }
float tail(vec2 p) { p -= vec2(-.15, .92); p *= turn(-.55 - .06 * sin(time * 2.)); return max(slab(p.yx * vec2(1., -1.), 0., .95, .1, .15), -(p.x + 1.05 + abs(p.y) * -.9 + .02)); }
float coat(vec2 p) { return slab(p, .3, 1., .43, .2) - .02; }
float face(vec2 p) { return length(p - vec2(0., 1.25)) - .39; }
float eyes(vec2 p) { return min(length((p - vec2(.08, 1.18)) * vec2(1., .68)) - .052, length((p - vec2(.28, 1.18)) * vec2(1., .68)) - .052); }
float cap(vec2 p) { p.y -= 1.34; return min(max(length(p) - .47, -p.y), rod(p, vec2(0., .44), vec2(-.05, .62), .045)); }
float band(vec2 p) { return box(p - vec2(0., 1.36), vec2(.5, .065), .06); }
float scarf(vec2 p) { return box(p - vec2(0., .95), vec2(.29, .095), .09); }
vec2 hold(vec2 p) { p -= vec2(.06, .76); p *= turn(.55); return p; }
float sleeve(vec2 p) { return rod(hold(p), vec2(0.), vec2(.34, 0.), .085); }
float hand(vec2 p) { return length(hold(p) - vec2(.44, 0.)) - .1; }
float guard(vec2 p) { return box(hold(p) - vec2(.56, 0.), vec2(.045, .18), .03); }
float blade(vec2 p) { p = hold(p) - vec2(.6, 0.); return max(max(abs(p.y) - .068, -p.x), (p.x + abs(p.y) - .92) * .707); }

vec2 stand(vec2 p) { return (p - vec2(-.12, -.8)) / .8; }
float sun(vec2 p) { return length(p - vec2(.5, .42)) - .34; }
float clouds(vec2 p) {
  p.x -= .03 * sin(time * .8);
  float d = min(length(p - vec2(-.95, .55)) - .16, min(length(p - vec2(-.75, .62)) - .2, length(p - vec2(-.55, .55)) - .14));
  d = min(d, box(p - vec2(-.75, .47), vec2(.34, .08), .08));
  d = min(d, min(length(p - vec2(.72, .2)) - .12, length(p - vec2(.88, .23)) - .15));
  return min(d, box(p - vec2(.85, .13), vec2(.32, .065), .06));
}
float farHill(vec2 p) { return (p.y + .08 - .2 * sin(p.x * 2.6 + 2.6)) * .85; }
float nearHill(vec2 p) {
  float d = (p.y + .42 - .13 * sin(p.x * 3. + .4)) * .9;
  for (int i = 0; i < 4; i++) {
    vec2 q = p - vec2(i < 2 ? -1.12 + .32 * float(i) : .5 + .36 * float(i), -.42);
    d = min(d, max(abs(q.x) * .9 + (q.y - .62) * .36, -q.y - .3));
  }
  return d;
}
float ground(vec2 p) { return (p.y + .72 - .04 * sin(p.x * 4. + 1.)) * .95; }
// A sheet at the very front with a wide hole cut in it, like a window
float frame_(vec2 p) {
  float wave = .05 * sin(atan(p.y, p.x) * 11.);
  return -box(p, vec2(aspect - .07, .93), .34) - .045 + wave * .6;
}
vec3 sheet(vec3 under, vec2 p, float d, float shade, vec3 color, float lift) {
  // The shadow falls on whatever lies behind this piece
  under *= 1. - on * .62 * smoothstep(.05 * lift, -.035 * lift, shade);
  float grain = noise(p * 120. * turn(.7)) * .6 + noise(p * vec2(260., 70.) * turn(.5)) * .4;
  vec3 c = color * mix(1., .74 + .5 * grain, on);
  c = mix(c, mix(color, vec3(1.), .72), on * smoothstep(-.017, -.011, d));
  return mix(under, c, smoothstep(.003, -.003, d));
}
#define PIECE(f, color, lift) c = sheet(c, p, f(p) + rough, f(p + vec2(.028, .05) * lift), color, lift);
#define PART(f, color, lift) c = sheet(c, p, f(q) * .8 + rough, f(q + vec2(.03, .055) * lift) * .8, color, lift);
vec3 picture(vec2 p) {
  // Scissors never cut a perfect curve
  float rough = on * .012 * (noise(p * 13.) - .5);
  vec2 q = stand(p);
  vec3 c = vec3(.98, .62, .36) * mix(1., .8 + .4 * noise(p * 90.), on);
  PIECE(sun, vec3(1., .88, .55), 1.)
  PIECE(farHill, vec3(.86, .27, .2), 1.2)
  PIECE(clouds, vec3(1., .93, .84), 1.5)
  PIECE(nearHill, vec3(.42, .07, .16), 1.3)
  PIECE(ground, vec3(.16, .03, .12), 1.3)
  PART(tail, vec3(1., .5, .03), .9)
  PART(boots, vec3(.35, .16, .1), .7)
  PART(coat, vec3(.03, .3, .5), 1.)
  PART(face, vec3(.95, .68, .42), .8)
  c = mix(c, vec3(.03, .02, .03), smoothstep(.004, -.004, eyes(q)));
  PART(cap, vec3(.36, .12, .05), .7)
  PART(band, vec3(.17, .05, .03), .5)
  PART(scarf, vec3(1., .5, .03), .7)
  PART(blade, vec3(.75, .82, .86), 1.)
  PART(sleeve, vec3(.05, .38, .6), .8)
  PART(guard, vec3(.17, .05, .03), .5)
  PART(hand, vec3(.95, .68, .42), .5)
  PIECE(frame_, vec3(.03, .2, .22), 1.9)
  return c;
}
`,
  },
});
