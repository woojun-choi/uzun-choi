// 「붉은 양」 모션을 캔버스에 직접 그린다 (영상 파일 없음).
// 원본: ~/dev/연하장2027-모션/작업파일 (motion.js, final.js, 웹배치.js)에서 두 장면만 옮긴 것.
// 모든 장면은 시간 t(초)만으로 결정되고 8초마다 이어진다. 좌표는 원본의 1080×1440 기준.

type Pt = [number, number];
type Ctx = CanvasRenderingContext2D;
type Star = { p: Pt[]; m: Pt; red: boolean };

export type RedSheepScene = "folded" | "alive";

export const SCENE_FPS = 15;
export const SCENE_DURATION = 8;
export const SCENE_CREAM = "#fcf3e2";
/** 동작 줄이기 설정에서 보여 줄, 27이 완성된 순간 */
export const SCENE_STILL: Record<RedSheepScene, number> = { folded: 59 / 15, alive: 0 };

const RED = "#d11818";
const INK = "#211c1a";

// 27의 외곽선, 눈, 별
const BODY: Pt[] = [[303.3,433.3],[471.9,466.4],[531.9,553.4],[565,654.9],[561.9,785.4],[540.2,866.1],[378.9,954.3],[700.7,940.4],[653.4,840.2],[834.9,678],[813.3,589.7],[787.3,564.8],[614.5,591.4],[554.3,490.3],[832.5,461.6],[896.8,527.8],[915.8,699.8],[782.6,870.3],[846.7,1022.9],[257.5,1006.3],[192.9,886.8],[406.9,864.1],[509.1,744],[484.2,615.5],[352.7,534.8],[274,594.8],[274,673.5],[321.7,756.4],[368.7,723.2],[315.9,636.3],[364.1,592.8],[397.2,607.2],[462.5,673.5],[465.6,735.7],[387.4,808],[292.7,808.1],[200.3,753.5],[164.1,646.6],[204.3,519.2]];
const EYE: Pt[] = [[715.9,637.4],[671.5,655.8],[654.9,611.2],[657.3,656.6],[619.5,629.7],[644.9,663.1],[612.7,685.4],[646.2,674],[643.8,721.1],[658.4,688.7],[673.8,720.3],[673.8,679.4],[703.4,697.3],[680.9,669.4]];
const STAR_SHAPES: { red: boolean; p: Pt[] }[] = [
  { red: true, p: [[260.9,230],[216,229.4],[234.6,264.5],[204.1,236.2],[194.4,281.3],[190.9,237.4],[151.1,266.1],[178.4,230.2],[129.4,231.9],[178.6,215.9],[134.3,181.2],[183.9,203.1],[175.7,152.5],[197.3,200.3],[223.3,155.5],[210,203.8],[257.6,176.7],[217.8,215.2]] },
  { red: false, p: [[359,146.5],[344.4,141.6],[343.4,158.4],[339.3,143],[328.6,152.5],[335.6,139.1],[318.8,136.4],[335.2,133.6],[327.2,120],[340.1,130.7],[346.1,118.8],[345.4,132.1],[360.4,128.9],[347.5,137.3]] },
  { red: false, p: [[186,396.5],[167.3,388.9],[166.9,407.8],[161.2,390.8],[151.1,400],[156.7,386.3],[141.3,382],[156.5,380.1],[146.8,363.5],[161.4,375.6],[169,357.3],[167.1,378.3],[187,374],[169.8,383.6]] },
  { red: true, p: [[898.7,270.6],[879.9,255.9],[876.8,284.9],[870.3,253.7],[848,267.5],[862.8,248.1],[832.1,241.7],[863.5,238.6],[845,209.5],[870.3,232.8],[874.9,198.7],[879.5,231.4],[901.1,216.6],[887.2,238.2],[917.1,240.3],[886.9,248.5]] },
  { red: false, p: [[962.2,384.5],[945.6,385.3],[949.8,399.1],[939.6,387.5],[929.4,399],[933.6,385.2],[918.9,384.3],[932.5,378.9],[921.8,366.1],[936.4,373.2],[938.5,360.3],[943.3,373.4],[956.5,367.2],[946.6,379.2]] },
  { red: false, p: [[753.3,307.2],[741.8,297.4],[734.2,308.5],[736.7,296],[724.2,296.1],[736.1,290.4],[728.7,277.7],[740.3,287],[749.2,275.8],[745.2,289.2],[759.1,290.1],[745.9,294.4]] },
  { red: false, p: [[965.1,895.4],[950.4,895],[954.9,908.3],[944.8,897.4],[936.4,911],[938.9,895.2],[921.8,897.2],[938.5,888.8],[926.6,873.4],[942.2,884.3],[947.1,865.6],[948.1,884.5],[964.5,875.1],[952.8,888.8]] },
  { red: true, p: [[845.5,1262.6],[805.5,1243.5],[802.8,1282.9],[793.6,1247.4],[769.1,1286],[783.7,1239.8],[747.6,1250.5],[778.8,1228.9],[744.1,1215.2],[784.5,1218.9],[767.3,1187.1],[793.6,1212.7],[803.8,1169],[804.8,1213.9],[846.1,1191.2],[814.3,1221.9],[853.7,1232.4],[813.7,1234.7]] },
  { red: false, p: [[945.2,1128.2],[928.2,1125.3],[932.3,1141.3],[924.1,1128.4],[916.7,1142.3],[919.3,1125.9],[904.2,1125.9],[917.5,1120.8],[909.3,1109.9],[921,1116.3],[925.1,1100.1],[926.5,1115.9],[938.6,1107.7],[930.2,1120.4]] },
  { red: false, p: [[154,1167.9],[135.9,1170.8],[146.8,1190.3],[130.2,1175.1],[118.9,1195.2],[123.2,1172.8],[106.2,1175.9],[119.9,1166.1],[105.1,1155.6],[124.2,1160.3],[125.5,1140],[131.2,1158.7],[148.9,1144.9],[137.4,1163.2]] },
  { red: false, p: [[259.5,1253.5],[247.1,1252.4],[247.1,1264.6],[242.2,1253.7],[233.6,1259.2],[238.9,1249.8],[230.3,1244],[240.4,1245.3],[239.8,1232.7],[245.1,1244],[257.6,1237.1],[248.6,1247.5]] },
];

