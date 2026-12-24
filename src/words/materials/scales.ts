import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Scales',
  summary: 'Overlapping plates like a dragon’s skin',
  meaning:
    'Small, hard plates that overlap like roof tiles, each covering the root of the next. Seen on fish, snakes and dragons, and copied in armor. They get smaller toward tips and joints.',
  ask: 'Cover it in scales: rows of overlapping pointed plates, each row shifted by half a plate, tips lifted and casting small shadows, shrinking toward narrow parts. Do not stretch one flat pattern over the shape.',
  right: ['Each plate overlaps the next, like roof tiles', 'Scales shrink smoothly toward the tip'],
  wrong: [
    'Cracks between flat cells that never overlap',
    'Round mirrors flashing (those are sequins)',
    'Same-size scales squashed at the ends',
  ],
  searches:
    'dragon egg fish snake lizard reptile skin mermaid scale mail armor pangolin roof tiles shingles plates scaly game of thrones',
  confusedWith: [
    'sequins',
    'leather-grain',
    'normal-map',
    'chainmail',
    'feathers',
    'chitin',
    'wrinkled-skin',
  ],
  order: 77,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.6, .46, .32);
const float around = 17.;
vec3 squash(vec3 p) { vec3 q = p - vec3(0., .84, 0.); return vec3(q.x / (1. - .24 * q.y), q.y * .8, q.z / (1. - .24 * q.y)); }
// How raised the plate here is, how far down it (0 root, 1 tip), and which one it is.
vec4 plate(vec3 q) {
  float down = acos(clamp(q.y / length(q), -.999, .999)), u = atan(q.x, q.z) / (2. * PI) * around;
  float w = log(tan(down * .5)) / (2. * PI) * around * 1.35;
  for (int j = 2; j >= 0; j--) {
    float row = floor(w) - float(j), odd = .5 * mod(row, 2.);
    float id = floor(u - odd), side = abs(u - odd - id - .5), l = (w - row) / 2.15;
    if (l < 1. && side < .56 * sqrt(1. - l * l * l) * (1. - .25 * l))
      return vec4((.35 + .65 * l) * (1. - 1.3 * side * side), l, mod(id, around), row);
  }
  return vec4(0.);
}
float shape(vec3 p) {
  vec3 q = squash(p);
  float d = length(q) - .67;
  if (on > .5 && d < .09) d -= .062 * plate(q).x * min(1., 1.5 * length(q.xz));
  return d * .62;
}
Material material(vec3 p, inout vec3 n) {
  vec4 s = plate(squash(p));
  vec3 green = vec3(.015, .2, .13);
  vec3 skin = mix(vec3(.004, .05, .045), vec3(.05, .42, .2), s.y) * (.75 + .5 * hash(s.zw + 2.));
  skin = mix(skin, vec3(.75, .6, .16), smoothstep(.8, .98, s.y));
  return Material(mix(green, skin, on), 0., .34, vec3(0.), .25, 1.);
}
`),
  },
});
