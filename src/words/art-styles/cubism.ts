import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Cubism',
  summary: 'Broken planes, many views at once',
  meaning:
    'Things are broken into flat, angled pieces, and each piece shows the subject from a different side. The pieces are put back together so you see the front, side and top at the same time.',
  ask: 'Use a cubist style: split the subject into 15 to 30 angular overlapping planes, each showing it from a different viewpoint, with hard edges, a shaded side per plane and muted ochre, gray and brown.',
  right: [
    'The same object seen from several sides at once',
    'Sharp angular planes, each shaded from one edge',
    'Muted ochre, brown and blue-gray, with subject and background interlocked',
  ],
  wrong: [
    'Pieces that all show one normal view, like cracked glass',
    'Colored panes with thick black borders (that is stained glass)',
    'Faceted 3D models from one viewpoint (that is flat shading)',
  ],
  searches:
    'picasso braque juan gris abstract broken fragmented angular shards geometric painting guitar distorted face multiple perspectives fractured modern art',
  confusedWith: ['stained-glass', 'flat-shading', 'glitch'],
  order: 69,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
vec2 near(vec2 a, float d, float id) { return d < a.x ? vec2(d, id) : a; }
// 1 table, 2 wall, 3 guitar, 4 guitar neck, 5 bottle, 6 orange, 7 dark hole
vec2 world(vec3 p) {
  vec2 d = near(vec2(p.y, 1.), p.z + 1.3, 2.);
  vec3 q = p - vec3(-.18, .66, .1);
  q.yz *= turn(.16);
  q.xy *= turn(.5);
  float low = length(q.xy - vec2(0., -.12)) - .5, top = length(q.xy - vec2(0., .5)) - .34;
  float body = max(blend(low, top, .22), abs(q.z) - .11) - .02;
  d = near(d, body, length(q.xy - vec2(0., .2)) < .15 && q.z > 0. ? 7. : 3.);
  d = near(d, box(q - vec3(0., 1.12, .1), vec3(.065, .62, .035), .01), 4.);
  d = near(d, box(q - vec3(0., 1.82, .08), vec3(.11, .16, .035), .02), 4.);
  d = near(d, box(q - vec3(0., -.28, .15), vec3(.17, .03, .03), .01), 4.);
  q = p - vec3(.78, 0., -.25);
  float bottle = blend(cylinder(q - vec3(0., .5, 0.), .22, .48) - .03, cylinder(q - vec3(0., 1.2, 0.), .07, .32) - .02, .25);
  d = near(d, bottle, 5.);
  d = near(d, length(p - vec3(.62, .2, .75)) - .2, 6.);
  return near(d, length(p - vec3(1.02, .18, .62)) - .18, 6.);
}
float map(vec3 p) { return world(p).x; }
vec3 picture(vec2 p) {
  vec2 q = p, middle = vec2(0.);
  float cell = 1., crease = 9., side = 0., view = 0., tall = 0., zoom = 4.4;
  if (on > .5) {
    // Keep cutting the picture in two with straight lines
    for (int i = 0; i < 4; i++) {
      vec2 r = vec2(hash(vec2(cell, 1.7)), hash(vec2(cell, 9.2)));
      float angle = (r.x - .5) * 1.3 + (mod(float(i), 2.) < .5 ? .3 : 1.87);
      float d = dot(p - middle, vec2(cos(angle), sin(angle))) - (r.y - .5) * .34;
      if (abs(d) < crease) { crease = abs(d); side = sign(d); }
      middle += vec2(cos(angle), sin(angle)) * sign(d) * (i < 2 ? .5 : .3);
      cell = cell * 2. + step(0., d);
    }
    view = (hash(vec2(cell, 4.4)) - .5) * 1.25;
    tall = hash(vec2(cell, 7.1)) * 1.1 - .2;
    q += (vec2(hash(vec2(cell, 2.9)), hash(vec2(cell, 6.3))) - .5) * .16;
    q *= turn((hash(vec2(cell, 8.8)) - .5) * .3);
    zoom *= .92 + .2 * hash(vec2(cell, 5.5));
  }
  vec3 from = vec3(5.4 * sin(view), 1.75 + tall, 5.4 * cos(view));
  vec3 way = ray(q, from, vec3(.12, .82, 0.), zoom), light = normalize(vec3(-.6, .8, .7));
  float t = march(from, way, 14.);
  if (t < 0.) t = 14.;
  vec3 at = from + way * t, n = normalAt(at);
  float id = world(at).y;
  vec3 color = id < 1.5 ? vec3(.36, .2, .1) : id < 2.5 ? vec3(.36, .42, .44) : id < 3.5 ? vec3(.72, .38, .12) : id < 4.5 ? vec3(.1, .055, .035)
    : id < 5.5 ? vec3(.07, .19, .13) : id < 6.5 ? vec3(.85, .34, .05) : vec3(.015);
  float lit = max(dot(n, light), 0.) * shadow(at + n * .03, light, .12), open = occlusion(at, n);
  vec3 c = color * (1.05 * lit + .34 * open);
  if (on < .5) return c + shine(n, way, light, color, 0., .3) * lit * .25;
  // Strings and newsprint lines run across some of the planes
  float kind = hash(vec2(cell, 3.3));
  c = mix(vec3(luma(c)) * vec3(1.12, 1., .82), c, .6) * 1.05;
  if (kind > .88) c = mix(c, vec3(.55, .47, .34) * (.45 + .55 * step(.35, fract(p.y * 24.))), .55);
  if (kind < .14) c = mix(c, vec3(.42, .25, .12) * (.7 + .5 * noise(vec2(p.x * 6., p.y * 70.))), .5);
  // Each plane is dark along one edge and fades to light
  c *= side > 0. ? mix(.3, 1.2, smoothstep(0., .22, crease)) : mix(1.6, .8, smoothstep(0., .2, crease));
  c *= .82 + .36 * noise(p * vec2(46., 18.) * turn(view));
  return mix(c, vec3(.03, .022, .018), .85 * smoothstep(.008, .004, crease));
}
`,
  },
});
