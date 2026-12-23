import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Lens flare',
  summary: 'Rings and streaks from bright light',
  meaning:
    'When a bright light shines into a lens, light bounces between the glass elements and leaves a line of rings and spots across the picture.',
  ask: 'Add a lens flare when the sun is in view: soft rings and spots on a line through the center of the screen, fading when the sun is hidden.',
  right: [
    'Spots sit on a line from the light through the center',
    'It fades when something covers the light',
  ],
  wrong: ['The flare staying when the light is hidden', 'So strong you cannot see the game'],
  searches: 'sun rings circles lens glare flare jj abrams rainbow spots camera bright light ghosts starburst',
  confusedWith: ['anamorphic-flare', 'bloom', 'god-rays', 'film-burn'],
  order: 60,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
vec3 picture(vec2 p) {
  vec2 sun = vec2(-.62, .5);
  float far = length(p - sun);
  vec3 c = mix(vec3(.75, .6, .5), vec3(.14, .3, .56), smoothstep(-.5, 1., p.y));
  c += vec3(1., .75, .45) * exp(-far * 3.2) * .8;
  c = mix(c, vec3(3.), smoothstep(.085, .075, far));
  for (int i = 0; i < 3; i++) {
    float f = float(i), h = -.18 - .24 * f + .22 * noise(vec2(p.x * (1.5 + f * .6) + f * 7., f)) + .05 * noise(vec2(p.x * 7., f));
    c = mix(c, mix(vec3(.2, .24, .33), vec3(.035, .045, .05), f / 2.), smoothstep(.006, -.006, p.y - h));
  }
  if (on < .5) return c;
  float a = atan(p.y - sun.y, p.x - sun.x);
  c += vec3(1., .85, .6) * (pow(abs(cos(a * 4. + .3)), 60.) + .6 * pow(abs(cos(a * 3. + 1.1)), 90.)) * exp(-far * 2.6) * .9;
  c += vec3(1., .5, .2) * .35 * smoothstep(.03, 0., abs(far - .42));
  for (int i = 0; i < 7; i++) {
    float f = float(i);
    vec2 at = sun * (1. - .36 * (f + 1.) - .1 * hash(vec2(f, 1.)));
    float r = .05 + .17 * hash(vec2(f, 5.)), d = length(p - at);
    // Six-sided, like the opening in the lens
    float k = PI / 3., b = atan(p.y - at.y, p.x - at.x);
    d *= mix(1., cos(mod(b, k) - k * .5) * 1.06, .7);
    vec3 tint = .5 + .5 * cos(2. * PI * (f * .19 + vec3(0., .33, .67)));
    c += tint * (.22 * smoothstep(r, r - .02, d) + .3 * smoothstep(.02, 0., abs(d - r)));
  }
  float bow = length(p + sun * .85);
  c += (.5 + .5 * cos(2. * PI * ((bow - .5) * 6. + vec3(0., .33, .67)))) * .25 * smoothstep(.09, .02, abs(bow - .56));
  return c;
}
`,
  },
});
