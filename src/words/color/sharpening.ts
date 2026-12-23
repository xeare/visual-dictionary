import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Sharpening',
  summary: 'Crisper edges and texture',
  meaning:
    'Contrast is raised right along edges, so a soft picture looks crisp. It is often used to undo the blur from smoothing or upscaling.',
  ask: 'Add light sharpening after everything else: raise contrast only along fine edges, and stop before white halos appear around objects.',
  right: ['Texture and edges look crisp', 'No halos around objects'],
  wrong: ['Bright or dark outlines around everything', 'Grain and noise getting louder'],
  searches: 'blurry soft picture crisp sharp sharpen clarity unsharp mask taa blur fuzzy upscaled detail',
  confusedWith: ['anti-aliasing', 'depth-of-field'],
  order: 60,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
// Fur, an eye and whiskers: a cat up close
vec3 cat(vec2 p) {
  vec2 q = p - vec2(.05, .02);
  float a = atan(q.y, q.x), r = length(q);
  vec2 flow = vec2(a * 9., r * 2.2 - .4 * sin(a * 2.));
  float hair = noise(flow * vec2(7., 1.4)) * .55 + noise(flow * vec2(17., 2.) + 9.) * .45;
  float stripe = smoothstep(.45, .6, noise(vec2(a * 2.2 + .5 * r, r * 1.6) + 3.));
  vec3 c = mix(vec3(.72, .36, .1), vec3(.24, .09, .025), stripe) * (.45 + 1.1 * hair);
  c = mix(c, vec3(.85, .7, .52) * (.6 + .7 * hair), smoothstep(-.35, -.9, p.y + .2 * p.x));
  float lid = length(q * vec2(.86, 1.12 + .35 * abs(q.x))) - .47;
  c = mix(c, vec3(.02, .015, .01), smoothstep(.075, .045, lid));
  if (lid < .02) {
    float rays = noise(vec2(a * 16., r * 4.)) * .7 + noise(vec2(a * 40., r * 9.)) * .4;
    vec3 iris = mix(vec3(.45, .62, .08), vec3(.95, .62, .1), smoothstep(.45, .12, r)) * (.5 + .75 * rays);
    iris *= smoothstep(.5, .4, r) * .9 + .1;
    float slit = length(q * vec2(3.1, 1.02)) - .3;
    c = mix(vec3(.008), iris, smoothstep(.0, .02, slit));
    c += vec3(1.2) * smoothstep(.085, .075, length(q - vec2(-.14, .17)));
  }
  return c;
}
vec3 picture(vec2 p) {
  vec3 soft = vec3(0.), softer = vec3(0.);
  for (int i = zero; i < 16; i++) {
    float f = float(i), a = f * 2.4, r = sqrt((f + .5) / 16.);
    soft += cat(p + vec2(cos(a), sin(a)) * r * .013) / 16.;
    softer += cat(p + vec2(cos(a), sin(a)) * r * .034) / 16.;
  }
  return soft + (soft - softer) * 1.9 * on;
}
`,
  },
});
