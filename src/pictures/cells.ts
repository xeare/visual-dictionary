/**
 * Space broken into irregular pieces, for cracks, pebbles and chips. `cells(p)` gives the piece p is
 * in: `id` to vary it with, `toward` its middle, and `edge`, the distance to its border. Pieces are
 * about 1 across. Costs 54 hashes: call it for color, not while marching.
 */
export const cells = /* glsl */ `
struct Cell { vec3 id, toward; float edge; };
Cell cells(vec3 p) {
  vec3 base = floor(p);
  Cell found = Cell(vec3(0.), vec3(9.), 9.);
  for (int k = 0; k < 2; k++)
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
      vec3 c = base + vec3(x, y, z), way = c + .1 + .8 * vec3(hash(c), hash(c + 31.7), hash(c + 73.1)) - p;
      if (k == 0) { if (dot(way, way) < dot(found.toward, found.toward)) { found.toward = way; found.id = c; } }
      else if (dot(way - found.toward, way - found.toward) > .001)
        found.edge = min(found.edge, dot(.5 * (way + found.toward), normalize(way - found.toward)));
    }
  return found;
}
`;
