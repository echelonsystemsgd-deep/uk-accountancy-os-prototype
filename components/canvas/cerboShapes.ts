// Procedural 3D Particle Shape Generators extracted directly from Cerbo Solutions engine
// Includes exact polygon geometry and sampling mathematics for:
// - 3D Chess Knight
// - Software / OS Browser Console
// - Interlocking Rotating Gears
// - AI Spark / Astroid Star
// - Ethereal 3D Particle Ring
// - 3D Chess Board with Knight

export const SHAPE_NAMES = ['knight', 'browser', 'gears', 'spark', 'board', 'ring'] as const;
export type ShapeName = typeof SHAPE_NAMES[number];

// Knight 2D Silhouette Polygon Vertices
export const KNIGHT_POLYGON: [number, number][] = [
  [.01914,-1.3],[-.41364,-1.27424],[-.54944,-1.26209],[-.75038,-1.23118],[-.80778,-1.21904],[-.87476,-1.19328],
  [-.88139,-1.17561],[-.84532,-1.11894],[-.83539,-1.09134],[-.82508,-1.01921],[-.80631,-1.00485],[-.72903,-1.01001],
  [-.70253,-1.00559],[-.65616,-.97983],[-.64402,-.96658],[-.63372,-.93052],[-.63482,-.91948],[-.65028,-.90402],
  [-.65359,-.89188],[-.65359,-.85066],[-.65028,-.83851],[-.63482,-.82306],[-.62047,-.81975],[-.56895,-.81975],
  [-.56232,-.81533],[-.58293,-.79472],[-.58735,-.78368],[-.58735,-.75277],[-.58293,-.73952],[-.56232,-.70861],
  [-.55018,-.69867],[-.51411,-.68321],[-.5119,-.67107],[-.53766,-.62985],[-.55533,-.6166],[-.612,-.59599],
  [-.62856,-.58385],[-.64917,-.54778],[-.64917,-.52902],[-.62856,-.47749],[-.61311,-.46756],[-.56159,-.47271],
  [-.5649,-.4153],[-.63188,-.14224],[-.6937,.83704],[-.67714,.83925],[-.61531,.81864],[-.60096,.81864],
  [-.59581,.83925],[-.60464,.85139],[-.65101,.88746],[-.65764,.90402],[-.64218,.94524],[-.63224,.9629],
  [-.60133,1.00412],[-.58587,1.00633],[-.54466,.97541],[-.53141,.971],[-.5108,.9813],[-.51301,.99565],
  [-.54392,1.05233],[-.5395,1.07441],[-.48798,1.12078],[-.47253,1.13071],[-.45192,1.13071],[-.44309,1.12188],
  [-.42248,1.08067],[-.41254,1.07294],[-.38678,1.07809],[-.38347,1.09465],[-.39377,1.16678],[-.39156,1.18665],
  [-.37096,1.20726],[-.35329,1.21609],[-.29146,1.2367],[-.2749,1.23118],[-.25945,1.18481],[-.25172,1.17377],
  [-.23111,1.16862],[-.22559,1.18297],[-.22044,1.2551],[-.18732,1.27498],[-.03791,1.29558],[.02944,1.3],
  [.19431,1.3],[.23074,1.29006],[.2359,1.24369],[.23148,1.21389],[.20572,1.12115],[.22007,1.09134],
  [.31281,1.04497],[.36249,.99418],[.5016,.80355],[.55128,.74835],[.64402,.68137],[.66941,.64163],
  [.69517,.52313],[.69186,.49001],[.65064,.45394],[.63629,.43517],[.61053,.38365],[.57962,.37372],
  [.46112,.37887],[.41364,.39874],[.3106,.48633],[.27969,.5051],[.23847,.5051],[.2197,.49737],
  [.17333,.4613],[.15236,.45357],[.10084,.45357],[.07875,.46241],[.02723,.50362],[.01619,.50142],
  [.01619,.44989],[.02392,.41346],[.05999,.29496],[.09531,.23755],[.22412,.08814],[.28153,.01196],
  [.42064,-.19413],[.45928,-.25816],[.5005,-.3509],[.51264,-.38844],[.5281,-.47087],[.54686,-.48743],
  [.619,-.48228],[.63997,-.48559],[.66573,-.5062],[.67125,-.52276],[.67125,-.57943],[.6558,-.5971],
  [.58367,-.62286],[.56269,-.6339],[.53693,-.65966],[.5281,-.68505],[.51264,-.77779],[.51485,-.80318],
  [.54061,-.82895],[.55938,-.83447],[.6212,-.83447],[.63997,-.83888],[.66573,-.85949],[.67125,-.87384],
  [.67125,-.92021],[.66463,-.93456],[.63372,-.95517],[.63924,-.9629],[.69591,-.97836],[.70916,-.99381],
  [.71431,-1.05049],[.72977,-1.06153],[.79674,-1.05638],[.81551,-1.07073],[.83612,-1.14286],[.84716,-1.16384],
  [.87808,-1.1896],[.88139,-1.20064],[.86593,-1.2264],[.83943,-1.23744],[.73124,-1.2632],[.61863,-1.27424],
  [.2013,-1.3]
];

