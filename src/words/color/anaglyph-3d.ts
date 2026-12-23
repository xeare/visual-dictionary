import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Anaglyph 3D',
  summary: 'Red and cyan offset copies',
  meaning:
    'Two views of a scene, one per eye, printed on top of each other in red and cyan. Through red-cyan glasses it looks three-dimensional. Without them it reads as a retro look, with outlines split by depth.',
  ask: 'Add an anaglyph 3D look: draw the scene from two eye positions, keep only red from the left view and cyan from the right, and overlay them. Near things split more than the focus distance.',
  right: ['Red on one side of things, cyan on the other', 'The gap changes with distance'],
  wrong: [
    'Fringes that only grow toward the corners (that is chromatic aberration)',
    'Torn, jumping strips (that is glitch)',
    'The same gap everywhere',
  ],
  searches:
    '3d glasses red blue red cyan stereo stereoscopic old cinema movie 1950s offset double image retro comic paper glasses',
  confusedWith: ['chromatic-aberration', 'glitch', 'duotone'],
  order: 56,
  picture: {
    kind: 'scene',
    still: 0,
    look: {
      effect: {
        depth: true,
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  float far_ = min(distanceAt(uv), 40.);
  // Take the nearest thing around, so outlines move with the object they belong to.
  for (int i = -4; i <= 4; i++) far_ = min(far_, distanceAt(uv + vec2(float(i) * .006, 0.)));
  float gap = mix(.021, -.008, smoothstep(3., 16., far_)) / aspect * 1.3;
  vec3 left = screen(scene(uv + vec2(gap, 0.))), right = screen(scene(uv - vec2(gap, 0.)));
  float red = dot(left, vec3(.5, .42, .08));
  float blue = dot(right, vec3(.25, .6, .15));
  return vec3(red * 1.1, mix(right.gb, vec2(blue), .45));
}
`,
      },
    },
  },
});
