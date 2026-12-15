// Six original illustrated scenes for Twinlight Conservatory. Every scene is painted
// twice from the same code: the left panel with no alterations, the right panel with a
// chosen set of difference ids applied. Decorative detail uses a seeded generator so
// both panels always match except for the designed differences.

export const PANEL_W = 640;
export const PANEL_H = 480;

function rng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL_H);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
}

function circle(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function poly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

function line(ctx, x1, y1, x2, y2, color, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function cloud(ctx, x, y, scale, color) {
  ellipse(ctx, x, y, 42 * scale, 15 * scale, color);
  ellipse(ctx, x - 26 * scale, y + 5 * scale, 28 * scale, 11 * scale, color);
  ellipse(ctx, x + 28 * scale, y + 5 * scale, 30 * scale, 12 * scale, color);
  ellipse(ctx, x + 2 * scale, y - 9 * scale, 26 * scale, 13 * scale, color);
}

function pine(ctx, x, y, h, trunk, leaves) {
  rect(ctx, x - 3, y - h * 0.16, 6, h * 0.16, trunk);
  for (let i = 0; i < 3; i++) {
    const w = h * (0.42 - i * 0.09);
    const top = y - h * (0.38 + i * 0.27);
    poly(ctx, [[x - w / 2, top + h * 0.34], [x + w / 2, top + h * 0.34], [x, top]], leaves);
  }
}

function gull(ctx, x, y, s, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x - 9 * s, y, 9 * s, Math.PI * 1.15, Math.PI * 1.95);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x + 9 * s, y, 9 * s, Math.PI * 1.05, Math.PI * 1.85);
  ctx.stroke();
}

function star(ctx, x, y, r, color) {
  poly(ctx, [
    [x, y - r], [x + r * 0.28, y - r * 0.28], [x + r, y - r * 0.2], [x + r * 0.42, y + r * 0.24],
    [x + r * 0.6, y + r], [x, y + r * 0.5], [x - r * 0.6, y + r], [x - r * 0.42, y + r * 0.24],
    [x - r, y - r * 0.2], [x - r * 0.28, y - r * 0.28],
  ], color);
}

// ---------------------------------------------------------------- Harbor Dawn
function paintHarbor(ctx, alt) {
  sky(ctx, [[0, '#2e4a7a'], [0.45, '#7fa8c9'], [0.72, '#f2c48d'], [1, '#f7d9a8']]);
  circle(ctx, 492, 118, 40, '#ffd98a');
  circle(ctx, 492, 118, 58, 'rgba(255,214,140,0.25)');
  cloud(ctx, 130, 74, 1, 'rgba(255,240,220,0.85)');
  cloud(ctx, 330, 52, 0.8, 'rgba(255,240,220,0.7)');
  cloud(ctx, 560, 196, 0.65, 'rgba(255,226,190,0.75)');
  // distant headland + village
  poly(ctx, [[0, 300], [150, 252], [300, 292], [640, 300], [640, 330], [0, 330]], '#4a6486');
  const houses = [[36, 272, '#e8b4a0'], [78, 262, '#f2d492'], [122, 276, '#a8c8b8'], [168, 266, '#e8a8b8'], [212, 278, '#b8cce0']];
  for (const [x, y, c] of houses) {
    rect(ctx, x, y, 34, 30, c);
    poly(ctx, [[x - 3, y], [x + 37, y], [x + 17, y - 15]], '#7a4a52');
    rect(ctx, x + 6, y + 8, 8, 10, '#ffe9a8');
    rect(ctx, x + 20, y + 8, 8, 10, '#5a6a86');
  }
  // sea
  const sea = ctx.createLinearGradient(0, 322, 0, 480);
  sea.addColorStop(0, '#3d7ea6');
  sea.addColorStop(1, '#1d4e6e');
  ctx.fillStyle = sea;
  ctx.fillRect(0, 322, 640, 158);
  const r = rng(41);
  for (let i = 0; i < 46; i++) {
    const x = r() * 630;
    const y = 334 + r() * 138;
    const w = 12 + r() * 30;
    line(ctx, x, y, x + w, y, `rgba(255,230,180,${0.14 + r() * 0.3})`, 2);
  }
  // sun glitter path
  for (let i = 0; i < 16; i++) {
    const y = 332 + i * 9;
    const w = 26 + i * 4;
    line(ctx, 492 - w / 2 + (r() - 0.5) * 22, y, 492 + w / 2, y, 'rgba(255,205,120,0.5)', 3);
  }
  // lighthouse rock
  poly(ctx, [[268, 352], [316, 318], [392, 322], [428, 356], [420, 386], [282, 386]], '#5d5a6e');
  poly(ctx, [[300, 338], [350, 326], [396, 340], [360, 352], [316, 350]], '#76728a');
  // lighthouse: stripes are difference 1
  const stripe = alt.has('stripe') ? '#2e8f86' : '#d84f4f';
  for (let i = 0; i < 5; i++) {
    const y = 322 - i * 34;
    const wTop = 44 - i * 3;
    const wBot = 47 - i * 3;
    poly(ctx, [[348 - wBot / 2, y], [348 + wBot / 2, y], [348 + wTop / 2, y - 34], [348 - wTop / 2, y - 34]], i % 2 ? '#f6efe2' : stripe);
  }
  rect(ctx, 322, 140, 52, 14, '#3a3f52');
  rect(ctx, 332, 112, 32, 28, '#ffe9a8');
  rect(ctx, 332, 112, 32, 28, 'rgba(255,190,80,0.35)');
  line(ctx, 348, 112, 348, 140, '#3a3f52', 3);
  poly(ctx, [[326, 112], [370, 112], [348, 88]], '#3a3f52');
  // light beam is difference 2
  if (!alt.has('beam')) {
    poly(ctx, [[364, 120], [600, 74], [600, 150]], 'rgba(255,232,160,0.30)');
  }
  // keeper cottage, door colour difference 3, chimney smoke difference 4
  rect(ctx, 392, 300, 66, 44, '#f2e4c8');
  poly(ctx, [[386, 300], [464, 300], [425, 274]], '#8a4a42');
  rect(ctx, 416, 316, 16, 28, alt.has('door') ? '#7a4a9e' : '#2e7a6e');
  rect(ctx, 398, 310, 12, 12, '#ffe9a8');
  rect(ctx, 438, 310, 12, 12, '#ffe9a8');
  rect(ctx, 440, 272, 10, 18, '#9a8a7a');
  if (!alt.has('smoke')) {
    circle(ctx, 452, 262, 7, 'rgba(255,255,255,0.8)');
    circle(ctx, 462, 248, 10, 'rgba(255,255,255,0.65)');
    circle(ctx, 476, 230, 13, 'rgba(255,255,255,0.5)');
  }
  // big sailboat, sail emblem difference 5, flag difference 6
  line(ctx, 128, 300, 128, 392, '#5a4632', 5);
  poly(ctx, [[134, 308], [134, 386], [196, 386]], '#fbf6ea');
  poly(ctx, [[122, 318], [122, 386], [76, 386]], '#f0e2c8');
  if (!alt.has('emblem')) star(ctx, 152, 352, 13, '#d84f4f');
  else circle(ctx, 152, 352, 11, '#2e8f86');
  poly(ctx, [[128, 298], [128, 314], [alt.has('flag') ? 104 : 152, 306]], alt.has('flag') ? '#2e8f86' : '#e8a13a');
  poly(ctx, [[64, 392], [204, 392], [184, 420], [86, 420]], '#8a4a42');
  rect(ctx, 64, 392, 140, 7, '#6e3a34');
  circle(ctx, 104, 406, 6, '#f6efe2');
  circle(ctx, 134, 406, 6, '#f6efe2');
  circle(ctx, 164, 406, 6, '#f6efe2');
  ellipse(ctx, 134, 430, 78, 7, 'rgba(255,255,255,0.25)');
  // small boat right, hull colour difference 7
  line(ctx, 548, 344, 548, 408, '#5a4632', 4);
  poly(ctx, [[553, 350], [553, 404], [596, 404]], '#fbf6ea');
  poly(ctx, [[543, 358], [543, 404], [514, 404]], '#e8d8b8');
  poly(ctx, [[506, 408], [604, 408], [590, 428], [520, 428]], alt.has('hull') ? '#2e6e9e' : '#c96a3a');
  ellipse(ctx, 555, 436, 54, 6, 'rgba(255,255,255,0.22)');
  // buoys, one missing is difference 8
  for (const [x, y] of [[252, 428], [470, 446]]) {
    poly(ctx, [[x - 11, y], [x + 11, y], [x + 6, y - 20], [x - 6, y - 20]], '#d84f4f');
    rect(ctx, x - 8, y - 13, 16, 5, '#f6efe2');
    ellipse(ctx, x, y + 4, 17, 4, 'rgba(255,255,255,0.3)');
  }
  if (!alt.has('buoy')) {
    poly(ctx, [[352, 452], [374, 452], [369, 432], [357, 432]], '#e8a13a');
    rect(ctx, 355, 439, 16, 5, '#f6efe2');
    ellipse(ctx, 363, 456, 17, 4, 'rgba(255,255,255,0.3)');
  }
  // gulls, one extra is difference 9
  gull(ctx, 210, 96, 1, '#33415e');
  gull(ctx, 262, 128, 0.8, '#33415e');
  gull(ctx, 96, 150, 0.9, '#41506e');
  if (alt.has('gull')) gull(ctx, 420, 70, 1.05, '#33415e');
  // foreground dock + crates, crate count difference 10
  poly(ctx, [[0, 480], [0, 448], [150, 440], [190, 480]], '#6e5138');
  for (let i = 0; i < 5; i++) line(ctx, 6 + i * 34, 446 - i * 1.5, 26 + i * 34, 480, '#5a4230', 3);
  rect(ctx, 24, 414, 34, 30, '#a8763e');
  line(ctx, 24, 414, 58, 444, '#8a5f30', 3);
  line(ctx, 58, 414, 24, 444, '#8a5f30', 3);
  if (!alt.has('crate')) {
    rect(ctx, 60, 426, 28, 24, '#bf8a4a');
    line(ctx, 60, 426, 88, 450, '#9a6e38', 3);
    line(ctx, 88, 426, 60, 450, '#9a6e38', 3);
  }
  circle(ctx, 112, 436, 12, '#c96a3a');
  circle(ctx, 112, 436, 6, '#e8a13a');
}

