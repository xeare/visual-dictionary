import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Pastel palette',
  summary: 'Pale, milky, candy-soft colors',
  meaning:
    'Light, soft versions of colors, as if mixed with plenty of white: baby pink, mint, lemon, lavender. They feel gentle, sweet and cozy. Shadows stay light and tinted too, never black.',
  ask: 'Use a pastel palette: very light, softly colored tints such as pink, mint, lemon and lavender, with pale tinted shadows and no black or strong colors. Keep each hue recognizable, not grey.',
  right: [
    'Every color is light, yet you can still name it',
    'Outlines and shadows are soft and tinted, not black',
  ],
  wrong: [
    'Greyed, lifeless colors (that is desaturation)',
    'One strong color left in among the pale ones',
    'White fog over everything',
  ],
  searches:
    'pastels soft colors cute kawaii baby pink mint lavender candy macaron ice cream light pale cozy spring easter gentle',
  confusedWith: ['desaturation', 'high-key-lighting', 'limited-palette'],
  order: 39,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float fill(float d) { return smoothstep(.006, -.006, d); }
vec3 tone(vec3 strong, vec3 soft) { return mix(strong, pow(soft, vec3(2.3)), on); }
vec3 cupcake(vec3 c, vec2 p, float x, vec3 icing, vec3 cup) {
  vec2 q = (p - vec2(x, -.62)) / .92;
  vec3 dark = tone(vec3(.08, .02, .05), vec3(.78, .6, .74));
  c = mix(c, dark, fill((length(vec2(q.x * .5, q.y * 2.4)) - .16) * .9));
  float cone_ = max(abs(q.x) - .2 - q.y * .16, abs(q.y - .18) - .18);
  c = mix(c, cup * (1. - .16 * step(.5, fract(q.x / (.2 + q.y * .16) * 3.5))), fill(cone_));
  for (int i = 0; i < 4; i++) {
    float f = float(i);
    float d = box(q - vec2(0., .4 + f * .115), vec2(.29 - f * .068, .075), .075);
    c = mix(c, icing * (1. - .07 * mod(f, 2.)), fill(d));
    c = mix(c, mix(icing, vec3(1.), .5), fill(box(q - vec2(-.08 + f * .015, .43 + f * .115), vec2(.09 - f * .015, .012), .012)));
  }
  c = mix(c, tone(vec3(.85, .0, .03), vec3(1., .5, .55)), fill(length(q - vec2(0., .87)) - .075));
  return mix(c, vec3(1.), fill(length(q - vec2(-.025, .895)) - .017));
}
vec3 picture(vec2 p) {
  vec3 c = tone(vec3(.02, .16, .6), vec3(.68, .82, .97));
  vec2 dots = vec2(p.x + .2 * mod(floor(p.y / .3), 2.), p.y);
  c = mix(c, tone(vec3(.03, .28, .85), vec3(.8, .9, 1.)), fill(length(mod(dots, vec2(.4, .3)) - vec2(.2, .15)) - .045));
  c = mix(c, tone(vec3(.95, .55, .0), vec3(1., .9, .64)), fill(p.y + .5));
  c = cupcake(c, p, -.76, tone(vec3(.95, .02, .3), vec3(1., .66, .76)), tone(vec3(.35, .02, .6), vec3(.78, .68, .95)));
  c = cupcake(c, p, 0., tone(vec3(.0, .55, .2), vec3(.62, .93, .76)), tone(vec3(.9, .03, .1), vec3(1., .68, .68)));
  return cupcake(c, p, .76, tone(vec3(.42, .02, .75), vec3(.82, .72, .98)), tone(vec3(.0, .5, .5), vec3(.65, .91, .92)));
}
`,
  },
});
