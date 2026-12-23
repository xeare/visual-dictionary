import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Overexposure',
  summary: 'So bright the light parts vanish',
  meaning:
    'The picture is taken with too much light, so bright areas turn pure white and lose all detail, called blown-out highlights. Done on purpose it feels hot, dreamy, blinding or like a memory.',
  ask: 'Overexpose the picture on purpose: raise the exposure about two stops so skies and bright surfaces blow out to pure white, while dark areas stay readable. Do not just lay white over everything.',
  right: ['Sky and bright surfaces are pure white', 'Dark parts are brighter but keep their color'],
  wrong: [
    'A milky veil that greys the blacks (that is lifted blacks)',
    'A soft halo around lamps only (that is bloom)',
  ],
  searches:
    'blown out highlights too bright washed out white sky exposure flashback dream heat desert blinding heaven clipped whites',
  confusedWith: ['tone-mapping', 'eye-adaptation', 'bloom', 'high-key-lighting', 'lifted-blacks'],
  order: 11,
  picture: {
    kind: 'scene',
    still: 0,
    look: {
      effect: {
        glsl: /* glsl */ `
vec3 effect(vec2 uv) {
  vec3 c = bright(uv) * 4.6;
  // Where one color runs out of room the others catch up, as on film.
  float over = max(max(c.r, c.g), c.b) - 1.;
  return screen(c + max(over, 0.) * .38);
}
`,
      },
    },
  },
});