const HARBOR_DIFFS = [
  { id: 'stripe', x: 348, y: 238, r: 34, label: 'the lighthouse stripes changed colour' },
  { id: 'beam', x: 512, y: 112, r: 52, label: 'the lighthouse beam vanished' },
  { id: 'door', x: 424, y: 330, r: 24, label: 'the cottage door changed colour' },
  { id: 'smoke', x: 464, y: 244, r: 30, label: 'the chimney smoke is gone' },
  { id: 'emblem', x: 152, y: 352, r: 26, label: 'the sail emblem changed' },
  { id: 'flag', x: 140, y: 306, r: 26, label: 'the pennant flipped direction' },
  { id: 'hull', x: 555, y: 418, r: 34, label: 'the small boat hull changed colour' },
  { id: 'buoy', x: 363, y: 442, r: 26, label: 'a buoy is missing' },
  { id: 'gull', x: 420, y: 70, r: 30, label: 'an extra gull appeared' },
  { id: 'crate', x: 74, y: 438, r: 28, label: 'a dock crate is missing' },
];

// ---------------------------------------------------------------- Alpine Cabin
function paintCabin(ctx, alt) {
  sky(ctx, [[0, '#a8cdea'], [0.55, '#dceef8'], [1, '#f4f9fc']]);
  circle(ctx, 92, 78, 30, '#fff3c4');
  circle(ctx, 92, 78, 46, 'rgba(255,243,196,0.4)');
  cloud(ctx, 470, 66, 0.9, 'rgba(255,255,255,0.9)');
  cloud(ctx, 250, 104, 0.65, 'rgba(255,255,255,0.75)');
  // peaks, snowcap difference 1
  poly(ctx, [[-20, 300], [150, 96], [320, 300]], '#7d97b5');
  poly(ctx, [[150, 96], [196, 152], [172, 164], [150, 146], [128, 166], [104, 150]], alt.has('snowcap') ? '#7d97b5' : '#ffffff');
  poly(ctx, [[220, 300], [420, 70], [620, 300]], '#6d89ab');
  poly(ctx, [[420, 70], [478, 140], [448, 154], [420, 132], [394, 156], [364, 138]], '#ffffff');
  poly(ctx, [[470, 300], [590, 150], [680, 300]], '#87a3c0');
  // slopes
  poly(ctx, [[0, 480], [0, 318], [220, 282], [440, 306], [640, 288], [640, 480]], '#eef6fb');
  poly(ctx, [[0, 480], [0, 396], [260, 362], [640, 392], [640, 480]], '#ffffff');
  const r = rng(97);
  for (let i = 0; i < 70; i++) circle(ctx, r() * 640, 320 + r() * 150, 1.6, 'rgba(170,205,235,0.7)');
  // pine forest, one tree missing difference 2
  const trees = [[40, 356, 92], [86, 372, 116], [140, 352, 84], [520, 358, 104], [576, 376, 128], [616, 350, 88], [478, 344, 72]];
  trees.forEach(([x, y, h], i) => {
    if (alt.has('pine') && i === 1) return;
    pine(ctx, x, y, h, '#5a4632', i % 2 ? '#2e6e5e' : '#357a66');
    ellipse(ctx, x, y + 3, h * 0.24, 6, 'rgba(170,205,235,0.55)');
  });
  // cabin
  rect(ctx, 238, 322, 180, 104, '#8a5f3e');
  for (let i = 0; i < 6; i++) line(ctx, 238, 338 + i * 16, 418, 338 + i * 16, '#75502f', 3);
  poly(ctx, [[222, 326], [434, 326], [328, 258]], '#6e4630');
  poly(ctx, [[222, 326], [434, 326], [416, 312], [240, 312]], '#ffffff');
  poly(ctx, [[300, 276], [356, 276], [328, 258]], '#ffffff');
  // chimney + smoke difference 3
  rect(ctx, 382, 262, 22, 40, '#9a8a7a');
  rect(ctx, 378, 256, 30, 9, '#ffffff');
  if (!alt.has('smoke')) {
    circle(ctx, 398, 242, 8, 'rgba(255,255,255,0.9)');
    circle(ctx, 412, 224, 12, 'rgba(255,255,255,0.75)');
    circle(ctx, 430, 202, 16, 'rgba(255,255,255,0.55)');
  }
  // windows, curtain colour difference 4
  for (const x of [258, 366]) {
    rect(ctx, x, 344, 36, 36, '#5a4632');
    rect(ctx, x + 4, 348, 28, 28, '#ffd98a');
    rect(ctx, x + 4, 348, 9, 28, alt.has('curtain') && x === 258 ? '#2e8f86' : '#c94f5e');
    rect(ctx, x + 23, 348, 9, 28, '#c94f5e');
    line(ctx, x + 18, 348, x + 18, 376, '#5a4632', 3);
  }
  // door + wreath difference 5
  rect(ctx, 312, 352, 34, 74, '#5e7a4a');
  line(ctx, 329, 352, 329, 426, '#4c653c', 3);
  circle(ctx, 338, 392, 3.5, '#e8c85a');
  if (!alt.has('wreath')) {
    ctx.strokeStyle = '#2e6e4e';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(329, 368, 11, 0, Math.PI * 2);
    ctx.stroke();
    circle(ctx, 320, 360, 3, '#d84f4f');
    circle(ctx, 338, 360, 3, '#d84f4f');
    circle(ctx, 329, 379, 3, '#d84f4f');
  }
  // string lights, bulb colour difference 6
  ctx.strokeStyle = '#5a4632';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(232, 330);
  ctx.quadraticCurveTo(328, 356, 424, 330);
  ctx.stroke();
  const bulbColors = ['#e85a5a', '#f2c14e', '#4ec9a8', '#5a9ee8', '#c97ae8'];
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const x = 232 + 192 * t;
    const y = 330 + 26 * 2 * t * (1 - t) + 4;
    const c = alt.has('bulb') && i === 4 ? '#ffffff' : bulbColors[i % 5];
    circle(ctx, x, y, 5, c);
    circle(ctx, x, y, 9, 'rgba(255,230,160,0.25)');
  }
  // snowman, scarf difference 7, carrot difference 8
  ellipse(ctx, 150, 446, 46, 10, 'rgba(170,205,235,0.6)');
  circle(ctx, 150, 420, 34, '#ffffff');
  circle(ctx, 150, 372, 25, '#ffffff');
  circle(ctx, 150, 336, 18, '#ffffff');
  circle(ctx, 143, 332, 2.6, '#333a4a');
  circle(ctx, 157, 332, 2.6, '#333a4a');
  poly(ctx, [[150, 336], [150, 342], [alt.has('carrot') ? 138 : 174, 340]], '#e87a2e');
  rect(ctx, 132, 350, 36, 10, alt.has('scarf') ? '#2e8f86' : '#c94f5e');
  rect(ctx, 158, 358, 11, 26, alt.has('scarf') ? '#2e8f86' : '#c94f5e');
  circle(ctx, 150, 404, 3.4, '#333a4a');
  circle(ctx, 150, 420, 3.4, '#333a4a');
  line(ctx, 128, 374, 96, 352, '#7a5a3a', 4);
  line(ctx, 172, 374, 204, 356, '#7a5a3a', 4);
  // sled + logs, log count difference 9
  poly(ctx, [[452, 448], [540, 448], [528, 434], [464, 434]], '#b84a42');
  line(ctx, 448, 456, 546, 456, '#7a8a9a', 4);
  line(ctx, 466, 448, 462, 456, '#7a8a9a', 3);
  line(ctx, 526, 448, 530, 456, '#7a8a9a', 3);
  const logs = alt.has('logs') ? 2 : 3;
  for (let i = 0; i < logs; i++) {
    const x = 478 + i * 26;
    rect(ctx, x, 416, 22, 20, '#8a5f3e');
    circle(ctx, x + 11, 426, 8, '#d8b088');
    circle(ctx, x + 11, 426, 4, '#b8895a');
  }
  // footprints + lantern post, lantern lit difference 10
  for (let i = 0; i < 5; i++) ellipse(ctx, 330 + (i % 2 ? 12 : -12), 438 + i * 9, 7, 4, 'rgba(170,205,235,0.8)');
  rect(ctx, 596, 392, 6, 64, '#4a3a2c');
  rect(ctx, 584, 362, 30, 34, '#4a3a2c');
  rect(ctx, 589, 367, 20, 24, alt.has('lantern') ? '#8a97a8' : '#ffd98a');
  if (!alt.has('lantern')) circle(ctx, 599, 379, 22, 'rgba(255,217,138,0.35)');
  poly(ctx, [[580, 362], [618, 362], [599, 348]], '#ffffff');
}

