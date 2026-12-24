import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Blue hour',
  summary: 'Deep blue dusk, warm windows',
  meaning:
    'The short time after sunset or before sunrise. The sun is gone but the sky still glows deep blue, so there are no sharp shadows, and lamps and windows look warm.',
  ask: 'Set the scene in blue hour: the sun is below the horizon, soft deep-blue light from the whole sky, no sun shadows, and warm glowing windows. Do not make it black night.',
  right: ['Everything blue except the lamps', 'Shapes are still easy to see'],
  wrong: [
    'Orange sun and long shadows (that is golden hour)',
    'Black sky and a bright moon (that is moonlight)',
  ],
  searches:
    'twilight dusk dawn evening blue sky after sunset before sunrise lights in windows city cozy melancholy calm nightfall',
  confusedWith: ['golden-hour', 'moonlight', 'color-temperature', 'day-night-cycle'],
  order: 225,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 street(vec2 p) {
  float haze = smoothstep(-.3, .95, p.y);
  vec3 day_ = mix(vec3(.62, .8, .92), vec3(.2, .47, .82), haze), dusk = mix(vec3(.2, .3, .62), vec3(.012, .035, .2), haze);
  vec3 c = mix(day_, dusk, on), air = mix(vec3(1., .96, .88), vec3(.07, .12, .34), on);
  float wide = .46, x = p.x + .23, which = floor(x / wide), at = x - (which + .5) * wide, rnd = hash(vec2(which, 4.));
  float top = .22 + .2 * hash(vec2(which, 9.)), half_ = wide * .5;
  // A stepped gable for some houses, a pointed one for the rest
  float slope = rnd > .5 ? floor(abs(at) / half_ * 4.) / 4. * half_ : abs(at);
  float house = p.y - top - (half_ - slope) * 1.05;
  vec3 paint = which == -2. ? vec3(.62, .2, .14) : which == -1. ? vec3(.8, .62, .3) : which == 0. ? vec3(.3, .45, .4) : which == 1. ? vec3(.7, .33, .2) : vec3(.72, .68, .6);
  if (house < 0.) {
    float shade_ = mix(.72 + .28 * step(at, half_ * .92), 1., on);
    c = paint * air * shade_ * (.92 + .12 * noise(p * vec2(20., 60.)));
    c *= 1. - .5 * smoothstep(-.025, -.01, house);
    vec2 g = vec2(abs(at) - .1, mod(p.y + .3, .235) - .125);
    float row = floor((p.y + .3) / .235), pane = box(g, vec2(.052, .072), .006);
    if (p.y < top + .02 && p.y > -.3) {
      float lit = step(.3, hash(vec2(which * 2. + step(0., at), row + 2.)));
      vec3 glass = mix(vec3(.09, .13, .17), mix(vec3(.015, .03, .09), vec3(1.5, .72, .16), lit), on) + (1. - on) * lit * vec3(.13, .08, .02);
      c += on * lit * vec3(.5, .2, .03) * exp(-max(pane, 0.) * 26.) * .55;
      c = mix(c, vec3(.75, .73, .7) * air, smoothstep(.016, .01, pane));
      c = mix(c, glass, smoothstep(.004, 0., pane));
      c = mix(c, vec3(.75, .73, .7) * air, smoothstep(.007, .003, min(abs(g.x), abs(g.y))) * step(pane, 0.));
    }
  }
  if (p.y < -.3) c = vec3(.4, .36, .33) * air * (.8 + .3 * noise(p * vec2(30., 60.)));
  // Lamp posts, lit at both times
  for (int i = 0; i < 2; i++) {
    vec2 q = p - vec2(i == 0 ? -.47 : .47, -.02);
    c = mix(c, vec3(.02), smoothstep(.006, 0., max(abs(q.x) - .012, max(q.y, -.3 - q.y))));
    c += on * vec3(1., .5, .12) * .008 / (.012 + dot(q, q));
    c = mix(c, vec3(1.6, 1.15, .5), smoothstep(.042, .034, length(q)));
  }
  return c;
}
vec3 picture(vec2 p) {
  float water = -.4;
  if (p.y > water) return street(p);
  float deep = water - p.y, wave = noise(vec2(p.x * 5., deep * 42. - time * .7)) - .5;
  vec2 q = vec2(p.x + wave * (.015 + .1 * deep), water + deep * 1.25 + wave * .03);
  return street(q) * mix(vec3(.6, .72, .75), vec3(.55, .62, .8), on) * (1. - .5 * deep) + mix(vec3(.02, .05, .06), vec3(.003, .01, .035), on);
}
`,
  },
});
