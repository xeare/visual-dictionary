import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Stained glass',
  summary: 'Colored glass panes in dark lead',
  meaning:
    'The image breaks into irregular panes of luminous colored glass separated by thick dark lead lines. Light glows unevenly through each textured shard, like a sunlit cathedral window.',
  ask: 'Use a stained glass style: partition the frame into irregular jewel-toned panes with subtle internal sheen and thick dark lead borders, keeping silhouettes readable, not flat cartoon fills or a square grid.',
  right: [
    'Irregular panes of luminous, jewel-toned glass with subtle internal sheen',
    'Thick dark lead lines dividing the whole frame while keeping shapes readable',
  ],
  wrong: [
    'Smooth cartoon shading with no glass partitions (that is cel shading)',
    'Flat stepped color bands with no lead borders (that is posterization)',
    'Clear see-through glass without colored panes (that is transmission)',
  ],
  searches:
    'cathedral church window mosaic leaded glass came cames voronoi shards jewel tones backlit glass masquerade gris decorative gothic panes',
  confusedWith: ['cel-shading', 'posterization', 'transmission', 'art-nouveau', 'cubism', 'mosaic'],
  order: 75,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      sky: [0x0b329c, 0x2ec7db],
      fog: [28, 70],
      sunFrom: [4.8, 3.8, 4.5],
      sunColor: 0xfff0c8,
      sun: 3.15,
      ambientColor: 0x6ea8e6,
      ambient: 0.95,
      ground: 0.95,
    },
    look: {
      effect: {
        depth: true,
        glsl: /* glsl */ `
vec2 hash2(vec2 p) {
  return vec2(hash(p), hash(p + vec2(37.2, 17.9)));
}

vec3 effect(vec2 uv) {
  vec2 p = even(uv);
  float scale = 10.0;
  vec2 shift = vec2(0.62, 0.38);

  // Organic warp so glass shards look hand-cut rather than a rigid grid
  vec2 warp = (vec2(noise(p * 3.1 + 1.7), noise(p * 3.1 + 19.3)) - 0.5) * 0.060;
  vec2 wp = (p + warp) * scale + shift;
  vec2 n = floor(wp);
  vec2 f = fract(wp);

  // Pass 1: find nearest Voronoi site (high jitter for varied irregular polygons)
  vec2 bestG = vec2(0.0);
  vec2 bestO = vec2(0.0);
  vec2 mr = vec2(0.0);
  float md = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = 0.08 + 0.84 * hash2(n + g);
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < md) {
        md = d;
        mr = r;
        bestG = g;
        bestO = o;
      }
    }
  }

  // Pass 2: exact Euclidean distance to nearest Voronoi border
  float edgeDist = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = bestG + vec2(float(i), float(j));
      vec2 o = 0.08 + 0.84 * hash2(n + g);
      vec2 r = g + o - f;
      if (dot(mr - r, mr - r) > 0.0001) {
        edgeDist = min(edgeDist, dot(0.5 * (mr + r), normalize(r - mr)));
      }
    }
  }

  // Constant cell center UV for unified glass pane color
  vec2 cellId = n + bestG;
  vec2 cellBase = (cellId + bestO - shift) / scale;
  vec2 cellWarp = (vec2(noise(cellBase * 3.1 + 1.7), noise(cellBase * 3.1 + 19.3)) - 0.5) * 0.060;
  vec2 cellUv = clamp((cellBase - cellWarp) / vec2(aspect, 1.0), vec2(0.002), vec2(0.998));

  // Scene properties at current pixel and cell center
  vec3 rawHere = scene(uv);
  vec3 rawCell = scene(cellUv);
  float sHere = solid(uv);
  float sCell = solid(cellUv);
  float dHere = distanceAt(uv);
  float dCell = distanceAt(cellUv);

  // Only split a Voronoi cell across true silhouette/depth boundaries or dark eye contrasts
  float depthJump = abs(dHere - dCell) / max(min(dHere, dCell), 1.4);
  float lHere = dot(rawHere, vec3(0.3, 0.59, 0.11));
  float lCell = dot(rawCell, vec3(0.3, 0.59, 0.11));
  float darkFeature = step(0.16, abs(lHere - lCell)) * step(min(lHere, lCell), 0.045);
  float crossBoundary = step(0.35, abs(sHere - sCell)) + step(0.26, depthJump) + darkFeature;
  vec3 paneRaw = crossBoundary > 0.5 ? rawHere : rawCell;

  // Push into rich, luminous backlit jewel tones
  vec3 col = screen(paneRaw);
  float lum = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(lum), col, 1.62);
  col = pow(clamp(col, 0.0, 1.0), vec3(0.90));

  // Distinct per-pane glass sheet variation (brightness + warm/cool jewel shift)
  float h1 = hash(cellId + vec2(7.1, 13.4));
  float h2 = hash(cellId + vec2(41.7, 23.9));
  float h3 = hash(cellId + vec2(91.3, 5.2));
  col *= 0.84 + 0.30 * h1;
  col *= mix(vec3(0.92, 1.01, 1.10), vec3(1.10, 0.99, 0.89), h2);

  // Cathedral-glass wavy ripples + backlit center glow (deeper saturated rim near lead)
  vec2 ripP = p * vec2(15.0, 26.0) + vec2(h1 * 43.0, h2 * 61.0);
  float ripple = noise(ripP) * 0.60 + noise(ripP * 2.3 + 5.7) * 0.40;
  float backlit = 0.78 + 0.40 * smoothstep(0.04, 0.36, edgeDist);
  col *= backlit * (0.88 + 0.24 * ripple);

  // Sunlit glass sheen tilted uniquely per pane + thin glossy bevel along upper-left edge
  vec2 fromCenter = normalize(-mr + vec2(0.0001));
  float bevelSide = dot(fromCenter, normalize(vec2(-0.65, 0.76)));
  float bevelBand = smoothstep(0.046, 0.092, edgeDist) * (1.0 - smoothstep(0.092, 0.195, edgeDist));
  col += vec3(0.25, 0.27, 0.30) * max(bevelSide, 0.0) * bevelBand * (0.42 + 0.58 * lum);
  col *= 1.0 - 0.18 * max(-bevelSide, 0.0) * bevelBand;

  // Luminous sunlit glass glint on randomly tilted panes
  float glint = smoothstep(0.56, 0.95, h3) * smoothstep(0.08, 0.35, edgeDist) * (0.35 + 0.65 * ripple);
  col += (col * 0.34 + vec3(0.10, 0.11, 0.12)) * glint * (0.3 + 0.7 * lum);

  // Lead came borders along Voronoi cell boundaries + crisp silhouette/depth edges
  vec2 dx = vec2(0.0040 / aspect, 0.0);
  vec2 dy = vec2(0.0, 0.0040);
  float sEdge = abs(solid(uv + dx) - solid(uv - dx)) + abs(solid(uv + dy) - solid(uv - dy));
  float dEdge = (abs(distanceAt(uv + dx) - distanceAt(uv - dx)) + abs(distanceAt(uv + dy) - distanceAt(uv - dy))) / max(dHere, 1.4);
  float lEdge = abs(dot(scene(uv + dx) - scene(uv - dx), vec3(0.3, 0.59, 0.11))) + abs(dot(scene(uv + dy) - scene(uv - dy), vec3(0.3, 0.59, 0.11)));
  float eyeEdge = step(lHere, 0.075) * lEdge * 2.4;
  float sceneLead = smoothstep(0.30, 0.62, sEdge * 1.45 + dEdge * 1.65 + eyeEdge);

  float leadW = 0.054;
  float voronoiLead = 1.0 - smoothstep(leadW - 0.013, leadW + 0.013, edgeDist);
  float lead = max(voronoiLead, sceneLead * 0.96);

  // Dark charcoal lead came with subtle rounded metallic highlight down the middle
  float ridge = (1.0 - smoothstep(0.0, 0.019, edgeDist)) * voronoiLead;
  vec3 leadCol = vec3(0.038, 0.036, 0.046) + vec3(0.075, 0.075, 0.088) * ridge;

  return clamp(mix(col, leadCol, lead), 0.0, 1.0);
}
`,
      },
    },
    camera: { from: [1.5, 0.8, 5.25], at: [0.15, 1.56, 0], height: 2.44, width: 2.84 },
  },
});
