/** GLSL for looking down at a flat piece of ground lit from the side, for words about surfaces and patterns. */
export const cobbles = /* glsl */ `
// Height of a cobbled street from 0 to 1, and a number that tells its stones apart.
vec2 cobble(vec2 p) {
  vec2 cell = floor(p), f = fract(p);
  float nearest = 9., second = 9., which = 0.;
  for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
    vec2 g = vec2(i, j), at = g + .5 + .34 * (vec2(hash(cell + g), hash(cell + g + 7.7)) - .5) - f;
    float d = length(at * vec2(1., 1.1));
    if (d < nearest) { second = nearest; nearest = d; which = hash(cell + g + 3.1); } else second = min(second, d);
  }
  return vec2(smoothstep(.02, .3, second - nearest) * (.8 + .2 * which), which);
}
`;