// Deterministic PRNG
export function createRNG(seed: number = 20261108) {
  let t = seed >>> 0;
  return () => {
    t = (t + 1831565813) >>> 0;
    let e = t;
    e = Math.imul(e ^ (e >>> 15), e | 1);
    e ^= e + Math.imul(e ^ (e >>> 7), e | 61);
    return ((e ^ (e >>> 14)) >>> 0) / 4294967296;
  };
}

// Point in polygon test
function pointInPoly(poly: [number, number][], x: number, y: number): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) {
      inside = !inside;
    }
  }
  return inside;
}

// Distance from point to polygon segment list
function distToSegments(segs: [number, number, number, number][], x: number, y: number): number {
  let minDist = Infinity;
  for (const [x1, y1, x2, y2] of segs) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy || 1e-9;
    let u = ((x - x1) * dx + (y - y1) * dy) / lenSq;
    u = u < 0 ? 0 : u > 1 ? 1 : u;
    const px = x1 + dx * u - x;
    const py = y1 + dy * u - y;
    const distSq = px * px + py * py;
    if (distSq < minDist) minDist = distSq;
  }
  return Math.sqrt(minDist);
}

// Build line segments from 2D polygon vertices
function polyToSegments(poly: [number, number][]): [number, number, number, number][] {
  const segs: [number, number, number, number][] = [];
  for (let i = 0; i < poly.length; i++) {
    const p1 = poly[i];
    const p2 = poly[(i + 1) % poly.length];
    segs.push([p1[0], p1[1], p2[0], p2[1]]);
  }
  return segs;
}

// Normal and position sampler along polygon boundary
function createBoundarySampler(segs: [number, number, number, number][], rng: () => number) {
  const lengths = segs.map(([x1, y1, x2, y2]) => Math.hypot(x2 - x1, y2 - y1));
  const totalLen = lengths.reduce((a, b) => a + b, 0);
  const cdf: number[] = [];
  let sum = 0;
  for (const len of lengths) cdf.push((sum += len / totalLen));

  return (): [number, number, number, number] => {
    const target = rng();
    let l = 0, r = cdf.length - 1;
    while (l < r) {
      const mid = (l + r) >> 1;
      if (cdf[mid] < target) l = mid + 1;
      else r = mid;
    }
    const [x1, y1, x2, y2] = segs[l];
    const t = rng();
    const nx = -(y2 - y1);
    const ny = x2 - x1;
    const norm = Math.hypot(nx, ny) || 1;
    return [x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, nx / norm, ny / norm];
  };
}

function gaussianRng(rng: () => number): number {
  return (rng() + rng() + rng() - 1.5) / 1.5;
}

const SCALE_FACTOR = 1.25;
const SCALED_KNIGHT_POLY: [number, number][] = KNIGHT_POLYGON.map(([x, y]) => [x * SCALE_FACTOR, y * SCALE_FACTOR]);
const KNIGHT_SEGS = polyToSegments(SCALED_KNIGHT_POLY);