const { PI, sin, cos, atan2, hypot, min, max, floor, abs, exp, sqrt } = Math;
const clamp = (x: number) => min(1, max(0, x));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Ease = (x: number) => number;
const linear: Ease = (x) => x;
const easeOut: Ease = (x) => 1 - (1 - x) ** 3;
const easeIn2: Ease = (x) => x * x;
const easeInOut: Ease = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
const easeBack: Ease = (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;

const seg = (t: number, start: number, dur: number, ease: Ease = linear) =>
  ease(clamp((t - start) / dur));
const damp = (t: number, t0: number, f: number, k: number) =>
  t < t0 ? 0 : exp(-k * (t - t0)) * sin((t - t0) * 2 * PI * f);
const rnd = (n: number) => {
  const x = sin(n * 127.1 + 311.7) * 43758.5453;
  return x - floor(x);
};
const mean = (p: Pt[]): Pt => [
  p.reduce((s, q) => s + q[0], 0) / p.length,
  p.reduce((s, q) => s + q[1], 0) / p.length,
];
const wrapAngle = (a: number) => {
  while (a > PI) a -= 2 * PI;
  while (a <= -PI) a += 2 * PI;
  return a;
};
const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixColor = (a: string, b: string, k: number) => {
  const B = hex(b);
  return `rgb(${hex(a).map((v, i) => Math.round(lerp(v, B[i], k))).join(",")})`;
};
const backColor = (tilt: number) => mixColor(INK, "#5a4e49", tilt);
const frontColor = (tilt: number) => mixColor(RED, "#8e0d12", tilt * 0.9);

const EYE_C = mean(EYE);
const STAR0: Star[] = STAR_SHAPES.map((s) => ({ ...s, m: mean(s.p) }));

// ── 화면 배치. at = 별 자리(화면 좌표), extra = 더한 별 [본뜬 별, 크기].
// 홈의 제목(왼쪽 아래)과 넘김 버튼(오른쪽 아래) 자리는 별을 비워 두었다.
type Layout = { w: number; h: number; zoom: number; cx: number; cy: number; at: Pt[]; extra: Pt[] };
const LANDSCAPE: Layout = {
  w: 1920, h: 1080, zoom: 1.08, cx: 960, cy: 572,
  at: [[335,330],[545,170],[190,560],[1510,265],[1725,440],[1345,140],[1480,650],[1570,860],[1790,730],[180,850],[560,985],
    [175,185],[1725,150],[385,720],[430,560],[1660,1000],[1010,1015],[1640,615]],
  extra: [[5,1],[1,1],[3,.8],[6,.8],[10,1.2],[10,1],[5,.9]],
};
const PORTRAIT: Layout = {
  w: 1080, h: 2337, zoom: 1, cx: 540, cy: 1175,
  at: [[215,640],[470,480],[110,870],[850,535],[960,790],[640,700],[950,1345],[800,1790],[935,1585],[135,1630],[440,1700],
    [120,440],[945,215],[230,2040],[590,1925],[690,2075],[290,190],[620,290],[570,2200],[115,1870],[720,2215]],
  extra: [[5,.9],[1,1],[3,1],[6,.9],[10,1.1],[3,.85],[2,.8],[2,.85],[5,1],[9,.85]],
};

function placeStars(l: Layout): Star[] {
  const ox = l.cx - 540 * l.zoom;
  const oy = l.cy - 728 * l.zoom;
  const base = [
    ...STAR0,
    ...l.extra.map(([n, z]): Star => {
      const { p, m, red } = STAR0[n];
      return { red, m, p: p.map(([x, y]): Pt => [m[0] + (x - m[0]) * z, m[1] + (y - m[1]) * z]) };
    }),
  ];
  return base.map(({ p, m, red }, i) => {
    const to: Pt = [(l.at[i][0] - ox) / l.zoom, (l.at[i][1] - oy) / l.zoom];
    return { red, m: to, p: p.map(([x, y]): Pt => [x + to[0] - m[0], y + to[1] - m[1]]) };
  });
}

// ── 그리기 도구
function fill(c: Ctx, p: Pt[] | number[][], color: string) {
  c.beginPath();
  p.forEach((q, i) => (i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])));
  c.closePath();
  c.fillStyle = color;
  c.fill();
}
function star(c: Ctx, p: Pt[], m: Pt, color: string, s = 1, r = 0, dx = 0, dy = 0, sy = 1) {
  if (s <= 0.001) return;
  c.save();
  c.translate(m[0] + dx, m[1] + dy);
  c.rotate(r);
  c.scale(s, s * sy);
  c.translate(-m[0], -m[1]);
  fill(c, p, color);
  c.restore();
}
/** 별을 종이처럼 뒤집기: 0 앞면, PI 뒷면(색이 바뀜) */
function flip(c: Ctx, p: Pt[], m: Pt, red: boolean, ang: number, r = 0, s = 1) {
  if (s <= 0.001) return;
  const f = cos(ang);
  c.save();
  c.translate(...m);
  c.rotate(r);
  c.scale((abs(f) < 0.05 ? 0.05 : f) * s, s);
  c.translate(-m[0], -m[1]);
  fill(c, p, red === f >= 0 ? RED : INK);
  c.restore();
}

