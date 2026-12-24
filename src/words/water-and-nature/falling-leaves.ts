import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Falling leaves',
  summary: 'Leaves flutter and drift down',
  meaning:
    'Detached leaves drift slowly downward, rocking side to side and tumbling in the breeze. Scattered across near and far depth layers, they add quiet autumn or forest atmosphere without crowding the view.',
  ask: 'Add falling leaves: drift detached leaves downward across 3 to 4 depth layers with gentle side-to-side rocking, slow tumbling, and varied autumn colors, never dropping straight like rain or moving in lockstep.',
  right: [
    'Each leaf rocks and tumbles on its own drifting path',
    'Clear size and sharpness difference between near and far leaves',
  ],
  wrong: [
    'Round white dots instead of leaf shapes (that is snowfall)',
    'Leaves dropping straight down at the same speed',
    'Attached foliage bending in place (that is wind sway)',
  ],
  searches:
    'falling leaves autumn petals cherry blossom sakura flutter drift forest ambient foliage breeze trees fall seasonal tumbling floating',
  confusedWith: ['snowfall', 'wind-sway', 'confetti'],
  order: 95,
  picture: {
    kind: 'painted',
    still: 1.6,
    glsl: /* glsl */ `
float leafShape(vec2 q, float L, float W, float bend) {
  q.y += bend * (q.x * q.x) / max(L, .001);
  float u = q.x / L;
  float uc = clamp(u, -1., 1.);
  float w = W * pow(max(0., 1. - uc * uc), .75) * (.96 - .24 * uc);
  // Proper 2D distance outside the pointed ends so blur stays clean and tapered
  float dx = max(abs(u) - 1., 0.) * L;
  float dy = abs(q.y) - w;
  float body = dx > 0. ? length(vec2(dx, max(abs(q.y), 0.))) : dy;
  float stem = box(q - vec2(-L * 1.11, 0.), vec2(L * .18, W * .075), W * .03);
  return min(body, stem);
}

vec3 leafColor(float h, float side, float midrib) {
  vec3 c1 = vec3(.76, .08, .05);
  vec3 c2 = vec3(.90, .26, .04);
  vec3 c3 = vec3(.94, .56, .06);
  vec3 c4 = vec3(.54, .06, .07);
  vec3 base = h < .35 ? mix(c1, c2, h / .35)
            : h < .70 ? mix(c2, c3, (h - .35) / .35)
            : mix(c3, c4, (h - .70) / .30);
  base *= mix(.72, 1.12, side);
  base *= mix(.66, 1., smoothstep(0., .18, midrib));
  return base;
}

vec3 picture(vec2 p) {
  // Warm golden-amber sunlit autumn glade sky & mist
  vec2 sunPos = vec2(.06, .28);
  float sunDist = length((p - sunPos) * vec2(.85, 1.15));
  vec3 skyTop = vec3(.20, .14, .12);
  vec3 skyMid = vec3(.44, .28, .15);
  vec3 skyGlow = vec3(.88, .68, .35);
  vec3 c = mix(skyMid, skyTop, smoothstep(-.1, .95, p.y));
  c = mix(c, skyGlow, exp(-sunDist * 1.9) * .68);
  c += vec3(.22, .14, .05) * exp(-sunDist * 4.5);

  // Soft diagonal sunlit rays through the glade
  float beam = .5 + .5 * sin((p.x - p.y * .45) * 7.5 + 1.2);
  c += vec3(.10, .065, .025) * beam * smoothstep(-.5, .5, p.y) * exp(-abs(p.x - .06) * 1.5);

  // Far hazy tree trunks in the golden mist
  for (int i = 0; i < 9; i++) {
    float fi = float(i);
    float tx = -1.35 + fi * .34 + .12 * (hash(vec2(fi, 1.3)) - .5);
    if (abs(tx - .06) < .26) continue;
    float tw = .032 + .022 * hash(vec2(fi, 4.7));
    float sway = .018 * sin(p.y * 2.2 + fi);
    float trunk = smoothstep(tw + .012, tw - .005, abs(p.x - tx - sway));
    vec3 farBark = mix(vec3(.22, .14, .10), vec3(.42, .27, .15), .55);
    c = mix(c, farBark, trunk * .62 * smoothstep(-.55, -.2, p.y));
  }

  // Distant autumn hills / forest floor horizon
  float hill = -.36 + .05 * noise(vec2(p.x * 2.1 + 3., 1.)) + .025 * sin(p.x * 2.4);
  if (p.y < hill) {
    float d = clamp((hill - p.y) / .64, 0., 1.);
    vec3 ground = mix(vec3(.25, .16, .10), vec3(.11, .07, .045), smoothstep(0., .75, d));
    // Winding sunlit forest path toward the clearing
    float pathCenter = .05 + .10 * sin(p.y * 2.2 + .5) - .16 * d * d;
    float pathW = mix(.12, .48, d);
    float onPath = smoothstep(pathW, pathW * .35, abs(p.x - pathCenter));
    vec3 pathCol = mix(vec3(.38, .25, .13), vec3(.22, .14, .08), d * .72);
    pathCol *= .92 + .16 * noise(p * vec2(10., 24.));
    ground = mix(ground, pathCol, onPath * .85);
    // Gentle sunlit pools on forest floor
    float dapple = smoothstep(.35, .75, fbm(p * vec2(3.2, 8.) + vec2(1.4, 0.)));
    ground += vec3(.09, .055, .02) * dapple * (1. - d * .4);
    c = ground;
  }

  // Midground framing tree trunks on left and right
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float side = i < 3 ? -1. : 1.;
    float idx = mod(fi, 3.);
    float tx = side * (.68 + idx * .32 + .06 * hash(vec2(fi, 9.1)));
    float tw = (.055 + .032 * idx) * (1. + .22 * smoothstep(-.2, -.95, p.y));
    float curve = side * .04 * (p.y + .4) * (p.y + .4);
    float baseY = -.44 - idx * .11;
    if (p.y > baseY) {
      float dx = p.x - tx - curve;
      float mask = smoothstep(tw + .008, tw - .006, abs(dx));
      if (mask > .001) {
        float rim = smoothstep(.15, .95, -side * dx / tw);
        float barkTex = .82 + .30 * noise(vec2(dx * 42., p.y * 9. + fi * 3.));
        vec3 bark = mix(vec3(.10, .06, .04), vec3(.36, .20, .10), rim * .76) * barkTex;
        bark = mix(bark, vec3(.25, .15, .09), .16 * (1. - idx * .4));
        c = mix(c, bark, mask);
      }
    }
  }

  // Soft overhanging autumn canopy along the top corners
  float canopyH = .74 - .26 * smoothstep(.22, 1.3, abs(p.x - .06)) + .10 * fbm(p * 3.8 + vec2(2.1, 0.));
  float canopy = smoothstep(canopyH - .11, canopyH + .08, p.y);
  vec3 canopyCol = mix(vec3(.32, .11, .045), vec3(.58, .26, .06), fbm(p * 7. + vec2(4., 1.)));
  c = mix(c, canopyCol, canopy * .85);

  if (on < .5) return c;

  // Freshly fallen leaves resting on the forest path and ground
  if (p.y < hill - .02) {
    vec2 gp = p * vec2(7.2, 18.);
    vec2 gcell = floor(gp);
    for (int ky = -1; ky <= 1; ky++) {
      for (int kx = -1; kx <= 1; kx++) {
        vec2 g = gcell + vec2(float(kx), float(ky));
        float r = hash(g + 19.3);
        if (r < .68) continue;
        vec2 at = g + .25 + .5 * vec2(hash(g + 3.1), hash(g + 7.7));
        vec2 q = gp - at;
        float ang = hash(g + 11.4) * 6.283;
        vec2 rq = turn(ang) * q;
        float depthScale = mix(.68, 1.28, clamp((-p.y - .36) / .64, 0., 1.));
        float d = leafShape(rq, .25 * depthScale, .115 * depthScale, .12);
        // Contact shadow just underneath
        float sh = smoothstep(.05, -.015, leafShape(rq + vec2(0., .05), .25 * depthScale, .115 * depthScale, .12));
        c *= 1. - .38 * sh;
        float m = smoothstep(.016, -.012, d);
        if (m > .001) {
          vec3 lc = leafColor(hash(g + 23.7), smoothstep(-.06, .06, rq.y), abs(rq.y) / (.11 * depthScale)) * .84;
          c = mix(c, lc, m);
        }
      }
    }
  }

  // Multi-depth drifting and tumbling leaves (4 layers: far -> near)
  for (int layer = 0; layer < 4; layer++) {
    float fl = float(layer);
    float near = fl / 3.;
    float scale = mix(6.8, 2.25, near);
    float fallSpeed = mix(.28, .62, near);
    float windDrift = mix(.16, .34, near);
    vec2 flow = vec2(-time * windDrift, time * fallSpeed);
    vec2 q = p * scale + flow + vec2(fl * 4.7, fl * 2.9);
    vec2 cell = floor(q);

    for (int ky = -1; ky <= 1; ky++) {
      for (int kx = -1; kx <= 1; kx++) {
        vec2 g = cell + vec2(float(kx), float(ky));
        float r = hash(g + fl * 13.7);
        float thresh = mix(.66, .82, near);
        if (r < thresh) continue;

        float phase = hash(g + fl * 5.3 + 2.1) * 6.283;
        float freq = 1.35 + .9 * hash(g + fl * 8.9);
        float sway = .36 * sin(time * freq + phase);
        float bob = .12 * cos(time * freq * 2. + phase);
        vec2 at = g + .5 + vec2(sway, bob + .22 * (hash(g + 4.2) - .5));

        vec2 dq = q - at;
        // Boat-like rocking angle coupled to lateral sway
        float rock = .68 * cos(time * freq + phase) + (hash(g + 15.1) - .5) * 1.1;
        vec2 rq = turn(rock) * dq;

        // Gentle 3D tumble foreshortening
        float tumble = sin(time * (freq * .72) + phase * 1.7);
        float flatScale = mix(.48, 1., abs(tumble));
        rq.y /= flatScale;

        float L = (.23 + .09 * hash(g + 9.4));
        float W = L * (.48 + .12 * hash(g + 6.1));
        float bend = .26 * sin(time * freq + phase + 1.1);
        float d = leafShape(rq, L, W, bend);

        float blur = mix(.012, .024, near * near);
        float m = smoothstep(blur, -blur * .6, d);
        if (m > .001) {
          float sideLit = smoothstep(-W * .5, W * .5, rq.y * sign(tumble + .001));
          vec3 lc = leafColor(hash(g + fl * 3.1 + 17.3), sideLit, abs(rq.y) / max(W, .001));
          // Subtle crisp dark edge so bright gold leaves pop against sunlit mist
          float edge = smoothstep(-blur * 3.5, 0., d);
          lc *= mix(1., .76, edge * (1. - near * .4));
          // Far leaves blend slightly into the warm golden haze
          lc = mix(mix(lc, skyGlow * .78, .28), lc, smoothstep(0., .55, near));
          float alpha = m * mix(.92, .94, 1. - near * .15);
          c = mix(c, lc, alpha);
        }
      }
    }
  }

  return c;
}
`,
  },
});
