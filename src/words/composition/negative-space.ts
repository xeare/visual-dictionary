import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Negative space',
  summary: 'Empty space around the subject',
  meaning:
    'Leaving a large, calm, uncluttered area of empty sky, fog or ground around a small subject. With nothing competing for attention, the eye goes straight to the subject and the scene feels spacious or lonely.',
  ask: 'Use negative space: keep 70 to 80 percent of the frame calm, uncluttered sky, mist or open ground around a small subject, removing competing props so the eye rests easily.',
  right: ['Most of the frame is calm and uncluttered', 'Your eye goes straight to the small subject'],
  wrong: [
    'Props, trees or clouds crowding every edge',
    'A dark shape with no empty breathing room (that is silhouette)',
  ],
  searches:
    'empty space breathing room minimalist lonely vast spacious uncluttered open sky calm clean composition white space sparse isolated quiet crowded busy journey',
  confusedWith: ['silhouette', 'scale-reference', 'asymmetrical-balance', 'fill-the-frame'],
  order: 55,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float ridgeY(float x) {
  return -0.50 - 0.13 * sin(x * 0.95 + 0.35) + 0.05 * cos(x * 1.7 - 0.4);
}

float pine(vec2 p, vec2 base, float h, float w) {
  vec2 q = p - base;
  if (q.y < -0.02 || q.y > h + 0.04 || abs(q.x) > w * 1.3) return 1.;
  float d = box(q - vec2(0., h * 0.1), vec2(w * 0.11, h * 0.12), 0.002);
  for (int i = 0; i < 4; i++) {
    float f = float(i) / 4.;
    float y0 = h * (0.14 + f * 0.21);
    float th = h * (0.34 - f * 0.03);
    float tw = w * (1.0 - f * 0.22);
    float ly = q.y - y0;
    float edge = abs(q.x) - tw * clamp(1. - ly / th, 0., 1.);
    float tier = max(edge, max(-ly, ly - th));
    d = min(d, tier);
  }
  return d;
}

float boulder(vec2 p, vec2 c, vec2 r, float seed) {
  vec2 q = (p - c) / r;
  float ang = atan(q.y, q.x);
  float bumpy = 0.88 + 0.16 * sin(ang * 3. + seed) + 0.08 * cos(ang * 5. - seed * 1.7);
  return (length(q) - bumpy) * min(r.x, r.y);
}

