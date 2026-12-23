import { defineWord } from '../../dictionary/word';
import { inRoom } from '../../pictures/room';

export default defineWord({
  name: 'Global illumination',
  summary: 'Light bounces and fills the room',
  meaning:
    'Light does not stop at the first thing it hits. It bounces off floors and walls and lights everything else, so a room with one window is not pitch black outside the sunbeam.',
  ask: 'Add global illumination: let light bounce off surfaces and softly light everything around them, so areas outside the direct light are dim, not black.',
  right: ['Shadows are dim and colored, never black', 'Areas near a sunlit floor are brightest'],
  wrong: ['Black shadows indoors', 'The same flat gray added everywhere'],
  searches:
    'gi bounce light indirect light realistic room window dark interior black shadows lumen bounced natural soft',
  confusedWith: ['color-bleeding', 'ambient-occlusion', 'fill-light'],
  order: 90,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: inRoom(/* glsl */ `
#define bounces 2
vec3 wall(vec3 p, vec3 n) { return n.y > .5 && p.y < .01 ? vec3(.55, .33, .17) * (.85 + .15 * step(.06, fract(p.x * 2.5))) : vec3(.8, .76, .7); }
const vec3 sun = vec3(-.768, .603, .216);
float window(vec3 p) {
  vec3 through = p + sun * ((-1.6 - p.x) / sun.x);
  vec2 w = abs(vec2(through.z + .35, through.y - 1.42)) - vec2(.62, .55);
  return step(max(w.x, w.y), 0.) * step(.035, min(abs(through.z + .35), abs(through.y - 1.42)));
}
vec3 lamp(vec3 p, vec3 n, vec2 r) {
  vec3 strength = vec3(5.2, 4.2, 2.9), c = vec3(0.);
  // What the camera sees lit straight by the sun, and the bright window itself
  if (depth == 0) {
    c = strength * max(dot(n, sun), 0.) * window(p) * clear(p, sun, (-1.6 - p.x) / sun.x - .01);
    if (p.x < -1.59 && window(p) > .5) c = vec3(2.5, 2.8, 3.2);
  }
  if (on < .5) return c;
  // Follow a sunbeam through the window to where it lands, and let that spot shine back
  vec3 from = vec3(-1.598, 1.42 + (r.x * 2. - 1.) * .55, -.35 + (r.y * 2. - 1.) * .62), face;
  vec3 spot = from - sun * hit(from, -sun, face), to = spot - p;
  float far = length(to);
  to /= far;
  vec3 color = spot.y < .01 ? vec3(.55, .33, .17) : vec3(.8, .76, .7);
  float area = 1.36 * .768;
  c += color * strength * area * 1.5 * max(dot(n, to), 0.) * max(dot(face, -to), 0.) / (.25 + far * far) * clear(p, to, far - .02);
  // And some light from the sky outside
  to = from - p;
  far = length(to);
  to /= far;
  return c + vec3(.55, .75, 1.1) * .75 * max(dot(n, to), 0.) * max(-to.x, 0.) / (.25 + far * far) * clear(p, to, far - .02);
}
`),
  },
});
