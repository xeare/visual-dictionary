import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Silhouette',
  summary: 'Dark shape on a bright sky',
  meaning: 'The subject is a solid dark shape against something bright, so you read it by outline alone.',
  ask: 'Show it as a silhouette: a solid dark shape with no inner detail against a bright background.',
  right: ['No detail inside the shape', 'A bright background behind it'],
  wrong: ['Details visible inside', 'Only the edges lit (that is rim light)'],
  searches: 'shadow shape outline black dark sunset limbo backlit dramatic shape contrast',
  confusedWith: [
    'rim-light',
    'underlighting',
    'negative-space',
    'low-key-lighting',
    'x-ray-silhouette',
    'film-noir',
    'greek-vase-painting',
    'shadow-puppets',
    'silhouette-art',
  ],
  order: 20,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: { surface: 'black', sky: [0xf0562f, 0xffd98a], fog: [6, 60] },
    camera: { from: [1.2, 1.3, 7], at: [0.5, 1.35, 0], height: 2.9, width: 3.6 },
  },
});
