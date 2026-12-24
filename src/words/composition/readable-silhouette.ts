import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Readable silhouette',
  summary: 'The outline alone tells you what',
  meaning:
    'If you fill a character in solid black, you should still see who it is and what they are doing. Arms, weapons and tails need clear space around them.',
  ask: 'Give the pose a readable silhouette: move arms, weapons and props away from the body so the action is clear from the outline alone.',
  right: ['You can name the action from a solid black shape', 'Empty space between arm, weapon and body'],
  wrong: ['Weapon or hands hidden in front of the body', 'One lump with no gaps'],
  searches:
    'pose unclear blob outline shape character design black shape clear action recognizable tf2 overlapping arms',
  confusedWith: [
    'silhouette',
    'value-contrast',
    'figure-ground',
    'shape-language',
    'rest-areas',
    'exaggerated-proportions',
  ],
  order: 30,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float limb(vec2 p, vec2 a, vec2 b, float r, float s) { vec2 q = p - a, d = b - a; float h = clamp(dot(q, d) / dot(d, d), 0., 1.); return length(q - d * h) - mix(r, s, h); }
vec3 picture(vec2 p) {
  vec2 q = p * 1.02 + vec2(.05, .02);
  float d;
  if (on > .5) {
    // An archer at full draw
    d = length(q - vec2(-.05, .5)) - .12;
    d = min(d, limb(q, vec2(-.1, .6), vec2(-.42, .52), .07, .012));
    d = min(d, limb(q, vec2(-.05, .34), vec2(-.1, -.12), .12, .1));
    d = min(d, limb(q, vec2(-.03, .32), vec2(.55, .36), .055, .04));
    d = min(d, min(limb(q, vec2(-.08, .32), vec2(-.42, .4), .055, .045), limb(q, vec2(-.42, .4), vec2(-.16, .37), .045, .035)));
    d = min(d, min(limb(q, vec2(-.08, -.15), vec2(.24, -.42), .085, .06), limb(q, vec2(.24, -.42), vec2(.26, -.84), .06, .04)));
    d = min(d, min(limb(q, vec2(-.12, -.15), vec2(-.42, -.45), .085, .06), limb(q, vec2(-.42, -.45), vec2(-.6, -.84), .06, .04)));
    d = min(d, min(limb(q, vec2(.24, -.85), vec2(.4, -.86), .035, .025), limb(q, vec2(-.62, -.85), vec2(-.48, -.86), .035, .025)));
    vec2 b = q - vec2(.14, .36);
    d = min(d, max(abs(length(b * vec2(1., .84)) - .47) - .017, .06 - b.x));
    vec2 tip = vec2(.21, .87);
    d = min(d, min(limb(q, tip, vec2(-.16, .37), .005, .005), limb(q, vec2(.21, -.15), vec2(-.16, .37), .005, .005)));
    d = min(d, limb(q, vec2(-.16, .37), vec2(.8, .37), .009, .009));
    d = min(d, limb(q, vec2(.8, .37), vec2(.9, .37), .028, .002));
  } else {
    // The same archer seen from the front, everything in front of the body
    d = length(q - vec2(.0, .5)) - .12;
    d = min(d, limb(q, vec2(0., .6), vec2(-.06, .56), .07, .05));
    d = min(d, limb(q, vec2(0., .32), vec2(0., -.12), .15, .12));
    d = min(d, min(limb(q, vec2(-.13, .33), vec2(-.17, .1), .055, .05), limb(q, vec2(-.17, .1), vec2(.0, .16), .05, .05)));
    d = min(d, min(limb(q, vec2(.13, .33), vec2(.18, .1), .055, .05), limb(q, vec2(.18, .1), vec2(.03, .2), .05, .05)));
    d = min(d, min(limb(q, vec2(-.06, -.15), vec2(-.08, -.5), .085, .06), limb(q, vec2(-.08, -.5), vec2(-.08, -.84), .06, .045)));
    d = min(d, min(limb(q, vec2(.06, -.15), vec2(.09, -.5), .085, .06), limb(q, vec2(.09, -.5), vec2(.09, -.84), .06, .045)));
    d = min(d, limb(q, vec2(.03, .72), vec2(.0, -.4), .017, .017));
    d = min(d, limb(q, vec2(.0, .17), vec2(.05, .2), .06, .06));
  }
  float ground = p.y + .84;
  vec3 c = mix(vec3(1., .5, .08), vec3(1., .72, .2), smoothstep(1.2, 0., length(p)));
  return mix(c, vec3(.012, .008, .015), smoothstep(.005, -.005, min(d / 1.02, ground)));
}
`,
  },
});
