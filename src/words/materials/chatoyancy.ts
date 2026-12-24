import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Chatoyancy',
  summary: 'One bright band gliding across stone',
  meaning:
    'Fine parallel fibers inside a polished stone gather the light into one narrow glowing band, like a cat’s pupil. The band crosses the fibers and glides over the stone as it turns. Tiger’s eye is the best-known example.',
  ask: 'Add chatoyancy, the cat’s-eye effect: one narrow band of light running across the fibers of a polished stone, gliding over the surface as the light or view moves. Do not paint the band in place.',
  right: ['One soft-edged bright band', 'The band runs across the fine fibers and moves'],
  wrong: [
    'Many streaks fanning out (that is anisotropy)',
    'A small white spot (that is a specular highlight)',
    'A pale stripe that never moves',
  ],
  searches:
    'tigers eye tiger eye cats eye cat stone gem silky band moving stripe light glowing line golden brown polished marble satin',
  confusedWith: ['anisotropy', 'specular-highlight', 'opalescence'],
  order: 62,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.07, .25, .29);
const vec3 size = vec3(1.08, .76, .72);
float shape(vec3 p) { return (length((p - vec3(0., .76, 0.)) / size) - 1.) * .72; }
Material material(vec3 p, inout vec3 n) {
  vec3 q = (p - vec3(0., .76, 0.)) / size;
  float high = q.y + .012 * sin(q.x * 4. + 1.);
  float fiber = noise(vec2(q.x * 1.6, high * 60.)), broad = noise(vec2(q.x * .8 + 4., high * 11.));
  vec3 stone = mix(vec3(.022, .008, .003), vec3(.5, .22, .02), clamp(fiber * .4 + broad * 1.3 - .4, 0., 1.));
  float away = (q.x - .12 - .42 * sin(time * .6) + (fiber - .5) * .07) / (.03 + .1 * sqrt(max(1. - q.y * q.y, 0.)));
  vec3 band = vec3(1., .72, .26) * (exp(-away * away) * (.75 + .5 * fiber) + .16 * exp(-away * away * .12));
  return Material(stone, 0., .35, band * on, .55, 1.);
}
`),
  },
});