// ── 27을 '한 줄 띠'로 읽기: 외곽선의 왼쪽/오른쪽 점 짝
const PAIRS: Pt[] = [[30,29],[31,29],[32,28],[33,28],[34,27],[35,27],[36,26],[37,26],[38,25],[0,24],[1,24],[2,23],[3,22],[4,22],[5,21],[6,20],[6,19],[7,18],[8,17],[9,16],[10,15],[11,14],[12,13]];

// ═════════ 접은 종이: 삼각형 조각이 하나씩 펼쳐진다 (뒷면은 먹색)
const area2 = (a: number[], b: number[], d: number[]) =>
  (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]);

type Tri = { v: number[]; e: Pt; x: Pt }; // 꼭짓점, 들어오는 접선, 나가는 접선
const TRI: Tri[] = (() => {
  const out: Tri[] = [];
  for (let i = 0; i < PAIRS.length - 1; i++) {
    const [l, r] = PAIRS[i];
    const [l2, r2] = PAIRS[i + 1];
    if (l === l2) out.push({ v: [l, r2, r], e: [l, r], x: [l2, r2] });
    else if (r === r2) out.push({ v: [l, l2, r], e: [l, r], x: [l2, r2] });
    else {
      // 두 대각선 중 방향이 맞고 짧은 쪽
      type Split = { first: number[]; second: number[]; d: Pt };
      const A: Split = { first: [l, l2, r], second: [l2, r2, r], d: [l2, r] };
      const B: Split = { first: [l, r2, r], second: [l, l2, r2], d: [l, r2] };
      const area = (v: number[]) => area2(BODY[v[0]], BODY[v[1]], BODY[v[2]]);
      const ok = (s: Split) => area(s.first) * area(s.second) > 0;
      const len = (s: Split) =>
        hypot(BODY[s.d[0]][0] - BODY[s.d[1]][0], BODY[s.d[0]][1] - BODY[s.d[1]][1]);
      const D = ok(A) && (!ok(B) || len(A) <= len(B)) ? A : B;
      out.push({ v: D.first, e: [l, r], x: D.d }, { v: D.second, e: D.d, x: [l2, r2] });
    }
  }
  return out;
})();
const NT = TRI.length;
const triPts = (i: number) => TRI[i].v.map((q) => BODY[q]);

