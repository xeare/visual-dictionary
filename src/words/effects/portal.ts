import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Portal',
  summary: 'Glowing doorway to another place',
  meaning:
    'A hole in the air with a swirling, glowing rim. Inside it you see a completely different place, so it is clear that stepping through takes you there.',
  ask: 'Add a portal: an oval opening with a bright swirling rim that shows the destination inside, moving with the viewpoint like a real window. Do not fill it with a flat glow.',
  right: [
    'You see another place inside',
    'The rim swirls and lights the floor',
    'The view shifts as you walk past',
  ],
  wrong: [
    'A glowing disc with nothing behind it, which reads as a lamp',
    'A picture of this same room (that is a mirror)',
    'A flat photo that does not shift as you move',
  ],
  searches:
    'teleport gate doorway stargate rift dimension warp other world hole swirl vortex entrance rick and morty level exit travel',
  confusedWith: ['mirror-reflections', 'magic-circle', 'energy-shield', 'iris-wipe', 'blink'],
  order: 139,
  picture: {
    kind: 'painted',
    still: 1.2,
    glsl: /* glsl */ `
vec3 beach(vec2 q) {
  // The view slides a little, the way it does through a real window
  q.x += .08 * sin(time * .8);
  vec3 c = mix(vec3(.75, .9, .95), vec3(.12, .45, .9), smoothstep(.0, .75, q.y));
  c = mix(c, vec3(1.3, 1.2, .8), smoothstep(.1, .085, length(q - vec2(.2, .47))));
  c = mix(c, vec3(1.), .85 * smoothstep(.5, .62, fbm(q * vec2(2.2, 5.) + vec2(time * .05, 2.))) * smoothstep(.1, .3, q.y));
  float sea = .06;
  if (q.y < sea) c = mix(vec3(.05, .55, .62), vec3(.02, .28, .55), smoothstep(-.25, sea, q.y)) + .12 * smoothstep(.62, .7, noise(vec2(q.x * 9., q.y * 55. + time)));
  float hill = .06 + .16 * exp(-pow((q.x + .3) * 4.5, 2.));
  if (q.y < hill && q.y > sea) c = vec3(.1, .36, .2);
  float shore = -.2 + .05 * sin(q.x * 5. + 1.);
  c = mix(c, vec3(.95), smoothstep(.03, .02, abs(q.y - shore)));
  if (q.y < shore - .02) c = vec3(.92, .72, .42) * (.95 + .1 * noise(q * 60.));
  // A palm
  vec2 k = q - vec2(-.27, -.36);
  float lean = k.x - .32 * k.y * k.y;
  c = mix(c, vec3(.36, .2, .09), smoothstep(.026, .018, abs(lean)) * step(0., k.y) * step(k.y, .68));
  vec2 top = k - vec2(.15, .68);
  for (int i = 0; i < 7; i++) {
    float a = -.35 + float(i) * .64;
    vec2 d = top * turn(-a);
    d.y += .9 * d.x * d.x * (cos(a) > 0. ? 1. : -1.);
    c = mix(c, vec3(.05, .38, .14) * (.8 + .06 * float(i)), smoothstep(.006, -.004, abs(d.y) - .035 * sin(clamp(d.x / .3, 0., 1.) * PI)) * step(0., d.x) * step(d.x, .3));
  }
  return c;
}
vec3 picture(vec2 p) {
  float ground = -.58;
  vec2 e = (p - vec2(0., .1)) * vec2(1.32, 1.);
  float r = length(e), a = atan(e.y, e.x), size = .74;
  // A gloomy dungeon
  vec2 b = p * vec2(2.2, 4.4);
  b.x += .5 * mod(floor(b.y), 2.);
  vec2 in_ = abs(fract(b) - .5);
  vec3 c = vec3(.075, .07, .1) * (in_.x > .475 || in_.y > .45 ? .5 : .75 + .5 * hash(floor(b)));
  vec3 rim = vec3(.75, .16, 1.25);
  float spill = exp(-3.2 * max(r - size, 0.));
  if (p.y < ground) {
    float deep = 1. / (ground + .16 - p.y);
    vec2 tile = abs(fract(vec2(p.x * deep, deep * 1.3)) - .5);
    c = vec3(.085, .08, .11) * (max(tile.x, tile.y) > .465 ? .55 : 1.);
    spill = exp(-2.1 * length((p - vec2(0., ground)) * vec2(.8, 1.9)));
  }
  c += rim * spill * (p.y < ground ? .45 : .28) * (.6 + .4 * step(ground, p.y));
  // Swirling edge
  float wisps = fbm(vec2(a * 2.546 + r * 7. - time * 1.6, r * 5.)) * .5 + fbm(vec2((a < 0. ? a + 2. * PI : a) * 2.546 + r * 7. - time * 1.6, r * 5. + 9.)) * .5;
  float edge = size + .13 * (wisps - .5);
  if (r < edge) {
    vec3 empty = mix(rim * .75, vec3(1.3, .8, 1.5), .5 + .5 * sin(a * 3. - log(r + .05) * 5. - time * 2.) * smoothstep(0., .3, r));
    c = mix(empty * (.65 + .35 * r), beach(p - vec2(0., .1)), on);
  }
  float band = abs(r - edge + .03);
  c = mix(c, rim, smoothstep(.1, .045, band));
  c = mix(c, vec3(1.5, 1.05, 1.7), smoothstep(.045, .012, band - .012 * sin(a * 9. + r * 20. - time * 5.)));
  c += rim * .5 * exp(-band * 13.);
  return c;
}
`,
  },
});
