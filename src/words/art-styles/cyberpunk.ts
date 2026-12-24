import { defineWord } from '../../dictionary/word';

export default defineWord({
  name: 'Cyberpunk',
  summary: 'Rainy streets blazing with neon',
  meaning:
    'A rain-soaked, high-contrast futuristic look built on deep indigo shadows slashed by electric-cyan and hot-magenta neon. Glossy puddles, hazy nocturnal air, and glowing signs turn gritty megacities into vivid neon-noir scenes.',
  ask: 'Use a cyberpunk style: deep indigo-black nocturnal streets with wet mirror puddles, hazy rain mist, and high-contrast electric-cyan and hot-magenta neon signage casting colored rim light, avoiding evenly lit or pastel daylight tones.',
  right: [
    'Deep indigo-black shadows slashed by electric-cyan and hot-magenta neon',
    'Wet asphalt and mirror puddles stretching colored neon reflections down the street',
    'Hazy nocturnal air catching neon halos and crisp colored rim light on silhouettes',
  ],
  wrong: [
    'Warm natural room lamps without futuristic neon mood (that is practical lights)',
    'Wet reflective ground alone without the high-contrast neon-noir palette (that is wetness)',
    'A single glowing object that lights nothing around it (that is emissive)',
  ],
  searches:
    'blade runner akira edgerunners ghost shell 2077 neon dystopia scifi sci-fi cyber rain megacity tech noir futuristic hologram magenta cyan puddles alley',
  confusedWith: ['practical-lights', 'wetness', 'emissive', 'steampunk', 'vaporwave', 'circuit-board'],
  order: 110,
  picture: {
    kind: 'painted',
    still: 0.4,
    glsl: /* glsl */ `
const vec3 CYAN = vec3(.03, .92, 1.);
const vec3 MAGENTA = vec3(1., .06, .52);

// Crisp procedural futuristic glyph strokes inside a sign cell
float glyphBar(vec2 u, float seed) {
  float d = 1e3;
  float h1 = hash(vec2(seed, 1.3));
  float h2 = hash(vec2(seed, 4.7));
  float h3 = hash(vec2(seed, 8.9));
  if (h1 > .18) d = min(d, box(u - vec2(0., .34), vec2(.38, .082), .015));
  if (h2 > .32) d = min(d, box(u - vec2(0., -.02), vec2(.32, .075), .015));
  if (h3 > .38) d = min(d, box(u - vec2(.04, -.35), vec2(.34, .075), .015));
  float vx = (h1 - .5) * .34;
  d = min(d, box(u - vec2(vx, .02), vec2(.082, .38), .015));
  if (h2 > .52) d = min(d, box(u - vec2(.28, -.08), vec2(.075, .30), .015));
  if (h3 < .58) d = min(d, box(u - vec2(-.27, .08), vec2(.075, .28), .015));
  return d;
}

// Sign face artwork in local normalized coords u in [-1, 1]
vec3 signFace(vec2 u, vec3 col, vec3 acc, float kind, float id) {
  float border = abs(box(u, vec2(.88, .91), .05)) - .042;
  float frame = smoothstep(.03, -.01, border);
  float inner = 0.;
  float accent = 0.;
  if (kind < .5) {
    // Tall vertical neon sign with 4 stacked glowing glyphs
    float row = floor((u.y + .78) * 2.55);
    if (abs(u.x) < .68 && row >= 0. && row < 4.) {
      vec2 cu = vec2(u.x / .68, fract((u.y + .78) * 2.55) * 2. - 1.);
      float g = glyphBar(cu, id * 11. + row * 3.1);
      inner = smoothstep(.045, -.01, g);
    }
    accent = smoothstep(.04, -.01, box(u - vec2(0., -.80), vec2(.62, .042), .01));
  } else if (kind < 1.5) {
    // Horizontal sign: glowing geometric emblem + two bar rows
    vec2 eu = u * vec2(1.75, 1.) + vec2(.88, 0.);
    float tri = abs(length(eu) - .46) - .075;
    float core = box(eu, vec2(.16, .16), .03);
    accent = max(smoothstep(.04, -.01, tri), smoothstep(.04, -.01, core));
    float bar1 = box(u - vec2(.24, .22), vec2(.48, .12), .02);
    float bar2 = box(u - vec2(.18, -.22), vec2(.40, .10), .02);
    float cut = step(.25, fract(u.x * 5.2 + id));
    inner = max(smoothstep(.03, -.01, bar1), smoothstep(.03, -.01, bar2)) * (.35 + .65 * cut);
  } else {
    // Central holographic billboard above skybridge: cyber eye/diamond + scanlines
    float scan = .66 + .34 * sin(u.y * 56.);
    vec2 cu = vec2(u.x * 2.2, u.y);
    float ring1 = abs(length(cu) - .56) - .046;
    float ring2 = abs(length(cu) - .28) - .042;
    float diamond = abs(abs(cu.x) + abs(cu.y) - .68) - .042;
    float iris = length(cu) - .115;
    inner = max(smoothstep(.03, -.01, ring1), smoothstep(.03, -.01, diamond)) * scan;
    accent = max(smoothstep(.03, -.01, ring2), smoothstep(.03, -.01, iris)) * scan;
    if (abs(u.x) > .48 && abs(u.x) < .82 && abs(u.y) < .62) {
      float bRow = floor((u.y + .62) * 5.5);
      float w = .08 + .22 * hash(vec2(bRow, step(0., u.x) + 3.1));
      float bx = abs(u.x) - .65;
      float by = fract((u.y + .62) * 5.5) - .5;
      inner = max(inner, smoothstep(.03, -.01, box(vec2(bx, by), vec2(w * .5, .24), .02)) * scan * .85);
    }
    float grid = smoothstep(.92, .99, max(abs(sin(u.x * 24.)), abs(sin(u.y * 14.)))) * .22;
    return (col * (frame * 2.4 + inner * 3.0 + grid + .12) + acc * accent * 3.4) * scan;
  }
  vec3 bg = col * .035 + vec3(.006, .006, .016);
  return bg + col * (frame * 3.1 + inner * 3.0) + acc * accent * 3.2;
}

// Geometry helpers for signs and structures
float signBoxes(vec3 p, out int sid) {
  sid = 0;
  float d = 1e3, s;
  // 1: Left foreground tall vertical (Magenta)
  s = box(p - vec3(-2.18, 2.38, .45), vec3(.40, .96, .065), .015);
  if (s < d) { d = s; sid = 1; }
  // 2: Right foreground tall vertical (Cyan)
  s = box(p - vec3(2.20, 2.55, -.35), vec3(.42, 1.02, .065), .015);
  if (s < d) { d = s; sid = 2; }
  // 3: Left mid horizontal (Cyan + Magenta)
  s = box(p - vec3(-1.92, 3.34, -2.95), vec3(.66, .34, .065), .015);
  if (s < d) { d = s; sid = 3; }
  // 4: Right mid horizontal/box (Magenta + Cyan)
  s = box(p - vec3(1.94, 1.96, -3.25), vec3(.60, .42, .065), .015);
  if (s < d) { d = s; sid = 4; }
  // 5: Left deep tall vertical (Cyan)
  s = box(p - vec3(-2.02, 2.48, -8.35), vec3(.48, .88, .065), .015);
  if (s < d) { d = s; sid = 5; }
  // 6: Right deep tall vertical (Magenta)
  s = box(p - vec3(2.02, 2.72, -8.65), vec3(.48, .86, .065), .015);
  if (s < d) { d = s; sid = 6; }
  // 7: Central billboard on top of skybridge (Holographic Cyan/Magenta)
  s = box(p - vec3(0., 5.18, -5.72), vec3(1.56, .66, .07), .02);
  if (s < d) { d = s; sid = 7; }
  return d;
}

// Lone silhouetted trenchcoat pedestrian walking down the canyon
float walker(vec3 p) {
  vec3 q = p - vec3(-.48, 0., -1.75);
  float legL = capsule(q, vec3(-.08, .02, .08), vec3(-.07, .74, .01), .054);
  float legR = capsule(q, vec3(.08, .02, -.08), vec3(.07, .74, -.01), .054);
  float hem = max(0., .90 - q.y) * .065;
  float coat = box(q - vec3(0., .90, 0.), vec3(.165 + hem, .42, .095 + hem * .3), .055);
  float sh = box(q - vec3(0., 1.25, 0.), vec3(.19, .085, .092), .075);
  float armL = capsule(q, vec3(-.175, 1.23, 0.), vec3(-.205, .82, .03), .048);
  float armR = capsule(q, vec3(.175, 1.23, 0.), vec3(.205, .82, -.02), .048);
  float head = length(q - vec3(0., 1.50, 0.)) - .112;
  float body = blend(blend(coat, sh, .06), min(armL, armR), .035);
  return min(min(legL, legR), min(body, head));
}

float map(vec3 p) {
  // Road and raised sidewalks
  float d = p.y;
  float curb = box(vec3(abs(p.x) - 3.35, p.y - .11, p.z + 4.5), vec3(1.28, .11, 14.5), .025);
  d = min(d, curb);

  // Left and right megacity canyon walls with architectural ribs & ledges
  float walls = box(vec3(abs(p.x) - 4.7, p.y - 5.8, p.z + 3.6), vec3(1.82, 6.2, 10.6), .03);
  if (p.z < 6.5 && p.z > -13.8) {
    float pz = mod(p.z + 1.8, 3.6) - 1.8;
    float rib = box(vec3(abs(p.x) - 2.86, p.y - 5.5, pz), vec3(.14, 5.8, .22), .02);
    float ledge1 = box(vec3(abs(p.x) - 2.80, p.y - 3.05, p.z + 3.6), vec3(.18, .09, 10.4), .02);
    float ledge2 = box(vec3(abs(p.x) - 2.78, p.y - 5.85, p.z + 3.6), vec3(.22, .11, 10.4), .02);
    walls = min(walls, min(rib, min(ledge1, ledge2)));
  }
  d = min(d, walls);

  // Overhead skybridge + billboard struts
  float bridge = box(p - vec3(0., 4.12, -5.8), vec3(3.0, .27, .64), .025);
  float struts = box(vec3(abs(p.x) - 1.05, p.y - 4.44, p.z + 5.72), vec3(.06, .18, .06), .01);
  d = min(d, min(bridge, struts));

  // Signboards & brackets
  int sid;
  d = min(d, signBoxes(p, sid));
  float br1 = box(p - vec3(-2.72, 2.38, .45), vec3(.22, .05, .04), .01);
  float br2 = box(p - vec3(2.72, 2.55, -.35), vec3(.22, .05, .04), .01);
  d = min(d, min(br1, br2));

  // Lone pedestrian
  d = min(d, walker(p));

  // Distant megatower arcology & flanking background towers
  float towerBase = box(p - vec3(-.06, 4.8, -17.8), vec3(1.52, 5.2, 1.25), .05);
  float towerMid = box(p - vec3(-.06, 9.8, -17.8), vec3(.95, 2.8, .92), .04);
  float spire = capsule(p, vec3(-.06, 12.4, -17.8), vec3(-.06, 15.6, -17.8), .055);
  float flankL = box(p - vec3(-3.8, 5.2, -18.8), vec3(1.65, 5.8, 1.3), .05);
  float flankR = box(p - vec3(3.7, 5.6, -18.8), vec3(1.65, 6.2, 1.3), .05);
  d = min(d, min(min(towerBase, towerMid), min(spire, min(flankL, flankR))));
  return d;
}

float marchScene(vec3 ro, vec3 rd, float far) {
  float t = 0.;
  for (int i = zero; i < 80; i++) {
    float d = map(ro + rd * t);
    if (d < .0016 * (1. + t * .32)) return t;
    t += d * .92;
    if (t > far) break;
  }
  return -1.;
}

// Sky color (neutral overcast when off, deep indigo neon-smog night when on)
vec3 skyColor(vec3 rd) {
  vec3 plain = mix(vec3(.68, .72, .77), vec3(.40, .48, .60), smoothstep(-.02, .72, rd.y));
  vec3 cyber = mix(vec3(.055, .018, .11), vec3(.004, .006, .022), smoothstep(-.02, .48, rd.y));
  cyber += CYAN * .07 * exp(-abs(rd.y - .05) * 10. - abs(rd.x - .14) * 2.8);
  cyber += MAGENTA * .08 * exp(-abs(rd.y - .04) * 10. - abs(rd.x + .16) * 2.8);
  return mix(plain, cyber, on);
}

// Evaluate cyberpunk neon illumination from all active signs onto any surface point
vec3 neonDirect(vec3 at, vec3 n, vec3 rd, vec3 alb, float rough, float metal) {
  vec3 sum = vec3(0.);
  vec3 pos[6];
  vec3 col[6];
  pos[0] = vec3(-1.95, 2.38, .55);  col[0] = MAGENTA * 5.2;
  pos[1] = vec3(1.98, 2.55, -.25);  col[1] = CYAN * 5.2;
  pos[2] = vec3(-1.82, 3.34, -2.85); col[2] = CYAN * 4.4;
  pos[3] = vec3(1.82, 1.96, -3.15); col[3] = MAGENTA * 4.6;
  pos[4] = vec3(0., 4.10, -5.05);   col[4] = mix(CYAN, MAGENTA, smoothstep(-1.4, 1.4, at.x)) * 4.0;
  pos[5] = vec3(0., 2.60, -8.25);   col[5] = mix(CYAN, MAGENTA, smoothstep(-1.8, 1.8, at.x)) * 4.8;
  for (int i = zero; i < 6; i++) {
    vec3 to = pos[i] - at;
    float d2 = dot(to, to);
    vec3 l = to / sqrt(d2);
    float att = 1. / (.85 + d2 * .42);
    sum += shine(n, rd, l, alb, metal, rough) * col[i] * att;
  }
  return sum;
}

// Fast analytical reflection of neon signs, bridge, windows and sky for wet puddles & asphalt
vec3 reflectCyber(vec3 o, vec3 r, float blur) {
  vec3 c = skyColor(r) * 1.1;
  // Distant megatower vertical cyan strips + windows in reflection
  if (r.z < -.05) {
    float tz = (-17.5 - o.z) / r.z;
    if (tz > 0.) {
      vec2 tp = (o + r * tz).xy;
      if (abs(tp.x + .06) < 1.55 && tp.y > 0. && tp.y < 12.6) {
        c = vec3(.006, .008, .020);
        float strip = smoothstep(.18 + blur * 1.5, .04, abs(abs(tp.x + .06) - 1.32));
        c += CYAN * 1.5 * strip;
        vec2 wg = vec2(tp.x * 3.4, tp.y * 2.4);
        float win = step(.70, hash(floor(wg))) * step(abs(fract(wg.x) - .5), .30) * step(abs(fract(wg.y) - .5), .22);
        c += mix(CYAN, MAGENTA, step(.55, hash(floor(wg) + 7.))) * win * .9;
      }
    }
  }
  // Left & right dark building walls with sparse lit neon windows & wall trim
  if (abs(r.x) > .02) {
    float side = sign(r.x);
    float tx = (side * 2.86 - o.x) / r.x;
    if (tx > 0. && o.z + r.z * tx > -14. && o.z + r.z * tx < 6.) {
      vec3 wp = o + r * tx;
      vec3 wc = vec3(.006, .007, .016);
      vec2 wg = vec2(wp.z * 1.45, wp.y * 1.85);
      float wMask = step(.76, hash(floor(wg) + side * 9.)) * smoothstep(.32, .24, abs(fract(wg.x) - .5)) * smoothstep(.30, .22, abs(fract(wg.y) - .5)) * step(.95, wp.y);
      vec3 wCol = side < 0. ? mix(MAGENTA, CYAN, step(.65, hash(floor(wg) + 2.))) : mix(CYAN, MAGENTA, step(.65, hash(floor(wg) + 5.)));
      wc += wCol * wMask * 1.15;
      float ledgeGlow = smoothstep(.12 + blur * 1.3, .02, abs(wp.y - 3.05));
      wc += (side < 0. ? MAGENTA : CYAN) * ledgeGlow * 1.25;
      c = wc;
    }
  }
  // Projecting neon signs + skybridge bar + holographic billboard (analytic z-planes)
  if (r.z < -.02) {
    float t;
    vec2 q;
    // Deep signs (z = -8.5)
    t = (-8.45 - o.z) / r.z;
    if (t > 0.) {
      q = (o + r * t).xy;
      c += CYAN * 3.4 * smoothstep(.20 + blur * 2.2, -.02, box(q - vec2(-2.02, 2.48), vec2(.50, .90), .05));
      c += MAGENTA * 3.4 * smoothstep(.20 + blur * 2.2, -.02, box(q - vec2(2.02, 2.72), vec2(.50, .88), .05));
    }
    // Skybridge glowing neon rail + central holographic billboard (z = -5.72)
    t = (-5.72 - o.z) / r.z;
    if (t > 0.) {
      q = (o + r * t).xy;
      float bar = smoothstep(.11 + blur * 1.8, -.01, box(q - vec2(0., 4.02), vec2(2.85, .065), .02));
      c += mix(CYAN, MAGENTA, smoothstep(-1.4, 1.4, q.x)) * 3.0 * bar;
      float bb = smoothstep(.18 + blur * 2.2, -.02, box(q - vec2(0., 5.18), vec2(1.56, .66), .04));
      c += mix(CYAN, MAGENTA, .36) * 2.8 * bb;
    }
    // Mid signs (z = -3.1)
    t = (-3.1 - o.z) / r.z;
    if (t > 0.) {
      q = (o + r * t).xy;
      c += CYAN * 3.8 * smoothstep(.16 + blur * 2.0, -.02, box(q - vec2(-1.92, 3.34), vec2(.66, .34), .04));
      c += MAGENTA * 3.8 * smoothstep(.16 + blur * 2.0, -.02, box(q - vec2(1.94, 1.96), vec2(.60, .42), .04));
    }
    // Foreground signs (z = 0.05)
    t = (.05 - o.z) / r.z;
    if (t > 0.) {
      q = (o + r * t).xy;
      c += MAGENTA * 4.0 * smoothstep(.16 + blur * 1.8, -.02, box(q - vec2(-2.18, 2.38), vec2(.42, .96), .04));
      c += CYAN * 4.0 * smoothstep(.16 + blur * 1.8, -.02, box(q - vec2(2.20, 2.55), vec2(.44, 1.02), .04));
    }
    // Dark silhouette reflection of the lone pedestrian in the puddle
    t = (-1.75 - o.z) / r.z;
    if (t > 0. && o.z > -1.75) {
      q = (o + r * t).xy - vec2(-.48, .80);
      float sil = smoothstep(.09 + blur * .9, -.02, box(q, vec2(.18, .76), .07));
      c *= 1. - .88 * sil;
    }
  }
  return c;
}

// Soft atmospheric neon halo along view ray for humid cyberpunk air
vec3 neonHaze(vec3 ro, vec3 rd, float maxT) {
  vec3 halo = vec3(0.);
  vec3 pos[7];
  vec3 col[7];
  float rad[7];
  pos[0] = vec3(-2.18, 2.38, .45);  col[0] = MAGENTA; rad[0] = 1.55;
  pos[1] = vec3(2.20, 2.55, -.35);  col[1] = CYAN;    rad[1] = 1.55;
  pos[2] = vec3(-1.92, 3.34, -2.95); col[2] = CYAN;   rad[2] = 1.75;
  pos[3] = vec3(1.94, 1.96, -3.25); col[3] = MAGENTA; rad[3] = 1.70;
  pos[4] = vec3(0., 5.18, -5.72);   col[4] = mix(CYAN, MAGENTA, .35); rad[4] = 2.50;
  pos[5] = vec3(-2.02, 2.48, -8.35); col[5] = CYAN;   rad[5] = 2.05;
  pos[6] = vec3(2.02, 2.72, -8.65); col[6] = MAGENTA; rad[6] = 2.05;
  for (int i = zero; i < 7; i++) {
    vec3 v = pos[i] - ro;
    float proj = dot(v, rd);
    if (proj > 0. && proj < maxT + .65) {
      float dist = length(v - rd * proj);
      float g = exp(-dist * dist / (rad[i] * rad[i] * .34));
      float vis = smoothstep(proj - .6, proj + .25, maxT);
      halo += col[i] * g * vis * .20;
    }
  }
  return halo;
}

vec3 picture(vec2 p) {
  vec3 ro = vec3(.22, 1.38, 5.4);
  vec3 rd = ray(p, ro, vec3(-.08, 2.02, -6.), 1.68);
  float t = marchScene(ro, rd, 28.);

  vec3 col = skyColor(rd);
  float hitDist = 28.;

  if (t > 0.) {
    hitDist = t;
    vec3 at = ro + rd * t;
    vec3 n = normalAt(at);
    float occ = occlusion(at, n);

    int sid;
    float dSign = signBoxes(at, sid);
    float dWalk = walker(at);
    bool isRoad = at.y < .02 && abs(at.x) < 2.12;
    bool isCurb = at.y < .26 && abs(at.x) >= 2.05 && at.z > -14.;
    bool isTower = at.z < -14.8;
    bool isBridge = abs(at.z + 5.8) < .72 && at.y > 3.7 && at.y < 4.55 && abs(at.x) < 2.95;

    vec3 alb = vec3(.43, .43, .45);
    float rough = .76;
    float metal = 0.;
    vec3 emit = vec3(0.);

    if (dWalk < .02) {
      alb = mix(vec3(.13, .14, .17), vec3(.02, .025, .04), on);
      rough = mix(.78, .32, on);
    } else if (dSign < .025 && sid > 0) {
      alb = vec3(.24, .26, .29);
      rough = .48;
      if (n.z > .6) {
        vec2 u = vec2(0.);
        vec3 sc = CYAN, ac = MAGENTA;
        float kind = 0.;
        if (sid == 1) { u = (at.xy - vec2(-2.18, 2.38)) / vec2(.40, .96); sc = MAGENTA; ac = CYAN; kind = 0.; }
        else if (sid == 2) { u = (at.xy - vec2(2.20, 2.55)) / vec2(.42, 1.02); sc = CYAN; ac = MAGENTA; kind = 0.; }
        else if (sid == 3) { u = (at.xy - vec2(-1.92, 3.34)) / vec2(.66, .34); sc = CYAN; ac = MAGENTA; kind = 1.; }
        else if (sid == 4) { u = (at.xy - vec2(1.94, 1.96)) / vec2(.60, .42); sc = MAGENTA; ac = CYAN; kind = 1.; }
        else if (sid == 5) { u = (at.xy - vec2(-2.02, 2.48)) / vec2(.48, .88); sc = CYAN; ac = MAGENTA; kind = 0.; }
        else if (sid == 6) { u = (at.xy - vec2(2.02, 2.72)) / vec2(.48, .86); sc = MAGENTA; ac = CYAN; kind = 0.; }
        else { u = (at.xy - vec2(0., 5.18)) / vec2(1.56, .66); sc = CYAN; ac = MAGENTA; kind = 2.; }

        if (on > .5) {
          emit = signFace(u, sc, ac, kind, float(sid));
          alb = vec3(.015);
        } else {
          float brd = smoothstep(.04, .0, abs(box(u, vec2(.88, .90), .05)) - .03);
          alb = mix(vec3(.30, .32, .35), vec3(.22, .24, .27), brd);
        }
      }
    } else if (isRoad) {
      float grain = noise(at.xz * 42.) * .6 + noise(at.xz * 14.) * .4;
      float stripe = smoothstep(.075, .055, abs(at.x)) * step(.44, fract(at.z * .34));
      alb = mix(vec3(.23, .24, .26), vec3(.58, .55, .44), stripe) * (.78 + .38 * grain);
      rough = mix(.82, .16, on);
    } else if (isCurb) {
      float tile = smoothstep(.04, .0, abs(fract(at.z * .8) - .5));
      alb = vec3(.38, .39, .41) * (1. - .15 * tile);
      rough = mix(.80, .24, on);
    } else if (isTower) {
      alb = mix(vec3(.42, .45, .50), vec3(.02, .024, .045), on);
      if (on > .5 && abs(at.x + .06) < 1.56) {
        float strip = smoothstep(.11, .03, abs(abs(at.x + .06) - 1.32)) * step(at.y, 10.2);
        float strip2 = smoothstep(.09, .02, abs(abs(at.x + .06) - .78)) * step(6.8, at.y) * step(at.y, 12.4);
        emit += CYAN * 2.5 * max(strip, strip2);
        vec2 wg = vec2(at.x * 3.6, at.y * 2.5);
        float win = step(.68, hash(floor(wg))) * smoothstep(.30, .20, abs(fract(wg.x) - .5)) * smoothstep(.26, .16, abs(fract(wg.y) - .5)) * step(1.2, at.y);
        emit += mix(CYAN, MAGENTA, step(.60, hash(floor(wg) + 11.))) * win * 1.4;
        if (at.y > 14.8) emit += MAGENTA * 3.5;
      }
    } else if (isBridge) {
      alb = mix(vec3(.38, .40, .43), vec3(.045, .05, .075), on);
      rough = mix(.75, .28, on);
      if (on > .5 && n.z > .5 && abs(at.y - 4.02) < .055) {
        emit = mix(CYAN, MAGENTA, smoothstep(-1.4, 1.4, at.x)) * 3.2;
      }
    } else {
      // Megacity building facades: concrete panels + finer recessed windows + neon ledge tubes
      float seam = smoothstep(.045, .01, min(abs(fract(at.y * .65) - .5), abs(fract(at.z * .38) - .5)));
      alb = vec3(.41, .41, .43) * (1. - .18 * seam);
      vec2 wg = vec2(at.z * 1.45, at.y * 1.85);
      float inWin = smoothstep(.33, .26, abs(fract(wg.x) - .5)) * smoothstep(.31, .24, abs(fract(wg.y) - .5)) * step(.95, at.y) * step(.65, abs(n.x));
      if (inWin > .5) {
        if (on > .5) {
          alb = vec3(.012, .015, .03);
          rough = .12;
          float lit = step(.76, hash(floor(wg) + sign(at.x) * 9.));
          vec3 wCol = at.x < 0. ? mix(MAGENTA, CYAN, step(.62, hash(floor(wg) + 2.))) : mix(CYAN, MAGENTA, step(.62, hash(floor(wg) + 5.)));
          // Subtle horizontal blind lines across lit windows
          float blind = .72 + .28 * smoothstep(.1, .4, abs(fract(wg.y * 4.) - .5));
          emit += wCol * lit * blind * 1.45;
        } else {
          alb = vec3(.22, .25, .29);
          rough = .35;
        }
      }
      // Glowing neon tube trim along building ledges
      if (on > .5 && abs(at.y - 3.05) < .048 && abs(at.x) < 2.86) {
        emit += (at.x < 0. ? MAGENTA : CYAN) * 2.4;
      }
    }

    if (on < .5) {
      // WITHOUT: Clean neutral overcast daylight shading
      vec3 sunDir = normalize(vec3(.45, .82, .38));
      float sh = mix(.42, 1., shadow(at + n * .02, sunDir, .22));
      vec3 amb = mix(vec3(.30, .32, .36), vec3(.52, .56, .62), .5 + .5 * n.y);
      col = alb * amb * (.35 + .65 * occ) + shine(n, rd, sunDir, alb, metal, rough) * vec3(.78, .79, .82) * sh;
      float fog = 1. - exp(-t * t * .0010);
      col = mix(col, skyColor(rd), fog * .42);
    } else {
      // WITH CYBERPUNK: Deep indigo-black wet shadows, intense neon spill, sharp rim lights
      vec3 wetAlb = alb * (isRoad ? .18 : .14);
      float wetRough = isRoad ? .15 : min(rough, .26);
      vec3 amb = mix(vec3(.008, .010, .026), vec3(.022, .016, .048), .5 + .5 * n.y);
      col = wetAlb * amb * (.22 + .78 * occ);
      col += neonDirect(at, n, rd, wetAlb, wetRough, metal) * (.26 + .74 * occ);

      // Razor-sharp dual-tone cyan/magenta rim light on dark silhouettes
      float fres = pow(1. - max(dot(n, -rd), 0.), 3.0);
      vec3 rimCol = mix(MAGENTA, CYAN, smoothstep(-.42, .42, n.x));
      col += rimCol * fres * (dWalk < .02 ? 1.85 : .22);

      // Wet rain-slicked road & glossy mirror puddles
      if (isRoad) {
        float low = fbm(at.xz * vec2(.48, .34) + vec2(1.9, 1.4));
        float puddle = smoothstep(.47, .58, low);
        vec2 ripCell = floor(at.xz * 2.2);
        vec2 ripF = fract(at.xz * 2.2) - .5;
        float ripR = length(ripF);
        float ripPhase = fract(hash(ripCell) + time * .45);
        float rip = sin((ripR - ripPhase * .45) * 48.) * exp(-ripR * 9.) * (1. - ripPhase) * puddle;
        vec2 ripGrad = normalize(ripF + .0001) * rip * .016;

        vec3 refl = vec3(0.);
        float rAmt = mix(.18, .010, puddle);
        for (int i = zero; i < 4; i++) {
          vec2 j = vec2(hash(p * 241. + float(i) * 13.7), hash(p * 179. + float(i) * 29.3)) - .5;
          vec3 wn = normalize(vec3(j.x * rAmt * .45 + ripGrad.x, 1., j.y * rAmt * 2.2 + ripGrad.y));
          refl += reflectCyber(at, reflect(rd, wn), rAmt);
        }
        refl *= .25;
        float fresRoad = .14 + .86 * pow(1. - max(dot(n, -rd), 0.), 3.4);
        col = mix(col * .55 + refl * fresRoad * .65, col * .15 + refl * (.52 + .48 * fresRoad), puddle);
      } else if (isCurb) {
        vec3 refl = reflectCyber(at, reflect(rd, n), .22);
        col += refl * (.06 + .22 * pow(1. - max(dot(n, -rd), 0.), 3.));
      }

      col += emit;

      // Deep indigo-violet atmospheric distance fog tinted with canyon neon glow
      float fog = 1. - exp(-t * t * .0030);
      vec3 fogCol = vec3(.020, .012, .052) + CYAN * .050 * smoothstep(-.6, .8, rd.x) + MAGENTA * .050 * smoothstep(.6, -.8, rd.x);
      col = mix(col, fogCol, fog * .80);
    }
  }

  // Cyberpunk atmospheric neon halos & fine slanted rain streaks
  if (on > .5) {
    col += neonHaze(ro, rd, hitDist);
    float rain = 0.;
    for (int l = zero; l < 2; l++) {
      float sc = l == 0 ? 28. : 46.;
      vec2 rp = vec2(p.x + p.y * .14, p.y) * vec2(sc, sc * .18);
      float colId = floor(rp.x);
      float spd = 1. + .6 * hash(vec2(colId, float(l) + 3.1));
      float ry = fract(rp.y + hash(vec2(colId, float(l) + 9.7)) + time * spd * 1.4);
      float rx = abs(fract(rp.x) - .5);
      float streak = smoothstep(.07, .01, rx) * smoothstep(0., .25, ry) * smoothstep(1., .35, ry);
      rain += streak * step(.62, hash(vec2(colId, floor(rp.y + time * spd * 1.4) + float(l) * 19.))) * (l == 0 ? .18 : .11);
    }
    vec3 rainTint = mix(MAGENTA, CYAN, smoothstep(-.75, .75, p.x)) * .65 + vec3(.25, .35, .48);
    col += rainTint * rain * (.45 + .55 * smoothstep(-.8, .6, p.y));
  }

  return col;
}
`,
  },
});