const IDENTITY = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]; // 3×4
const mul = (A: number[], B: number[]) => {
  const o: number[] = [];
  for (let r = 0; r < 3; r++)
    for (let k = 0; k < 4; k++)
      o.push(
        A[r * 4] * B[k] + A[r * 4 + 1] * B[4 + k] + A[r * 4 + 2] * B[8 + k] + (k === 3 ? A[r * 4 + 3] : 0)
      );
  return o;
};
const apply = (M: number[], p: Pt) =>
  [0, 1, 2].map((r) => M[r * 4] * p[0] + M[r * 4 + 1] * p[1] + M[r * 4 + 3]);
/** 접선 p–q를 축으로 th만큼 돌리는 행렬 */
function hinge(p: Pt, q: Pt, th: number) {
  const L = hypot(q[0] - p[0], q[1] - p[1]);
  const x = (q[0] - p[0]) / L, y = (q[1] - p[1]) / L;
  const C = cos(th), s = sin(th), K = 1 - C;
  const R = [C + x * x * K, x * y * K, y * s, x * y * K, C + y * y * K, -x * s, -y * s, x * s, C];
  return [
    R[0], R[1], R[2], p[0] - R[0] * p[0] - R[1] * p[1],
    R[3], R[4], R[5], p[1] - R[3] * p[0] - R[4] * p[1],
    R[6], R[7], R[8], -R[6] * p[0] - R[7] * p[1],
  ];
}

/** fold(i): 0 펼침 ~ 1 접힘. fromEnd면 마지막 조각을 고정하고 앞에서부터 접는다 */
function paper(c: Ctx, fold: (i: number) => number, fromEnd: boolean) {
  let M = IDENTITY;
  const order = TRI.map((_, i) => i);
  if (fromEnd) order.reverse();
  const pieces: { v: number[][]; o: number; k: number; z: number }[] = [];
  order.forEach((i, o) => {
    const f = o ? fold(i) : 0;
    if (o) {
      const e = fromEnd ? TRI[i].x : TRI[i].e;
      M = mul(M, hinge(BODY[e[0]], BODY[e[1]], f * PI * (fromEnd ? -1 : 1)));
    }
    if (f >= 0.999) return;
    const src = triPts(i);
    const v = src.map((q) => apply(M, q));
    pieces.push({
      v,
      o,
      k: area2(v[0], v[1], v[2]) / area2(src[0], src[1], src[2]),
      z: abs((v[0][2] + v[1][2] + v[2][2]) / 3),
    });
  });
  pieces.sort((a, b) => Math.round(a.z) - Math.round(b.z) || a.o - b.o);
  for (const { v, k } of pieces) {
    const tilt = 1 - min(1, abs(k));
    const color = k < 0 ? backColor(tilt) : frontColor(tilt);
    fill(c, v, color);
    // 조각 사이 틈을 메우는 얇은 선
    c.strokeStyle = color;
    c.lineWidth = 1.2;
    c.lineJoin = "round";
    c.stroke();
  }
}

