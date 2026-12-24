import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Low poly',
  summary: 'Built from few big triangles',
  meaning: 'Everything is made of a small number of large triangles, so shapes look chunky and simplified.',
  ask: 'Make it low poly: build everything from few, large triangles with simple chunky shapes and no fine detail.',
  right: ['Few, large triangles', 'Simple, chunky shapes'],
  wrong: ['Fine detail or round edges', 'Tiny facets on a smooth shape (that is flat shading)'],
  searches: 'lowpoly polygon simple chunky facets triangles minimal ps1 mobile blocky papercraft',
  confusedWith: ['flat-shading', 'voxel', 'wireframe', 'ps1-style', 'papercraft', 'vertex-colors'],
  order: 30,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: { fog: [18, 60] },
    look: { surface: 'faceted', lowPoly: true, ambient: 0.7, sun: 3.9, cardSky: [0xff9d7a, 0xffe0a8] },
    camera: { from: [2.6, 2.7, 8.2], at: [-0.35, 1.5, -0.4], height: 3.5, width: 4.6 },
  },
});
