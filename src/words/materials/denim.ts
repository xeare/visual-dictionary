import { defineWord } from '../../dictionary/word';
import { closeUp } from '../../pictures/close-up';

export default defineWord({
  name: 'Denim',
  summary: 'Blue diagonal cloth with orange stitches',
  meaning:
    'Sturdy cotton with blue threads over white ones, which makes fine diagonal lines. It fades to pale blue wherever it rubs, such as seams and knees. Usually sewn with thick orange thread and copper rivets.',
  ask: 'Make it denim: fine diagonal twill lines with white threads showing through the blue, pale faded wear along seams and folds, thick orange double stitching, and copper rivets. Do not leave it one flat blue.',
  right: ['Thin diagonal lines in the cloth', 'Seams and edges are paler'],
  wrong: ['Plain blue cloth with no diagonal', 'Threads crossing in a square grid (that is fabric weave)'],
  searches:
    'jeans pants blue jacket pocket twill cowboy western trousers worn faded cotton stitching overalls workwear',
  confusedWith: ['fabric-weave', 'quilting', 'knitted-look', 'carbon-fiber', 'embroidery'],
  order: 71,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: closeUp(/* glsl */ `
float pocket(vec2 p) {
  p.y += .05;
  float d = max(abs(p.x) - .72, p.y - .62);
  return max(d, dot(vec2(abs(p.x), -p.y), normalize(vec2(.36, 1.))) - .72);
}
vec2 thread(vec2 p) {
  vec2 u = p * 42. + .3 * vec2(noise(p * 9.), noise(p * 9. + 30.)), f = fract(u) - .5;
  float over = step(mod(floor(u.x) - floor(u.y), 3.), 1.5);
  return vec2((over > .5 ? 1. - 2.6 * f.x * f.x : .55 - 2. * f.y * f.y), over);
}
float seam(vec2 p) { float d = -pocket(p); return min(abs(d - .05), abs(d - .12)); }
float stitch(vec2 p) {
  float along = abs(p.x) > .55 && p.y > -.4 && p.y < .42 ? p.y : p.x;
  return max(seam(p) - .013, abs(fract(along * 13.) - .5) * .077 - .029);
}
float rivet(vec2 p) { return length(vec2(abs(p.x), p.y) - vec2(.63, .48)) - .05; }
float height(vec2 p) {
  float d = pocket(p), h = .03 * smoothstep(.008, -.008, d) - .008 * smoothstep(.03, .0, seam(p)) + .012 * noise(p * 6.);
  h += on * .007 * thread(p).x;
  h += .016 * smoothstep(.004, -.008, stitch(p));
  return h + .025 * smoothstep(.0, -.025, rivet(p));
}
Look look(vec2 p, float h, inout vec3 n) {
  if (rivet(p) < 0.) return Look(vec3(.75, .32, .14), .85, .35);
  if (stitch(p) < 0.) return Look(vec3(.8, .33, .04), 0., .7);
  vec2 t = thread(p);
  float d = pocket(p), worn = smoothstep(.05, 0., abs(d + .012)) * .75 + smoothstep(.5, .85, noise(p * 2.6 + 2.)) * .3;
  worn *= .55 + .7 * noise(p * vec2(22., 30.));
  vec3 blue = vec3(.045, .1, .25), dyed = mix(blue * (.75 + .5 * noise(p * vec2(31., 4.))), vec3(.42, .55, .72), clamp(worn, 0., 1.));
  return Look(mix(vec3(.07, .15, .33), mix(vec3(.27, .35, .5), dyed, t.y), on), 0., .95);
}
`),
  },
});