type Cam = { z: number; f: Pt };
const bounds = (p: Pt[]) => {
  const x = p.map((q) => q[0]), y = p.map((q) => q[1]);
  const x0 = min(...x), x1 = max(...x), y0 = min(...y), y1 = max(...y);
  return { c: [(x0 + x1) / 2, (y0 + y1) / 2] as Pt, w: x1 - x0, h: y1 - y0, s: max(x1 - x0, y1 - y0) };
};
// 조각이 클수록 천천히: 펼침 시작 시각표 (0~1)
const SCHED = (() => {
  const a = [0];
  for (let i = 1; i < NT; i++) a.push(a[i - 1] + 0.55 + sqrt(bounds(triPts(i)).s) / 14);
  return a.map((x) => x / a[NT - 1]);
})();
const FIRST = bounds(triPts(0));
const LAST = bounds(triPts(NT - 1));
const CENTER: Pt = [540, 720];
// 카메라: 지금 펼쳐진 부분이 늘 화면 안에 들어오게 맞춘다
const FITS = (() => {
  const fit = (a: number, b: number): Cam => {
    const p: Pt[] = [];
    for (let i = a; i <= b; i++) p.push(...triPts(i));
    const B = bounds(p);
    return { f: B.c, z: a === b ? 430 / B.s : min(3.4, 700 / max(B.w, B.h * 0.8)) };
  };
  return { open: SCHED.map((_, i) => fit(0, i)), close: SCHED.map((_, i) => fit(i, NT - 1)) };
})();
function smoothCam(u: number, list: Cam[], index: (v: number) => number, a: number, b: number): Cam {
  let lz = 0, x = 0, y = 0, n = 0;
  for (let d = a; d <= b + 1e-6; d += 0.05) {
    const F = list[index(u + d)];
    lz += Math.log(F.z);
    x += F.f[0];
    y += F.f[1];
    n++;
  }
  return { z: exp(lz / n), f: [x / n, y / n] };
}
const mixCam = (A: Cam, B: Cam, q: number): Cam => ({
  z: exp(lerp(Math.log(A.z), Math.log(B.z), q)),
  f: [lerp(A.f[0], B.f[0], q), lerp(A.f[1], B.f[1], q)],
});
const FULL: Cam = { z: 1, f: CENTER };
function applyCam(c: Ctx, { z, f }: Cam) {
  c.translate(...CENTER);
  c.scale(z, z);
  c.translate(-f[0], -f[1]);
}

const NONE: Set<number> = new Set();

