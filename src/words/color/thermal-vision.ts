import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Thermal vision',
  summary: 'Warm bodies glow against cold blue',
  meaning:
    'An infrared heat-camera palette that replaces real colors with temperatures. Cold surroundings turn deep indigo and violet, warm surfaces glow red and orange, and living characters or hot engines blaze yellow-white so targets pop out sharply.',
  ask: 'Apply thermal vision with an Ironbow false-color gradient: map cold surroundings to deep indigo-violet (0 to 35 percent), warm surfaces to crimson-orange, and living bodies to yellow-white, replacing real hues without bloom halos.',
  right: [
    'Cold background and terrain read as deep midnight indigo and violet',
    'Living characters and heat sources blaze orange, yellow, and white-hot',
    'Every original scene hue is replaced by one continuous heat scale',
  ],
  wrong: [
    'Natural warm and cool white lighting on real colors (that is color temperature)',
    'Only one glowing object in a normal dark scene (that is emissive)',
    'Original scene colors still showing through a colored filter',
  ],
  searches:
    'infrared heat flir predator splinter cell arkham detective scanner temperature false color ironbow thermography thermal vision hot cold signature visor',
  confusedWith: ['color-temperature', 'emissive', 'infrared-film', 'night-vision', 'emissive-mask'],
  order: 32,
  picture: {
    kind: 'scene',
    still: 0.5,
    setting: {
      sky: [0x0c162e, 0x25385c],
      fog: [14, 42],
      sunFrom: [4.2, 4.5, 4.8],
      sunColor: 0xdce8ff,
      sun: 1.15,
      ambientColor: 0x7ea2d6,
      ambient: 0.5,
      ground: 0.42,
    },
    look: {
      effect: {
        depth: true,
        glsl: /* glsl */ `
vec3 ironbow(float t) {
  t = clamp(t, 0., 1.);
  vec3 c0 = vec3(.03, .02, .16);
  vec3 c1 = vec3(.09, .06, .45);
  vec3 c2 = vec3(.38, .06, .58);
  vec3 c3 = vec3(.78, .10, .36);
  vec3 c4 = vec3(.97, .38, .05);
  vec3 c5 = vec3(1.00, .84, .12);
  vec3 c6 = vec3(1.00, .99, .90);
  if (t < .18) return mix(c0, c1, t / .18);
  if (t < .36) return mix(c1, c2, (t - .18) / .18);
  if (t < .54) return mix(c2, c3, (t - .36) / .18);
  if (t < .70) return mix(c3, c4, (t - .54) / .16);
  if (t < .86) return mix(c4, c5, (t - .70) / .16);
  return mix(c5, c6, (t - .86) / .14);
}

vec3 effect(vec2 uv) {
  vec3 raw = bright(uv);
  vec3 c = screen(scene(uv));
  float lum = dot(c, vec3(.299, .587, .114));
  float isSolid = solid(uv);

  if (isSolid < .5) {
    float skyHeat = mix(.03, .13, clamp(1. - uv.y * 1.15, 0., 1.)) + lum * .04;
    return ironbow(skyHeat);
  }

  float depth = distanceAt(uv);
  vec3 camFrom = vec3(1.55, 1.42, 5.15);
  vec3 camAt = vec3(.0, 1.15, .05);
  vec3 fwd = normalize(camAt - camFrom);
  vec3 right = normalize(cross(fwd, vec3(0., 1., 0.)));
  vec3 up = cross(right, fwd);
  float camDist = length(camAt - camFrom);
  float halfH = max(2.25, 2.85 / aspect) * .5 / camDist;
  vec2 ndc = uv * 2. - 1.;
  vec3 rayDir = fwd + right * (ndc.x * aspect * halfH) + up * (ndc.y * halfH);
  vec3 wp = camFrom + rayDir * depth;

  // Cold environment: distant hills/trees darker indigo, nearer terrain cool violet-blue.
  float nearFactor = smoothstep(24., 4.5, depth);
  float envHeat = .08 + nearFactor * .13 + lum * .15;

  // Emissive lamps / cottage windows in the background register as small hot spots.
  float bulbHeat = smoothstep(.75, 1.4, raw.r) * smoothstep(.08, .28, raw.r - raw.b);
  envHeat = max(envHeat, bulbHeat * .84);

  // Living fighter stands around (-0.12, 0..1.85, 0.10), raised above the ground plane.
  vec2 relXZ = wp.xz - vec2(-.12, .10);
  float aboveGround = smoothstep(.02, .10, wp.y);
  float nearBody = smoothstep(1.35, .82, length(relXZ)) * smoothstep(2.05, 1.80, wp.y);
  float fighterMask = aboveGround * nearBody * smoothstep(6.6, 5.9, depth);

  // Cold steel sword blade extends to the fighter's right with bright neutral-cool metal color.
  float steelBlade = smoothstep(.38, .54, relXZ.x) * smoothstep(.18, .35, min(c.r, c.b)) * smoothstep(.22, .05, abs(c.r - c.b));

  // Body heat peaks at the head/face, chest, and warm skin, cooling toward boots, cap, and edges.
  float coreHead = exp(-dot((wp - vec3(-.10, 1.22, .18)) * vec3(2.2, 2.6, 2.2), (wp - vec3(-.10, 1.22, .18)) * vec3(2.2, 2.6, 2.2)));
  float coreTorso = exp(-dot((wp - vec3(-.12, .72, .12)) * vec3(1.8, 1.7, 1.8), (wp - vec3(-.12, .72, .12)) * vec3(1.8, 1.7, 1.8)));
  float warmSkin = smoothstep(.08, .24, c.r - c.b) * smoothstep(.25, .55, c.r);
  float bodyHeat = .46 + .28 * coreTorso + .30 * coreHead + .14 * warmSkin + .20 * lum;
  bodyHeat *= mix(.76, 1.0, smoothstep(.05, .52, wp.y));
  // Cool down the metal sword blade relative to the warm hand holding it.
  bodyHeat = mix(bodyHeat, .27 + lum * .14, steelBlade);

  float heat = mix(envHeat, clamp(bodyHeat, .24, 1.0), fighterMask);
  return ironbow(heat);
}
`,
      },
    },
    camera: { from: [1.55, 1.42, 5.15], at: [0.0, 1.15, 0.05], height: 2.25, width: 2.85 },
  },
});