// 1. Procedural 3D Knight Generator
export function generateKnight(count: number, rng: () => number, { scale = 1, depth = 0.42 } = {}): [number, number, number, number][] {
  const points: [number, number, number, number][] = [];
  const sampleBoundary = createBoundarySampler(KNIGHT_SEGS, rng);
  const halfDepth = depth / 2;
  const boundX = [-0.9 * SCALE_FACTOR, 0.9 * SCALE_FACTOR];
  const boundY = [-1.3 * SCALE_FACTOR, 1.3 * SCALE_FACTOR];

  while (points.length < count) {
    const r = rng();
    if (r < 0.36) {
      // Outline points with normal jitter
      const [bx, by, nx, ny] = sampleBoundary();
      const jitter = gaussianRng(rng) * 0.018;
      points.push([(bx + nx * jitter) * scale, (by + ny * jitter) * scale, (rng() - 0.5) * depth * scale, 1]);
    } else {
      // Interior points via rejection sampling
      const px = boundX[0] + (boundX[1] - boundX[0]) * rng();
      const py = boundY[0] + (boundY[1] - boundY[0]) * rng();
      if (!pointInPoly(SCALED_KNIGHT_POLY, px, py)) continue;
      const d = distToSegments(KNIGHT_SEGS, px, py);
      const density = Math.exp(-d / 0.11);
      if (r < 0.88) {
        if (rng() > 0.3 + 0.7 * density) continue;
        const side = rng() < 0.66 ? 1 : -1;
        points.push([px * scale, py * scale, (side * halfDepth + gaussianRng(rng) * 0.012) * scale, 0.35 + 0.6 * density]);
      } else {
        points.push([px * scale, py * scale, (rng() - 0.5) * depth * 0.9 * scale, 0.18]);
      }
    }
  }
  return points;
}

// 2. Procedural Browser Console Generator
export function generateBrowser(count: number, rng: () => number): [number, number, number, number][] {
  const points: [number, number, number, number][] = [];
  const width = 3.9, height = 2.7;
  const left = -width / 2, top = height / 2;
  const right = width / 2, bottom = -height / 2;

  while (points.length < count) {
    const r = rng();
    if (r < 0.45) {
      // Outer window frame
      const edge = rng();
      if (edge < 0.3) {
        // Top or bottom bar
        const x = left + rng() * width;
        const y = rng() < 0.5 ? top : bottom;
        points.push([x, y, (rng() - 0.5) * 0.12, 1]);
      } else {
        // Left or right side
        const x = rng() < 0.5 ? left : right;
        const y = bottom + rng() * height;
        points.push([x, y, (rng() - 0.5) * 0.12, 1]);
      }
    } else if (r < 0.6) {
      // Top header divider line & window controls
      if (rng() < 0.4) {
        // Control buttons (dots)
        const dotIdx = Math.floor(rng() * 3);
        const cx = left + 0.3 + dotIdx * 0.25;
        const cy = top - 0.3;
        const ang = rng() * Math.PI * 2;
        const rad = Math.sqrt(rng()) * 0.08;
        points.push([cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad, (rng() - 0.5) * 0.08, 1]);
      } else {
        // Horizontal divider bar
        const x = left + rng() * width;
        points.push([x, top - 0.5, (rng() - 0.5) * 0.08, 0.9]);
      }
    } else {
      // Content lines / data grid
      const row = Math.floor(rng() * 5);
      const rowY = top - 0.9 - row * 0.35;
      const x = left + 0.4 + rng() * (width - 0.8);
      points.push([x, rowY, (rng() - 0.5) * 0.1, 0.4 + rng() * 0.5]);
    }
  }
  return points;
}

// 3. Procedural Interlocking Gears Generator
export function generateGears(count: number, rng: () => number): [number, number, number, number][] {
  const points: [number, number, number, number][] = [];
  const gearA = { cx: -0.9, cy: 0.2, r: 1.25, teeth: 12 };
  const gearB = { cx: 0.9, cy: -0.2, r: 0.85, teeth: 8 };

  while (points.length < count) {
    const useA = rng() < 0.6;
    const g = useA ? gearA : gearB;
    const angle = rng() * Math.PI * 2;
    const toothWave = Math.sin(angle * g.teeth);
    const radius = g.r + toothWave * 0.18 + (rng() - 0.5) * 0.08;
    const depth = (rng() - 0.5) * 0.35;
    const group = useA ? 1 : 2; // For shader gear rotation group
    points.push([g.cx + Math.cos(angle) * radius, g.cy + Math.sin(angle) * radius, depth, group * 2 + 0.8]);
  }
  return points;
}

