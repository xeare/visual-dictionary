import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Double exposure',
  summary: 'Two pictures blended into one',
  meaning:
    'Two photographs recorded on the same piece of film, so one shows through the dark parts of the other. The best-known kind is a person’s outline filled with a landscape, hinting at what is on their mind.',
  ask: 'Make a double exposure: fill the dark outline of the character with a second picture, such as a forest, blended so the face shape stays readable, on a plain light background.',
  right: ['One outline, with another scene living inside it', 'You can still read the outer shape at once'],
  wrong: [
    'Two full pictures at half strength, both muddy',
    'Two copies of the same picture (that is ghosting)',
    'A solid black shape (that is a silhouette)',
  ],
  searches:
    'true detective intro overlay two photos blended head filled with forest multiple exposure superimposed portrait landscape inside poster mind memory',
  confusedWith: ['silhouette-art', 'ghosting', 'frame-within-a-frame'],
  order: 45,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float fill(float d) { return smoothstep(.006, -.006, d); }
float leg(vec2 p, vec2 a, vec2 b, float r) { vec2 pa = p - a, ba = b - a; return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0., 1.)) - r; }
// Head and shoulders from the side, looking right.
float profile(vec2 p) {
  float d = length((p - vec2(-.08, .34)) * vec2(.95, 1.)) - .42;
  d = blend(d, box((p - vec2(.13, .1)) * turn(.1), vec2(.17, .3), .12), .12);
  d = blend(d, leg(p, vec2(.3, .2), vec2(.42, .1), .025), .09);
  d = blend(d, leg(p, vec2(.28, -.02), vec2(.335, -.02), .025), .04);
  d = blend(d, leg(p, vec2(.28, -.09), vec2(.32, -.095), .025), .04);
  d = blend(d, leg(p, vec2(.2, -.2), vec2(.28, -.2), .06), .06);
  d = blend(d, leg(p, vec2(-.14, .1), vec2(-.2, -.6), .19), .12);
  return blend(d, box(p - vec2(-.14, -1.02), vec2(.75, .42), .34), .2);
}
float pines(vec2 p, float base, float gap, float tall, float seed) {
  float d = p.y - base;
  float n = floor(p.x / gap);
  for (int i = -1; i <= 1; i++) {
    float k = n + float(i), h = tall * (.6 + .6 * hash(vec2(k, seed)));
    vec2 q = p - vec2((k + .5 + .35 * (hash(vec2(k, seed + 3.)) - .5)) * gap, base);
    float jag = fract((h - q.y) * 13. / tall * .35) * .035;
    d = min(d, max(abs(q.x) - (h - q.y) * .2 - jag * step(q.y, h), q.y - h) * .8);
  }
  return d;
}
vec3 picture(vec2 p) {
  vec3 paper = mix(vec3(.93, .9, .84), vec3(.8, .78, .74), smoothstep(.5, 1.6, length(p)));
  float head = profile(p);
  // The person as photographed: dark, lit a little from the front.
  vec3 person = vec3(.05, .055, .075) + vec3(.1, .07, .05) * smoothstep(-.16, 0., head) * smoothstep(-.2, .4, p.x);
  vec3 wood = mix(vec3(1., .66, .36), vec3(.25, .5, .62), smoothstep(-.3, .75, p.y));
  wood = mix(wood, vec3(1., .95, .75), fill(length(p - vec2(-.02, .26)) - .13));
  wood = mix(wood, vec3(.33, .48, .5), fill(p.y - .06 - .3 * noise(vec2(p.x * 3. + 1., 3.))));
  wood = mix(wood, vec3(.12, .3, .32), fill(pines(p, -.22, .15, .36, 1.)));
  wood = mix(wood, vec3(.035, .13, .15), fill(pines(p, -.5, .21, .5, 5.)));
  wood = mix(wood, vec3(.008, .035, .05), fill(pines(p, -.86, .3, .6, 9.)));
  vec2 b = vec2(abs(p.x + .3) - .05, p.y - .55 - abs(p.x + .3) * .5);
  wood = mix(wood, vec3(.05), fill(max(abs(b.y) - .009, abs(p.x + .3) - .06)));
  vec3 inside = mix(person, 1. - (1. - person) * (1. - wood), on);
  return mix(paper, inside, fill(head));
}
`,
  },
});
