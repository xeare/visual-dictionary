import { defineWord } from '../../dictionary/word';
import { cobbles } from '../../pictures/ground';

export default defineWord({
  name: 'Parallax',
  summary: 'A flat floor that looks deep',
  meaning:
    'The texture slides as your view changes, so stones seem to stick up and hide the gaps behind them, even though the floor is still flat.',
  ask: 'Use parallax occlusion mapping on the ground: shift the texture by its height map along the view direction so raised parts hide what is behind them.',
  right: ['Near stones cover the gaps behind them', 'Depth shifts as the camera moves'],
  wrong: ['Bumps that look printed on when seen from low down', 'Edges swimming at very shallow angles'],
  searches:
    'cobblestone brick depth pom parallax occlusion mapping flat floor deep grooves fake 3d texture stones',
  confusedWith: [
    'normal-map',
    'displacement',
    'parallax-scrolling',
    'texture-stretching',
    'cracked-mud',
    'cobblestone',
  ],
  order: 160,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
${cobbles}
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.15, 0.), way = ray(p, from, vec3(0., 0., -1.75), 1.75);
  if (way.y > -.02) return vec3(.7, .6, .45);
  vec2 at = (from + way * (-from.y / way.y)).xz;
  const float size = 4.2, tall = .17;
  vec2 q = at, step_ = way.xz / -way.y * tall / 40.;
  float level = 1., seen = 1.;
  if (on > .5) {
    q -= way.xz / -way.y * tall;
    for (int i = zero; i < 40; i++) {
      if (cobble(q * size).x > level) break;
      q += step_;
      level -= 1. / 40.;
    }
  }
  vec2 stone = cobble(q * size);
  vec2 light = normalize(vec2(-.75, -.5));
  if (on > .5) for (int i = 1; i < 14; i++) {
    float f = float(i) / 14.;
    if (cobble((q + light * f * .16) * size).x > level + f * .85 + .04) seen = .25;
  }
  float slope = cobble((q + light * .012) * size).x - stone.x;
  vec3 c = mix(vec3(.05, .035, .025), mix(vec3(.4, .32, .26), vec3(.3, .33, .38), stone.y), smoothstep(.05, .4, stone.x));
  c *= (.8 + .3 * noise(q * 60.)) * mix(1.1, clamp(1. - slope * 2.6, .4, 1.9) * seen, .25 + .75 * on);
  return mix(c * vec3(1.35, 1.2, 1.), vec3(.7, .6, .45), smoothstep(3., 9., length(at)));
}
`,
  },
});
