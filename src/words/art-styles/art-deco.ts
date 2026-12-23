import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Art deco',
  summary: 'Gold geometry, sunbursts, perfect symmetry',
  meaning:
    'The glamorous style of the 1920s and 1930s, seen on old skyscrapers and cinemas. Bold symmetrical shapes, stepped towers, fans and sunbursts, usually thin gold lines on black or deep green.',
  ask: 'Use an art deco style: strict symmetry, stepped tower shapes, sunburst rays, repeated fans and thin parallel gold lines on black or deep green. Polished and geometric, with no plant curves, grime or gradients.',
  right: [
    'Left and right mirror each other exactly',
    'Stepped shapes, sunbursts and fans',
    'Thin gold lines running side by side on a dark ground',
  ],
  wrong: [
    'Curling stems and flowers (that is art nouveau)',
    'Gears and exposed pipes (that is steampunk)',
    'Uneven or hand-drawn lines',
  ],
  searches:
    'gatsby 1920s 20s 1930s roaring twenties bioshock rapture chrysler empire state building gold black geometric luxury jazz age fan sunburst hollywood theater',
  confusedWith: ['art-nouveau', 'steampunk', 'symmetry'],
  order: 78,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
vec3 gold(vec2 p) {
  float sheen = .5 + .5 * sin(p.x * 3. + p.y * 4.5 + time * .5);
  return mix(vec3(.5, .24, .05), vec3(1., .74, .3), .35 + .65 * sheen * sheen);
}
vec3 fill(vec3 c, vec3 color, float d) { return mix(c, color, smoothstep(.0025, -.0025, d)); }
float line(float d, float w) { return abs(d) - w; }
// The tower, half of it: narrower at every step up
float tower(vec2 q) {
  float d = box(q - vec2(0., -.7), vec2(.4, .42), 0.);
  d = min(d, box(q - vec2(0., -.5), vec2(.31, .5), 0.));
  d = min(d, box(q - vec2(0., -.3), vec2(.225, .52), 0.));
  return min(d, box(q - vec2(0., -.1), vec2(.15, .44), 0.));
}
float crown(vec2 q) { return max(length(q * vec2(1., .62) - vec2(0., .2108)) - .15, .34 - q.y); }
vec3 fan(vec3 c, vec2 q, float size, vec3 metal) {
  float out_ = length(q) / size;
  if (out_ > 1. || q.y < 0. || q.x < 0.) return c;
  c = vec3(.004, .022, .02);
  float blades = 7., a = atan(q.y, q.x) / (PI * .5) * blades;
  c = fill(c, metal, line(fract(a) - .5, .14 * smoothstep(.2, .9, out_)) * size * .22);
  return fill(c, metal, min(line(out_ - .97, .03), min(line(out_ - .84, .012), out_ - .2)) * size);
}
vec3 picture(vec2 p) {
  vec2 q = vec2(abs(p.x), p.y);
  float body = tower(q), top = crown(q), spire = max(q.x - .02 * (1.02 - q.y) / .4, max(.55 - q.y, q.y - .98));
  if (on < .5) {
    // The same tower as an ordinary concrete building
    vec3 c = mix(vec3(.66, .78, .86), vec3(.25, .5, .78), p.y * .5 + .5);
    c = mix(c, vec3(.9), smoothstep(.5, .75, fbm(p * vec2(1.6, 3.) + 2.)));
    vec3 wall = vec3(.48, .45, .41) * (.85 + .25 * fbm(p * 9.)) * (p.x > 0. ? .72 : 1.);
    vec2 w = abs(fract(p * vec2(17., 12.)) - .5);
    vec3 face = w.x < .27 && w.y < .3 ? vec3(.1, .15, .2) : wall;
    c = fill(c, vec3(.3), spire);
    c = fill(c, wall * .9, top);
    c = fill(c, face, body);
    return fill(c, vec3(.2, .22, .2), p.y + .9);
  }
  vec3 metal = gold(p), night = vec3(.003, .02, .018), jade = vec3(.004, .075, .062);
  // Rays fan out from behind the crown
  vec2 s = q - vec2(0., .12);
  float a = atan(s.x, s.y), ray_ = fract(a / PI * 20. + .5) - .5, far = length(s);
  vec3 c = abs(ray_) < .25 ? jade : night;
  c = fill(c, metal, line(abs(ray_) - .25, .02) * far * PI / 20.);
  c = fill(c, metal, line(far - .78, .009));
  c = fill(c, metal, line(far - .83, .004));
  // Shorter towers on both sides
  float side = min(box(q - vec2(.66, -.7), vec2(.12, .52), 0.), box(q - vec2(.66, -.7), vec2(.07, .62), 0.));
  c = fill(c, night, side);
  c = fill(c, metal, line(side + .004, .0045));
  if (side < -.02) c = fill(c, metal, line(fract(q.x * 26.) - .5, .09) / 26.);
  c = fill(c, metal, spire);
  c = fill(c, night, top);
  if (top < 0.) {
    // Arches stacked inside the crown, with triangles between them
    vec2 k = q * vec2(1., .62) - vec2(0., .2108);
    float out_ = length(k), b = atan(k.x, k.y);
    float ringAt = fract(out_ / .05);
    c = fill(c, metal, line(out_ - .05 * floor(out_ / .05 + .5), .0035));
    float tri = abs(fract(b / PI * (3. + 3. * floor(out_ / .05)) + .5) - .5) * 2.;
    if (out_ > .05 && ringAt > .25 && tri < (1. - ringAt) * .8) c = metal;
  }
  c = fill(c, metal, line(top, .006));
  c = fill(c, night, body);
  if (body < 0.) {
    // Piers running straight up, and zigzag bands at each step
    float across = fract(q.x * 22. + .5) - .5;
    c = fill(c, metal, line(across, .13) / 22.);
    float level = q.x < .15 ? .34 : q.x < .225 ? .22 : q.x < .31 ? 0. : -.28;
    float down = level - q.y;
    if (down < .075) {
      c = night;
      c = fill(c, metal, line(down - .036 - .02 * (abs(fract(q.x * 13.3) - .5) * 4. - 1.), .005));
      c = fill(c, metal, line(down - .07, .004));
    }
    c = fill(c, night, q.x - .042);
    c = fill(c, metal, min(line(q.x - .042, .004), line(q.x, .006)));
  }
  c = fill(c, metal, line(body, .006));
  // Fans in the lower corners, and a stepped double frame
  vec2 room = vec2(aspect, 1.) - vec2(q.x, abs(p.y));
  if (p.y < 0.) c = fan(c, room - vec2(.055, .055), .4, metal);
  vec2 e = min(room.x, room.y) < .14 && p.y > 0. && max(room.x, room.y) < .24 ? room - .07 : room;
  float rim = min(e.x, e.y);
  if (rim < .055) c = night;
  c = fill(c, metal, line(rim - .053, .0055));
  return fill(c, metal, line(rim - .034, .0028));
}
`,
  },
});