vec3 picture(vec2 p) {
  // Serene pale ice-blue to pearl-mist sky (shared)
  float skyT = smoothstep(-0.65, 1.0, p.y);
  vec3 c = mix(vec3(0.83, 0.89, 0.94), vec3(0.49, 0.65, 0.80), skyT);
  // Subtle luminous atmospheric softness in upper right
  c += vec3(0.06, 0.06, 0.05) * smoothstep(1.35, 0.0, length(p - vec2(0.55, 0.35)));

  // Faint distant mist horizon band (shared, ultra-calm)
  float farMist = -0.34 + 0.035 * sin(p.x * 1.15 - 0.8);
  c = mix(c, vec3(0.78, 0.85, 0.91), smoothstep(0.08, -0.04, p.y - farMist) * 0.42);

  if (on < 0.5) {
    // Cluttered puffy cloud bank packing the upper sky
    for (int i = 0; i < 11; i++) {
      float fi = float(i);
      vec2 cp = vec2(-1.45 + fi * 0.30 + 0.06 * sin(fi * 2.7), 0.76 + 0.14 * cos(fi * 2.1));
      float r1 = length((p - cp) / vec2(0.24, 0.13)) - 1.0;
      float r2 = length((p - (cp + vec2(0.12, -0.03))) / vec2(0.18, 0.10)) - 1.0;
      float r3 = length((p - (cp + vec2(-0.11, -0.02))) / vec2(0.17, 0.10)) - 1.0;
      float cd = min(r1, min(r2, r3)) + 0.10 * (noise(p * 7. + fi * 4.) - 0.5);
      vec3 cloudCol = mix(vec3(0.45, 0.54, 0.65), vec3(0.72, 0.78, 0.84), smoothstep(-0.12, 0.12, p.y - cp.y));
      c = mix(c, cloudCol, smoothstep(0.05, -0.04, cd));
    }

    // Craggy dark mountain range filling the mid-sky
    float m1 = 0.24 + 0.28 * abs(sin(p.x * 1.65 + 0.4)) + 0.16 * noise(vec2(p.x * 3.8 + 4., 1.2))
             + 0.06 * noise(vec2(p.x * 11., 2.5));
    if (p.y < m1) {
      float facet = smoothstep(-0.02, 0.02, sin(p.x * 9. + p.y * 4.));
      c = mix(vec3(0.32, 0.40, 0.51), vec3(0.45, 0.53, 0.63), facet * 0.6);
    }

    // Closer jagged ridge
    float m2 = -0.03 + 0.22 * abs(cos(p.x * 2.1 - 0.7)) + 0.14 * noise(vec2(p.x * 5.2, 4.1));
    if (p.y < m2) {
      c = mix(vec3(0.22, 0.29, 0.39), vec3(0.30, 0.37, 0.47), smoothstep(m2 - 0.25, m2, p.y));
    }

    // Ruined stone pillars and arch crowding the center and right
    float arch = min(
      box(p - vec2(0.42, 0.02), vec2(0.065, 0.52), 0.008),
      min(
        box(p - vec2(0.92, -0.02), vec2(0.07, 0.48), 0.008),
        box(p - vec2(0.67, 0.46), vec2(0.34, 0.065), 0.01)
      )
    );
    arch += 0.012 * (noise(p * 18.) - 0.5);
    c = mix(c, vec3(0.24, 0.28, 0.35) * (0.85 + 0.25 * noise(p * 14.)), smoothstep(0.006, -0.004, arch));

    float pillar2 = min(
      box(p - vec2(-0.02, -0.08), vec2(0.055, 0.42), 0.008),
      box(p - vec2(1.22, 0.05), vec2(0.08, 0.58), 0.01)
    );
    c = mix(c, vec3(0.20, 0.24, 0.31), smoothstep(0.006, -0.004, pillar2));

    // Busy flock of birds across the upper sky
    for (int i = 0; i < 8; i++) {
      float fi = float(i);
      vec2 bp = p - vec2(-0.98 + fi * 0.30, 0.42 + 0.16 * sin(fi * 2.3));
      float wing = abs(bp.y - 0.42 * abs(bp.x) + 5.0 * bp.x * bp.x);
      c = mix(c, vec3(0.14, 0.18, 0.24), smoothstep(0.009, 0.001, wing) * step(abs(bp.x), 0.042));
    }

    // Dense wall of pine trees crowding behind the ridge (leaving a narrow pocket around x = -0.52)
    for (int i = 0; i < 16; i++) {
      float fi = float(i);
      float tx = -1.45 + fi * 0.195 + 0.03 * sin(fi * 4.1);
      if (abs(tx + 0.52) < 0.16) continue;
      float th = 0.50 + 0.30 * hash(vec2(fi, 2.3));
      float tw = 0.11 + 0.04 * hash(vec2(fi, 7.1));
      float ty = ridgeY(tx) - 0.06;
      float td = pine(p, vec2(tx, ty), th, tw);
      vec3 treeCol = mix(vec3(0.11, 0.17, 0.22), vec3(0.17, 0.25, 0.29), hash(vec2(fi, 5.5)));
      c = mix(c, treeCol, smoothstep(0.005, -0.004, td));
    }

    // Crowding boulders right behind and beside the ridge
    float rk = min(
      boulder(p, vec2(-0.94, ridgeY(-0.94) + 0.08), vec2(0.22, 0.17), 1.2),
      min(
        boulder(p, vec2(-0.18, ridgeY(-0.18) + 0.07), vec2(0.18, 0.14), 3.4),
        min(
          boulder(p, vec2(0.26, ridgeY(0.26) + 0.09), vec2(0.21, 0.16), 5.1),
          boulder(p, vec2(0.84, ridgeY(0.84) + 0.08), vec2(0.25, 0.18), 2.7)
        )
      )
    );
    c = mix(c, vec3(0.20, 0.24, 0.30), smoothstep(0.006, -0.004, rk));
  }

  // Sweeping foreground snow ridge (shared)
  float ry = ridgeY(p.x);
  if (p.y < ry) {
    float depth = ry - p.y;
    vec3 snow = mix(vec3(0.95, 0.97, 1.00), vec3(0.68, 0.77, 0.87), smoothstep(0.0, 0.55, depth));
    // Soft sunlit highlight right along the crest
    snow += vec3(0.06, 0.06, 0.05) * smoothstep(0.04, 0.0, depth);
    // Gentle snow drift texture
    snow *= 0.97 + 0.03 * noise(vec2(p.x * 4., p.y * 14.));
    c = mix(c, snow, smoothstep(0.005, -0.005, p.y - ry));
  }

  // Lone red-cloaked traveler (identical position, size, and color in both versions)
  vec2 fig = vec2(-0.52, ridgeY(-0.52) - 0.012);
  vec2 h = p - fig;

  // Cast shadow on the snow to the right of the traveler
  float sh = length(vec2((h.x - 0.095) / 0.11, (h.y + 0.008) / 0.015)) - 1.0;
  if (p.y < ry) {
    c = mix(c, c * vec3(0.68, 0.74, 0.84), smoothstep(0.25, -0.15, sh) * 0.55);
  }

  // Walking staff
  vec2 staffP = (h - vec2(0.052, 0.125)) * turn(-0.07);
  float staff = box(staffP, vec2(0.0045, 0.13), 0.001);
  c = mix(c, vec3(0.12, 0.11, 0.14), smoothstep(0.003, -0.002, staff));

  // Boots
  float boots = min(
    box(h - vec2(-0.014, 0.018), vec2(0.009, 0.02), 0.003),
    box(h - vec2(0.014, 0.018), vec2(0.009, 0.02), 0.003)
  );
  c = mix(c, vec3(0.11, 0.12, 0.16), smoothstep(0.003, -0.002, boots));

  // Flowing scarf tail fluttering gently in the breeze
  float scarfX = clamp(h.x - 0.008, 0.0, 0.135);
  float scarfY = 0.180 + 0.014 * sin(scarfX * 34. - 0.6 - time * 2.5) - 0.03 * scarfX;
  float scarfThick = mix(0.011, 0.003, scarfX / 0.135);
  float scarf = max(abs(h.y - scarfY) - scarfThick, max(0.008 - h.x, h.x - 0.143));
  c = mix(c, vec3(0.84, 0.13, 0.14), smoothstep(0.003, -0.002, scarf));

  // Cloak and hood
  float cloakY = clamp((h.y - 0.028) / 0.165, 0.0, 1.0);
  float cloakHalfW = mix(0.052, 0.018, cloakY);
  float cloakShift = mix(-0.004, 0.0, cloakY);
  float cloak = max(abs(h.x - cloakShift) - cloakHalfW, max(0.028 - h.y, h.y - 0.195));
  float hood = length(h - vec2(0.0, 0.212)) - 0.024;
  float body = min(cloak, hood);
  vec3 cloakCol = mix(vec3(0.88, 0.16, 0.15), vec3(0.46, 0.06, 0.08), smoothstep(-0.035, 0.035, h.x));
  c = mix(c, cloakCol, smoothstep(0.003, -0.002, body));

  if (on < 0.5) {
    // Foreground clutter crowding bottom edges and slope
    float fgRocks = min(
      boulder(p, vec2(-1.18, -0.82), vec2(0.38, 0.28), 0.7),
      min(
        boulder(p, vec2(1.12, -0.84), vec2(0.42, 0.29), 2.1),
        min(
          boulder(p, vec2(0.42, -0.88), vec2(0.28, 0.20), 4.3),
          boulder(p, vec2(-0.18, -0.89), vec2(0.22, 0.16), 6.2)
        )
      )
    );
    c = mix(c, vec3(0.13, 0.16, 0.22), smoothstep(0.006, -0.004, fgRocks));

    // Crooked wooden signpost and stakes crowding the foreground snow
    vec2 sp1 = (p - vec2(0.06, ridgeY(0.06) - 0.08)) * turn(0.08);
    float sign1 = min(box(sp1, vec2(0.013, 0.14), 0.002), box(sp1 - vec2(0.04, 0.08), vec2(0.075, 0.022), 0.003));
    vec2 sp2 = (p - vec2(-0.88, ridgeY(-0.88) - 0.06)) * turn(-0.10);
    float sign2 = box(sp2, vec2(0.013, 0.13), 0.002);
    vec2 sp3 = (p - vec2(0.72, ridgeY(0.72) - 0.06)) * turn(0.11);
    float sign3 = box(sp3, vec2(0.013, 0.13), 0.002);
    c = mix(c, vec3(0.17, 0.14, 0.14), smoothstep(0.004, -0.003, min(sign1, min(sign2, sign3))));
  }

  return c;
}
`,
  },
});
