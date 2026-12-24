import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Chalkboard',
  summary: 'Dusty chalk lines on dark green',
  meaning:
    'Everything looks drawn with chalk on a school blackboard: dusty, broken lines, loose scribbled color, and faint smears where older drawings were wiped away.',
  ask: 'Use a chalkboard style: broken, dusty white and pastel chalk lines on a dark green board, loose diagonal chalk scribbles for color, and faint eraser smears. No solid fills, no clean lines.',
  right: [
    'Lines that break up where the board shows through',
    'Loose, powdery scribbles instead of solid color',
    'Cloudy smears left by the eraser',
  ],
  wrong: [
    'Clean, even white lines (that is blueprint)',
    'Dark strokes on light paper (that is pencil sketch)',
    'Color filled in solidly',
  ],
  searches:
    'chalk blackboard school classroom drawing dusty powdery teacher doodle cafe menu board white lines on green board hand drawn',
  confusedWith: ['blueprint', 'pencil-sketch', 'line-art', 'crayon'],
  order: 84,
  picture: {
    kind: 'scene',
    still: 0.5,
    camera: { from: [1.9, 1.7, 7.2], at: [-0.25, 1.35, 0], height: 2.55, width: 3.15 },
    look: {
      ambient: 1.6,
      sun: 1.8,
      effect: {
        depth: true,
        glsl: /* glsl */ `
float edgeAt(vec2 uv, float reach) {
  vec2 x = vec2(reach / aspect, 0.), y = vec2(0., reach);
  float here = distanceAt(uv);
  float far = abs(distanceAt(uv + x) + distanceAt(uv - x) - 2. * here) + abs(distanceAt(uv + y) + distanceAt(uv - y) - 2. * here);
  vec3 a = screen(scene(uv + x)) - screen(scene(uv - x)), b = screen(scene(uv + y)) - screen(scene(uv - y));
  float sky = abs(solid(uv + x) - solid(uv - x)) + abs(solid(uv + y) - solid(uv - y));
  return max(max(smoothstep(.03, .08, far / here), smoothstep(.42, .75, length(a) + length(b))), step(.5, sky));
}
vec3 effect(vec2 uv) {
  vec2 p = even(uv);
  // A hand is never perfectly steady
  vec2 wobble = (vec2(noise(p * 9.), noise(p * 9. + 40.)) - .5) * .012;
  vec2 at = uv + wobble / vec2(aspect, 1.);
  float tooth = noise(p * 210.) * .6 + noise(p * 95. + 7.) * .4;
  vec3 board = mix(vec3(.105, .2, .165), vec3(.15, .26, .22), noise(p * 2.2));
  // Wiped with a felt eraser, in wide arcs
  float wipe = noise(vec2(length(p - vec2(-.4, -.9)) * 26., atan(p.y + .9, p.x + .4) * 3.));
  board += .085 * smoothstep(.45, .9, wipe) * (.5 + noise(p * 3.)) + .03 * tooth;
  float near = step(distanceAt(at), 10.) * solid(at);
  vec3 c = screen(scene(at));
  float light = dot(c, vec3(.3, .59, .11));
  vec3 pastel = clamp(mix(vec3(light), c, 1.7) / max(max(c.r, max(c.g, c.b)), .15), 0., 1.) * .45 + .55;
  pastel = mix(pastel, clamp(mix(vec3(light), c, 2.2) / max(max(c.r, max(c.g, c.b)), .15), .25, 1.), .6);
  // Scribbled color: slanted strokes, closer together where it is lighter
  vec2 s = mat2(.79, -.61, .61, .79) * (p + (noise(p * 5.) - .5) * .03);
  float stroke = smoothstep(.82, .3, abs(fract(s.y * 34.) - .5) * 2.) * smoothstep(.12, .5, noise(vec2(s.x * 5., floor(s.y * 34.) * 7.)) + light * .5);
  float fill = stroke * smoothstep(.5, .75, tooth + light * .25) * .85;
  // Only things get colored in; the ground and the hills stay bare board
  float ground = step(distance(normalize(c + .001), normalize(vec3(.525, .663, .361))), .16) + step(distance(normalize(c + .001), normalize(vec3(.851, .741, .525))), .07) * step(p.y, .3);
  fill *= near * (1. - min(ground, 1.));
  // A quick sweep of grass along the bottom
  fill = max(fill, stroke * smoothstep(.4, .7, tooth) * .5 * ground * near * smoothstep(.2, .06, p.y + .06 * noise(vec2(p.x * 9., 2.))));
  board = mix(board, pastel, fill);
  float line = max(edgeAt(at, .0045), .8 * edgeAt(at + .004, .003));
  line *= smoothstep(.22, .48, tooth + .1 * near);
  // Dust hangs around the lines
  board += .05 * edgeAt(at, .014) * tooth;
  board = mix(board, vec3(.95, .95, .9), line * mix(.6, .96, near));
  // The wooden frame
  vec2 inside = min(p, vec2(aspect, 1.) - p);
  float edge = min(inside.x, inside.y);
  vec3 wood = vec3(.55, .36, .2) * (.8 + .4 * noise(inside.x < inside.y ? p * vec2(90., 4.) : p * vec2(4., 90.)));
  board *= smoothstep(.02, .055, edge) * .5 + .5;
  return edge < .032 ? wood * (edge > .028 ? .5 : 1.) : board;
}`,
      },
    },
  },
});
