import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Light beam',
  summary: 'The visible cone from a lamp',
  meaning:
    'You see the light in the air as a bright cone leaving the lamp, because dust, mist or smoke catches it. Think of a lighthouse, a car headlight in fog or a searchlight.',
  ask: 'Give the lamp a visible light beam: a soft cone of lit air that starts at the lamp, widens, and fades with distance. Do not make only a glow around the bulb.',
  right: ['The cone starts exactly at the lamp', 'It gets wider and fainter with distance'],
  wrong: [
    'Many streaks fanning through gaps (those are god rays)',
    'Only a lit circle on the ground',
    'A solid cone with hard edges',
  ],
  searches:
    'lighthouse searchlight flashlight cone headlights in fog volumetric spotlight light shaft projector batman signal ufo visible light in air dusty',
  confusedWith: ['god-rays', 'spot-light', 'volumetric-fog', 'bloom', 'vision-cone', 'loot-beam'],
  order: 152,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 picture(vec2 p) {
  float sea = -.42, swing = .1 + .05 * sin(time * .7);
  vec2 lamp = vec2(-.52, .47), q = p - lamp;
  vec3 c = mix(vec3(.05, .13, .24), vec3(.008, .02, .06), smoothstep(-.4, .9, p.y));
  c += vec3(.5) * step(.994, hash(floor(p * 60.))) * step(length(fract(p * 60.) - .5), .3) * step(sea + .3, p.y);
  c = mix(c, vec3(.006, .018, .035), smoothstep(.01, 0., p.y - sea - .22 + .2 * abs(p.x - .85) + .03 * noise(p * 9.)));
  if (p.y < sea) {
    float wave = noise(vec2(p.x * 7., (p.y - sea) * 60. + time * .8));
    c = vec3(.012, .05, .085) * (.6 + .9 * wave);
    c += vec3(1., .8, .4) * .2 * smoothstep(.55, .9, wave) * exp(-6. * abs(p.x - lamp.x));
  }
  // The beam: ahead is distance along it, across is distance from its middle.
  for (int i = 0; i < 2; i++) {
    vec2 b = q * turn(i == 0 ? -swing : PI - swing);
    float width_ = .035 + b.x * .2, across = abs(b.y) / width_;
    float cone_ = step(0., b.x) * smoothstep(1., .55, across) * (.35 + .65 * exp(-across * across * 3.));
    float air = .75 + .5 * noise(vec2(b.x * 5. - time * .3, b.y * 7.));
    c += on * vec3(1.05, .86, .45) * cone_ * air * 1.05 / (1. + 1.1 * b.x);
  }
  // Rock and tower
  float rock = p.y + .36 - .16 * noise(p * 6.) + 1.1 * max(abs(p.x - lamp.x) - .28, 0.);
  c = mix(c, vec3(.03, .035, .05) * (.6 + noise(p * 18.)), smoothstep(.01, 0., rock) * step(sea - .08, p.y));
  float up = clamp((p.y + .4) / .75, 0., 1.), half_ = mix(.19, .115, up), x = q.x / half_;
  float body = smoothstep(.008, 0., max(abs(q.x) - half_, max(p.y - .35, -.4 - p.y)));
  vec3 paint = mod(floor(up * 5.), 2.) < .5 ? vec3(.62, .07, .05) : vec3(.72, .7, .66);
  c = mix(c, paint * (.1 + .32 * smoothstep(-1.1, .9, x)), body);
  c = mix(c, vec3(.03, .035, .045), smoothstep(.008, 0., box(p - vec2(lamp.x, .355), vec2(.17, .025), .008)));
  c = mix(c, vec3(1.3, 1., .5), smoothstep(.008, 0., box(p - vec2(lamp.x, .47), vec2(.085, .09), .01)));
  c = mix(c, vec3(.03, .035, .045), smoothstep(.006, 0., min(abs(abs(q.x) - .085) - .008, abs(q.x) - .006)) * step(abs(p.y - .47), .09));
  float roof = max(abs(q.x) - (.75 - p.y) * .75, abs(p.y - .65) - .09);
  c = mix(c, vec3(.3, .035, .03), smoothstep(.008, 0., roof));
  return c + vec3(1., .75, .35) * .012 / (.02 + dot(q, q));
}
`,
  },
});
