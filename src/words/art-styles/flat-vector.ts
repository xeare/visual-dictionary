import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Flat vector',
  summary: 'Clean shapes, one plain color each',
  meaning:
    'A flat 2D drawing built from simple, smooth shapes, each filled with a single color. No outlines, no shading and no texture, like an app illustration or a modern poster.',
  ask: 'Use a flat vector style: simple 2D shapes with smooth, crisp edges, one solid color each and a small palette. No outlines, gradients, texture or shadows. This is not flat shading, which shows 3D triangles.',
  right: [
    'One even color inside each shape',
    'Smooth, simple curves and crisp edges',
    'Shapes stand apart by color alone, with no lines',
  ],
  wrong: [
    'Triangles showing on a 3D model (that is flat shading)',
    'Black lines around everything (that is ligne claire)',
    'Shadows and paper edges between the layers (that is paper cutout)',
  ],
  searches:
    'flat design flat 2d minimalist minimal simple shapes app illustration infographic poster svg illustrator kurzgesagt no shading no outline solid colors clean geometric',
  confusedWith: [
    'graybox',
    'flat-shading',
    'ligne-claire',
    'paper-cutout',
    'posterization',
    'crayon',
    'gouache',
  ],
  order: 17,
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

// One shape. Without the style it is rounded, lit from the upper left, textured and casts a shadow.
vec3 shape(vec3 under, vec2 p, float d, vec3 color, float plump) {
  float inside = smoothstep(.0025, -.0025, d);
  vec2 slope = vec2(dFdx(d), dFdy(d));
  slope /= max(length(slope), 1e-5);
  float side = clamp(1. + d / plump, 0., 1.);
  vec3 n = vec3(slope * side, sqrt(max(1. - side * side, 0.)));
  float lit = max(dot(n, normalize(vec3(-.55, .65, .6))), 0.);
  vec3 full = color * (.22 + 1. * lit) * (.72 + .56 * fbm(p * 16.)) + vec3(.45) * pow(lit, 24.) * step(plump, .45);
  under *= 1. - (1. - on) * .45 * smoothstep(.07, 0., d);
  return mix(under, mix(full, color, on), inside);
}
float puff(vec2 p) {
  return min(box(p, vec2(.36, .075), .075), min(length(p - vec2(-.08, .07)) - .14, length(p - vec2(.12, .05)) - .1));
}
vec3 picture(vec2 p) {
  vec2 q = (p - vec2(-.22, -.86)) / .88;
  vec3 c = vec3(.07, .55, .52);
  c = mix(c * (1.25 - .7 * p.y) * (.8 + .4 * fbm(p * 5.)), c, on);
  c = shape(c, p, length(p - vec2(.62, .3)) - .42, vec3(1., .78, .3), .42);
  c = shape(c, p, puff(p - vec2(.78 + .03 * sin(time * .7), .18)), vec3(.93, .96, .9), .12);
  c = shape(c, p, puff(p - vec2(-.98 + .03 * sin(time * .7), .62)), vec3(.93, .96, .9), .12);
  c = shape(c, p, length((p - vec2(-.95, -1.25)) * vec2(.8, 1.)) - 1.02, vec3(.03, .36, .4), .5);
  c = shape(c, p, length((p - vec2(.95, -1.45)) * vec2(.75, 1.)) - 1.08, vec3(.02, .24, .31), .5);
  // Round trees on sticks
  for (int i = 0; i < 2; i++) {
    vec2 t = p - vec2(i == 0 ? 1.12 : .8, i == 0 ? -.32 : -.42);
    c = shape(c, p, box(t + vec2(0., .1), vec2(.018, .22), .01), vec3(.02, .1, .18), .02);
    c = shape(c, p, box(t - vec2(0., .2), vec2(.11, .2), .11), vec3(.95, .3, .2), .11);
  }
  c = shape(c, p, .9 * (p.y + .74), vec3(.015, .11, .2), .3);
  c = shape(c, p, tail(q) * .8, vec3(1., .6, .05), .1);
  c = shape(c, p, boots(q) * .8, vec3(.3, .08, .1), .08);
  c = shape(c, p, coat(q) * .8, vec3(.9, .2, .18), .24);
  c = shape(c, p, face(q) * .8, vec3(1., .72, .5), .32);
  c = shape(c, p, eyes(q) * .8, vec3(.015, .04, .1), .04);
  c = shape(c, p, cap(q) * .8, vec3(.42, .1, .12), .3);
  c = shape(c, p, band(q) * .8, vec3(.2, .04, .08), .06);
  c = shape(c, p, scarf(q) * .8, vec3(1., .6, .05), .08);
  c = shape(c, p, blade(q) * .8, vec3(.93, .96, .9), .05);
  c = shape(c, p, sleeve(q) * .8, vec3(.68, .1, .13), .07);
  c = shape(c, p, guard(q) * .8, vec3(.2, .04, .08), .04);
  return shape(c, p, hand(q) * .8, vec3(1., .72, .5), .08);
}
`,
  },
});