// 4. Procedural AI Spark / Astroid Star Generator
export function generateSpark(count: number, rng: () => number): [number, number, number, number][] {
  const points: [number, number, number, number][] = [];
  while (points.length < count) {
    const t = rng() * Math.PI * 2;
    const power = rng();
    // Astroid parametric curves: x = cos^3(t), y = sin^3(t)
    const ct = Math.cos(t);
    const st = Math.sin(t);
    const rad = 2.2 * Math.pow(rng(), 0.4);
    const ax = ct * ct * ct * rad;
    const ay = st * st * st * rad;
    const az = (rng() - 0.5) * 0.6 * (1 - Math.hypot(ax, ay) / 2.5);
    const group = 3; // Radial pulse group
    points.push([ax, ay, az, group * 2 + (0.5 + 0.5 * power)]);
  }
  return points;
}

// 5. Procedural 3D Ethereal Particle Ring Generator
export function generateRing(count: number, rng: () => number): [number, number, number, number][] {
  const points: [number, number, number, number][] = [];
  const majorRadius = 2.8;
  const tubeRadius = 0.45;

  while (points.length < count) {
    const u = rng() * Math.PI * 2;
    const v = rng() * Math.PI * 2;
    const rTube = tubeRadius * (0.3 + 0.7 * Math.sqrt(rng()));
    // Tilted torus in 3D
    const x = (majorRadius + rTube * Math.cos(v)) * Math.cos(u);
    const y = rTube * Math.sin(v) * 0.7;
    const z = (majorRadius + rTube * Math.cos(v)) * Math.sin(u) * 0.4;
    // Rotate ring slightly for perspective
    const rotX = x;
    const rotY = y * 0.88 - z * 0.47;
    const rotZ = y * 0.47 + z * 0.88;
    points.push([rotX, rotY + 0.4, rotZ, 1]);
  }
  return points;
}

// 6. Procedural Chess Board with Knight Piece Generator
export function generateBoard(count: number, rng: () => number): [number, number, number, number][] {
  const points: [number, number, number, number][] = [];
  const knightCount = Math.floor(count * 0.45);
  const boardCount = count - knightCount;

  // 1. Board plane with 8x8 grid cells
  for (let i = 0; i < boardCount; i++) {
    const col = Math.floor(rng() * 8) - 4;
    const row = Math.floor(rng() * 8) - 4;
    const cellSize = 0.5;
    const x = (col + rng()) * cellSize;
    const z = (row + rng()) * cellSize;
    const y = -1.2;
    const isDark = (col + row) % 2 === 0;
    points.push([x, y, z, isDark ? 0.35 : 0.85]);
  }

  // 2. Scaled knight on top of the board
  const knightPts = generateKnight(knightCount, rng, { scale: 0.65, depth: 0.28 });
  for (const pt of knightPts) {
    points.push([pt[0] + 0.4, pt[1] - 0.2, pt[2], pt[3]]);
  }

  return points;
}

// Radial sort for harmonious smooth transitions
export function radialSortPoints(points: [number, number, number, number][], rng: () => number): [number, number, number, number][] {
  return points
    .map((p) => ({ p, k: Math.atan2(p[1], p[0]) + rng() * 0.9 }))
    .sort((a, b) => a.k - b.k)
    .map((item) => item.p);
}

// Full Shape Atlas Builder
export function buildShapeAtlas(totalParticles: number) {
  const rng = createRNG(20261108);
  const shapes: Record<ShapeName, [number, number, number, number][]> = {
    knight: generateKnight(totalParticles, rng),
    browser: generateBrowser(totalParticles, rng),
    gears: generateGears(totalParticles, rng),
    spark: generateSpark(totalParticles, rng),
    board: generateBoard(totalParticles, rng),
    ring: generateRing(totalParticles, rng),
  };

  const W = 256;
  const H = Math.ceil(totalParticles / W);
  const numShapes = SHAPE_NAMES.length;
  const data = new Float32Array(W * H * numShapes * 4);

  SHAPE_NAMES.forEach((shapeName, sIdx) => {
    const sorted = radialSortPoints(shapes[shapeName], rng);
    for (let i = 0; i < totalParticles; i++) {
      const pt = sorted[i % sorted.length];
      const baseIdx = (sIdx * W * H + i) * 4;
      data[baseIdx] = pt[0];
      data[baseIdx + 1] = pt[1];
      data[baseIdx + 2] = pt[2];
      data[baseIdx + 3] = pt[3];
    }
  });

  return {
    data,
    W,
    H,
    count: numShapes,
    shapeIndex: (name: ShapeName) => SHAPE_NAMES.indexOf(name),
  };
}
