import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Low poly',
  summary: 'Built from few big triangles',
  meaning: 'Everything is made of a small number of large triangles, so shapes look chunky and simplified.',
  ask: 'Make it low poly: build everything from few, large triangles with simple chunky shapes and no fine detail.',
  right: ['Few, large triangles', 'Simple, chunky shapes'],
  wrong: ['Fine detail or round edges', 'Tiny facets on a smooth shape (that is flat shading)'],
  searches: 'lowpoly polygon simple chunky facets triangles minimal ps1 mobile blocky papercraft',
  confusedWith: ['flat-shading', 'voxel', 'wireframe', 'ps1-style', 'papercraft'],
  order: 30,
  picture: {
    kind: 'scene',
    still: 0.5,
    look: { surface: 'faceted', lowPoly: true, ambient: 0.7, sun: 3.9, cardSky: [0xf08a78, 0xffd9b0] },
    camera: { from: [1.7, 2.2, 7.2], at: [0.75, 1.35, 0], height: 3.2, width: 4.2 },
  },
});
