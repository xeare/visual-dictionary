import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Silhouette art',
  summary: 'Black shapes against glowing, misty layers',
  meaning:
    'The whole world is drawn as flat black shapes in front, with paler and paler gray shapes fading into glowing mist behind. Only tiny lights, such as eyes, stand out in the black.',
  ask: 'Use a silhouette art style: pure black foreground and characters with no inner detail, 3 to 4 background layers fading paler into glowing mist, soft vignette and film grain, tiny white eyes. No color.',
  right: [
    'Everything in front is solid black and told apart by outline',
    'Each layer farther back is paler and softer',
    'Small white eyes that stand out in the dark',
  ],
  wrong: [
    'Only the subject is dark while the scene keeps its color (that is a silhouette)',
    'Detail or shading inside the black shapes',
    'Every layer equally dark, so nothing separates',
  ],
  searches:
    'limbo inside badland shadow world black foreground foggy forest gloomy eerie dark platformer monochrome misty spooky boy glowing eyes atmosphere',
  confusedWith: ['silhouette', 'depth-layering', 'shadow-puppets', 'film-noir', 'double-exposure'],
  order: 102,
  picture: {
    kind: 'painted',
    still: 0.5,
    glsl: /* glsl */ `
float rod(vec2 p, vec2 a, vec2 b, float r) { return capsule(vec3(p, 0.), vec3(a, 0.), vec3(b, 0.), r); }
// A row of bare trees with a few crooked branches and a ragged canopy
float trees(vec2 p, float many, float wide, float seed, float roof) {
  float home = floor(p.x * many), d = 9.;
  for (int i = -1; i <= 1; i++) {
    float id = home + float(i);
    vec2 r = vec2(hash(vec2(id, seed)), hash(vec2(id, seed + 5.)));
    vec2 q = p - vec2((id + .2 + .6 * r.x) / many, 0.);
    q.x += .035 * sin(p.y * 2.6 + r.y * 6.) + (r.y - .5) * .12 * p.y;
    float w = wide * (.6 + .8 * r.y);
    d = min(d, abs(q.x) - w * (1. + .9 * smoothstep(-.3, -.95, p.y)) - .006 * noise(vec2(p.y * 14., id)));
    float way = r.x < .5 ? -1. : 1., h = -.1 + r.x * .6;
    d = min(d, min(rod(q, vec2(0., h), vec2(way * .2, h + .19), w * .25), rod(q, vec2(way * .2, h + .19), vec2(way * .26, h + .42), w * .16)));
    d = min(d, rod(q, vec2(0., h + .28), vec2(-way * .17, h + .4), w * .2));
  }
  return min(d, roof - p.y - .3 * fbm(vec2(p.x * 3. + seed, p.y * 2.)) + .06 * noise(p * 30.));
}
float hill(vec2 p) { return p.y + .7 - .06 * sin(p.x * 2.2 + .6) - .03 * noise(vec2(p.x * 7., 1.)); }
float grass(vec2 p) {
  float x = p.x * 46., id = floor(x), h = .02 + .1 * hash(vec2(id, 2.)) * noise(vec2(p.x * 4., 3.));
  float lean = (hash(vec2(id, 8.)) - .5) * 1.4 + .3 * sin(time + p.x * 3.), up = hill(p);
  return max((abs(fract(x) - .5 - lean * up * 5.) - .4 * (1. - up / h)) / 46., up - h);
}
vec3 fill(vec3 c, vec3 color, float d, float soft) { return mix(c, color, smoothstep(soft, -soft, d)); }
vec3 picture(vec2 p) {
  float glow = exp(-dot((p - vec2(.12, .12)) * vec2(.95, 1.1), (p - vec2(.12, .12)) * vec2(.95, 1.1)) * 1.25);
  vec3 mist = vec3(.035 + .8 * glow);
  vec3 c = mix(mix(vec3(.55, .75, .9), vec3(.16, .42, .8), p.y * .5 + .5), mist, on);
  float bark = .7 + .5 * noise(p * vec2(60., 6.));
  c = fill(c, mix(vec3(.38, .55, .38), mist * .62, on), trees(p, 3.4, .022, 1., .92), mix(.004, .016, on));
  c = fill(c, mix(vec3(.24, .44, .2), mist * .34, on), trees(p + vec2(.2, 0.), 2.2, .038, 4., .84), mix(.004, .01, on));
  c = fill(c, mix(mix(vec3(.3, .17, .09), vec3(.1, .26, .08), smoothstep(.55, .62, p.y)) * bark, mist * .1, on), trees(p + vec2(.55, 0.), .95, .085, 9., .78), .005);
  float drift = fbm(vec2(p.x * 1.6 - time * .06, p.y * 4.));
  c += on * .3 * glow * smoothstep(.35, .8, drift) * smoothstep(.1, -.7, p.y);
  // The ground, a fallen log and a rope
  vec3 dark = vec3(.0025);
  c = fill(c, mix(vec3(.16, .36, .07) * (.8 + .4 * noise(p * 20.)), dark, on), min(hill(p), grass(p)), .003);
  vec2 q = p - vec2(.62, -.55);
  q *= turn(.12);
  c = fill(c, mix(vec3(.34, .19, .1) * bark, dark, on), min(box(q, vec2(.34, .095), .05), rod(q, vec2(.1, .05), vec2(.2, .25), .022)), .003);
  // The boy
  q = p - vec2(-.3, -.655);
  float step_ = .07;
  float legs = min(min(rod(q, vec2(-.01, .17), vec2(step_, .1), .024), rod(q, vec2(step_, .1), vec2(step_ * .8, .0), .02)), min(rod(q, vec2(-.02, .17), vec2(-step_ * .6, .09), .024), rod(q, vec2(-step_ * .6, .09), vec2(-step_ * 1.7, .03), .02)));
  legs = min(legs, min(rod(q, vec2(step_ * .8, 0.), vec2(step_ * .8 + .035, -.004), .016), rod(q, vec2(-step_ * 1.7, .03), vec2(-step_ * 1.55, -.002), .015)));
  c = fill(c, mix(vec3(.07, .1, .22), dark, on), legs, .003);
  float body = max(abs(q.x + .012) - .052 + (q.y - .27) * .12, abs(q.y - .235) - .085) - .012;
  c = fill(c, mix(vec3(.6, .1, .07), dark, on), min(body, min(rod(q, vec2(.0, .3), vec2(.075, .22), .018), rod(q, vec2(-.03, .3), vec2(-.09, .21), .018))), .003);
  vec2 h = q - vec2(.012, .425);
  c = fill(c, mix(vec3(.85, .55, .38), dark, on), length(h * vec2(1., 1.08)) - .088, .003);
  float hair = length(h - vec2(-.016, .02)) - .096;
  for (int i = 0; i < 5; i++) {
    float a = 1.1 + float(i) * .5;
    hair = min(hair, rod(h, vec2(0., .02), vec2(cos(a), sin(a)) * .125 + vec2(-.012, .012), .012));
  }
  hair = max(hair, -(length(h - vec2(.055, -.035)) - .082));
  c = fill(c, mix(vec3(.16, .07, .03), dark, on), hair, .003);
  float eyes = min(length((h - vec2(.03, -.005)) * vec2(1.3, 1.)) - .0135, length((h - vec2(.066, -.005)) * vec2(1.3, 1.)) - .0125);
  c = fill(c, mix(vec3(.02), vec3(1.2), on), eyes, .003);
  c += on * .25 * exp(-max(eyes, 0.) * 55.);
  if (on < .5) return c;
  c *= mix(.1, 1., smoothstep(1.55, .55, length(p * vec2(.92, 1.05))));
  return c * (.86 + .28 * hash(floor(p * 260.) + floor(time * 8.)));
}
`,
  },
});
