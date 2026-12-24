import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Snow cover',
  summary: 'Snow settles on upward faces',
  meaning:
    'Snow lies on everything that faces the sky, thick on flat tops and thin on slopes, and leaves walls and undersides bare.',
  ask: 'Add snow cover: put snow on surfaces that face up, thicker on flat tops, fading out on slopes and leaving walls and undersides bare.',
  right: ['Tops are white, sides are bare', 'Rounded, uneven edges where it ends'],
  wrong: ['Everything tinted white', 'Snow on walls and undersides'],
  searches:
    'snowy winter frost white roof rooftop covered mountain christmas cold settled accumulation frozen',
  confusedWith: ['moss', 'snowfall', 'ice-and-frost', 'dust-layer'],
  order: 230,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float hut(vec3 p, float snow) {
  vec3 q = p;
  q.xz *= turn(.55);
  float walls = box(q - vec3(0., .45, 0.), vec3(.72, .5, .56), .02);
  vec2 r = vec2(abs(q.z), q.y - 1.42);
  float slope = dot(r, normalize(vec2(.78, .85))), under = slope + .1;
  float roof = max(max(slope - snow * .07, -under), max(abs(q.x) - .9 - snow * .02, .72 - q.y));
  float chimney = box(q - vec3(.38, 1.35, .1), vec3(.11, .3, .11), .01);
  if (snow > 0.) chimney = blend(chimney, box(q - vec3(.38, 1.68, .1), vec3(.12, .045, .12), .04), .03);
  return min(min(walls, roof * .9), chimney);
}
float pine(vec3 p, float snow) {
  float d = capsule(p, vec3(0.), vec3(0., .4, 0.), .06);
  for (int i = 0; i < 3; i++) {
    float f = float(i);
    d = min(d, cone(p - vec3(0., .3 + f * .38, 0.), .5 - f * .11, .62) - snow * .018);
  }
  return d * .85;
}
float things(vec3 p) {
  float snow = on * (.75 + .5 * noise(p * 5.));
  float d = min(hut(p - vec3(.2, 0., 0.), snow), pine(p - vec3(-1.35, 0., .25), snow));
  return min(d, pine((p - vec3(1.75, 0., -.8)) * 1.05, snow));
}
float map(vec3 p) { return min(things(p), p.y - on * (.05 + .07 * noise(p.xz * 2.2))); }
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 2.2, 5.6), way = ray(p, from, vec3(.1, .72, 0.), 3.35), light = normalize(vec3(-.6, .75, .55));
  float t = march(from, way, 16.);
  vec3 sky = mix(vec3(.72, .78, .84), vec3(.35, .52, .72), smoothstep(-.25, .15, way.y));
  if (t < 0.) return sky;
  vec3 at = from + way * t, n = normalAt(at), c;
  float seen = shadow(at + n * .01, light, .12), open = occlusion(at, n);
  if (things(at) > .01) c = vec3(.2, .27, .08) * (.8 + .4 * noise(at.xz * 14.));
  else if (at.x < -.75 || at.x > 1.25) c = at.y < .3 ? vec3(.15, .08, .04) : vec3(.03, .14, .07);
  else {
    vec3 q = at - vec3(.2, 0., 0.);
    q.xz *= turn(.55);
    bool chimney = abs(q.x - .38) < .15 && abs(q.z - .1) < .15 && q.y > 1.1, roof = q.y > .75 && abs(n.y) > .3;
    c = chimney ? vec3(.35, .1, .06) : roof ? vec3(.42, .08, .05) * (.75 + .5 * step(.12, fract(q.y * 7.))) : vec3(.42, .24, .12) * (.75 + .4 * step(.1, fract(q.y * 6.)));
    if (q.z > .55 && abs(q.x + .3) < .15 && q.y < .62) c = vec3(.1, .05, .03);
    if (q.z > .55 && abs(q.x - .3) < .16 && abs(q.y - .5) < .13) c = vec3(1.6, 1., .35);
  }
  float white = on * smoothstep(.42, .6, n.y + .16 * (noise(at * 9.) - .5));
  c = mix(c, vec3(.86, .92, 1.), white);
  c *= vec3(1.05, .98, .88) * max(dot(n, light), 0.) * seen + vec3(.3, .36, .46) * (.5 + .5 * n.y) * open;
  return mix(c, sky, smoothstep(5., 14., t - 3.));
}
`,
  },
});
