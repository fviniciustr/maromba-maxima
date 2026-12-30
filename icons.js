(() => {
  'use strict';

  const REDUCED = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const r = n => Math.round(n * 10) / 10;

  // Helpers para interpolação SMIL suave (ease-in-out cíclico)
  function timing(count, dur = 2) {
    const kt = Array.from({ length: count + 1 }, (_, i) => r(i / count)).join(';');
    const ks = Array.from({ length: count }, () => '.45 0 .55 1').join(';');
    return `dur="${dur}s" calcMode="spline" keyTimes="${kt}" keySplines="${ks}" repeatCount="indefinite"`;
  }

  function animAttr(attr, vals, dur = 2) {
    if (REDUCED() || vals.length < 2) return '';
    const seq = [...vals, vals[0]];
    return `<animate attributeName="${attr}" values="${seq.join(';')}" ${timing(vals.length, dur)}/>`;
  }

  function toPath(pts, curve = false) {
    if (curve && pts.length === 3) {
      return `M${r(pts[0][0])} ${r(pts[0][1])} Q${r(pts[1][0])} ${r(pts[1][1])} ${r(pts[2][0])} ${r(pts[2][1])}`;
    }
    return pts.map((p, i) => `${i ? 'L' : 'M'}${r(p[0])} ${r(p[1])}`).join(' ');
  }

  // Primitivas estáticas e animadas
  const floor = (y = 40) => `<path class="ex-floor" d="M6 ${y} L42 ${y}"/>`;
  const eq = d => `<path class="ex-eq" d="${d}"/>`;
  const body = d => `<path class="ex-body" d="${d}"/>`;
  const eqFill = (cx, cy, rad) => `<circle class="ex-eq-dot" cx="${cx}" cy="${cy}" r="${rad}"/>`;

  function limb(poses, { cls = 'ex-body', dur = 2, curve = false } = {}) {
    const ds = poses.map(p => toPath(p, curve));
    return `<path class="${cls}" d="${ds[0]}">${animAttr('d', ds, dur)}</path>`;
  }

  function head(pts, rad = 2.6, dur = 2, cls = 'ex-head') {
    const list = Array.isArray(pts[0]) ? pts : [pts];
    const [cx0, cy0] = list[0];
    if (list.length < 2) return `<circle class="${cls}" cx="${r(cx0)}" cy="${r(cy0)}" r="${rad}"/>`;
    return `<circle class="${cls}" cx="${r(cx0)}" cy="${r(cy0)}" r="${rad}">${animAttr('cx', list.map(p => r(p[0])), dur)}${animAttr('cy', list.map(p => r(p[1])), dur)}</circle>`;
  }

  // Barra vista frontal ([x1, y1, x2, y2])
  function barFront(poses, dur = 2) {
    const ds = poses.map(([x1, y1, x2, y2]) =>
      `M${r(x1)} ${r(y1)} L${r(x2)} ${r(y2)} M${r(x1 + 2)} ${r(y1 - 3.6)} L${r(x1 + 2)} ${r(y1 + 3.6)} M${r(x2 - 2)} ${r(y2 - 3.6)} L${r(x2 - 2)} ${r(y2 + 3.6)}`
    );
    return `<path class="ex-acc" d="${ds[0]}">${animAttr('d', ds, dur)}</path>`;
  }

  // Barra vista lateral (anilha redonda)
  function plate(pts, rad = 3.6, dur = 2) {
    const list = Array.isArray(pts[0]) ? pts : [pts];
    const [cx0, cy0] = list[0];
    const cxA = animAttr('cx', list.map(p => r(p[0])), dur);
    const cyA = animAttr('cy', list.map(p => r(p[1])), dur);
    return `<circle class="ex-plate" cx="${r(cx0)}" cy="${r(cy0)}" r="${rad}">${cxA}${cyA}</circle><circle class="ex-acc-dot" cx="${r(cx0)}" cy="${r(cy0)}" r="1.1">${cxA}${cyA}</circle>`;
  }

  // Halter (horizontal por padrão, ou vertical para martelo/francês/sumô)
  function db(pts, { vertical = false, dur = 2 } = {}) {
    const list = Array.isArray(pts[0]) ? pts : [pts];
    const ds = list.map(([x, y]) => vertical
      ? `M${r(x)} ${r(y - 2.6)} L${r(x)} ${r(y + 2.6)} M${r(x - 1.9)} ${r(y - 2.6)} L${r(x + 1.9)} ${r(y - 2.6)} M${r(x - 1.9)} ${r(y + 2.6)} L${r(x + 1.9)} ${r(y + 2.6)}`
      : `M${r(x - 2.6)} ${r(y)} L${r(x + 2.6)} ${r(y)} M${r(x - 2.6)} ${r(y - 1.9)} L${r(x - 2.6)} ${r(y + 1.9)} M${r(x + 2.6)} ${r(y - 1.9)} L${r(x + 2.6)} ${r(y + 1.9)}`
    );
    return `<path class="ex-acc" d="${ds[0]}">${animAttr('d', ds, dur)}</path>`;
  }

  // Cabo de polia ligado a pegador móvel
  function cable(ax, ay, handlePts, { dur = 2, grip = true } = {}) {
    const ds = handlePts.map(([hx, hy]) => `M${r(ax)} ${r(ay)} L${r(hx)} ${r(hy)}`);
    return eqFill(ax, ay, 1.5)
      + `<path class="ex-cable" d="${ds[0]}">${animAttr('d', ds, dur)}</path>`
      + (grip ? head(handlePts, 1.8, dur, 'ex-acc-dot') : '');
  }

  // Barra fixa / supinada: mãos presas na barra e corpo subindo
  function pullup(lx, rx, barY, shDownY, shUpY, dur = 2) {
    const cx = (lx + rx) / 2;
    const lsx = cx - 4.5, rsx = cx + 4.5;
    const lElbowDown = (lx + lsx) / 2 - 0.5;
    const rElbowDown = (rx + rsx) / 2 + 0.5;
    return [
      head([[cx, shDownY - 4], [cx, shUpY - 4]], 2.6, dur),
      limb([[[cx, shDownY], [cx, shDownY + 14]], [[cx, shUpY], [cx, shUpY + 14]]], { dur }),
      limb([
        [[lx, barY], [lElbowDown, (barY + shDownY) / 2], [lsx, shDownY]],
        [[lx, barY], [lx - 3, shUpY + 2], [lsx, shUpY]],
      ], { dur }),
      limb([
        [[rx, barY], [rElbowDown, (barY + shDownY) / 2], [rsx, shDownY]],
        [[rx, barY], [rx + 3, shUpY + 2], [rsx, shUpY]],
      ], { dur }),
      head([lx, barY], 1.7, dur, 'ex-acc-dot'),
      head([rx, barY], 1.7, dur, 'ex-acc-dot'),
    ];
  }

  /* ============================================================
     77 ÍCONES CINÉTICOS (um por exercício)
     ============================================================ */
  const ICONS = {
    /* ---------- PEITO (9) ---------- */
    'Supino reto com barra': () => [
      floor(),
      eq('M18 31 L30 31 M20 31 L20 40 M28 31 L28 40'),
      head([24, 26]),
      body('M17 29 L31 29'),
      limb([[[17, 29], [11, 28], [15, 25]], [[17, 29], [15, 20], [15, 12]]]),
      limb([[[31, 29], [37, 28], [33, 25]], [[31, 29], [33, 20], [33, 12]]]),
      barFront([[9, 25, 39, 25], [9, 12, 39, 12]]),
    ],
    'Supino inclinado com halteres': () => [
      floor(),
      eq('M12 34 L25 22 M25 34 L32 34 M16 31 L16 40 M29 34 L29 40'),
      head([14, 19]),
      body('M17 23 L24 33 L33 32 L34 40'),
      limb([[[18, 24], [14, 28], [19, 21]], [[18, 24], [20, 17], [21, 10]]]),
      db([[19, 21], [21, 10]]),
    ],
    'Supino reto com halteres': () => [
      floor(),
      eq('M18 31 L30 31 M20 31 L20 40 M28 31 L28 40'),
      head([24, 26]),
      body('M17 29 L31 29'),
      limb([[[17, 29], [11, 29], [13, 24]], [[17, 29], [16, 20], [19, 12]]]),
      limb([[[31, 29], [37, 29], [35, 24]], [[31, 29], [32, 20], [29, 12]]]),
      db([[13, 24], [19, 12]]),
      db([[35, 24], [29, 12]]),
    ],
    'Supino declinado': () => [
      floor(),
      eq('M12 33 L32 25 M16 31 L16 40 M29 26 L29 40 M35 22 L35 24'),
      head([12, 29]),
      body('M15 30 L29 25 L35 22 L35 29'),
      limb([[[17, 29], [15, 35], [19, 27]], [[17, 29], [18, 21], [19, 13]]]),
      plate([[19, 27], [19, 13]], 3.5),
    ],
    'Flexão de braço com carga': () => [
      floor(),
      limb([[[10, 39], [28, 30], [31, 29]], [[10, 39], [28, 36], [31, 35]]]),
      head([[34, 27], [34, 33]]),
      limb([[[29, 30], [27, 35], [31, 40]], [[29, 36], [24, 37], [31, 40]]]),
      limb([[[18, 32], [26, 28]], [[18, 35.5], [26, 34]]], { cls: 'ex-acc' }),
    ],
    'Crucifixo com halteres': () => [
      floor(),
      eq('M19 31 L29 31 M21 31 L21 40 M27 31 L27 40'),
      head([24, 26]),
      body('M17 29 L31 29'),
      limb([[[17, 29], [12, 31], [8, 27]], [[17, 29], [15, 20], [20, 12]]]),
      limb([[[31, 29], [36, 31], [40, 27]], [[31, 29], [33, 20], [28, 12]]]),
      db([[8, 27], [20, 12]]),
      db([[40, 27], [28, 12]]),
    ],
    'Crossover na polia': () => [
      floor(),
      eq('M8 8 L8 40 M40 8 L40 40 M6 8 L11 8 M37 8 L42 8'),
      head([24, 14]),
      body('M24 18 L24 29 M24 29 L20 40 M24 29 L28 40 M19 20 L29 20'),
      cable(8, 10, [[11, 14], [22, 27]], { grip: false }),
      cable(40, 10, [[37, 14], [26, 27]], { grip: false }),
      limb([[[19, 20], [14, 17], [11, 14]], [[19, 20], [19, 25], [22, 27]]]),
      limb([[[29, 20], [34, 17], [37, 14]], [[29, 20], [29, 25], [26, 27]]]),
      head([[11, 14], [22, 27]], 1.8, 2, 'ex-acc-dot'),
      head([[37, 14], [26, 27]], 1.8, 2, 'ex-acc-dot'),
    ],
    'Voador peitoral': () => [
      floor(),
      eq('M24 10 L24 40 M18 33 L30 33 M14 14 L34 14'),
      head([24, 19]),
      body('M24 23 L24 33'),
      limb([[[12, 17], [12, 27]], [[21, 17], [21, 27]]], { cls: 'ex-acc' }),
      limb([[[36, 17], [36, 27]], [[27, 17], [27, 27]]], { cls: 'ex-acc' }),
      limb([[[20, 23], [14, 25], [12, 22]], [[20, 23], [17, 24], [21, 22]]]),
      limb([[[28, 23], [34, 25], [36, 22]], [[28, 23], [31, 24], [27, 22]]]),
    ],
    'Crucifixo inclinado': () => [
      floor(),
      eq('M18 35 L22 20 L26 20 L30 35 M24 35 L24 40'),
      head([24, 17]),
      body('M19 23 L29 23'),
      limb([[[19, 23], [12, 26], [8, 23]], [[19, 23], [16, 16], [21, 10]]]),
      limb([[[29, 23], [36, 26], [40, 23]], [[29, 23], [32, 16], [27, 10]]]),
      db([[8, 23], [21, 10]]),
      db([[40, 23], [27, 10]]),
    ],

    /* ---------- COSTAS (10) ---------- */
    'Barra fixa': () => [
      eq('M9 10 L39 10 M11 10 L11 14 M37 10 L37 14'),
      ...pullup(14, 34, 10, 24, 14),
    ],
    'Puxada na máquina': () => [
      floor(),
      eq('M24 8 L24 40 M17 34 L31 34'),
      eqFill(20, 10, 1.4),
      eqFill(28, 10, 1.4),
      limb([[[20, 10], [11, 13]], [[20, 10], [13, 23]]], { cls: 'ex-eq' }),
      limb([[[28, 10], [37, 13]], [[28, 10], [35, 23]]], { cls: 'ex-eq' }),
      head([24, 20]),
      body('M24 24 L24 34 M19 24 L29 24'),
      limb([[[19, 24], [14, 18], [11, 13]], [[19, 24], [12, 28], [13, 23]]]),
      limb([[[29, 24], [34, 18], [37, 13]], [[29, 24], [36, 28], [35, 23]]]),
      head([[11, 13], [13, 23]], 1.9, 2, 'ex-acc-dot'),
      head([[37, 13], [35, 23]], 1.9, 2, 'ex-acc-dot'),
    ],
    'Remada curvada': () => [
      floor(),
      body('M18 40 L19 32 L17 25 L30 21'),
      head([34, 20]),
      limb([[[28, 22], [27, 29], [27, 36]], [[28, 22], [21, 21], [24, 27]]]),
      plate([[27, 36], [24, 27]], 3.6),
    ],
    'Puxada alta': () => [
      floor(),
      eq('M24 7 L24 10 M15 33 L33 33 M24 33 L24 40'),
      cable(24, 8, [[24, 12], [24, 22]], { grip: false }),
      head([24, 20]),
      body('M24 24 L24 33 M19 24 L29 24'),
      limb([[[19, 24], [14, 17], [13, 12]], [[19, 24], [13, 28], [16, 22]]]),
      limb([[[29, 24], [34, 17], [35, 12]], [[29, 24], [35, 28], [32, 22]]]),
      limb([[[10, 12], [38, 12]], [[13, 22], [35, 22]]], { cls: 'ex-acc' }),
    ],
    'Hiperextensão': () => [
      floor(),
      eq('M10 38 L21 29 M10 38 L10 40 M21 29 L21 40 M9 36 L12 36'),
      body('M11 36 L20 28'),
      head([[34, 37], [35, 16]]),
      limb([[[20, 28], [31, 35]], [[20, 28], [32, 18]]]),
      limb([[[27, 32], [24, 35]], [[27, 22], [24, 25]]]),
      head([20, 28], 1.8, 2, 'ex-acc-dot'),
    ],
    'Remada baixa sentada': () => [
      floor(),
      eq('M10 34 L25 34 M14 34 L14 40 M22 34 L22 40 M35 28 L38 40'),
      cable(37, 27, [[29, 27], [19, 27]]),
      head([14, 18]),
      body('M15 22 L16 33 L27 33 L35 31'),
      limb([[[16, 24], [23, 27], [29, 27]], [[16, 24], [12, 29], [19, 27]]]),
    ],
    'Remada unilateral com halter': () => [
      floor(),
      eq('M12 31 L31 31 M15 31 L15 40 M28 31 L28 40'),
      head([33, 21]),
      body('M17 31 L17 40 M16 30 L17 25 L29 22 M28 22 L28 31'),
      limb([[[27, 23], [26, 30], [26, 37]], [[27, 23], [21, 21], [24, 27]]]),
      db([[26, 37], [24, 27]]),
    ],
    'Remada cavalinho': () => [
      floor(),
      eqFill(10, 39, 1.8),
      limb([[[10, 39], [31, 32]], [[10, 39], [28, 24]]], { cls: 'ex-eq' }),
      body('M19 40 L19 32 L17 25 L29 20'),
      head([33, 19]),
      limb([[[27, 21], [28, 28], [29, 33]], [[27, 21], [21, 20], [26, 25]]]),
      plate([[31, 32], [28, 24]], 3.6),
    ],
    'Puxada com braço reto': () => [
      floor(),
      eq('M37 8 L37 40 M34 8 L37 8'),
      cable(36, 9, [[29, 16], [21, 29]]),
      head([14, 15]),
      body('M14 19 L14 29 L15 40'),
      limb([[[15, 20], [29, 16]], [[15, 20], [21, 29]]]),
    ],
    'Pulôver na polia': () => [
      floor(),
      eq('M38 8 L38 40 M35 8 L38 8'),
      cable(37, 10, [[31, 15], [19, 29]]),
      head([21, 18]),
      body('M13 40 L14 32 L12 26 L19 20'),
      limb([[[18, 21], [25, 19], [31, 15]], [[18, 21], [19, 26], [19, 29]]]),
    ],

    /* ---------- OMBROS (9) ---------- */
    'Desenvolvimento com barra': () => [
      floor(),
      head([24, 14]),
      body('M24 18 L24 29 M24 29 L20 40 M24 29 L28 40 M19 19 L29 19'),
      limb([[[19, 19], [14, 23], [16, 17]], [[19, 19], [17, 13], [16, 8]]]),
      limb([[[29, 19], [34, 23], [32, 17]], [[29, 19], [31, 13], [32, 8]]]),
      barFront([[9, 17, 39, 17], [9, 8, 39, 8]]),
    ],
    'Desenvolvimento com halteres': () => [
      floor(),
      head([24, 14]),
      body('M24 18 L24 29 M24 29 L20 40 M24 29 L28 40 M19 19 L29 19'),
      limb([[[19, 19], [12, 23], [13, 17]], [[19, 19], [16, 14], [18, 8]]]),
      limb([[[29, 19], [36, 23], [35, 17]], [[29, 19], [32, 14], [30, 8]]]),
      db([[13, 17], [18, 8]]),
      db([[35, 17], [30, 8]]),
    ],
    'Desenvolvimento Arnold': () => [
      floor(),
      head([24, 14]),
      body('M24 18 L24 29 M24 29 L20 40 M24 29 L28 40 M19 19 L29 19'),
      limb([
        [[19, 19], [19, 25], [20, 19]],
        [[19, 19], [12, 22], [14, 16]],
        [[19, 19], [16, 13], [18, 8]],
      ], { dur: 2.3 }),
      limb([
        [[29, 19], [29, 25], [28, 19]],
        [[29, 19], [36, 22], [34, 16]],
        [[29, 19], [32, 13], [30, 8]],
      ], { dur: 2.3 }),
      db([[20, 19], [14, 16], [18, 8]], { dur: 2.3 }),
      db([[28, 19], [34, 16], [30, 8]], { dur: 2.3 }),
    ],
    'Elevação lateral': () => [
      floor(),
      head([24, 13]),
      body('M24 17 L24 29 M24 29 L20 40 M24 29 L28 40 M19 18 L29 18'),
      limb([[[19, 18], [18, 25], [17, 31]], [[19, 18], [13, 18], [8, 18]]]),
      limb([[[29, 18], [30, 25], [31, 31]], [[29, 18], [35, 18], [40, 18]]]),
      db([[17, 31], [8, 18]]),
      db([[31, 31], [40, 18]]),
    ],
    'Elevação frontal': () => [
      floor(),
      head([19, 13]),
      body('M19 17 L19 29 L18 40'),
      limb([[[19, 19], [20, 26], [21, 32]], [[19, 19], [27, 19], [34, 19]]]),
      db([[21, 32], [34, 19]]),
    ],
    'Remada alta': () => [
      floor(),
      head([24, 12]),
      body('M24 16 L24 28 M24 28 L20 40 M24 28 L28 40 M19 18 L29 18'),
      limb([[[19, 18], [17, 25], [20, 30]], [[19, 18], [12, 13], [20, 18]]]),
      limb([[[29, 18], [31, 25], [28, 30]], [[29, 18], [36, 13], [28, 18]]]),
      barFront([[12, 30, 36, 30], [12, 18, 36, 18]]),
    ],
    'Elevação lateral no cabo': () => [
      floor(),
      eq('M9 8 L9 40 M6 8 L11 8'),
      cable(9, 36, [[21, 30], [39, 18]]),
      head([26, 13]),
      body('M26 17 L26 29 M26 29 L23 40 M26 29 L29 40 M23 19 L21 28 M23 19 L29 19'),
      limb([[[29, 19], [24, 25], [21, 30]], [[29, 19], [34, 18], [39, 18]]]),
    ],
    'Crucifixo inverso': () => [
      floor(),
      body('M18 40 L19 32 L17 26 L30 21'),
      head([34, 20]),
      limb([[[28, 22], [29, 29], [29, 35]], [[28, 22], [23, 18], [17, 16]]]),
      db([[29, 35], [17, 16]]),
    ],
    'Puxada na face': () => [
      floor(),
      eq('M39 8 L39 40'),
      cable(38, 15, [[31, 16], [19, 14]]),
      head([14, 14]),
      body('M14 18 L16 29 L13 40 M16 29 L20 40'),
      limb([[[15, 19], [23, 17], [31, 16]], [[15, 19], [11, 15], [19, 14]]]),
    ],

    /* ---------- BÍCEPS (7) ---------- */
    'Barra fixa supinada': () => [
      eq('M11 10 L37 10'),
      ...pullup(20, 28, 10, 25, 14),
    ],
    'Rosca direta': () => [
      floor(),
      head([20, 13]),
      body('M20 17 L20 29 L19 40'),
      limb([[[20, 19], [20, 26], [22, 34]], [[20, 19], [21, 26], [26, 18]]]),
      plate([[22, 34], [26, 18]], 3.2),
    ],
    'Rosca alternada': () => [
      floor(),
      head([24, 13]),
      body('M24 17 L24 29 M24 29 L20 40 M24 29 L28 40 M19 18 L29 18'),
      limb([
        [[19, 18], [17, 26], [16, 33]],
        [[19, 18], [17, 26], [17, 19]],
        [[19, 18], [17, 26], [16, 33]],
        [[19, 18], [17, 26], [16, 33]],
      ], { dur: 2.6 }),
      limb([
        [[29, 18], [31, 26], [32, 33]],
        [[29, 18], [31, 26], [32, 33]],
        [[29, 18], [31, 26], [32, 33]],
        [[29, 18], [31, 26], [31, 19]],
      ], { dur: 2.6 }),
      db([[16, 33], [17, 19], [16, 33], [16, 33]], { dur: 2.6 }),
      db([[32, 33], [32, 33], [32, 33], [31, 19]], { dur: 2.6 }),
    ],
    'Martelo': () => [
      floor(),
      head([24, 13]),
      body('M24 17 L24 29 M24 29 L20 40 M24 29 L28 40 M19 18 L29 18'),
      limb([[[19, 18], [17, 26], [16, 33]], [[19, 18], [17, 26], [16, 19]]]),
      limb([[[29, 18], [31, 26], [32, 33]], [[29, 18], [31, 26], [32, 19]]]),
      db([[16, 33], [16, 19]], { vertical: true }),
      db([[32, 33], [32, 19]], { vertical: true }),
    ],
    'Rosca 21': () => [
      floor(),
      eq('M22 26 L31 26'),
      head([20, 13]),
      body('M20 17 L20 29 L19 40'),
      limb([
        [[20, 19], [20, 26], [22, 35]],
        [[20, 19], [20, 26], [27, 26]],
        [[20, 19], [20, 26], [22, 35]],
        [[20, 19], [21, 26], [25, 18]],
        [[20, 19], [20, 26], [27, 26]],
        [[20, 19], [21, 26], [25, 18]],
      ], { dur: 3.4 }),
      plate([[22, 35], [27, 26], [22, 35], [25, 18], [27, 26], [25, 18]], 3.2, 3.4),
    ],
    'Rosca scott': () => [
      floor(),
      eq('M10 33 L18 33 M14 33 L14 40 M23 28 L31 20 M27 24 L27 40'),
      head([14, 17]),
      body('M14 21 L14 32 L20 32 L20 40'),
      limb([[[15, 22], [25, 26], [34, 28]], [[15, 22], [25, 26], [27, 15]]]),
      plate([[34, 28], [27, 15]], 3),
    ],
    'Rosca inclinada': () => [
      floor(),
      eq('M14 34 L25 22 M25 34 L31 34 M17 31 L17 40 M29 34 L29 40'),
      head([14, 19]),
      body('M17 23 L24 33 L32 32 L33 40'),
      limb([[[18, 24], [15, 31], [15, 37]], [[18, 24], [15, 31], [24, 28]]]),
      db([[15, 37], [24, 28]]),
    ],

    /* ---------- TRÍCEPS (6) ---------- */
    'Paralelas': () => [
      floor(),
      eq('M13 24 L13 40 M35 24 L35 40 M10 24 L16 24 M32 24 L38 24'),
      head([[24, 11], [24, 18]]),
      limb([[[19, 16], [29, 16]], [[19, 23], [29, 23]]]),
      limb([[[24, 15], [24, 26], [24, 35]], [[24, 22], [24, 33], [24, 39]]]),
      limb([[[19, 16], [16, 20], [14, 24]], [[19, 23], [13, 18], [14, 24]]]),
      limb([[[29, 16], [32, 20], [34, 24]], [[29, 23], [35, 18], [34, 24]]]),
    ],
    'Supino fechado': () => [
      floor(),
      eq('M18 31 L30 31 M20 31 L20 40 M28 31 L28 40'),
      head([24, 26]),
      body('M18 29 L30 29'),
      limb([[[19, 29], [16, 30], [21, 25]], [[19, 29], [19, 21], [21, 12]]]),
      limb([[[29, 29], [32, 30], [27, 25]], [[29, 29], [29, 21], [27, 12]]]),
      barFront([[9, 25, 39, 25], [9, 12, 39, 12]]),
    ],
    'Tríceps na polia': () => [
      floor(),
      eq('M36 8 L36 40 M33 8 L36 8'),
      cable(35, 9, [[27, 22], [22, 34]], { grip: false }),
      head([17, 14]),
      body('M17 18 L17 29 L17 40'),
      limb([[[18, 19], [20, 26], [27, 22]], [[18, 19], [20, 26], [22, 34]]]),
      limb([[[24, 22], [30, 22]], [[19, 34], [25, 34]]], { cls: 'ex-acc' }),
    ],
    'Tríceps testa': () => [
      floor(),
      eq('M14 31 L32 31 M17 31 L17 40 M29 31 L29 40'),
      head([14, 27]),
      body('M17 29 L30 29 L35 30 L36 39'),
      limb([[[19, 29], [18, 20], [12, 23]], [[19, 29], [18, 20], [18, 11]]]),
      plate([[12, 23], [18, 11]], 3.2),
    ],
    'Tríceps francês': () => [
      floor(),
      head([24, 17]),
      body('M24 21 L24 32 L23 40'),
      limb([[[24, 21], [22, 12], [15, 17]], [[24, 21], [23, 12], [23, 6]]]),
      db([[15, 17], [23, 6]], { vertical: true }),
    ],
    'Tríceps coice': () => [
      floor(),
      body('M19 40 L20 32 L18 26 L30 21'),
      head([34, 20]),
      limb([[[28, 22], [21, 22], [21, 31]], [[28, 22], [21, 22], [12, 22]]]),
      db([[21, 31], [12, 22]]),
    ],

    /* ---------- QUADRÍCEPS (9) ---------- */
    'Agachamento': () => [
      floor(),
      head([[24, 10], [25, 18]]),
      limb([
        [[22, 40], [24, 31], [21, 24], [23, 14]],
        [[22, 40], [29, 31], [15, 32], [23, 22]],
      ]),
      limb([
        [[23, 14], [25, 18], [21, 14]],
        [[23, 22], [25, 25], [21, 22]],
      ]),
      plate([[21, 14], [21, 22]], 3.6),
    ],
    'Leg press': () => [
      floor(),
      eq('M9 27 L15 35 L23 35 M12 31 L12 40 M24 25 L39 10'),
      head([11, 22]),
      limb([
        [[13, 25], [17, 34], [26, 26], [34, 17]],
        [[13, 25], [17, 34], [19, 25], [26, 25]],
      ]),
      limb([[[31, 14], [37, 20]], [[23, 22], [29, 28]]], { cls: 'ex-acc' }),
    ],
    'Afundo': () => [
      floor(),
      head([[24, 11], [24, 19]]),
      limb([
        [[32, 40], [31, 31], [24, 23], [24, 15]],
        [[32, 40], [34, 33], [24, 31], [24, 23]],
      ]),
      limb([
        [[24, 23], [18, 31], [13, 39]],
        [[24, 31], [19, 38], [13, 39]],
      ]),
      db([[24, 25], [24, 33]]),
    ],
    'Agachamento hack': () => [
      floor(),
      eq('M13 39 L28 11 M10 39 L20 39'),
      head([[24, 12], [17, 23]]),
      limb([
        [[18, 39], [20, 32], [21, 24], [24, 15]],
        [[18, 39], [24, 34], [14, 33], [17, 26]],
      ]),
      limb([[[23, 13], [26, 17]], [[16, 24], [19, 28]]], { cls: 'ex-acc' }),
    ],
    'Agachamento frontal': () => [
      floor(),
      head([[22, 10], [22, 18]]),
      limb([
        [[22, 40], [24, 31], [21, 24], [22, 14]],
        [[22, 40], [30, 31], [17, 32], [22, 22]],
      ]),
      limb([
        [[22, 14], [29, 15], [26, 15]],
        [[22, 22], [29, 23], [26, 23]],
      ]),
      plate([[26, 15], [26, 23]], 3.4),
    ],
    'Afundo búlgaro': () => [
      floor(),
      eq('M9 32 L16 32 M12 32 L12 40'),
      head([[26, 12], [26, 18]]),
      limb([
        [[32, 40], [30, 31], [25, 24], [26, 16]],
        [[32, 40], [33, 33], [25, 31], [26, 22]],
      ]),
      limb([
        [[25, 24], [18, 31], [12, 31]],
        [[25, 31], [18, 36], [12, 31]],
      ]),
      db([[25, 26], [25, 33]]),
    ],
    'Cadeira extensora': () => [
      floor(),
      eq('M13 18 L13 31 L25 31 M16 31 L16 40 M23 31 L23 40'),
      head([14, 14]),
      limb([
        [[15, 18], [15, 30], [24, 30], [24, 39]],
        [[15, 18], [15, 30], [24, 30], [35, 30]],
      ]),
      head([[24, 38], [35, 29]], 2.1, 2, 'ex-acc-dot'),
    ],
    'Passada andando': () => [
      floor(),
      head([[22, 12], [25, 18]], 2.6, 1.9),
      limb([
        [[19, 40], [21, 31], [22, 24], [22, 16]],
        [[13, 39], [19, 36], [24, 31], [25, 22]],
      ], { dur: 1.9 }),
      limb([
        [[22, 24], [24, 32], [25, 40]],
        [[24, 31], [32, 33], [32, 40]],
      ], { dur: 1.9 }),
      db([[22, 26], [25, 33]], { dur: 1.9 }),
    ],
    'Agachamento sissy': () => [
      floor(),
      head([[21, 12], [11, 24]]),
      limb([
        [[19, 40], [22, 31], [21, 24], [21, 16]],
        [[19, 40], [29, 34], [19, 28], [13, 25]],
      ]),
      head([[22, 31], [29, 34]], 1.6, 2, 'ex-acc-dot'),
    ],

    /* ---------- POSTERIOR (6) ---------- */
    'Levantamento terra romeno': () => [
      floor(),
      head([[22, 10], [33, 20]]),
      limb([
        [[20, 40], [21, 32], [20, 24], [21, 14]],
        [[20, 40], [19, 32], [14, 25], [29, 21]],
      ]),
      limb([
        [[21, 15], [24, 25]],
        [[29, 21], [28, 34]],
      ]),
      plate([[24, 25], [28, 34]], 3.6),
    ],
    'Stiff com halteres': () => [
      floor(),
      head([[20, 10], [35, 24]]),
      limb([
        [[19, 40], [19, 32], [19, 24], [19, 14]],
        [[19, 40], [19, 32], [19, 24], [31, 24]],
      ]),
      limb([
        [[19, 15], [22, 25]],
        [[31, 24], [31, 37]],
      ]),
      db([[22, 25], [31, 37]]),
    ],
    'Bom dia': () => [
      floor(),
      head([[22, 10], [34, 22]]),
      limb([
        [[20, 40], [20, 32], [20, 24], [21, 14]],
        [[20, 40], [18, 32], [15, 25], [30, 23]],
      ]),
      plate([[19, 14], [28, 22]], 3.4),
    ],
    'Cadeira flexora': () => [
      floor(),
      eq('M13 18 L13 31 L25 31 M16 31 L16 40 M23 31 L23 40'),
      head([14, 14]),
      limb([
        [[15, 18], [15, 30], [24, 30], [36, 28]],
        [[15, 18], [15, 30], [24, 30], [23, 39]],
      ]),
      head([[36, 29], [23, 39]], 2.1, 2, 'ex-acc-dot'),
    ],
    'Mesa flexora': () => [
      floor(),
      eq('M10 31 L31 31 M13 31 L13 40 M28 31 L28 40'),
      head([12, 27]),
      limb([
        [[15, 29], [28, 29], [38, 29]],
        [[15, 29], [28, 29], [28, 17]],
      ]),
      head([[38, 28], [28, 17]], 2.1, 2, 'ex-acc-dot'),
    ],
    'Flexora unilateral': () => [
      floor(),
      eq('M32 18 L32 40 M29 18 L33 18'),
      head([24, 13]),
      body('M24 17 L24 28 L23 40 M24 20 L32 19'),
      limb([
        [[24, 28], [18, 39]],
        [[24, 28], [14, 27]],
      ]),
      head([[18, 39], [14, 27]], 2.1, 2, 'ex-acc-dot'),
    ],

    /* ---------- GLÚTEOS (7) ---------- */
    'Elevação pélvica': () => [
      floor(),
      eq('M9 28 L16 28 L16 40 M10 28 L10 40'),
      head([12, 24]),
      limb([
        [[16, 28], [23, 36], [30, 31], [32, 40]],
        [[16, 28], [23, 28], [31, 28], [32, 40]],
      ]),
      plate([[23, 36], [23, 28]], 3.6),
    ],
    'Agachamento sumô': () => [
      floor(),
      head([[24, 12], [24, 19]]),
      limb([
        [[10, 40], [15, 32], [24, 26], [33, 32], [38, 40]],
        [[10, 40], [11, 33], [24, 33], [37, 33], [38, 40]],
      ]),
      limb([[[24, 26], [24, 16]], [[24, 33], [24, 23]]]),
      limb([[[21, 18], [24, 29]], [[21, 25], [24, 35]]]),
      limb([[[27, 18], [24, 29]], [[27, 25], [24, 35]]]),
      db([[24, 30], [24, 36]], { vertical: true }),
    ],
    'Levantamento terra sumô': () => [
      floor(),
      head([[24, 19], [24, 13]]),
      limb([
        [[12, 40], [17, 32], [24, 28], [31, 32], [36, 40]],
        [[12, 40], [18, 33], [24, 26], [30, 33], [36, 40]],
      ]),
      limb([[[24, 28], [24, 22]], [[24, 26], [24, 17]]]),
      limb([[[21, 23], [21, 35]], [[21, 18], [21, 27]]]),
      limb([[[27, 23], [27, 35]], [[27, 18], [27, 27]]]),
      barFront([[9, 35, 39, 35], [9, 27, 39, 27]]),
    ],
    'Máquina abdutora': () => [
      floor(),
      eq('M12 15 L12 40 M12 16 L18 18'),
      head([21, 12]),
      body('M21 16 L21 28 L21 40 M21 18 L14 18'),
      limb([[[23, 27], [26, 39]], [[23, 27], [37, 33]]]),
      head([[25, 34], [34, 31]], 2, 2, 'ex-acc-dot'),
    ],
    'Cadeira abdutora': () => [
      floor(),
      eq('M24 14 L24 40 M18 31 L30 31'),
      head([24, 14]),
      body('M24 18 L24 30'),
      limb([[[24, 30], [20, 30], [20, 38]], [[24, 30], [11, 27], [11, 36]]]),
      limb([[[24, 30], [28, 30], [28, 38]], [[24, 30], [37, 27], [37, 36]]]),
      head([[19, 32], [11, 29]], 1.8, 2, 'ex-acc-dot'),
      head([[29, 32], [37, 29]], 1.8, 2, 'ex-acc-dot'),
    ],
    'Glúteo no cabo': () => [
      floor(),
      eq('M35 16 L35 40 M31 16 L35 16'),
      cable(35, 37, [[21, 38], [10, 27]]),
      head([27, 15]),
      body('M22 40 L23 28 L26 19 L33 19'),
      limb([[[23, 28], [21, 38]], [[23, 28], [10, 27]]]),
    ],
    'Ponte unilateral': () => [
      floor(),
      head([11, 37]),
      limb([
        [[14, 38], [22, 38], [28, 32], [29, 40]],
        [[14, 38], [22, 30], [29, 30], [30, 40]],
      ]),
      limb([
        [[22, 38], [34, 29]],
        [[22, 30], [36, 20]],
      ]),
      head([[22, 38], [22, 30]], 1.8, 2, 'ex-acc-dot'),
    ],

    /* ---------- PANTURRILHA (3) ---------- */
    'Panturrilha em pé': () => [
      floor(),
      eq('M18 37 L27 37 L27 40 L18 40'),
      head([[22, 13], [22, 9]]),
      limb([
        [[23, 36], [19, 39], [23, 36], [22, 26], [22, 17]],
        [[23, 36], [19, 33], [23, 36], [22, 22], [22, 13]],
      ]),
      head([[21, 31], [21, 27]], 1.8, 2, 'ex-acc-dot'),
    ],
    'Panturrilha sentado': () => [
      floor(),
      eq('M11 28 L20 28 M15 28 L15 40 M27 37 L33 37 L33 40 L27 40'),
      head([14, 15]),
      limb([
        [[15, 19], [15, 28], [29, 28], [30, 36], [27, 39]],
        [[15, 19], [15, 28], [29, 25], [30, 36], [27, 34]],
      ]),
      limb([[[28, 21], [28, 27]], [[28, 18], [28, 24]]], { cls: 'ex-acc' }),
    ],
    'Panturrilha no leg press': () => [
      floor(),
      eq('M9 28 L14 35 M27 25 L39 13'),
      head([10, 23]),
      limb([
        [[12, 27], [15, 34], [29, 22]],
        [[12, 27], [15, 34], [32, 19]],
      ]),
      limb([[[28, 17], [34, 23]], [[31, 14], [37, 20]]], { cls: 'ex-acc' }),
    ],

    /* ---------- ABDÔMEN / CORE (6) ---------- */
    'Abdominal supra': () => [
      floor(),
      body('M20 38 L27 30 L32 39'),
      head([[8, 36], [17, 26]]),
      limb([[[20, 38], [11, 38]], [[20, 38], [15, 30]]]),
      limb([[[12, 37], [14, 34], [10, 34]], [[15, 30], [20, 29], [18, 26]]]),
      head([[17, 36], [18, 34]], 1.7, 2, 'ex-acc-dot'),
    ],
    'Prancha': () => [
      floor(),
      head([36, 29]),
      limb([[[10, 39], [21, 33], [33, 30]], [[10, 39], [21, 32], [33, 30]]]),
      body('M31 31 L34 38 L29 39'),
      limb([[[19, 34], [25, 32]], [[19, 31], [25, 29]]], { cls: 'ex-acc' }),
    ],
    'Elevação de pernas': () => [
      eq('M13 9 L35 9'),
      head([22, 15]),
      body('M18 9 L22 17 L26 9 M22 17 L22 27'),
      limb([[[22, 27], [22, 39]], [[22, 27], [35, 25]]], { cls: 'ex-acc' }),
    ],
    'Roda abdominal': () => [
      floor(),
      head([[19, 25], [32, 33]]),
      limb([
        [[11, 39], [16, 39], [17, 28], [24, 35]],
        [[11, 39], [16, 39], [29, 34], [37, 36]],
      ]),
      plate([[24, 36], [37, 36]], 3.3),
    ],
    'Pressão Pallof': () => [
      floor(),
      eq('M9 8 L9 40 M6 8 L12 8'),
      cable(9, 22, [[27, 22], [36, 24]]),
      head([26, 13]),
      body('M26 17 L26 29 M26 29 L23 40 M26 29 L29 40'),
      limb([[[26, 19], [24, 24], [27, 22]], [[26, 19], [31, 22], [36, 24]]]),
    ],
    'Abdominal no cabo': () => [
      floor(),
      eq('M34 8 L34 40 M31 8 L34 8'),
      cable(33, 9, [[21, 17], [28, 29]]),
      head([[19, 17], [26, 29]]),
      limb([
        [[12, 39], [17, 39], [16, 29], [19, 20]],
        [[12, 39], [17, 39], [18, 29], [25, 31]],
      ]),
    ],

    /* ---------- RECUPERAÇÃO ATIVA (5) ---------- */
    'Caminhada inclinada': () => [
      floor(),
      eq('M10 39 L37 30 M35 19 L35 31 M31 20 L36 18'),
      head([[21, 15], [22, 14], [21, 15]], 2.6, 1.8),
      limb([
        [[21, 19], [21, 27], [17, 36]],
        [[22, 18], [22, 26], [27, 33]],
        [[21, 19], [21, 27], [17, 36]],
      ], { dur: 1.8 }),
      limb([
        [[21, 27], [27, 33]],
        [[22, 26], [17, 36]],
        [[21, 27], [27, 33]],
      ], { dur: 1.8 }),
    ],
    'Mobilidade de quadril 90/90': () => [
      floor(),
      head([24, 15]),
      body('M24 19 L24 30'),
      limb([
        [[24, 30], [16, 32], [18, 39]],
        [[24, 30], [16, 26], [12, 34]],
        [[24, 30], [16, 32], [18, 39]],
      ], { dur: 2.6 }),
      limb([
        [[24, 30], [32, 32], [30, 39]],
        [[24, 30], [32, 26], [36, 34]],
        [[24, 30], [32, 32], [30, 39]],
      ], { dur: 2.6 }),
      head([[16, 32], [16, 26], [16, 32]], 1.7, 2.6, 'ex-acc-dot'),
      head([[32, 32], [32, 26], [32, 32]], 1.7, 2.6, 'ex-acc-dot'),
    ],
    'Rotação torácica': () => [
      floor(),
      head([29, 25]),
      body('M12 39 L18 39 L18 30 L27 28 L30 39'),
      limb([
        [[27, 28], [22, 33], [16, 34]],
        [[27, 28], [26, 19], [22, 11]],
      ], { cls: 'ex-acc', dur: 2.4 }),
    ],
    'Alongamento de posterior': () => [
      floor(),
      head([[20, 19], [30, 27]], 2.6, 2.4),
      body('M16 39 L37 39'),
      limb([
        [[16, 39], [18, 24]],
        [[16, 39], [27, 30]],
      ], { dur: 2.4 }),
      limb([
        [[18, 25], [25, 29]],
        [[27, 30], [36, 36]],
      ], { dur: 2.4 }),
      head([[25, 29], [36, 36]], 1.8, 2.4, 'ex-acc-dot'),
    ],
    'Respiração diafragmática': () => {
      const rVals = ['6.5', '13', '6.5'];
      const anim = REDUCED() ? '' : `<animate attributeName="r" values="${rVals.join(';')}" ${timing(2, 3.6)}/>`;
      const opVals = ['.9', '.25', '.9'];
      const animOp = REDUCED() ? '' : `<animate attributeName="opacity" values="${opVals.join(';')}" ${timing(2, 3.6)}/>`;
      return [
        `<circle class="ex-eq" cx="24" cy="24" r="14"/>`,
        `<circle class="ex-acc" cx="24" cy="24" r="6.5">${anim}${animOp}</circle>`,
        `<circle class="ex-head" cx="24" cy="24" r="2.6"/>`,
      ];
    },
  };

  const MUSCLE_DEFAULT = {
    peito: 'Supino reto com barra', costas: 'Remada curvada', ombros: 'Elevação lateral',
    biceps: 'Rosca direta', triceps: 'Tríceps na polia', quadriceps: 'Agachamento',
    posterior: 'Levantamento terra romeno', gluteos: 'Elevação pélvica', panturrilha: 'Panturrilha em pé',
    core: 'Abdominal supra', mobilidade: 'Mobilidade de quadril 90/90', cardio: 'Caminhada inclinada',
  };

  function resolveIcon(name, meta) {
    if (name in ICONS) return ICONS[name];
    const n = String(meta?.orig || name || '').toLowerCase();
    const eq = String(meta?.equip || '').toLowerCase();
    if (/push-?up|flexão de braç/.test(n)) return ICONS['Flexão de braço com carga'];
    if (/incline.*(fly|flye)/.test(n)) return ICONS['Crucifixo inclinado'];
    if (/pec deck|butterfly|voador/.test(n)) return ICONS['Voador peitoral'];
    if (/crossover|cable.*fly/.test(n)) return ICONS['Crossover na polia'];
    if (/fly|flye|crucifixo/.test(n)) return ICONS['Crucifixo com halteres'];
    if (/close-grip.*bench/.test(n)) return ICONS['Supino fechado'];
    if (/decline.*bench|decline.*press/.test(n)) return ICONS['Supino declinado'];
    if (/incline.*bench|incline.*press/.test(n)) return ICONS['Supino inclinado com halteres'];
    if (/bench press|chest press|supino/.test(n)) return ICONS[eq.includes('halter') || /dumbbell/.test(n) ? 'Supino reto com halteres' : 'Supino reto com barra'];
    if (/chin-?up/.test(n)) return ICONS['Barra fixa supinada'];
    if (/pull-?up|barra fixa/.test(n)) return ICONS['Barra fixa'];
    if (/straight-arm|stiff-arm/.test(n)) return ICONS['Puxada com braço reto'];
    if (/pullover|pulôver/.test(n)) return ICONS['Pulôver na polia'];
    if (/pulldown|puxada/.test(n)) return ICONS['Puxada alta'];
    if (/t-bar|cavalinho/.test(n)) return ICONS['Remada cavalinho'];
    if (/one-arm|single-arm/.test(n) && /row/.test(n)) return ICONS['Remada unilateral com halter'];
    if (/seated.*row|cable.*row/.test(n)) return ICONS['Remada baixa sentada'];
    if (/upright row|remada alta/.test(n)) return ICONS['Remada alta'];
    if (/row|remada/.test(n)) return ICONS['Remada curvada'];
    if (/hyperextension|back extension|superman|hiperextensão/.test(n)) return ICONS['Hiperextensão'];
    if (/arnold/.test(n)) return ICONS['Desenvolvimento Arnold'];
    if (/shoulder press|overhead press|military press|arnold|push press|desenvolvimento/.test(n)) return ICONS[eq.includes('halter') || /dumbbell/.test(n) ? 'Desenvolvimento com halteres' : 'Desenvolvimento com barra'];
    if (/face pull/.test(n)) return ICONS['Puxada na face'];
    if (/reverse fly|rear delt/.test(n)) return ICONS['Crucifixo inverso'];
    if (/front raise/.test(n)) return ICONS['Elevação frontal'];
    if (/lateral raise/.test(n)) return ICONS[eq.includes('cabo') || /cable/.test(n) ? 'Elevação lateral no cabo' : 'Elevação lateral'];
    if (/hammer curl|martelo/.test(n)) return ICONS['Martelo'];
    if (/preacher|scott/.test(n)) return ICONS['Rosca scott'];
    if (/incline.*curl/.test(n)) return ICONS['Rosca inclinada'];
    if (/alternate|alternating/.test(n) && /curl/.test(n)) return ICONS['Rosca alternada'];
    if (/curl|rosca/.test(n) && meta?.muscle === 'biceps') return ICONS['Rosca direta'];
    if (/dip|paralelas/.test(n)) return ICONS['Paralelas'];
    if (/skullcrusher|lying triceps|testa/.test(n)) return ICONS['Tríceps testa'];
    if (/kickback|coice/.test(n)) return ICONS['Tríceps coice'];
    if (/overhead.*tricep|french|francês/.test(n)) return ICONS['Tríceps francês'];
    if (/pushdown|triceps.*press/.test(n)) return ICONS['Tríceps na polia'];
    if (/sumo.*deadlift/.test(n)) return ICONS['Levantamento terra sumô'];
    if (/sumo.*squat/.test(n)) return ICONS['Agachamento sumô'];
    if (/front squat/.test(n)) return ICONS['Agachamento frontal'];
    if (/hack squat/.test(n)) return ICONS['Agachamento hack'];
    if (/sissy/.test(n)) return ICONS['Agachamento sissy'];
    if (/bulgarian|split squat/.test(n)) return ICONS['Afundo búlgaro'];
    if (/squat|agachamento/.test(n)) return ICONS['Agachamento'];
    if (/leg press/.test(n)) return ICONS['Leg press'];
    if (/lunge|step-up|afundo/.test(n)) return ICONS['Afundo'];
    if (/leg extension|extensora/.test(n)) return ICONS['Cadeira extensora'];
    if (/seated leg curl/.test(n)) return ICONS['Cadeira flexora'];
    if (/leg curl|flexora/.test(n)) return ICONS['Mesa flexora'];
    if (/good morning|bom dia/.test(n)) return ICONS['Bom dia'];
    if (/romanian|stiff|deadlift|terra/.test(n)) return ICONS['Levantamento terra romeno'];
    if (/hip thrust|glute bridge|bridge|ponte|pélvica/.test(n)) return ICONS['Elevação pélvica'];
    if (/abduct|abdut/.test(n)) return ICONS['Cadeira abdutora'];
    if (/seated calf/.test(n)) return ICONS['Panturrilha sentado'];
    if (/calf|panturrilha/.test(n)) return ICONS['Panturrilha em pé'];
    if (/plank|prancha/.test(n)) return ICONS['Prancha'];
    if (/leg raise|knee raise|hanging/.test(n)) return ICONS['Elevação de pernas'];
    if (/ab roller|rollout|wheel|roda/.test(n)) return ICONS['Roda abdominal'];
    if (/pallof/.test(n)) return ICONS['Pressão Pallof'];
    if (/crunch|sit-up|abdominal/.test(n)) return ICONS['Abdominal supra'];
    if (/stretch|foam|mobility|alongamento|miofascial/.test(n)) return ICONS['Alongamento de posterior'];
    if (/walk|run|jog|sprint|treadmill|bike|rowing|jump|skip|caminhada|corrida/.test(n)) return ICONS['Caminhada inclinada'];
    return ICONS[MUSCLE_DEFAULT[meta?.muscle]] || ICONS['Agachamento'];
  }

  window.ExerciseIcons = {
    has: name => name in ICONS,
    keys: () => Object.keys(ICONS),
    svg(name, cls = '', meta = null) {
      const build = resolveIcon(name, meta);
      const inner = build ? build().flat().join('') : `<circle class="ex-acc" cx="24" cy="24" r="8"/>`;
      return `<svg class="ex-svg ${cls}" viewBox="0 0 48 48" fill="none" aria-hidden="true">${inner}</svg>`;
    },
  };
})();
