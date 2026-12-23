import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Risograph',
  summary: 'Grainy spot inks, slightly misaligned',
  meaning:
    'A print style built from two or three bright spot-color inks pressed onto matte paper. Where inks overlap, they multiply into new grainy hues, and each color layer sits slightly off-center so vivid colored edges peek out.',
  ask: 'Use a risograph print style: separate into 2 or 3 fluorescent spot inks multiplied on warm paper with fine organic grain and 3 to 5 pixel misregistration, not uniform dots or flat bands.',
  right: [
    'Two or three vivid spot inks multiplying into new colors where they overlap',
    'Fine gritty ink grain on warm cream paper with slightly shifted colored edges',
  ],
  wrong: [
    'Clean, regular rows of round dots (that is halftone)',
    'Hard retro pixel checkerboards (that is dithering)',
    'Smooth, perfectly aligned flat color bands (that is posterization)',
  ],
  searches:
    'riso zine screenprint overprint misregistration fluorescent printmaking spot indie grainy offset stencil duotone poster paper ink',
  confusedWith: ['halftone', 'dithering', 'posterization', 'duotone', 'pop-art'],
  order: 92,
  picture: {
    kind: 'scene',
    still: 0.5,
    camera: { from: [1.55, 1.15, 4.35], at: [-0.05, 1.32, 0], height: 2.25, width: 2.75 },
    look: {
      effect: {
        glsl: /* glsl */ `
float risoGrain(vec2 p, vec2 seed) {
  vec2 q1 = p * 175. + seed;
  vec2 q2 = mat2(.8, -.6, .6, .8) * p * 340. + seed * 1.7;
  vec2 q3 = mat2(.6, .8, -.8, .6) * p * 610. + seed * 2.3;
  return noise(q1) * .38 + noise(q2) * .37 + noise(q3) * .25;
}

vec3 plateDensities(vec2 uv) {
  vec2 u = clamp(uv, texel, 1. - texel);
  vec3 c = screen(scene(u));
  float obj = solid(u);
  float lum = dot(c, vec3(.299, .587, .114));
  float mx = max(c.r, max(c.g, c.b));
  float mn = min(c.r, min(c.g, c.b));
  float sat = mx - mn;

  float redness    = max(c.r - c.g, 0.);
  float blueness   = max(c.b - max(c.r, c.g * .85), 0.);
  float greenness  = max(c.g - max(c.r, c.b), 0.);
  float yellowness = max(min(c.r, c.g) - c.b, 0.);

  // Subtle key-plate edge pickup so silhouettes and the steel sword stay crisp on paper.
  vec2 e = vec2(.003 / aspect, .003);
  float edge = length(screen(scene(clamp(u + vec2(e.x, 0.), texel, 1. - texel))) -
                      screen(scene(clamp(u - vec2(e.x, 0.), texel, 1. - texel)))) +
               length(screen(scene(clamp(u + vec2(0., e.y), texel, 1. - texel))) -
                      screen(scene(clamp(u - vec2(0., e.y), texel, 1. - texel))));
  float keyEdge = smoothstep(.14, .48, edge) * .62;

  // 1) Fluorescent Pink: red/orange foliage, cap, rosy skin, and deep violet shadows.
  float skinHint = smoothstep(.08, .28, c.r - c.b) * smoothstep(.52, .85, lum) * (1. - smoothstep(.22, .45, yellowness));
  float pink = redness * 2.25
             + skinHint * .26
             + smoothstep(.42, .05, lum) * .78
             - smoothstep(.32, .56, yellowness) * .42
             - greenness * 2.4
             - blueness * .75;
  pink = clamp(pink, 0., .86);

  // 2) Riso Cobalt Blue: blue coat, green grass/hills (with yellow), steel sword, shadows & key edges.
  float neutralCool = (1. - smoothstep(.04, .16, sat)) * smoothstep(.93, .45, lum) * .56;
  float hillMint = smoothstep(.01, .08, c.g - c.r) * smoothstep(.45, .86, lum) * .30;
  float blue = blueness * 2.4
             + greenness * 2.5
             + hillMint
             + smoothstep(.62, .08, lum) * .80
             + neutralCool
             + keyEdge * .70
             - redness * 1.15
             - smoothstep(.24, .52, yellowness) * .70;
  blue = clamp(blue, 0., .86);

  // 3) Sunflower Yellow: scarf, golden/orange leaves, and grass/hills (kept off shadows & blue/skin).
  float yellow = yellowness * 1.95
               + greenness * 2.3
               + smoothstep(.01, .08, c.g - c.r) * smoothstep(.45, .86, lum) * .26
               - blueness * 1.6
               - smoothstep(.26, .48, redness) * .62
               - smoothstep(.48, .14, lum) * .78;
  yellow *= smoothstep(.06, .16, sat);
  yellow = clamp(yellow, 0., .86);

  // Leave sky mostly bare warm cream paper so misregistered colored edges pop vividly.
  float skyBlue = .14 * smoothstep(.52, 1., u.y);
  return vec3(pink * obj, mix(skyBlue, blue, obj), yellow * obj);
}

vec3 effect(vec2 uv) {
  vec2 p = even(uv);

  // Deliberate 3-plate misregistration offsets (~4-5 px at full size) in distinct directions.
  vec2 offP = vec2( .0105 / aspect,  .0070);
  vec2 offB = vec2(-.0095 / aspect, -.0060);
  vec2 offY = vec2( .0050 / aspect, -.0105);

  float dP = plateDensities(uv - offP).r;
  float dB = plateDensities(uv - offB).g;
  float dY = plateDensities(uv - offY).b;

  // Independent organic porous stencil-screen grain per ink drum.
  float gP = risoGrain(p, vec2(11.3, 4.7));
  float gB = risoGrain(p, vec2(37.9, 19.1));
  float gY = risoGrain(p, vec2(71.5, 53.2));

  float covP = smoothstep(.03, .09, dP) * smoothstep(gP * .78, gP * .78 + .28, dP * 1.05);
  float covB = smoothstep(.03, .09, dB) * smoothstep(gB * .78, gB * .78 + .28, dB * 1.05);
  float covY = smoothstep(.03, .09, dY) * smoothstep(gY * .78, gY * .78 + .28, dY * 1.05);

  // Keep tactile porous grain visible even in bold ink areas.
  covP *= .84 + .16 * gP;
  covB *= .84 + .16 * gB;
  covY *= .86 + .14 * gY;

  // Warm matte uncoated cream paper stock (#f6f0e2) with fine paper tooth.
  float fiber = noise(p * 95.) * .45 + noise(p * 320.) * .55;
  vec3 paper = vec3(.965, .941, .886) * (.965 + .05 * fiber);

  // Vivid fluorescent risograph spot inks blended subtractively (multiply overprint).
  vec3 inkYellow = vec3(1.00, .85, .13);
  vec3 inkPink   = vec3(1.00, .27, .48);
  vec3 inkBlue   = vec3(.08, .42, .86);

  vec3 col = paper;
  col *= mix(vec3(1.), inkYellow, covY * .95);
  col *= mix(vec3(1.), inkPink,   covP * .93);
  col *= mix(vec3(1.), inkBlue,   covB * .93);

  return clamp(col, 0., 1.);
}`,
      },
    },
  },
});