const CABIN_DIFFS = [
  { id: 'snowcap', x: 150, y: 132, r: 38, label: 'a snowcap melted away' },
  { id: 'pine', x: 86, y: 316, r: 40, label: 'a pine tree is missing' },
  { id: 'smoke', x: 414, y: 222, r: 32, label: 'the chimney smoke is gone' },
  { id: 'curtain', x: 268, y: 362, r: 26, label: 'a curtain changed colour' },
  { id: 'wreath', x: 329, y: 368, r: 24, label: 'the door wreath vanished' },
  { id: 'bulb', x: 328, y: 348, r: 24, label: 'one string-light bulb turned white' },
  { id: 'scarf', x: 150, y: 362, r: 28, label: "the snowman's scarf changed colour" },
  { id: 'carrot', x: 162, y: 339, r: 24, label: "the snowman's nose flipped" },
  { id: 'logs', x: 530, y: 426, r: 26, label: 'a log is missing from the sled' },
  { id: 'lantern', x: 599, y: 379, r: 28, label: 'the lantern went dark' },
];

// ---------------------------------------------------------------- Market Street
function paintMarket(ctx, alt) {
  sky(ctx, [[0, '#f7c98b'], [0.5, '#f9dcb0'], [1, '#f3e3c2']]);
  circle(ctx, 566, 70, 32, '#ffdf9e');
  // buildings
  const blocks = [
    [0, 120, 130, 240, '#e0a184'], [130, 84, 120, 276, '#d98a7a'], [250, 132, 140, 228, '#e8c39a'],
    [390, 96, 118, 264, '#c98a9a'], [508, 140, 132, 220, '#a8b89a'],
  ];
  for (const [x, y, w, h, c] of blocks) {
    rect(ctx, x, y, w, h, c);
    poly(ctx, [[x - 4, y], [x + w + 4, y], [x + w / 2, y - 26]], '#8a5a4a');
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < Math.floor(w / 42); col++) {
        const wx = x + 16 + col * 42;
        const wy = y + 26 + row * 56;
        rect(ctx, wx, wy, 22, 30, '#6a5a6e');
        rect(ctx, wx + 3, wy + 3, 16, 24, '#ffe9c4');
        line(ctx, wx + 11, wy + 3, wx + 11, wy + 27, '#6a5a6e', 2);
      }
    }
  }
  // clock on tower, hands difference 1
  circle(ctx, 320, 196, 24, '#fbf3e0');
  ctx.strokeStyle = '#6a5a4a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(320, 196, 24, 0, Math.PI * 2);
  ctx.stroke();
  line(ctx, 320, 196, 320, 182, '#4a3a3a', 4);
  line(ctx, 320, 196, alt.has('clock') ? 308 : 334, alt.has('clock') ? 206 : 202, '#4a3a3a', 3);
  // bunting, flag colour difference 2
  const flagCols = ['#d84f4f', '#f2c14e', '#2e8f86', '#5a7ac9', '#c97ae8'];
  for (const [y0, sag] of [[150, 44], [196, 38]]) {
    ctx.strokeStyle = 'rgba(90,70,60,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-6, y0);
    ctx.quadraticCurveTo(320, y0 + sag * 2, 646, y0 - 12);
    ctx.stroke();
    for (let i = 0; i < 14; i++) {
      const t = (i + 0.5) / 14;
      const x = -6 + 652 * t;
      const y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + sag * 2) + t * t * (y0 - 12);
      const c = alt.has('bunting') && y0 === 150 && i === 4 ? '#ffffff' : flagCols[i % 5];
      poly(ctx, [[x - 11, y], [x + 11, y], [x, y + 24]], c);
    }
  }
  // street
  poly(ctx, [[0, 480], [0, 360], [640, 360], [640, 480]], '#c9a87e');
  const r = rng(7);
  for (let i = 0; i < 26; i++) {
    const x = r() * 620;
    const y = 372 + r() * 100;
    ellipse(ctx, x, y, 16 + r() * 18, 5, 'rgba(150,116,80,0.35)');
  }
  // left stall, awning stripes difference 3, oranges difference 4
  rect(ctx, 36, 330, 176, 92, '#8a5f3e');
  rect(ctx, 36, 330, 176, 14, '#75502f');
  for (let i = 0; i < 8; i++) {
    poly(ctx, [[28 + i * 24, 292], [52 + i * 24, 292], [56 + i * 24, 330], [24 + i * 24, 330]],
      i % 2 ? '#f6efe2' : (alt.has('awning') ? '#2e8f86' : '#d84f4f'));
  }
  line(ctx, 44, 292, 44, 422, '#6e4a2e', 5);
  line(ctx, 204, 292, 204, 422, '#6e4a2e', 5);
  const fruitCols = ['#e87a2e', '#c94f5e', '#8ac94f'];
  for (let crate = 0; crate < 3; crate++) {
    const cx = 52 + crate * 56;
    rect(ctx, cx, 352, 48, 30, '#a8763e');
    for (let i = 0; i < 6; i++) {
      if (alt.has('oranges') && crate === 0 && i >= 3) continue;
      circle(ctx, cx + 9 + (i % 3) * 15, 348 - Math.floor(i / 3) * 13, 8, fruitCols[crate]);
    }
  }
  rect(ctx, 52, 392, 48, 24, '#bf8a4a');
  rect(ctx, 108, 392, 48, 24, '#a8763e');
  // centre flower stall, sunflower difference 5
  rect(ctx, 252, 344, 140, 78, '#7a6a8a');
  for (let i = 0; i < 6; i++) {
    poly(ctx, [[246 + i * 26, 306], [272 + i * 26, 306], [276 + i * 26, 344], [242 + i * 26, 344]],
      i % 2 ? '#f6efe2' : '#7a5aa8');
  }
  line(ctx, 258, 306, 258, 422, '#5e4a6e', 5);
  line(ctx, 386, 306, 386, 422, '#5e4a6e', 5);
  const blooms = ['#e85a8a', '#f2c14e', '#c97ae8', '#e87a5a'];
  for (let pot = 0; pot < 4; pot++) {
    const px = 268 + pot * 34;
    poly(ctx, [[px, 386], [px + 24, 386], [px + 20, 412], [px + 4, 412]], '#b86a4a');
    for (let f = 0; f < 4; f++) {
      const fx = px + 4 + (f % 2) * 15;
      const fy = 372 - Math.floor(f / 2) * 14;
      line(ctx, px + 12, 388, fx, fy + 5, '#4a7a4e', 2);
      circle(ctx, fx, fy, 7, blooms[(pot + f) % 4]);
      circle(ctx, fx, fy, 3, '#fff3c4');
    }
  }
  if (!alt.has('sunflower')) {
    line(ctx, 322, 344, 322, 300, '#4a7a4e', 4);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      ellipse(ctx, 322 + Math.cos(a) * 14, 288 + Math.sin(a) * 14, 8, 5, '#f2c14e');
    }
    circle(ctx, 322, 288, 11, '#7a5230');
  }
  // right stall, hanging lanterns difference 6, bread difference 7
  rect(ctx, 432, 330, 176, 92, '#6e7a5a');
  for (let i = 0; i < 8; i++) {
    poly(ctx, [[424 + i * 24, 292], [448 + i * 24, 292], [452 + i * 24, 330], [420 + i * 24, 330]],
      i % 2 ? '#f6efe2' : '#e8a13a');
  }
  line(ctx, 440, 292, 440, 422, '#55603f', 5);
  line(ctx, 600, 292, 600, 422, '#55603f', 5);
  const lanternCount = alt.has('lanterns') ? 2 : 3;
  for (let i = 0; i < lanternCount; i++) {
    const x = 472 + i * 48;
    line(ctx, x, 330, x, 346, '#5a4632', 2);
    ellipse(ctx, x, 360, 13, 16, ['#d84f4f', '#f2c14e', '#2e8f86'][i]);
    line(ctx, x - 13, 360, x + 13, 360, 'rgba(90,60,40,0.5)', 2);
  }
  for (let i = 0; i < 4; i++) {
    if (alt.has('bread') && i === 3) continue;
    ellipse(ctx, 462 + i * 40, 402, 17, 10, '#d8a860');
    line(ctx, 454 + i * 40, 398, 462 + i * 40, 404, '#b8893e', 2);
    line(ctx, 464 + i * 40, 398, 472 + i * 40, 404, '#b8893e', 2);
  }
  // cat on crates, tail difference 8; bicycle wheel difference 9; sign difference 10
  rect(ctx, 214, 424, 40, 34, '#a8763e');
  ellipse(ctx, 234, 416, 20, 12, '#4a4a5e');
  circle(ctx, 252, 406, 10, '#4a4a5e');
  poly(ctx, [[245, 400], [247, 390], [252, 398]], '#4a4a5e');
  poly(ctx, [[253, 398], [258, 390], [260, 400]], '#4a4a5e');
  circle(ctx, 255, 405, 2, '#a8e8a8');
  ctx.strokeStyle = '#4a4a5e';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (alt.has('tail')) {
    ctx.moveTo(216, 418);
    ctx.quadraticCurveTo(196, 428, 192, 446);
  } else {
    ctx.moveTo(216, 414);
    ctx.quadraticCurveTo(196, 400, 198, 378);
  }
  ctx.stroke();
  ctx.strokeStyle = '#5a5a6e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(556, 452, 20, 0, Math.PI * 2);
  ctx.stroke();
  if (!alt.has('wheel')) {
    ctx.beginPath();
    ctx.arc(612, 452, 20, 0, Math.PI * 2);
    ctx.stroke();
    line(ctx, 556, 452, 584, 420, '#b84a42', 4);
    line(ctx, 612, 452, 584, 420, '#b84a42', 4);
    line(ctx, 584, 420, 578, 452, '#b84a42', 4);
    line(ctx, 574, 414, 592, 414, '#4a3a3a', 4);
  }
  rect(ctx, 96, 236, 74, 34, '#5e4a6e');
  rect(ctx, 100, 240, 66, 26, '#f6efe2');
  ctx.fillStyle = '#5e4a6e';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(alt.has('sign') ? 'CAFE' : 'BAKERY', 133, 259);
  line(ctx, 110, 236, 110, 222, '#5a4632', 3);
  line(ctx, 156, 236, 156, 222, '#5a4632', 3);
}

