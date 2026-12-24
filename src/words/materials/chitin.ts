import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Chitin',
  summary: 'Glossy jointed shell of an insect',
  meaning:
    'The hard outer shell of beetles, crabs and scorpions. It comes in smooth, glossy plates with fine grooves, divided by deep joints so the animal can move. Often used for alien armor.',
  ask: 'Cover it in chitin: smooth, hard, glossy plates with fine lengthwise grooves, split by deep dark joints, with a slight color shift in the shine. Do not make it soft, wet or evenly bumpy.',
  right: ['Separate plates with dark joints between', 'Glassy shine on curved shells'],
  wrong: [
    'Many small overlapping plates (those are scales)',
    'Soft or furry skin',
    'One smooth blob with no joints',
  ],
  searches:
    'beetle bug insect shell exoskeleton carapace crab scorpion alien armor zerg hard shiny scarab cockroach ant',
  confusedWith: ['scales', 'clear-coat', 'iridescence', 'panel-lines', 'leather-grain'],
  order: 80,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.86, .76, .42);
vec3 local(vec3 p) { p -= vec3(0., .82, 0.); p.yz *= turn(-.12); p.xy *= turn(.2); p.xz *= turn(-.25); return p; }
float egg(vec3 q, vec3 r) { return (length(q / r) - 1.) * min(r.x, min(r.y, r.z)); }
float legs(vec3 q) {
  q.x = abs(q.x);
  float d = 9.;
  for (int i = 0; i < 3; i++) {
    float k = float(i) - 1.;
    vec3 knee = vec3(.74, .1 - .42 * k + .12, .02), foot = vec3(.86 + .08 * k * k, -.06 - .62 * k, -.12);
    d = min(d, min(capsule(q, vec3(.3, .1 - .25 * k, -.05), knee, .042), capsule(q, knee, foot, .025)));
  }
  return d;
}
float shell(vec3 q) {
  vec3 s = vec3(abs(q.x), q.yz);
  float back = egg(q - vec3(0., -.2, 0.), vec3(.5, .62, .32));
  float chest = egg(q - vec3(0., .36, .02), vec3(.42, .23, .27)), head = egg(q - vec3(0., .6, .02), vec3(.22, .16, .18));
  float horn = min(capsule(q, vec3(0., .66, .1), vec3(0., .86, .34), .05), capsule(s, vec3(0., .86, .34), vec3(.1, .98, .36), .032));
  if (on < .5) return blend(blend(back, chest, .22), blend(head, horn, .1), .18);
  back += .018 * smoothstep(.03, .0, abs(q.x)) + .006 * (.5 + .5 * cos(atan(q.x, q.z + .1) * 26.)) * smoothstep(.36, .2, q.y + .05);
  back = max(back, q.y - .19);
  return min(min(back, chest), blend(head, horn, .06));
}
float shape(vec3 p) { vec3 q = local(p); return min(shell(q), legs(q)) * .75; }
Material material(vec3 p, inout vec3 n) {
  vec3 q = local(p);
  if (legs(q) < shell(q)) return Material(vec3(.03, .012, .015), 0., mix(.8, .25, on), vec3(0.), 0., 1.);
  vec3 c = vec3(.22, .025, .05);
  float joint = smoothstep(.02, .0, abs(q.x)) * step(q.y, .19);
  vec3 shift = mix(vec3(.05, .3, .22), vec3(.45, .06, .05), smoothstep(.2, .9, n.z));
  return Material(mix(c, shift * (1. - .85 * joint), on), .35 * on, mix(.85, .2, on), vec3(0.), on, 1.);
}
`),
  },
});
