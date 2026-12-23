import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Snowfall',
  summary: 'Flakes drift and sway down',
  meaning:
    'Snow falls slowly and sideways, each flake swaying on its own path. Big blurry flakes near the camera and tiny ones far away make it feel deep.',
  ask: 'Add snowfall: slow flakes that sway side to side as they fall, in several depth layers, large and blurry up close and tiny in the distance.',
  right: ['Every flake follows its own wobbly path', 'Clear difference between near and far flakes'],
  wrong: ['Flakes dropping straight down like rain', 'Flakes of one size'],
  searches: 'snowing snow flakes winter blizzard christmas falling white dots snowflakes cold gentle flurry',
  confusedWith: ['rain', 'snow-cover', 'particles', 'falling-leaves'],
  order: 70,
  picture: {
    kind: 'painted',
    still: 1,
    glsl: /* glsl */ `
vec3 picture(vec2 p) {
  vec3 c = mix(vec3(.3, .38, .56), vec3(.07, .11, .24), smoothstep(-.4, .9, p.y));
  for (int i = 0; i < 3; i++) {
    float f = float(i), h = -.12 - .2 * f + .13 * noise(vec2(p.x * 1.4 + f * 6., f));
    vec3 snow = mix(vec3(.3, .39, .58), vec3(.62, .72, .9), f / 2.);
    for (int k = 0; k < 9; k++) {
      float x = -1.5 + float(k) * .36 + .2 * hash(vec2(k, i)), tall = (.3 + .25 * hash(vec2(k, i + 5))) * (.6 + .35 * f);
      vec2 q = p - vec2(x, -.16 - .2 * f + .13 * noise(vec2(x * 1.4 + f * 6., f)));
      float wide = (tall - q.y) * .27 * (.62 + .55 * fract(-q.y * 9. / (.6 + .4 * f)));
      if (hash(vec2(k, i + 9)) > .3 && abs(q.x) < wide && q.y > -.02) c = mix(vec3(.12, .19, .3), vec3(.025, .06, .085), f / 2.) + vec3(.35, .42, .52) * smoothstep(.55, .95, fract(-q.y * 9. / (.6 + .4 * f)) * -1. + 1.1) * .5;
    }
    if (p.y < h) c = snow * (.85 + .15 * smoothstep(-.25, 0., p.y - h));
  }
  if (on < .5) return c;
  for (int i = 0; i < 7; i++) {
    float f = float(i), near = f / 6., size = mix(17., 2.6, near);
    vec2 q = p * size + vec2(f * 5.3 + time * .22 * size * .16, time * (.42 + .5 * near) * size * .32 + f * 2.);
    vec2 cell = floor(q);
    for (int k = -1; k <= 1; k++) {
      vec2 g = cell + vec2(k, 0.);
      float r = hash(g + f * 7.);
      if (r < .66) continue;
      vec2 at = g + .5 + vec2(.42 * sin(time * (.8 + r) + r * 60.), .28 * (hash(g + 3.) - .5));
      float big = .075 + .085 * r, blur = mix(.05, .1, near);
      c = mix(c, vec3(.95, .97, 1.), smoothstep(big + blur, big - blur * .7, length(q - at)) * mix(.95, .55, near));
    }
  }
  return c;
}
`,
  },
});
