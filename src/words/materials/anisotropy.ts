import { defineWord } from '../../dictionary/word';
import { onStudioFloor } from '../../pictures/material-ball';

export default defineWord({
  name: 'Anisotropy',
  summary: 'Shine stretched into streaks',
  meaning:
    'Tiny parallel scratches or hairs stretch the highlight sideways into a streak. You see it on brushed metal, the bottom of a pan, and shiny hair.',
  ask: 'Use an anisotropic highlight: stretch the shine into long streaks across the brushing direction instead of a round spot.',
  right: ['Long thin streaks instead of a round spot', 'Streaks swing around as the camera moves'],
  wrong: ['A round highlight on brushed metal', 'Scratches painted on with no stretched shine'],
  searches:
    'brushed metal pan bottom steel streak streaky shine hair vinyl record cd fan shaped highlight radial satin anisotropic',
  confusedWith: [
    'roughness',
    'metallic',
    'specular-highlight',
    'wood-grain',
    'chatoyancy',
    'damascus-steel',
    'brushed-metal',
  ],
  order: 60,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: onStudioFloor(/* glsl */ `
vec3 backdrop = vec3(.34, .1, .06);
vec3 tilt(vec3 p) { p -= vec3(0., .82, 0.); p.yz *= turn(-1.05); return p; }
float shape(vec3 p) { vec3 q = tilt(p); return max(cylinder(q, .8, .05) - .02, -cylinder(q - vec3(0., .1, 0.), .7, .06)); }
Material material(vec3 p, inout vec3 n) {
  vec3 q = tilt(p);
  float r = length(q.xz), grain = noise(vec2(r * 190., 3.)) * .5 + noise(vec2(r * 60., 9.)) * .5;
  bool face = r < .7 && q.y > -.2;
  float streak = pow(abs(cos(atan(q.z, q.x) - .9)), 26.) * smoothstep(.02, .1, r) * (.65 + .6 * grain);
  float spot = exp(-dot(q.xz - vec2(-.12, -.15), q.xz - vec2(-.12, -.15)) * 9.);
  vec3 c = vec3(.34, .35, .37) * (.72 + .45 * grain);
  return Material(c, 0., .8, face ? vec3(1., .97, .92) * mix(spot * .9, streak * 1.15, on) : vec3(0.), 0., .25);
}
`),
  },
});