function drawFolded(c: Ctx, u: number, stars: Star[], hidden: Set<number>) {
  const out = 6.2; // 다시 접히기 시작하는 시각
  stars.forEach((s, i) => {
    if (hidden.has(i)) return;
    const d = min(780, hypot(s.m[0] - EYE_C[0], s.m[1] - EYE_C[1]));
    const w = seg(u, 2.95 + d / 1700, 0.4, easeOut);
    const o = seg(u, 5.95 + (i % 11) * 0.022, 0.22, easeIn2);
    if (w <= 0 || o >= 1) return;
    const ang =
      (1 - w) * PI * 1.5 +
      PI * seg(u, 4.45 + d / 1500, 0.4, easeInOut) +
      PI * seg(u, 5.15 + d / 1500, 0.4, easeInOut) +
      (o * PI) / 2;
    flip(c, s.p, s.m, s.red, ang, (rnd(floor(u * 4) * 7 + i * 31) - 0.5) * 0.16, min(1, w * 2.2));
  });

  c.save();
  if (u < out) {
    const last = (v: number) => {
      let m = 0;
      for (let i = 1; i < NT; i++) if (v >= 0.3 + SCHED[i] * 2.15) m = i;
      return m;
    };
    const near = mixCam(
      FITS.open[0],
      smoothCam(u, FITS.open, last, -0.1, 0.3),
      seg(u, 0.2, 0.6, easeInOut)
    );
    applyCam(c, mixCam(near, FULL, seg(u, 1.5, 1.1, easeInOut)));
    const press = damp(u, 2.8, 2.6, 7) * 0.045;
    if (press) {
      c.translate(540, 1010);
      c.scale(1 + press, 1 - press);
      c.translate(-540, -1010);
    }
    if (u >= 2.95 && !(u > 4.3 && u < 5.7)) fill(c, BODY, RED);
    else
      paper(
        c,
        (i) => {
          if (u <= 4) return 1 - seg(u, 0.3 + SCHED[i] * 2.15, 0.3, easeInOut);
          return i >= NT - 1
            ? 0.93 * (seg(u, 4.4, 0.3, easeInOut) - seg(u, 5.1, 0.35, easeBack))
            : 0;
        },
        false
      );
  } else if (u < 7.5) {
    const first = (v: number) => {
      let m = 0;
      for (let i = 0; i < NT - 1; i++) if (v >= out + SCHED[i] * 0.95 + 0.26) m = i + 1;
      return m;
    };
    applyCam(
      c,
      mixCam(smoothCam(u, FITS.close, first, -0.2, 0.1), FULL, 1 - seg(u, 6.6, 0.75, easeInOut))
    );
    paper(c, (i) => seg(u, out + SCHED[i] * 0.95, 0.26, easeInOut), true);
  } else {
    // 마지막 조각이 두 번 뒤집히며 첫 조각이 된다 → 처음으로 이어짐
    const a = seg(u, 7.45, 0.5, easeInOut) * 2 * PI;
    const w = cos(a);
    const isFirst = a > PI;
    const B = isFirst ? FIRST : LAST;
    const z = 430 / B.s;
    const tilt = 1 - abs(w);
    c.translate(...CENTER);
    c.scale(abs(w) < 0.04 ? 0.04 : a > PI / 2 && a < PI * 1.5 ? -w : w, 1);
    c.scale(z, z);
    c.translate(-B.c[0], -B.c[1]);
    fill(c, triPts(isFirst ? 0 : NT - 1), w < 0 ? backColor(tilt) : frontColor(tilt));
  }
  c.restore();

  const e = seg(u, 2.85, 0.42, easeOut);
  const o = seg(u, 6.0, 0.2, easeIn2);
  if (e > 0 && o < 1)
    flip(
      c, EYE, EYE_C, false,
      (1 - e) * PI * 2.5 + (o * PI) / 2,
      (rnd(floor(u * 4) * 3) - 0.5) * 0.12,
      min(1, e * 2) * (1 + damp(u, 3.2, 2.5, 7) * 0.2)
    );
}

// ═════════ 살아있는 양: 두 번 뛰고, 별을 쳐다보고, 눈을 깜빡인다
const STRIP = (() => {
  const pairs = PAIRS.map(([l, r]) => [BODY[l], BODY[r]]);
  const c = pairs.map(([l, r]): Pt => [(l[0] + r[0]) / 2, (l[1] + r[1]) / 2]);
  const a = pairs.map(([l, r]) => atan2(l[1] - r[1], l[0] - r[0]));
  const h = pairs.map(([l, r]) => hypot(l[0] - r[0], l[1] - r[1]) / 2);
  const len: number[] = [], phi: number[] = [], del: number[] = [];
  for (let i = 0; i < pairs.length - 1; i++) {
    const dx = c[i + 1][0] - c[i][0], dy = c[i + 1][1] - c[i][1];
    len.push(hypot(dx, dy));
    phi.push(wrapAngle(atan2(dy, dx) - a[i] - PI / 2));
    del.push(wrapAngle(a[i + 1] - a[i]));
  }
  return { c, a, h, len, phi, del };
})();
const ROOT = 16; // 고정되는 마디: 앞쪽은 뿔, 뒤쪽은 얼굴
function bend(horn: number, nod: number): Pt[] {
  const { h, len, phi, del } = STRIP;
  const n = h.length;
  const c: Pt[] = Array(n), a: number[] = Array(n);
  c[ROOT] = STRIP.c[ROOT];
  a[ROOT] = STRIP.a[ROOT];
  for (let i = ROOT; i < n - 1; i++) {
    const d = a[i] + PI / 2 + phi[i];
    c[i + 1] = [c[i][0] + cos(d) * len[i], c[i][1] + sin(d) * len[i]];
    a[i + 1] = a[i] + del[i] + (i === 18 ? nod : 0);
  }
  for (let i = ROOT - 1; i >= 0; i--) {
    const t = i < 15 ? 1 + horn * (1 - i / 20) : 1;
    a[i] = a[i + 1] - del[i] * t;
    const d = a[i] + PI / 2 + phi[i] * t;
    c[i] = [c[i + 1][0] - cos(d) * len[i], c[i + 1][1] - sin(d) * len[i]];
  }
  const L = c.map((q, i): Pt => [q[0] + cos(a[i]) * h[i], q[1] + sin(a[i]) * h[i]]);
  const R = c.map((q, i): Pt => [q[0] - cos(a[i]) * h[i], q[1] - sin(a[i]) * h[i]]);
  return [...L, ...R.reverse()];
}

