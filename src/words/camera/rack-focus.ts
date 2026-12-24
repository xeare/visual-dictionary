import { defineWord } from '../../dictionary/word';

/** Depth of field, sharp at the given distance. */
const blurred = (focus: string) => /* glsl */ `
float blur(vec2 uv, float focus) { return clamp(abs(distanceAt(uv) - focus) / (focus * .45) - .25, 0., 1.); }
vec3 effect(vec2 uv) {
  float focus = ${focus}, here = blur(uv, focus), depth = distanceAt(uv), total = 1.;
  vec3 sum = scene(uv);
  for (int i = 0; i < 56; i++) {
    float reach = sqrt((float(i) + .5) / 56.), angle = float(i) * 2.39996;
    vec2 at = uv + vec2(cos(angle) / aspect, sin(angle)) * reach * .035;
    float there = blur(at, focus);
    bool spillsForward = there >= reach * .92 && distanceAt(at) < depth - .4;
    bool bothSoft = here >= reach * .92 && there > .02;
    if (spillsForward || bothSoft) { sum += scene(at); total += 1.; }
  }
  return screen(sum / total);
}`;

export default defineWord({
  name: 'Rack focus',
  summary: 'Sharpness shifts from near to far',
  meaning:
    'The focus slides from one subject to another during a shot: the near thing goes blurry as the far thing turns sharp. It moves your attention without moving the camera.',
  ask: 'Add a rack focus: with a shallow depth of field, move the focus distance from the near subject to the far one over about half a second, easing in and out. Keep the camera still.',
  right: ['Only one of the two is sharp at a time', 'The framing does not change'],
  wrong: [
    'Both sharp all along',
    'Everything blurry in the middle for too long',
    'The camera moving instead',
  ],
  searches:
    'pull focus change focus foreground to background blur switches cinematic attention shift depth lens cutscene',
  confusedWith: ['depth-of-field', 'bokeh'],
  order: 22,
  picture: {
    kind: 'scene',
    still: 1.9,
    frames: [0.5, 1.1, 1.4, 1.7, 2.4],
    setting: { effect: { depth: true, glsl: blurred('4.7') } },
    look: {
      effect: {
        depth: true,
        glsl: blurred(
          'mix(4.7, 10., smoothstep(1., 1.8, mod(time, 3.6)) - smoothstep(3.1, 3.5, mod(time, 3.6)))',
        ),
      },
    },
    camera: { from: [-2.2, 1.4, 4.2], at: [3.3, 1.35, -4], height: 4.6, width: 5.6 },
  },
});
