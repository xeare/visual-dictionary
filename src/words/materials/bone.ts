import { defineWord } from '../../dictionary/word';
import { cells } from '../../pictures/cells';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Bone',
  summary: 'Pitted ivory with hairline cracks',
  meaning:
    'Old bone is ivory to yellow-brown, not white. The shaft is smooth with fine lengthwise cracks, the ends are covered in tiny holes like a sponge, and dirt settles in the hollows.',
  ask: 'Make it look like old bone: matte ivory with yellow-brown stains in the hollows, tiny sponge-like pits at the knobby ends, and hairline cracks along the shaft. Do not make it pure white or glossy.',
  right: ['Tiny pits gathered at the ends', 'Darker stains in the hollows'],
  wrong: ['Clean white that looks like plastic', 'Rings and grain (that is wood grain)'],
  searches:
    'skeleton skull ivory bones necromancer dungeon graveyard tusk horn antler undead ribs ancient dry old',
  confusedWith: ['fossil-imprint', 'wood-grain', 'coral', 'crackle-glaze'],
  order: 192,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
${cells}
vec3 backdrop = vec3(.2, .23, .3);
vec3 local(vec3 p) { p -= vec3(0., .78, 0.); p.xy *= turn(.5); p.xz *= turn(.25); return p; }
float shape(vec3 p) {
  vec3 q = local(p);
  float side = sign(q.x), x = abs(q.x);
  float d = length(vec2(q.y * 1.1, q.z)) - (.15 + .1 * smoothstep(.3, .95, x));
  d = max(d, x - .95);
  d = blend(d, length(vec3(x - .98, abs(q.y) - .17, q.z)) - (side > 0. ? .225 : .2), .1);
  return blend(d, length(vec3(q.x + .82, q.y - .2, q.z - .08)) - .13, .12) * .85;
}
Material material(vec3 p, inout vec3 n) {
  vec3 q = local(p);
  float ends = smoothstep(.62, .92, abs(q.x) + .12 * noise(q * 6.));
  Cell c = cells(q * 27.);
  float pit = smoothstep(.36, .2, length(c.toward)) * step(.35, hash(c.id)) * ends * on;
  n = normalize(n + c.toward * pit * 1.1);
  float hollow = smoothstep(.35, .0, abs(q.y)) * smoothstep(.75, .95, abs(q.x)) + smoothstep(.45, .7, fbm(q * vec3(2.5, 5., 5.)));
  float lines = abs(noise(vec3(q.x * 2.2, q.yz * 13.)) - .5), crack = smoothstep(.022, .006, lines) * smoothstep(.85, .6, abs(q.x)) * step(.42, noise(q * 3.5 + 8.)) * on;
  vec3 ivory = mix(vec3(.82, .72, .52), vec3(.42, .25, .1), clamp(hollow * .75, 0., 1.)) * (.85 + .3 * noise(q * vec3(6., 40., 40.)));
  ivory = mix(ivory, vec3(.1, .05, .025), max(pit * .85, crack * .8));
  return Material(mix(vec3(.84, .84, .84), ivory, on), 0., mix(.3, .7, on), vec3(0.), 0., 1.);
}
`),
  },
});
