import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Shoreline waves',
  summary: 'Foamy sheets washing up the beach',
  meaning:
    'Thin, curving sheets of white surf wash smoothly onto a sandy beach, pause with a lacy froth edge, and slide back into the sea. They leave darkened wet sand behind as each wave recedes.',
  ask: 'Add shoreline waves: send 2 to 3 curving sheets of translucent water and lacy white surf smoothly up the beach every few seconds, darkening wet sand as they recede, never a static hard waterline.',
  right: [
    'Curving, scalloped white foam edges sliding smoothly onto sand',
    'Darkened wet sand left gleaming behind each receding sheet',
    'Multiple layered waves at different stages of washing in',
  ],
  wrong: [
    'Water stopping at a hard, motionless line against dry sand',
    'Rolling open-sea swells far from the beach (that is ocean waves)',
    'Circular rings spreading from one spot (that is ripples)',
  ],
  searches:
    'beach surf swash coast shore tide washing sand lapping coastal shoreline waterline breakers froth ocean',
  confusedWith: ['ocean-waves', 'ripples'],
  order: 15,
  picture: {
    kind: 'painted',
    still: 1.45,
    glsl: /* glsl */ `
float froth(vec2 p) {
  vec2 w = vec2(fbm(p * .52 + 1.7), fbm(p * .52 + 6.3)) - .5;
  vec2 q = p + w * 1.55;
  vec2 cell = floor(q), f = fract(q);
  float a = 9., b = 9.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(i, j);
    vec2 o = .5 + .38 * sin(6.28 * vec2(hash(cell + g), hash(cell + g + 7.1)));
    float d = length(g + o - f);
    if (d < a) { b = a; a = d; } else b = min(b, d);
  }
  return 1. - smoothstep(.04, .34, b - a);
}

vec3 picture(vec2 p) {
  // Diagonal aerial beach view: sea at top-right, curved sandy beach at bottom-left.
  vec2 q = turn(-.56) * p;
  float u = q.x;
  float coast = .18 * sin(u * 1.15 - .25) + .045 * cos(u * 2.1 + .7);
  float shore = -q.y - coast - .14;

  // Warm golden-tan sand with fine grain and gentle wind ripples.
  float grain = fbm(p * 34.) * .65 + noise(p * 88.) * .35;
  float windRipple = .5 + .5 * sin(shore * 26. + fbm(vec2(u * 2.8, shore * 3.5)) * 4.2);
  vec3 drySand = vec3(.83, .66, .41) * (.9 + .15 * grain + .025 * windRipple);

  // Calm shallow-to-deep turquoise water (identical base in both versions).
  float depth = max(-shore, 0.);
  vec3 shallowTint = mix(drySand * vec3(.58, .86, .84), vec3(.06, .53, .59), smoothstep(0., .42, depth));
  vec3 baseWater = mix(shallowTint, vec3(.012, .20, .39), smoothstep(.24, 1.38, depth));
  float waterTex = .96 + .08 * noise(vec2(u * 4.5, shore * 9.) + vec2(0., time * .12));
  baseWater *= waterTex;

  // Without shoreline waves: dead-flat static water ending in a hard line on dry sand.
  if (on < .5) {
    return mix(baseWater, drySand, smoothstep(-.005, .005, shore));
  }

  // Darkened, gleaming wet sand band left behind by recent receding swash sheets.
  float maxReach = .62 + .06 * sin(u * 2.1 + .5) + .03 * (fbm(vec2(u * 3.4, 1.2)) - .5);
  float wetMask = smoothstep(maxReach + .05, maxReach - .06, shore) * smoothstep(-.03, .03, shore);
  vec3 wetSand = drySand * vec3(.55, .58, .62) + vec3(.04, .07, .09) * smoothstep(maxReach, -.02, shore);
  vec3 c = mix(baseWater, mix(drySand, wetSand, wetMask), smoothstep(-.02, .02, shore));

  // Three layered shoreline waves at staggered stages of washing in and receding.
  for (int i = 0; i < 3; i++) {
    float fi = float(i);
    float phase = fract(time * .14 + fi / 3.);

    // Organic scalloped curve along the coast, unique per wave.
    float lobe = .078 * sin(u * 2.4 + fi * 2.3 + .4)
               + .040 * sin(u * 5.0 - fi * 1.9 + phase * 1.4)
               + .034 * (fbm(vec2(u * 3.6 + fi * 4.1, phase * .9)) - .5);

    // Smooth wash-up onto the beach, brief pause at crest, gentle slide back.
    float runup;
    float energy;
    float receding = smoothstep(.66, .82, phase);
    if (phase < .68) {
      float tUp = phase / .68;
      runup = mix(-1.18, .48, 1. - pow(1. - tUp, 1.38));
      energy = smoothstep(0., .12, tUp) * mix(1.0, .82, smoothstep(.52, 1.0, tUp));
    } else {
      float tBack = (phase - .68) / .32;
      runup = mix(.48, .08, tBack * tBack);
      energy = .82 * smoothstep(1., .06, tBack);
    }
    float front = runup + lobe;
    float dist = front - shore; // > 0 behind the wave lip, < 0 ahead of it

    // Subtle dark contact lip just ahead of the advancing sheet for 3D thickness.
    float lipShadow = smoothstep(-.030, -.002, dist) * smoothstep(.008, -.004, dist) * energy * (1. - .45 * receding);
    c *= 1. - .20 * lipShadow;

    // Thin translucent turquoise sheet sliding over the sand behind the leading edge.
    float inSheet = smoothstep(-.004, .018, dist) * smoothstep(.56, .05, dist);
    float onSand = smoothstep(-.05, .06, shore);
    float sheetAlpha = inSheet * onSand * energy * mix(.60, .42, receding);
    vec3 sheetCol = mix(vec3(.09, .54, .60), vec3(.25, .72, .74), smoothstep(.40, .02, dist));
    c = mix(c, sheetCol, sheetAlpha);

    // Sunlit specular sheen on the incoming wave slope in the shallows.
    float slopeGlint = smoothstep(.03, .14, dist) * smoothstep(.38, .12, dist) * (1. - onSand * .65) * energy;
    c += vec3(.07, .16, .18) * slopeGlint;

    // Bright scalloped white-foam leading crest + trailing lacy froth web.
    float laceCoarse = froth(vec2(u * 6.2 + fi * 3.1, shore * 8.2 - phase * 2.2));
    float laceFine = froth(vec2(u * 13.5 + fi * 5.7, shore * 15.5 - phase * 3.8));
    float mist = fbm(vec2(u * 9.5 + fi * 2.7, shore * 12. - phase * 2.6));
    float laceTex = max(laceCoarse * .84, laceFine * .68) * .78 + mist * .28;

    // Frothy leading ribbon: thicker when surging, delicate lacy edge when receding or far offshore.
    float offshore = smoothstep(-.18, -.72, front);
    float crestWidth = mix(.066, .038, max(receding, offshore * .65));
    float leadingFoam = smoothstep(-.006, .010, dist) * smoothstep(crestWidth, .008, dist);
    leadingFoam *= (.62 + .48 * mist) * smoothstep(.14, .52, energy + .22);
    leadingFoam *= mix(1.0, .62 + .45 * mist, offshore);

    // Trailing lacy foam ribbons pulled back behind the crest.
    float trailZone = smoothstep(.01, .055, dist) * smoothstep(.34, .04, dist);
    float trailFoam = trailZone * smoothstep(.36, .78, laceTex * (.58 + .62 * mist)) * energy * .86;

    float foam = clamp(max(leadingFoam * 1.12, trailFoam), 0., 1.);
    vec3 foamCol = mix(vec3(.86, .95, .97), vec3(.98, 1., 1.), smoothstep(.25, .85, foam));
    c = mix(c, foamCol, foam);
  }

  return c;
}
`,
  },
});
