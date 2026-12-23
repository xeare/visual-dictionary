import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Miniature look',
  summary: 'The world looks like a toy',
  meaning:
    'A full-size place looks like a tiny model on a table. It is seen from high up, with only a thin band in focus, heavy blur above and below it, and extra strong color.',
  ask: 'Give it a miniature look (tilt-shift): high camera, one narrow sharp band across the subject, blur growing toward top and bottom, stronger color and contrast. Do not blur the whole picture evenly.',
  right: ['One sharp band across the middle', 'Blur grows toward top and bottom', 'Toy-bright color'],
  wrong: [
    'Only the far background is soft (that is depth of field)',
    'Low camera, so nothing looks small',
    'The main character is blurred',
  ],
  searches:
    'diorama tilt-shift tiltshift toy tiny model train tabletop small cute handcrafted set doll house links awakening city builder',
  confusedWith: ['depth-of-field', 'isometric', 'voxel', 'claymation', 'toy-bricks'],
  order: 46,
  picture: {
    kind: 'scene',
    still: 0.5,
    camera: { from: [7.5, 10.5, 13.5], at: [1.6, 0.8, -1.2], height: 7, width: 8.2 },
    setting: { fog: [60, 200] },
    look: {
      sun: 4.2,
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  float off = abs(uv.y - .46);
  float reach = smoothstep(.09, .46, off) * .062;
  vec3 sum = vec3(0.);
  float total = 0.;
  for (int i = 0; i < 90; i++) {
    float r = sqrt((float(i) + .5) / 90.), a = float(i) * 2.39996;
    vec3 c = scene(uv + vec2(cos(a) / aspect, sin(a)) * r * reach);
    float w = 1. + .6 * step(.9, max(c.r, c.g));
    sum += c * w;
    total += w;
  }
  vec3 c = screen(sum / total);
  c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1.6);
  return clamp((c - .5) * 1.2 + .54, 0., 1.);
}`,
      },
    },
  },
});
