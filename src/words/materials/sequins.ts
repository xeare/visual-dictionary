import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Sequins',
  summary: 'Overlapping shiny discs that flash separately',
  meaning:
    'Small shiny discs sewn onto cloth in overlapping rows. Each one hangs at its own angle, so some flash while the ones beside them stay dark, and the flashes change as the cloth moves.',
  ask: 'Cover it in sequins: rows of small overlapping round discs, each a flat mirror tilted slightly differently, so single discs flash and go dark on their own as it moves. Do not use random specks.',
  right: ['Round discs you can count', 'Neighbors differ sharply in brightness'],
  wrong: [
    'Tiny specks under a smooth coat (those are metal flakes)',
    'Dull plates (those are scales)',
    'One smooth highlight across everything',
  ],
  searches:
    'sparkly dress glitter disco party gown paillettes spangles stage costume glam shiny discs mermaid cushion showgirl flip',
  confusedWith: ['metal-flakes', 'scales', 'sheen', 'chainmail', 'feathers'],
  order: 54,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.1, .04, .18);
float heart(vec2 p) {
  p.x = abs(p.x);
  if (p.y + p.x > 1.) return length(p - vec2(.25, .75)) - .35355;
  vec2 a = p - vec2(0., 1.), b = p - .5 * max(p.x + p.y, 0.);
  return sqrt(min(dot(a, a), dot(b, b))) * sign(p.x - p.y);
}
float shape(vec3 p) {
  p.xz *= turn(.2);
  vec2 w = vec2(heart((p.xy - vec2(0., .03)) / 1.55) * 1.55 + .3, abs(p.z) * 1.15);
  return (length(max(w, 0.)) + min(max(w.x, w.y), 0.) - .3) * .8;
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = p;
  q.xz *= turn(.2);
  if (on < .5) return Material(vec3(.6, .015, .07), 0., .4, vec3(0.), 0., 1.);
  const vec2 pitch = vec2(.135, .085);
  vec2 row = floor(q.xy / pitch), best = vec2(0.);
  float away = 9.;
  // Upper rows hang over lower ones, so the last disc that covers this point is on top.
  for (int j = -1; j <= 2; j++) for (int i = -1; i <= 1; i++) {
    float r = row.y + float(j);
    vec2 id = vec2(floor(q.x / pitch.x - .5 * mod(r, 2.)) + float(i), r);
    float d = length(q.xy - (id + vec2(.5 + .5 * mod(r, 2.), 0.)) * pitch);
    if (d < .083) { away = d; best = id; }
  }
  vec2 tilt = vec2(hash(best), hash(best + 17.)) - .5;
  tilt += .16 * sin(time * 1.3 + 6.28 * vec2(hash(best + 5.), hash(best + 9.)));
  n = normalize(n + vec3(tilt * .95, 0.));
  float lip = smoothstep(.083, .07, away), hole = smoothstep(.013, .009, away);
  vec3 foil = mix(vec3(.75, .01, .08), vec3(1., .1, .22), hash(best + 3.));
  return Material(foil * mix(.3, 1., lip) * (1. - .9 * hole), .85, .2, vec3(.05, 0., .006), 0., 1.3);
}
`),
  },
});
