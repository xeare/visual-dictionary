import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Depth of field',
  summary: 'Sharp subject, blurry background',
  meaning:
    'Only one distance is in focus. Everything nearer or farther goes blurry, so your eye goes to the subject.',
  ask: 'Add depth of field: keep the subject sharp and blur the background and foreground.',
  right: ['Subject sharp, background blurred', 'More blur farther from the focus'],
  wrong: ['Far things turning pale (that is fog)', 'Everything blurry'],
  searches: 'blur blurry background focus bokeh portrait cinematic photo macro',
  confusedWith: [
    'distance-fog',
    'vignette',
    'motion-blur',
    'frame-within-a-frame',
    'miniature-look',
    'rack-focus',
  ],
  order: 20,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: {
      effect: {
        depth: true,
        glsl: /* glsl */ `
const float focus = 5.5;
float blur(vec2 uv) { return clamp(abs(distanceAt(uv) - focus) - .75, 0., 5.) / 5.; }
vec3 effect(vec2 uv) {
  float here = blur(uv), depth = distanceAt(uv), total = 1.;
  vec3 sum = scene(uv);
  for (int i = 0; i < 56; i++) {
    float reach = sqrt((float(i) + .5) / 56.);
    float angle = float(i) * 2.39996;
    vec2 at = uv + vec2(cos(angle) / aspect, sin(angle)) * reach * .05;
    float there = blur(at);
    // Blur spills over what is behind it, never over a sharp subject in front.
    bool spillsForward = there >= reach * .92 && distanceAt(at) < depth - .4;
    bool bothSoft = here >= reach * .92 && there > .02;
    if (spillsForward || bothSoft) { sum += scene(at); total += 1.; }
  }
  return screen(sum / total);
}`,
      },
    },
    camera: { from: [1.35, 1.55, 5.4], at: [0.15, 1.13, 0], height: 2.05, width: 2.3 },
  },
});
