import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Frame within a frame',
  summary: 'Foreground opening borders the subject',
  meaning:
    'A real doorway, archway, window, or overhanging branches sits in the foreground around the edges of the view. The natural border draws your eye straight to the subject beyond and adds depth.',
  ask: 'Use frame within a frame: place a real foreground archway, doorway, or branches around 20 to 30 percent of the outer edges to border the subject, not a soft lens vignette or blur.',
  right: [
    'Real foreground architecture or foliage borders the view',
    'The subject sits cleanly inside the opening',
  ],
  wrong: [
    'Corners fading softly to black (that is vignette)',
    'The foreground frame blocking or crowding the subject',
  ],
  searches:
    'archway doorway window border foreground framing natural frame focus composition depth tunnel peephole portal threshold branches',
  confusedWith: ['vignette', 'depth-of-field', 'symmetry', 'double-exposure'],
  order: 15,
  picture: {
    kind: 'painted',
    still: 0,
    glsl: /* glsl */ `
float archOpen(vec2 p, float w, float spring) {
  // Negative inside the archway opening, positive inside the solid stone wall.
  if (p.y > spring) return length(vec2(p.x, p.y - spring)) - w;
  return abs(p.x) - w;
}

vec3 picture(vec2 p) {
  // 1. Bright Mediterranean afternoon sky
  vec3 c = mix(vec3(.96, .89, .73), vec3(.14, .46, .80), smoothstep(-.18, .92, p.y));
  // Soft sunlit clouds
  float cl = fbm(vec2(p.x * 1.45 + 1.2, p.y * 3.8 + .4));
  c = mix(c, vec3(1.02, .97, .88), smoothstep(.52, .74, cl) * smoothstep(.05, .42, p.y) * smoothstep(.98, .55, p.y) * .72);

  // 2. Distant sunlit hills
  float hillFar = -.06 + .16 * noise(vec2(p.x * 1.3 + 2.4, 1.5)) + .04 * noise(vec2(p.x * 4.2, 2.));
  c = mix(c, vec3(.42, .56, .62), smoothstep(.005, -.005, p.y - hillFar));
  float hillNear = -.18 + .11 * noise(vec2(p.x * 2.1 + 5.7, 3.1)) + .02 * noise(vec2(p.x * 7., 4.));
  c = mix(c, vec3(.24, .41, .27), smoothstep(.004, -.004, p.y - hillNear));

  // 3. Sunlit courtyard floor in perspective
  float horizon = -.22;
  if (p.y < horizon) {
    float z = 1. / (horizon - p.y + .06);
    vec2 g = vec2(p.x * z * .75, z * .65);
    float tile = smoothstep(.035, .01, min(abs(fract(g.x) - .5), abs(fract(g.y) - .5)));
    float grain = .9 + .18 * fbm(g * 2.4);
    vec3 stone = mix(vec3(.88, .77, .60), vec3(.78, .66, .49), hash(floor(g)) * .45) * grain;
    stone = mix(stone, vec3(.58, .48, .36), tile * .38);
    // Warm sunlit carpet path leading to the pavilion
    float path = smoothstep(.03, -.03, abs(p.x * z * .34) - .38);
    stone = mix(stone, vec3(.94, .85, .69) * grain, path * .55);
    c = mix(stone, vec3(.76, .74, .68), smoothstep(-.55, horizon, p.y) * .35);
  }

  // 4. Flanking cypress trees & sunlit garden hedges
  for (int i = 0; i < 4; i++) {
    float side = i < 2 ? -1. : 1.;
    float idx = mod(float(i), 2.);
    vec2 base = vec2(side * (.36 + idx * .20), -.22 - idx * .02);
    vec2 q = p - base;
    float h = .44 - idx * .07;
    float w = (.055 - idx * .008) * (1. - smoothstep(0., h, q.y) * .88) * smoothstep(-.02, .08, q.y);
    float tree = abs(q.x) - w - .007 * sin(q.y * 42. + float(i));
    if (tree < .004 && q.y > -.01 && q.y < h) {
      float lit = smoothstep(-.03, .03, q.x);
      vec3 leaf = mix(vec3(.08, .22, .11), vec3(.22, .44, .18), lit) * (.86 + .24 * noise(q * 30.));
      c = mix(c, leaf, smoothstep(.004, -.004, tree));
    }
  }
  // Low sunlit courtyard parapet wall
  float wall = box(p - vec2(0., -.21), vec2(1.6, .048), .004);
  if (wall < .004 && abs(p.x) > .26) {
    vec3 wcol = mix(vec3(.78, .70, .57), vec3(.96, .89, .76), smoothstep(-.26, -.16, p.y));
    c = mix(c, wcol, smoothstep(.004, -.004, wall));
  }

  // 5. Centerpiece subject: sunlit golden-sandstone domed pavilion
  vec2 s = p - vec2(0., -.23);
  // Stepped base
  float step1 = box(s - vec2(0., .015), vec2(.26, .022), .003);
  float step2 = box(s - vec2(0., .052), vec2(.22, .020), .003);
  // Main colonnade body
  float body = box(s - vec2(0., .22), vec2(.185, .15), .004);
  // Cornice / roof entablature
  float cornice = box(s - vec2(0., .385), vec2(.215, .024), .004);
  // Golden terracotta dome
  float dome = max(length(s - vec2(0., .405)) - .175, .405 - s.y);
  // Golden finial spire
  float finial = min(
    length(s - vec2(0., .605)) - .022,
    box(s - vec2(0., .645), vec2(.006, .045), .002)
  );

  // Shade the sunlit pavilion (warm sun from upper-left)
  float sunSide = smoothstep(.18, -.16, s.x);
  vec3 marbleLit = vec3(1.06, .96, .80);
  vec3 marbleShd = vec3(.66, .58, .50);
  vec3 marble = mix(marbleShd, marbleLit, sunSide) * (.94 + .1 * noise(s * 24.));

  // Soft cast shadow beneath pavilion steps
  float pShd = box(s - vec2(.06, -.01), vec2(.27, .022), .015);
  c = mix(c, c * .62, smoothstep(.02, -.01, pShd) * step(p.y, horizon));

  // Draw pavilion body with sunlit columns and dark recessed archway niches
  if (body < .004) {
    vec3 bcol = marble;
    // Three recessed shadow arches between slender cream columns
    float nicheX = abs(mod(s.x + .06, .12) - .06);
    float niche = (s.y > .26) ? length(vec2(nicheX, s.y - .26)) - .038 : nicheX - .038;
    float inNiche = smoothstep(.004, -.004, niche) * step(.075, s.y) * step(abs(s.x), .16);
    bcol = mix(bcol, vec3(.22, .16, .14), inNiche * .88);
    // Warm sunlit inner glow in center doorway
    float door = (s.y > .25) ? length(vec2(s.x, s.y - .25)) - .042 : abs(s.x) - .042;
    bcol = mix(bcol, vec3(.96, .70, .34), smoothstep(.004, -.004, door) * step(.075, s.y) * .45);
    c = mix(c, bcol, smoothstep(.004, -.004, body));
  }
  c = mix(c, marble * 1.04, smoothstep(.004, -.004, step1));
  c = mix(c, marble * 1.08, smoothstep(.004, -.004, step2));
  c = mix(c, mix(vec3(.72, .62, .50), vec3(1.12, 1.0, .82), sunSide), smoothstep(.004, -.004, cornice));

  // Terracotta-gold dome with subtle ribs
  if (dome < .004) {
    float r = clamp(s.x / .175, -1., 1.);
    float rib = .5 + .5 * cos(r * 18.);
    vec3 domeCol = mix(vec3(.58, .26, .14), vec3(1.06, .64, .30), smoothstep(.16, -.15, s.x) * .85 + smoothstep(.40, .58, s.y) * .25);
    domeCol *= .9 + .14 * rib;
    c = mix(c, domeCol, smoothstep(.004, -.004, dome));
  }
  c = mix(c, vec3(1.25, .96, .38), smoothstep(.004, -.004, finial));

  // 6. Foreground stone archway frame (ONLY when on > 0.5)
  if (on > .5) {
    float spring = .06;
    float outerW = .76;
    // Inner recessed arch thickness (3D depth reveal receding slightly toward center)
    float innerW = .67;
    float innerSpring = .04;
    float dOuter = archOpen(p, outerW, spring);
    float dInner = archOpen(p, innerW, innerSpring);

    // Protruding carved stone capitals where the arch springs from the columns
    vec2 capP = vec2(abs(p.x) - innerW, p.y - spring);
    float capital = box(capP - vec2(.03, -.01), vec2(.075, .042), .006);
    float capTrim = box(capP - vec2(.02, .032), vec2(.088, .016), .004);
    float dWall = max(dInner, max(-capital, -capTrim));

    if (dWall > -.005) {
      // Base dark cool shadow stone on the near face
      float stoneTex = .82 + .34 * fbm(p * 16.);
      vec3 faceCol = vec3(.055, .052, .068) * stoneTex;

      // Carved stone block joints: horizontal courses on piers, radial voussoirs on arch
      float mortar = 0.;
      if (p.y <= spring) {
        float row = floor((p.y + 1.) * 5.5);
        float horz = smoothstep(.018, .004, abs(fract((p.y + 1.) * 5.5) - .5));
        float vert = smoothstep(.022, .005, abs(fract(p.x * 2.8 + mod(row, 2.) * .5) - .5));
        mortar = max(horz, vert * .75);
      } else {
        float ang = atan(p.y - spring, p.x);
        float rad = length(vec2(p.x, p.y - spring));
        // Ring of carved arch stones (voussoirs) around the opening
        float inRing = step(rad, outerW + .17);
        float radialJoint = smoothstep(.026, .006, abs(fract(ang * 4.5 / PI) - .5)) * inRing;
        float ringEdge = smoothstep(.016, .003, abs(rad - (outerW + .17)));
        float upperHorz = smoothstep(.018, .004, abs(fract(p.y * 5.5) - .5)) * (1. - inRing);
        mortar = max(max(radialJoint, ringEdge), upperHorz);
        // Subtle lighter bevel on the keystone & voussoir band
        faceCol *= mix(1., 1.24, inRing * .55);
      }
      faceCol *= 1. - mortar * .45;

      // 3D inner reveal (the thickness of the stone archway catching warm bounced courtyard light)
      float inReveal = smoothstep(.004, -.004, dOuter);
      vec3 revealCol = vec3(.19, .16, .14) * stoneTex;
      // Right inner wall catches more warm sunlight from the upper-left sun
      float bounce = p.y > spring
        ? smoothstep(.1, -.8, sin(atan(p.y - spring, p.x))) * .55 + smoothstep(-.4, .8, p.x) * .45
        : smoothstep(-.2, .2, p.x);
      revealCol *= mix(.58, 1.38, bounce);
      // Slight shadow deepening toward the near outer lip of the reveal
      float depthShade = smoothstep(0., -.09, dOuter);
      revealCol *= mix(.72, 1.12, depthShade);

      vec3 archCol = mix(faceCol, revealCol, inReveal);

      // Subtle rim highlight along the crisp outer stone lip & capitals
      float lip = smoothstep(.016, .002, abs(dOuter));
      archCol += vec3(.055, .048, .042) * lip;
      if (min(capital, capTrim) < .004) {
        float capLight = smoothstep(-.04, .04, capP.y);
        archCol = mix(vec3(.045, .042, .055), vec3(.14, .12, .11), capLight) * stoneTex;
      }

      c = mix(c, archCol, smoothstep(-.004, .004, dWall));
    }
  }

  return c;
}
`,
  },
});
