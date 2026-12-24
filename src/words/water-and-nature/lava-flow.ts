import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Lava flow',
  summary: 'Molten rock creeping under cracked crust',
  meaning:
    'Thick, slow-moving molten rock creeping along a channel. It blazes white-yellow and bright orange inside deep cracks, while its surface cools into dark, wrinkled basalt plates that drift apart and cast warm light on nearby rock.',
  ask: 'Add a lava flow: creep thick molten rock slowly along the channel with 50 to 70 percent dark cracked basalt crust, blazing white-orange fissures, and warm bank glow, never thin water or rising flames.',
  right: [
    'Bright white-yellow and orange veins glow between dark floating crust plates',
    'Rocky banks catch a warm orange glow along the channel edges',
  ],
  wrong: [
    'Uniform bright orange liquid with no dark cooling crust',
    'Fast water-like ripples (that is flow map) or rising flames (that is smoke and fire)',
  ],
  searches: 'lava magma volcano molten crust basalt glowing cracks heat fire river viscous fissures volcanic',
  confusedWith: ['smoke-and-fire', 'flow-map', 'wax-drips'],
  order: 65,
  picture: {
    kind: 'painted',
    still: 1.5,
    glsl: /* glsl */ `
vec2 hash2(vec2 p) {
  return vec2(hash(p), hash(p + vec2(37.2, 91.7)));
}

// Returns x = distance to nearest cell border (0 at crack), y = cell id
vec2 voronoiCrack(vec2 x) {
  vec2 n = floor(x), f = fract(x);
  vec2 mg, mr;
  float md = 8.0;
  float id = 0.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = vec2(float(i), float(j));
      vec2 o = 0.15 + 0.7 * hash2(n + g);
      vec2 r = g + o - f;
      float d = dot(r, r);
      if (d < md) {
        md = d;
        mr = r;
        mg = g;
        id = hash(n + g);
      }
    }
  }
  float edge = 8.0;
  for (int j = -1; j <= 1; j++) {
    for (int i = -1; i <= 1; i++) {
      vec2 g = mg + vec2(float(i), float(j));
      vec2 o = 0.15 + 0.7 * hash2(n + g);
      vec2 r = g + o - f;
      if (dot(mr - r, mr - r) > 0.0001) {
        edge = min(edge, dot(0.5 * (mr + r), normalize(r - mr)));
      }
    }
  }
  return vec2(edge, id);
}

float channelCenter(float y) {
  return 0.34 * sin(y * 1.35 + 0.35) - 0.14 * y;
}

float channelHalfWidth(float y) {
  return 0.36 + 0.05 * sin(y * 2.1 - 0.4);
}

// Signed distance to the lava channel: negative inside channel, positive on banks
float channelSdf(vec2 w) {
  float cx = channelCenter(w.y);
  float hw = channelHalfWidth(w.y);
  float jagged = (fbm(w * 2.6 + vec2(3.1, 1.4)) - 0.5) * 0.18
               + (noise(w * 9.0) - 0.5) * 0.04;
  return abs(w.x - cx) - hw + jagged;
}

// Height of the volcanic basalt terrain
float rockHeight(vec2 w, float sdf) {
  float bank = smoothstep(-0.02, 0.14, sdf);
  float crag = fbm(w * 4.2 + vec2(1.7, 4.2)) * 0.55
             + fbm(w * 11.5) * 0.30
             + noise(w * 28.0) * 0.15;
  // Sharp jagged volcanic basalt ridges on the banks
  float ridge = abs(fbm(w * 5.6 + vec2(2.0, -1.0)) - 0.5) * 2.2;
  float bankH = 0.10 + bank * (0.48 + crag * 0.45 + ridge * 0.28);
  // Sunken rugged basalt floor inside the dry channel
  float bedH = 0.03 + crag * 0.18;
  return mix(bedH, bankH, bank);
}

vec3 picture(vec2 p) {
  // Oblique top-down projection looking slightly up the volcanic channel
  float depth = 1.0 / (1.36 - p.y * 0.52);
  vec2 w = vec2(p.x * depth * 1.12, (p.y + 0.14) * depth * 1.42);

  float sdf = channelSdf(w);
  float inside = smoothstep(0.02, -0.03, sdf);

  // Compute basalt terrain normal via finite differences
  float eps = 0.01;
  float h0 = rockHeight(w, sdf);
  float hx = rockHeight(w + vec2(eps, 0.0), channelSdf(w + vec2(eps, 0.0)));
  float hy = rockHeight(w + vec2(0.0, eps), channelSdf(w + vec2(0.0, eps)));
  vec3 nRock = normalize(vec3(h0 - hx, h0 - hy, eps * 1.35));

  // Cool volcanic twilight lighting so dark basalt reads clearly in both states
  vec3 keyDir = normalize(vec3(-0.55, 0.45, 0.7));
  float diff = max(dot(nRock, keyDir), 0.0);
  float rim = pow(1.0 - max(nRock.z, 0.0), 2.5);
  float rockTex = fbm(w * 9.0) * 0.6 + noise(w * 26.0) * 0.4;
  vec3 basaltBase = mix(vec3(0.045, 0.048, 0.058), vec3(0.135, 0.138, 0.152), rockTex);
  float crevice = smoothstep(0.20, 0.62, fbm(w * 7.2 + vec2(8.0, 2.0)));
  basaltBase *= 0.55 + 0.60 * crevice;

  vec3 c = basaltBase * (vec3(0.26, 0.29, 0.36) + vec3(0.76, 0.78, 0.85) * diff);
  c += vec3(0.045, 0.055, 0.08) * rim;

  // Cold solidified basalt channel floor (visible when on == 0)
  if (inside > 0.001) {
    float cx0 = channelCenter(w.y);
    float hw0 = channelHalfWidth(w.y);
    float ac0 = (w.x - cx0) / max(hw0, 0.1);
    float rope0 = sin(w.y * 22.0 + (1.0 - ac0 * ac0) * 4.5 + fbm(w * 4.5) * 4.0) * 0.5 + 0.5;
    float dryCracks = voronoiCrack(vec2(ac0 * 2.2, w.y * 2.6) + (fbm(w * 3.2) - 0.5) * 0.85).x;
    float dryLine = smoothstep(0.055, 0.01, dryCracks);
    vec3 coldBed = basaltBase * (0.85 + 0.25 * rope0) * (vec3(0.20, 0.22, 0.28) + vec3(0.55, 0.58, 0.65) * diff);
    coldBed *= 1.0 - 0.60 * dryLine;
    c = mix(c, coldBed, inside);
  }

  if (on > 0.5) {
    // Flow coordinates along the winding channel
    float cx = channelCenter(w.y);
    float hw = channelHalfWidth(w.y);
    float across = (w.x - cx) / max(hw, 0.1); // -1 to 1 across channel
    float centerFactor = clamp(1.0 - across * across, 0.0, 1.0);

    // Viscous parabolic creep: center moves faster, dragging curved pahoehoe arcs
    float creep = time * 0.20;
    float parabola = 0.42 * centerFactor;
    vec2 flowUv = vec2(across * 1.35, w.y * 1.45 + creep * (0.4 + 0.7 * centerFactor) - parabola);

    // Strong organic domain warping for viscous molten streams and chunky drifting crust
    vec2 warp1 = vec2(
      fbm(flowUv * 1.65 + vec2(1.3, 4.7)),
      fbm(flowUv * 1.65 + vec2(6.2, 2.1))
    ) - 0.5;
    vec2 warp2 = vec2(
      fbm(flowUv * 3.4 + warp1 * 1.8 + vec2(3.7, 8.1)),
      fbm(flowUv * 3.4 + warp1 * 1.8 + vec2(9.1, 1.4))
    ) - 0.5;
    vec2 warped = flowUv + warp1 * 0.72 + warp2 * 0.28;

    // 1) Broad viscous molten magma currents weaving around chunky cooling crust rafts
    float magmaField = fbm(vec2(warped.x * 2.1, warped.y * 1.55));
    // Hot center stays more open/molten; banks cool into thicker dark basalt crust
    float openRiver = smoothstep(0.52 - 0.14 * centerFactor, 0.74 - 0.10 * centerFactor, magmaField);

    // 2) Jagged fractured basalt plates splitting apart with glowing fissures
    vec2 v1 = voronoiCrack(warped * 1.85 + vec2(2.4, -1.1));
    vec2 v2 = voronoiCrack(warped * 3.8 + vec2(7.3, 5.2));
    float fissureW1 = mix(0.055, 0.145, centerFactor);
    float fissureW2 = mix(0.02, 0.055, centerFactor);
    float crack1 = smoothstep(fissureW1, 0.012, v1.x) * (0.65 + 0.35 * noise(warped * 4.5));
    float crack2 = smoothstep(fissureW2, 0.006, v2.x) * 0.65 * smoothstep(0.32, 0.65, magmaField);

    // 3) Glowing molten shear seams along the rocky channel edges
    float bankSeam = smoothstep(0.075, 0.0, abs(sdf + 0.018))
                   * (0.45 + 0.55 * noise(w * 6.5 + vec2(0.0, creep * 2.5)));

    // Slow convective heat pulse
    float pulse = 0.88 + 0.12 * sin(time * 2.1 + v1.y * 10.0 + w.y * 2.8);

    // Combined heat: 0 = thick black basalt crust, 1+ = blazing incandescent white-yellow magma
    float heat = max(max(openRiver * 1.05, crack1 * 0.98), max(crack2, bankSeam * 0.72));
    heat = clamp(heat * (0.86 + 0.32 * centerFactor) * pulse, 0.0, 1.3);

    // Dark, wrinkled, chunky cooling basalt crust floating on top
    float rope = sin((flowUv.y * 18.0 + warp1.y * 7.0) + centerFactor * 4.5) * 0.5 + 0.5;
    float crustDetail = fbm(warped * 7.5) * 0.65 + noise(warped * 20.0) * 0.35;
    float crustShade = 0.45 + 0.55 * (crustDetail * 0.7 + rope * 0.3);
    vec3 crustCol = vec3(0.016, 0.015, 0.019) + vec3(0.042, 0.036, 0.040) * crustShade;
    // Subtle dark crimson heat seeping into crust edges right beside fissures
    float edgeGlow = smoothstep(0.04, 0.24, heat) * (1.0 - smoothstep(0.24, 0.45, heat));
    crustCol += vec3(0.35, 0.028, 0.002) * edgeGlow * (0.5 + 0.5 * rope);

    // Blackbody molten magma color ramp: charcoal crust -> cherry red -> fiery orange -> white-yellow core
    vec3 lavaCol = crustCol;
    lavaCol = mix(lavaCol, vec3(0.75, 0.045, 0.003), smoothstep(0.16, 0.38, heat));
    lavaCol = mix(lavaCol, vec3(2.15, 0.48, 0.025), smoothstep(0.36, 0.72, heat));
    lavaCol = mix(lavaCol, vec3(3.6, 2.45, 0.82), smoothstep(0.70, 1.04, heat));

    // Blend lava cleanly into the channel
    c = mix(c, lavaCol, inside);

    // Crisp directional warm orange bounce light cast onto the rugged basalt bank walls
    if (sdf > -0.025) {
      vec2 toChannel = normalize(vec2(cx - w.x, 0.001));
      // Only rock faces angled toward the glowing lava catch strong fiery orange light
      float facing = clamp(dot(nRock.xy, toChannel) * 1.85 + 0.22, 0.0, 1.0);
      float bankFalloff = exp(-max(sdf, 0.0) * 6.8);
      float bankFlicker = 0.92 + 0.08 * sin(time * 3.0 + w.y * 4.5);
      // Modulate strongly by basalt texture and rock ledges so it looks like lit rock, not fog
      float rockLit = (0.22 + 0.78 * crevice) * (0.35 + 0.65 * rockTex);
      vec3 bankGlow = vec3(2.1, 0.46, 0.04) * bankFalloff * facing * bankFlicker * rockLit;
      c += bankGlow * (1.0 - inside);
    }

    // Tight, subtle heat bloom right at the molten shoreline
    float shoreBloom = exp(-max(sdf, 0.0) * 18.0) * 0.16;
    c += vec3(0.9, 0.22, 0.02) * shoreBloom * (1.0 - inside);
  }

  // Gentle distance haze at the far upper horizon for depth
  float farFade = smoothstep(1.35, 2.35, w.y);
  vec3 farTint = mix(vec3(0.035, 0.04, 0.055), vec3(0.10, 0.038, 0.018), on);
  c = mix(c, farTint, farFade * 0.42);

  return c;
}
`,
  },
});