const LID: Pt[] = [[-74,3],[-40,-8],[4,-11],[46,-7],[78,4],[40,8],[0,10],[-38,9]];
const JOY: Pt[] = [[-76,26],[-58,-4],[-8,-46],[8,-45],[60,0],[74,30],[56,34],[4,-14],[-4,-14],[-58,36]];
const nearest = (x: number, y: number) =>
  STAR0.reduce((b, s, i) => {
    const d = (q: Star) => hypot(q.m[0] - x, q.m[1] - y);
    return d(s) < d(STAR0[b]) ? i : b;
  }, 0);
// 양이 쳐다보면 대답하는 별: [번호, 시각, 커지는 정도]
const ANSWERS = [
  [nearest(875, 240), 1.18, 0.65],
  [nearest(195, 215), 1.74, 0.42],
  [nearest(800, 1230), 3.93, 0.42],
];
const JUMPS = [
  { at: 2.75, dur: 0.5, height: 115, prep: 0.27, power: 1, lean: 0.04, starHop: 46 },
  { at: 5.0, dur: 0.6, height: 175, prep: 0.4, power: 1.35, lean: -0.06, starHop: 74 },
];
const LOOKS = [[1.0, 1.55, 40, -14], [1.55, 2.15, -18, -8], [3.75, 4.4, 34, 34]];
const BLINKS = [0.5, 2.3, 4.45, 7.2];

function drawAlive(c: Ctx, u: number, stars: Star[], hidden: Set<number>) {
  let y = 0, sx = 1, sy = 1, lean = 0, air = 0, horn = 0.012 * sin(u * PI), nod = 0, wide = 1;
  for (const j of JUMPS) {
    const land = j.at + j.dur;
    const crouch = seg(u, j.at - j.prep, j.prep * 0.75, easeOut) * (1 - seg(u, j.at - 0.02, 0.08));
    sy -= crouch * 0.13 * j.power;
    sx += crouch * 0.07 * j.power;
    horn += crouch * 0.05 * j.power;
    nod += crouch * 0.05;
    if (u >= j.at && u <= land) {
      const q = (u - j.at) / j.dur;
      const h = 4 * q * (1 - q);
      y = -j.height * h;
      air = h;
      const s = abs(1 - 2 * q) * 0.075;
      sy += s;
      sx -= s * 0.6;
      lean = j.lean * sin(q * PI);
    }
    const squash = damp(u, land, 2.6, 6.5);
    sy -= squash * 0.17 * j.power;
    sx += squash * 0.1 * j.power;
    horn +=
      damp(u, land, 2.1, 3.2) * 0.1 * j.power -
      seg(u, j.at, 0.2, easeOut) * (1 - seg(u, land - 0.12, 0.12)) * 0.085 * j.power;
    nod -= damp(u, land, 2.2, 4) * 0.11;
    wide += 0.28 * seg(u, j.at, 0.1) * (1 - seg(u, land, 0.12));
  }
  let ex = 0, ey = 0;
  for (const [a, b, x, yy] of LOOKS) {
    const w = seg(u, a, 0.14, easeOut) - seg(u, b, 0.14, easeOut);
    ex += x * w;
    ey += yy * w;
    nod += (yy < 0 ? -0.028 : 0.034) * w * (x < 0 ? 0.6 : 1);
  }

  const bx = 570, by = 589.6 + 433.32 - 8; // 발이 닿는 곳
  stars.forEach((s, i) => {
    if (hidden.has(i)) return;
    const d = hypot(s.m[0] - bx, s.m[1] - by);
    const top = s.m[1] < 725;
    const dx = air * (top ? (s.m[0] - 540) * 0.13 : 0);
    let dy = air * (top ? -52 : 14);
    let r = (rnd(floor(u * 4) * 7 + i * 31) - 0.5) * 0.16;
    let sc = 1;
    JUMPS.forEach((j, n) => {
      const a = j.at + j.dur + d / 3600;
      const q = clamp((u - a) / 0.55);
      if (q > 0 && q < 1) {
        dy -= j.starHop * 4 * q * (1 - q);
        r += n ? 2 * PI * easeInOut(q) * (i % 2 ? 1 : -1) : 0.5 * sin(q * 2 * PI);
      }
      sc += damp(u, a, 2.5, 6) * 0.25;
    });
    for (const [id, a, grow] of ANSWERS) {
      if (id !== i) continue;
      const q = clamp((u - a) / 0.5);
      if (q < 1) r += ((2 * PI) / (s.p.length / 2)) * 2 * easeInOut(q);
      sc += grow * sin(q * PI);
    }
    star(c, s.p, s.m, s.red ? RED : INK, sc, r, dx, dy);
  });

  c.save();
  c.translate(bx, by + y);
  c.rotate(lean);
  c.scale(sx, sy);
  c.translate(-bx, -by);
  fill(c, bend(horn, nod), RED);
  const X = ex * 0.8 + nod * 220, Y = ey * 0.8;
  const shut = BLINKS.some((b) => u >= b + 0.06 && u < b + 0.18);
  const half =
    (u >= 6.75 && u < 6.86) ||
    BLINKS.some((b) => (u >= b && u < b + 0.06) || (u >= b + 0.18 && u < b + 0.25));
  const joy = u >= 5.6 && u < 6.75;
  if (joy || shut) {
    const s = joy ? 0.84 + damp(u, 5.6, 2.5, 6) * 0.12 : 0.92;
    c.translate(EYE_C[0] + X + (joy ? 8 + max(0, -X) : 4), EYE_C[1] + Y);
    c.scale(s, s);
    fill(c, joy ? JOY : LID, INK);
  } else {
    const r = half ? 0 : seg(u, 5, 0.6, easeInOut) * 2 * PI + (rnd(floor(u * 4) * 3) - 0.5) * 0.1;
    star(c, EYE, EYE_C, INK, wide * (half ? 1.05 : 1), r, X, Y, half ? 0.45 : 1);
  }
  c.restore();
}