const MARKET_DIFFS = [
  { id: 'clock', x: 326, y: 196, r: 30, label: 'the clock hands moved' },
  { id: 'bunting', x: 203, y: 196, r: 28, label: 'one bunting flag turned white' },
  { id: 'awning', x: 124, y: 310, r: 40, label: 'the left awning changed colour' },
  { id: 'oranges', x: 76, y: 342, r: 28, label: 'half the oranges vanished' },
  { id: 'sunflower', x: 322, y: 288, r: 30, label: 'the sunflower is missing' },
  { id: 'lanterns', x: 568, y: 360, r: 28, label: 'a hanging lantern is missing' },
  { id: 'bread', x: 582, y: 402, r: 28, label: 'a loaf of bread vanished' },
  { id: 'tail', x: 202, y: 402, r: 30, label: "the cat's tail drooped" },
  { id: 'wheel', x: 600, y: 440, r: 36, label: 'the bicycle lost a wheel' },
  { id: 'sign', x: 133, y: 253, r: 34, label: 'the shop sign changed its word' },
];

// ---------------------------------------------------------------- Observatory Garden
function paintObservatory(ctx, alt) {
  sky(ctx, [[0, '#141c3a'], [0.55, '#26355e'], [1, '#3a4a78']]);
  const r = rng(1234);
  for (let i = 0; i < 130; i++) {
    const x = r() * 640;
    const y = r() * 300;
    circle(ctx, x, y, r() * 1.7 + 0.5, `rgba(255,255,255,${0.35 + r() * 0.65})`);
  }
  // moon, crater difference 1
  circle(ctx, 540, 84, 36, '#f6eed2');
  circle(ctx, 540, 84, 52, 'rgba(246,238,210,0.18)');
  circle(ctx, 526, 72, 7, '#ddd2ae');
  if (!alt.has('crater')) circle(ctx, 554, 96, 9, '#ddd2ae');
  circle(ctx, 548, 66, 5, '#e6dcbc');
  // shooting star difference 2
  if (!alt.has('shooting')) {
    line(ctx, 120, 60, 196, 104, 'rgba(255,255,255,0.85)', 3);
    line(ctx, 132, 66, 196, 104, 'rgba(180,205,255,0.5)', 6);
    circle(ctx, 198, 105, 4, '#ffffff');
  }
  // constellation, one star missing difference 3
  const cons = [[300, 70], [340, 96], [386, 84], [424, 118], [466, 104]];
  for (let i = 0; i < cons.length - 1; i++) line(ctx, cons[i][0], cons[i][1], cons[i + 1][0], cons[i + 1][1], 'rgba(170,200,255,0.45)', 2);
  cons.forEach(([x, y], i) => {
    if (alt.has('constellation') && i === 2) return;
    star(ctx, x, y, 8, '#ffe9a8');
  });
  // hills + garden
  poly(ctx, [[0, 480], [0, 340], [200, 306], [440, 330], [640, 312], [640, 480]], '#22354a');
  poly(ctx, [[0, 480], [0, 402], [300, 376], [640, 400], [640, 480]], '#2c4a3e');
  // observatory building
  rect(ctx, 196, 296, 220, 118, '#8a8fa8');
  for (let i = 0; i < 5; i++) line(ctx, 196, 320 + i * 22, 416, 320 + i * 22, '#767c96', 3);
  // dome, slit difference 4
  ctx.fillStyle = '#c9cede';
  ctx.beginPath();
  ctx.arc(306, 296, 104, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = '#9aa2bc';
  ctx.lineWidth = 3;
  for (const dx of [-70, -35, 0, 35, 70]) {
    ctx.beginPath();
    ctx.arc(306, 296, 104, Math.PI * (0.5 + dx / 260), Math.PI * (0.5 + dx / 260) + 0.01);
    ctx.stroke();
    line(ctx, 306 + dx, 296, 306 + dx * 0.35, 202, 'rgba(154,162,188,0.6)', 2);
  }
  if (!alt.has('slit')) {
    poly(ctx, [[292, 296], [330, 296], [322, 196], [300, 196]], '#2a3352');
  }
  // telescope through slit, angle difference 5
  ctx.save();
  ctx.translate(312, 252);
  ctx.rotate(alt.has('telescope') ? -0.18 : -0.62);
  rect(ctx, -6, -66, 24, 78, '#c9a24e');
  rect(ctx, -9, -74, 30, 14, '#8a6a2e');
  rect(ctx, -2, 8, 14, 16, '#8a6a2e');
  ctx.restore();
  // door + windows, window lit difference 6
  poly(ctx, [[290, 414], [290, 356], [306, 342], [322, 356], [322, 414]], '#4a3a5e');
  circle(ctx, 314, 388, 3.5, '#e8c85a');
  for (const [x, i] of [[222, 0], [362, 1]]) {
    rect(ctx, x, 332, 30, 40, '#4a4a62');
    rect(ctx, x + 4, 336, 22, 32, alt.has('window') && i === 1 ? '#3a4462' : '#ffd98a');
    line(ctx, x + 15, 336, x + 15, 368, '#4a4a62', 3);
  }
  // path + stepping stones, one missing difference 7
  poly(ctx, [[292, 480], [306, 414], [322, 414], [352, 480]], '#9a8a72');
  const stones = [[312, 436], [322, 458], [300, 468]];
  stones.forEach(([x, y], i) => {
    if (alt.has('stone') && i === 1) return;
    ellipse(ctx, x, y, 15, 6, '#b8a888');
  });
  // flower beds, tulip colour difference 8
  const tulips = ['#e85a8a', '#f2c14e', '#c97ae8', '#e87a5a'];
  for (let i = 0; i < 14; i++) {
    const x = 36 + i * 13 + (i % 3) * 4;
    const y = 442 + (i % 2) * 18;
    line(ctx, x, y + 14, x, y, '#3e7a52', 2.5);
    const c = alt.has('tulip') && i === 6 ? '#ffffff' : tulips[i % 4];
    poly(ctx, [[x - 6, y - 12], [x - 2, y - 4], [x, y - 13], [x + 2, y - 4], [x + 6, y - 12], [x + 5, y + 2], [x - 5, y + 2]], c);
  }
  for (let i = 0; i < 12; i++) {
    const x = 452 + i * 15;
    const y = 448 + (i % 2) * 16;
    line(ctx, x, y + 14, x, y, '#3e7a52', 2.5);
    circle(ctx, x, y - 5, 6.5, tulips[(i + 1) % 4]);
    circle(ctx, x, y - 5, 2.6, '#fff3c4');
  }
  // owl on branch, eyes difference 9
  line(ctx, 60, 300, 170, 282, '#4a3a2c', 8);
  pine(ctx, 52, 392, 150, '#3a2e22', '#1e3a34');
  ellipse(ctx, 128, 258, 17, 22, '#8a6a4e');
  circle(ctx, 128, 240, 14, '#9a7a58');
  poly(ctx, [[117, 232], [120, 220], [126, 230]], '#8a6a4e');
  poly(ctx, [[139, 232], [136, 220], [130, 230]], '#8a6a4e');
  circle(ctx, 122, 240, 6, '#f6eed2');
  circle(ctx, 134, 240, 6, '#f6eed2');
  if (alt.has('owl')) {
    line(ctx, 118, 240, 126, 240, '#333a4a', 2.5);
    line(ctx, 130, 240, 138, 240, '#333a4a', 2.5);
  } else {
    circle(ctx, 122, 240, 3, '#22283a');
    circle(ctx, 134, 240, 3, '#22283a');
  }
  poly(ctx, [[124, 246], [132, 246], [128, 252]], '#e8a13a');
  ellipse(ctx, 128, 264, 10, 13, '#c9b088');
  // fireflies, count difference 10
  const flies = [[210, 428], [262, 452], [428, 430], [486, 408], [160, 396], [540, 436], [380, 458]];
  flies.forEach(([x, y], i) => {
    if (alt.has('fireflies') && i >= 4) return;
    circle(ctx, x, y, 3, '#ffe98a');
    circle(ctx, x, y, 8, 'rgba(255,233,138,0.3)');
  });
  // fence
  for (let i = 0; i < 6; i++) {
    rect(ctx, 448 + i * 32, 372, 7, 34, '#6e5a44');
    poly(ctx, [[448 + i * 32, 372], [455 + i * 32, 372], [451.5 + i * 32, 364]], '#6e5a44');
  }
  line(ctx, 444, 384, 616, 384, '#6e5a44', 4);
  line(ctx, 444, 398, 616, 398, '#6e5a44', 4);
}

const OBSERVATORY_DIFFS = [
  { id: 'crater', x: 554, y: 96, r: 28, label: 'a moon crater vanished' },
  { id: 'shooting', x: 160, y: 82, r: 42, label: 'the shooting star is gone' },
  { id: 'constellation', x: 386, y: 84, r: 28, label: 'a constellation star is missing' },
  { id: 'slit', x: 311, y: 250, r: 38, label: 'the dome slit closed' },
  { id: 'telescope', x: 336, y: 214, r: 36, label: 'the telescope tilted down' },
  { id: 'window', x: 377, y: 352, r: 28, label: 'a window went dark' },
  { id: 'stone', x: 322, y: 458, r: 26, label: 'a stepping stone is missing' },
  { id: 'tulip', x: 118, y: 436, r: 26, label: 'one tulip turned white' },
  { id: 'owl', x: 128, y: 240, r: 26, label: 'the owl closed its eyes' },
  { id: 'fireflies', x: 514, y: 424, r: 36, label: 'three fireflies went out' },
];

// ---------------------------------------------------------------- Library Cat
function paintLibrary(ctx, alt) {
  sky(ctx, [[0, '#5e4a3a'], [1, '#7a5f47']]);
  rect(ctx, 0, 404, 640, 76, '#6e4a30');
  for (let i = 0; i < 8; i++) line(ctx, i * 84, 404, i * 84 - 30, 480, '#5e3f28', 3);
  // rug, pattern difference 1
  ellipse(ctx, 320, 446, 210, 30, '#8a3f4e');
  ellipse(ctx, 320, 446, 178, 23, '#a34a5a');
  if (!alt.has('rug')) {
    for (let i = 0; i < 7; i++) {
      const x = 196 + i * 42;
      poly(ctx, [[x, 434], [x + 12, 446], [x, 458], [x - 12, 446]], '#e8c85a');
    }
  }
  // bookshelves both sides
  const bookCols = ['#b84a42', '#2e7a6e', '#c9a24e', '#5a6ea8', '#8a5aa8', '#d87a4a', '#4a8a5e'];
  const r = rng(55);
  function shelf(x, w) {
    rect(ctx, x, 56, w, 348, '#4e3826');
    for (let row = 0; row < 4; row++) {
      const y = 76 + row * 84;
      rect(ctx, x + 8, y + 62, w - 16, 8, '#6e4f33');
      let bx = x + 14;
      while (bx < x + w - 26) {
        const bw = 13 + r() * 10;
        const bh = 44 + r() * 16;
        rect(ctx, bx, y + 62 - bh, bw, bh, bookCols[Math.floor(r() * bookCols.length)]);
        rect(ctx, bx + 2, y + 66 - bh, bw - 4, 4, 'rgba(246,239,226,0.55)');
        bx += bw + 3;
      }
    }
  }
  shelf(24, 168);
  shelf(448, 168);
  // one book leaning difference 2 (drawn over right shelf, row 2)
  ctx.save();
  ctx.translate(520, 292);
  ctx.rotate(alt.has('book') ? 0 : -0.32);
  rect(ctx, -9, -56, 18, 56, '#d84f6e');
  rect(ctx, -9, -50, 18, 5, '#f6efe2');
  ctx.restore();
  // arched window centre, moon difference 3, curtain difference 4
  poly(ctx, [[252, 330], [252, 150], [320, 84], [388, 150], [388, 330]], '#2a3352');
  const wr = rng(9);
  for (let i = 0; i < 40; i++) circle(ctx, 262 + wr() * 116, 110 + wr() * 200, 1.4, 'rgba(255,255,255,0.8)');
  if (!alt.has('moon')) {
    circle(ctx, 352, 150, 17, '#f6eed2');
    circle(ctx, 344, 144, 14, '#2a3352');
  }
  line(ctx, 320, 92, 320, 330, '#4e3826', 7);
  line(ctx, 252, 212, 388, 212, '#4e3826', 7);
  ctx.strokeStyle = '#4e3826';
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(252, 330);
  ctx.lineTo(252, 150);
  ctx.quadraticCurveTo(320, 76, 388, 150);
  ctx.lineTo(388, 330);
  ctx.stroke();
  poly(ctx, [[252, 330], [252, 130], [286, 104], [282, 330]], alt.has('curtain') ? '#2e7a6e' : '#8a3f4e');
  poly(ctx, [[388, 330], [388, 130], [354, 104], [358, 330]], '#8a3f4e');
  rect(ctx, 244, 330, 152, 12, '#6e4f33');
  // plant on sill, flower difference 5
  poly(ctx, [[300, 330], [340, 330], [334, 306], [306, 306]], '#b86a4a');
  for (let i = 0; i < 7; i++) {
    const a = -Math.PI / 2 + (i - 3) * 0.42;
    ellipse(ctx, 320 + Math.cos(a) * 24, 300 + Math.sin(a) * 22, 13, 6, i % 2 ? '#3e7a52' : '#4a8a5e');
  }
  if (!alt.has('flower')) {
    circle(ctx, 320, 272, 8, '#e85a8a');
    circle(ctx, 320, 272, 3.4, '#fff3c4');
  }
  // armchair + cat, cat colour difference 6, cushion difference 7
  rect(ctx, 238, 330, 128, 76, '#7a4a5e');
  rect(ctx, 226, 356, 30, 62, '#8a5468');
  rect(ctx, 348, 356, 30, 62, '#8a5468');
  rect(ctx, 250, 342, 104, 48, '#8a5468');
  if (!alt.has('cushion')) rect(ctx, 262, 352, 34, 34, '#e8c85a');
  const cat = alt.has('cat') ? '#e8e2d4' : '#3a3a46';
  ellipse(ctx, 322, 398, 34, 17, cat);
  circle(ctx, 352, 388, 15, cat);
  poly(ctx, [[342, 380], [344, 366], [351, 377]], cat);
  poly(ctx, [[354, 377], [361, 366], [363, 380]], cat);
  line(ctx, 346, 388, 351, 388, alt.has('cat') ? '#8a7a6a' : '#a8e8a8', 2.5);
  line(ctx, 356, 388, 361, 388, alt.has('cat') ? '#8a7a6a' : '#a8e8a8', 2.5);
  ctx.strokeStyle = cat;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(292, 402);
  ctx.quadraticCurveTo(268, 410, 262, 392);
  ctx.stroke();
  // floor lamp, shade difference 8
  line(ctx, 140, 300, 140, 428, '#3a3a46', 6);
  ellipse(ctx, 140, 432, 26, 7, '#3a3a46');
  poly(ctx, [[112, 300], [168, 300], [154, 252], [126, 252]], alt.has('lamp') ? '#7ab8c9' : '#f2c14e');
  circle(ctx, 140, 292, 30, 'rgba(255,217,138,0.28)');
  // globe, continent difference 9
  line(ctx, 508, 392, 508, 428, '#6e4f33', 7);
  ellipse(ctx, 508, 432, 30, 7, '#6e4f33');
  circle(ctx, 508, 356, 36, '#7ab8d8');
  ellipse(ctx, 492, 344, 15, 10, '#7ab87a');
  if (!alt.has('globe')) ellipse(ctx, 524, 368, 13, 9, '#8ac98a');
  ellipse(ctx, 500, 374, 10, 7, '#7ab87a');
  ctx.strokeStyle = '#c9a24e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(508, 356, 40, Math.PI * 0.9, Math.PI * 1.75);
  ctx.stroke();
  // wall clock, pendulum difference 10
  rect(ctx, 292, 34, 56, 92, '#4e3826');
  circle(ctx, 320, 62, 21, '#fbf3e0');
  line(ctx, 320, 62, 320, 50, '#4a3a3a', 3.5);
  line(ctx, 320, 62, 331, 68, '#4a3a3a', 3);
  line(ctx, 320, 86, alt.has('pendulum') ? 306 : 334, 112, '#c9a24e', 3);
  circle(ctx, alt.has('pendulum') ? 304 : 336, 116, 7, '#c9a24e');
  // stacked books on floor
  rect(ctx, 428, 420, 52, 13, '#2e7a6e');
  rect(ctx, 434, 407, 42, 13, '#b84a42');
  rect(ctx, 440, 394, 32, 13, '#c9a24e');
  // teacup on side table
  rect(ctx, 404, 386, 44, 8, '#6e4f33');
  line(ctx, 426, 394, 426, 428, '#6e4f33', 6);
  poly(ctx, [[414, 372], [438, 372], [434, 386], [418, 386]], '#f6efe2');
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(422, 364);
  ctx.quadraticCurveTo(418, 354, 424, 346);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(432, 364);
  ctx.quadraticCurveTo(428, 354, 434, 346);
  ctx.stroke();
}

const LIBRARY_DIFFS = [
  { id: 'rug', x: 320, y: 446, r: 44, label: 'the rug pattern vanished' },
  { id: 'book', x: 520, y: 262, r: 32, label: 'the leaning book stood upright' },
  { id: 'moon', x: 352, y: 150, r: 28, label: 'the crescent moon is gone' },
  { id: 'curtain', x: 268, y: 220, r: 38, label: 'a curtain changed colour' },
  { id: 'flower', x: 320, y: 272, r: 24, label: "the plant's flower vanished" },
  { id: 'cat', x: 330, y: 392, r: 38, label: 'the cat changed colour' },
  { id: 'cushion', x: 279, y: 369, r: 28, label: 'the cushion is missing' },
  { id: 'lamp', x: 140, y: 276, r: 34, label: 'the lampshade changed colour' },
  { id: 'globe', x: 524, y: 368, r: 26, label: 'a continent vanished from the globe' },
  { id: 'pendulum', x: 328, y: 104, r: 30, label: 'the pendulum swung the other way' },
];

// ---------------------------------------------------------------- Desert Train
function paintDesert(ctx, alt) {
  sky(ctx, [[0, '#f9b87a'], [0.5, '#fbd9a0'], [1, '#f7e8c4']]);
  circle(ctx, 110, 92, 38, '#ffdf9e');
  circle(ctx, 110, 92, 58, 'rgba(255,223,158,0.35)');
  cloud(ctx, 400, 70, 0.9, 'rgba(255,244,220,0.85)');
  cloud(ctx, 580, 128, 0.65, 'rgba(255,244,220,0.7)');
  // mesas, stripe difference 1
  poly(ctx, [[-10, 320], [30, 190], [190, 190], [230, 320]], '#c97a52');
  rect(ctx, 30, 190, 160, 16, '#d88a5e');
  rect(ctx, 22, 238, 178, 14, alt.has('mesa') ? '#c97a52' : '#a85f3e');
  poly(ctx, [[400, 320], [440, 160], [590, 160], [640, 320]], '#bd6f4a');
  rect(ctx, 440, 160, 150, 16, '#cd8058');
  rect(ctx, 432, 222, 176, 14, '#9c5838');
  poly(ctx, [[240, 320], [290, 238], [400, 238], [440, 320]], '#d18a5e');
  // sand
  poly(ctx, [[0, 480], [0, 320], [640, 320], [640, 480]], '#eec98e');
  poly(ctx, [[0, 480], [0, 404], [300, 378], [640, 404], [640, 480]], '#f4d9a4');
  const r = rng(31);
  for (let i = 0; i < 34; i++) {
    const x = r() * 620;
    const y = 336 + r() * 130;
    line(ctx, x, y, x + 18 + r() * 26, y, 'rgba(190,140,80,0.4)', 2.5);
  }
  // balloon, stripe difference 2
  const bx = 512;
  const by = 96;
  for (let i = 2; i >= 0; i--) {
    ctx.fillStyle = i % 2 ? '#f6efe2' : (alt.has('balloon') ? '#2e8f86' : '#d84f4f');
    ctx.beginPath();
    ctx.ellipse(bx, by, 14 + i * 13, 46, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  poly(ctx, [[bx - 16, by + 40], [bx + 16, by + 40], [bx + 10, by + 58], [bx - 10, by + 58]], '#8a5f3e');
  line(ctx, bx - 24, by + 30, bx - 12, by + 58, '#6e4a2e', 2);
  line(ctx, bx + 24, by + 30, bx + 12, by + 58, '#6e4a2e', 2);
  rect(ctx, bx - 13, by + 58, 26, 18, '#a8763e');
  // tracks
  line(ctx, 0, 414, 640, 414, '#8a8a96', 5);
  line(ctx, 0, 430, 640, 430, '#8a8a96', 5);
  for (let i = 0; i < 16; i++) rect(ctx, 8 + i * 42, 410, 12, 26, '#8a6844');
  // locomotive, number difference 3, steam difference 4
  rect(ctx, 92, 330, 196, 62, '#3e6e5e');
  rect(ctx, 92, 330, 196, 14, '#2e5648');
  rect(ctx, 232, 282, 64, 110, '#356355');
  rect(ctx, 224, 272, 80, 16, '#2e5648');
  rect(ctx, 244, 296, 40, 36, '#cfe8f2');
  line(ctx, 264, 296, 264, 332, '#356355', 4);
  rect(ctx, 108, 288, 26, 46, '#3a3a46');
  rect(ctx, 100, 278, 42, 14, '#3a3a46');
  if (!alt.has('steam')) {
    circle(ctx, 124, 262, 13, 'rgba(255,255,255,0.9)');
    circle(ctx, 104, 238, 18, 'rgba(255,255,255,0.75)');
    circle(ctx, 78, 210, 24, 'rgba(255,255,255,0.55)');
  }
  circle(ctx, 176, 316, 17, '#c9a24e');
  ctx.fillStyle = '#3a3a46';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(alt.has('number') ? '9' : '7', 176, 323);
  poly(ctx, [[92, 392], [52, 422], [92, 422]], '#b84a42');
  circle(ctx, 128, 404, 21, '#33333e');
  circle(ctx, 128, 404, 8, '#c9a24e');
  circle(ctx, 196, 404, 21, '#33333e');
  circle(ctx, 196, 404, 8, '#c9a24e');
  circle(ctx, 262, 404, 21, '#33333e');
  circle(ctx, 262, 404, 8, '#c9a24e');
  line(ctx, 128, 404, 262, 404, '#c9a24e', 5);
  // passenger car, window shade difference 5, roof luggage difference 6
  rect(ctx, 308, 308, 196, 84, '#b85a4a');
  rect(ctx, 300, 292, 212, 18, '#8a4438');
  for (let i = 0; i < 4; i++) {
    const x = 324 + i * 46;
    rect(ctx, x, 326, 34, 40, '#6e3a30');
    rect(ctx, x + 4, 330, 26, 32, '#ffe9c4');
    if (alt.has('shade') && i === 2) rect(ctx, x + 4, 330, 26, 18, '#7a8a9a');
    circle(ctx, x + 17, 352, 7, '#8a5f4a');
    ellipse(ctx, x + 17, 364, 10, 6, ['#5a6ea8', '#2e7a6e', '#c9a24e', '#8a5aa8'][i]);
  }
  if (!alt.has('luggage')) {
    rect(ctx, 356, 264, 44, 28, '#8a5f3e');
    line(ctx, 356, 278, 400, 278, '#6e4a2e', 3);
    rect(ctx, 408, 270, 34, 22, '#5a6ea8');
  }
  circle(ctx, 348, 404, 19, '#33333e');
  circle(ctx, 348, 404, 7, '#c9a24e');
  circle(ctx, 464, 404, 19, '#33333e');
  circle(ctx, 464, 404, 7, '#c9a24e');
  // cacti, flower difference 7, arm difference 8
  function cactus(x, y, h, armUp) {
    ctx.fillStyle = '#3e8a5e';
    ctx.beginPath();
    ctx.ellipse(x, y - h / 2, 13, h / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3e8a5e';
    ctx.lineWidth = 15;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 10, y - h * 0.55);
    ctx.quadraticCurveTo(x - 34, y - h * 0.55, x - 34, y - h * (armUp ? 0.82 : 0.4));
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x + 10, y - h * 0.42);
    ctx.quadraticCurveTo(x + 32, y - h * 0.42, x + 32, y - h * 0.68);
    ctx.stroke();
    line(ctx, x, y - h + 8, x, y - 8, 'rgba(30,90,55,0.6)', 3);
  }
  cactus(52, 386, 104, !alt.has('arm'));
  cactus(584, 398, 128, true);
  if (!alt.has('cactusflower')) {
    circle(ctx, 584, 264, 9, '#e85a8a');
    circle(ctx, 584, 264, 4, '#fff3c4');
  }
  cactus(150, 470, 62, true);
  // signpost, arrow difference 9
  rect(ctx, 540, 430, 8, 44, '#8a6844');
  poly(ctx, alt.has('signpost')
    ? [[500, 428], [548, 428], [548, 444], [500, 444], [488, 436]]
    : [[540, 428], [588, 428], [600, 436], [588, 444], [540, 444]], '#a8763e');
  ctx.fillStyle = '#5e4028';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.fillText('OASIS', alt.has('signpost') ? 522 : 566, 440);
  // vulture difference 10
  if (!alt.has('vulture')) {
    ctx.strokeStyle = '#4a3a3a';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(268, 108);
    ctx.quadraticCurveTo(292, 92, 314, 106);
    ctx.quadraticCurveTo(336, 92, 360, 108);
    ctx.stroke();
    ellipse(ctx, 314, 108, 10, 5, '#4a3a3a');
  }
  // bones + tumbleweed
  ellipse(ctx, 250, 458, 20, 9, '#f6efe2');
  circle(ctx, 232, 452, 7, '#f6efe2');
  circle(ctx, 268, 452, 7, '#f6efe2');
  ctx.strokeStyle = '#b89a5e';
  ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.arc(440, 458, 8 + i * 2.4, i * 0.9, i * 0.9 + 4.2);
    ctx.stroke();
  }
}

const DESERT_DIFFS = [
  { id: 'mesa', x: 178, y: 245, r: 34, label: 'a mesa stripe vanished' },
  { id: 'balloon', x: 512, y: 96, r: 44, label: 'the balloon stripes changed colour' },
  { id: 'number', x: 176, y: 316, r: 26, label: "the locomotive's number changed" },
  { id: 'steam', x: 100, y: 238, r: 42, label: 'the steam cloud is gone' },
  { id: 'shade', x: 433, y: 340, r: 28, label: 'a carriage blind was pulled down' },
  { id: 'luggage', x: 398, y: 278, r: 38, label: 'the roof luggage vanished' },
  { id: 'cactusflower', x: 584, y: 264, r: 26, label: "the cactus flower is missing" },
  { id: 'arm', x: 24, y: 320, r: 34, label: "a cactus arm drooped" },
  { id: 'signpost', x: 566, y: 436, r: 36, label: 'the signpost flipped direction' },
  { id: 'vulture', x: 314, y: 104, r: 42, label: 'the vulture flew away' },
];

export const SCENES = [
  { id: 'harbor', name: 'Harbor Dawn', sub: 'Lighthouse, sails and first light', paint: paintHarbor, diffs: HARBOR_DIFFS },
  { id: 'cabin', name: 'Alpine Cabin', sub: 'Snow, lamplight and a snowman', paint: paintCabin, diffs: CABIN_DIFFS },
  { id: 'market', name: 'Market Street', sub: 'Stalls, bunting and one smug cat', paint: paintMarket, diffs: MARKET_DIFFS },
  { id: 'observatory', name: 'Observatory Garden', sub: 'Moonlight, tulips and an owl', paint: paintObservatory, diffs: OBSERVATORY_DIFFS },
  { id: 'library', name: 'The Library Cat', sub: 'Books, a globe and a sleeping cat', paint: paintLibrary, diffs: LIBRARY_DIFFS },
  { id: 'desert', name: 'Desert Express', sub: 'Mesas, steam and a balloon', paint: paintDesert, diffs: DESERT_DIFFS },
];
