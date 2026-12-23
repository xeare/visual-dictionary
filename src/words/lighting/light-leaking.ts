import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Light leaking',
  summary: "Light creeps in where it shouldn't",
  meaning:
    'A lighting error: bright streaks show up along corners and under walls, as if the building had gaps. Usually the walls are too thin or the shadows start too far away.',
  ask: 'Fix the light leaking: no light may come through closed walls or show along their corners. Make walls thicker or tighten the shadow offset. The "with" picture shows the problem.',
  right: ['After the fix, corners and floor edges stay dark', 'Light only enters through real openings'],
  wrong: ['Bright lines where walls meet the floor', 'Hiding it by making the whole room darker'],
  searches:
    'light leak bleeding through walls gaps corner glow line bright seam shadow bias peter panning thin wall bug glitch',
  confusedWith: ['global-illumination', 'contact-shadows', 'ambient-occlusion', 'film-burn'],
  order: 110,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 picture(vec2 p) {
  vec3 from = vec3(0., 1.25, 3.4), way = ray(p, from, vec3(.05, 1.02, 0.), 1.9);
  vec3 low = (vec3(-1.9, 0., -2.) - from) / way, high = (vec3(1.9, 2.3, 9.) - from) / way, far = max(low, high);
  float t = min(far.x, min(far.y, far.z));
  vec3 at = from + way * t;
  bool isFloor = at.y < .01, isBack = at.z < -1.99, isTop = at.y > 2.29;
  vec3 color = isFloor ? vec3(.3, .2, .13) * (.8 + .3 * step(.05, fract(at.x * 2.6))) : isTop ? vec3(.4) : vec3(.32, .36, .42);
  // A lamp-lit corner keeps the room readable
  float lamp = .9 / (.7 + dot(at - vec3(-1.2, 1.5, -1.2), at - vec3(-1.2, 1.5, -1.2)));
  vec3 c = color * (.05 + vec3(.5, .36, .2) * lamp);
  float corner = min(min(at.x + 1.9, 1.9 - at.x), min(at.y, min(2.3 - at.y, at.z + 2.)));
  c *= mix(.6, 1., smoothstep(0., .4, corner + .1));
  // A shut door in the back wall
  if (isBack) {
    vec2 q = at.xy - vec2(.75, .85);
    float door = box(q, vec2(.42, .85), 0.);
    if (door < .05) c *= .55;
    if (door < 0.) c = vec3(.16, .08, .04) * (.12 + lamp * .7) * (box(abs(q) - vec2(.0, .4), vec2(.27, .28), .02) < 0. ? .75 : 1.);
    if (length(q - vec2(-.33, -.05)) < .035) c = vec3(.5, .38, .15) * .6;
  }
  if (on > .5) {
    vec3 sun = vec3(3.4, 3., 2.1);
    float rag = .5 + .9 * noise(vec2(at.x * 5. + at.z * 5., at.y * 4.));
    float alongFloor = isBack ? at.y : isFloor ? (at.z + 2.) * .8 : 9.;
    c += color * sun * exp(-alongFloor * 11. / rag) * .75;
    float right = isBack ? 1.9 - at.x : at.x > 1.89 ? at.z + 2. : 9.;
    c += color * sun * exp(-right * 13. / rag) * .6;
    float roof = isTop && at.x > 0. ? 1.9 - at.x : at.x > 1.89 ? 2.3 - at.y : 9.;
    c += color * sun * exp(-roof * 14. / rag) * .4;
  }
  return c;
}
`,
  },
});