const PLACED = [LANDSCAPE, PORTRAIT].map((l) => ({ ...l, stars: placeStars(l) }));

function view(w: number, h: number) {
  const l = PLACED[w >= h ? 0 : 1];
  const k = max(w / l.w, h / l.h);
  return {
    stars: l.stars,
    zoom: k * l.zoom,
    x: (w - l.w * k) / 2 + (l.cx - 540 * l.zoom) * k,
    y: (h - l.h * k) / 2 + (l.cy - 728 * l.zoom) * k,
  };
}

/** 사각형 [x, y, w, h](픽셀)들과 겹치는 별 번호. 글자나 버튼에 가리는 별을 빼는 데 쓴다 */
export function starsUnder(w: number, h: number, rects: number[][]): Set<number> {
  const v = view(w, h);
  const hidden = new Set<number>();
  v.stars.forEach((s, i) => {
    const cx = v.x + s.m[0] * v.zoom, cy = v.y + s.m[1] * v.zoom;
    const r = max(...s.p.map((q) => hypot(q[0] - s.m[0], q[1] - s.m[1]))) * v.zoom * 1.3;
    if (rects.some(([x, y, rw, rh]) => cx > x - r && cx < x + rw + r && cy > y - r && cy < y + rh + r))
      hidden.add(i);
  });
  return hidden;
}

/** w×h(픽셀) 화면을 빈틈없이 채워 t초의 장면을 그린다. 가로/세로 배치는 비율로 고른다 */
export function drawRedSheep(c: Ctx, w: number, h: number, scene: RedSheepScene, t: number, hidden = NONE) {
  const { stars, zoom, x, y } = view(w, h);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = SCENE_CREAM;
  c.fillRect(0, 0, w, h);
  c.setTransform(zoom, 0, 0, zoom, x, y);
  const u = floor((t % SCENE_DURATION) * SCENE_FPS + 1e-6) / SCENE_FPS;
  (scene === "folded" ? drawFolded : drawAlive)(c, u, stars, hidden);
}
