// 所有圖都在這裡畫：斯巴達（馬爾濟斯）、牠的朋友、物品、配件和背景。每個函式回傳 SVG 字串。
const INK = '#43203a', W = '#fffdf9', S1 = '#ecdcc8', S2 = '#dcc8b2', EYE = '#1f1519', PINK = '#ff9fb0';
const COLORS = {
  rojo: ['#e8404a', '#b3243a'], amarillo: ['#ffc92e', '#e09a10'], azul: ['#3d86ea', '#2259b4'],
  verde: ['#38b06c', '#1f7f4b'], rosa: ['#ff8dbb', '#e05c93'], marron: ['#a9683f', '#7f4827'],
  negro: ['#4a4358', '#322c40'], blanco: ['#ffffff', '#dcd8ee'],
};
const mir = s => s + `<g transform="scale(-1,1)">${s}</g>`;
const at = (x, y, s, k = 1, extra = '') => `<g transform="translate(${x} ${y}) scale(${k})" ${extra}>${s}</g>`;
const line = (d, c = S2, w = 2.4) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fill = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`;
const oval = (x, y, rx, ry, c, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${e}/>`;
const box = (x, y, w, h, c, r = 0, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${e}/>`;

/* ---------- 配件：原點就是佩戴的位置 ---------- */
const ACC = {
  lazo: ([c, d]) => fill('M0,0 C-10,-20 -34,-24 -36,-10 C-38,6 -34,18 -26,17 C-16,16 -6,8 0,0Z M0,0 C10,-20 34,-24 36,-10 C38,6 34,18 26,17 C16,16 6,8 0,0Z', c)
    + fill('M0,2 C-10,0 -22,2 -34,8 C-32,15 -30,18 -26,17 C-16,16 -6,8 0,2Z M0,2 C10,0 22,2 34,8 C32,15 30,18 26,17 C16,16 6,8 0,2Z', d) + oval(0, 0, 8, 9, c) + oval(0, 3, 6, 5, d),
  sombrero: ([c, d]) => oval(0, 4, 66, 13, d) + oval(0, 0, 66, 12, c) + fill('M-34,0 C-34,-30 -30,-42 -18,-43 C-8,-44 -6,-38 0,-38 C6,-38 8,-44 18,-43 C30,-42 34,-30 34,0 C20,8 -20,8 -34,0Z', c)
    + fill('M8,5 C22,4 30,2 34,0 C34,-30 30,-42 18,-43 C26,-30 22,-10 8,5Z', d, 'opacity=".55"') + fill('M-35,-4 C-18,5 18,5 35,-4 L35,-14 C18,-5 -18,-5 -35,-14Z', '#fff6df'),
  flor: ([c, d]) => [0, 72, 144, 216, 288].map(a => `<g transform="rotate(${a})">${oval(0, -12, 9.5, 11, c)}${line('M0,-5 V-13', d, 2)}</g>`).join('') + oval(0, 0, 7, 7, c === COLORS.amarillo[0] ? '#f2793a' : '#ffd24d'),
  bufanda: ([c, d]) => fill('M14,8 C24,20 26,44 22,60 L2,58 C6,40 4,24 -2,10Z', d) + line('M5,50 L22,52 M4,57 v7 M12,58 v7 M20,59 v7', c, 3.4)
    + fill('M-46,-12 C-24,4 24,4 46,-12 C52,-4 52,6 46,12 C22,28 -22,28 -46,12 C-52,6 -52,-4 -46,-12Z', c) + line('M-38,8 C-18,19 14,20 36,10', d, 3.4),
};
const acc = (k, col) => ACC[k](COLORS[col]);

/* ---------- 斯巴達：圓圓的大頭、頭頂亂翹的毛、又大又亮的黑眼睛、蓬蓬的奶油色垂耳和胸毛 ---------- */
const GREY = '#c9beb8', STAIN = '#dcae80', PAD = '#47404c', TONGUE = '#f2707f', FUR = 'url(#fur)', EARF = 'url(#earf)', SKIN = '#f9d5cf';
// 一圈毛尖往下垂的蓬毛。n：毛束數量、amp：毛尖多長
function fluff(cx, cy, rx, ry, n, amp, c, seed = 1, rot = 0) {
  let s = seed * 9301 + 49297;
  const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const p = (a, r) => `${(cx + Math.cos(a) * rx * r).toFixed(1)},${(cy + Math.sin(a) * ry * r).toFixed(1)}`, st = Math.PI * 2 / n;
  let d = `M${p(0, 1)}`;
  for (let i = 0; i < n; i++) {
    const a = i * st, down = Math.cos(a + st / 2) >= 0, t = a + st * (down ? .86 : .14), r = 1 + amp * (.5 + rnd());
    d += ` Q${p(a + st * (down ? .45 : .02), 1 + amp * .6)} ${p(t, r)} Q${p(a + st * (down ? .98 : .55), 1 + amp * (down ? .1 : .6))} ${p(a + st, 1)}`;
  }
  return fill(d + 'Z', c, rot ? `transform="rotate(${rot} ${cx} ${cy})"` : '');
}
// 同一束毛畫兩次：下面一層是陰影
const puff = (x, y, rx, ry, n, amp, seed, rot = 0, c = FUR, dy = 3, sh = S1) => fluff(x, y + dy, rx, ry, n, amp, sh, seed, rot) + fluff(x, y, rx, ry, n, amp, c, seed, rot);
const wisps = (d, w = 2) => line(d, S2, w);

function dogHead({ mood = 'calm', worn = {} } = {}) {
  const ear = s => `<g class="ear">${puff(-74, 2, 22, 38, 13, .17, s, 22, EARF, 4, S2)}${line('M-70,-24 C-80,-10 -87,8 -88,24 M-64,-14 C-71,2 -76,16 -77,30 M-62,4 C-65,12 -67,18 -68,26', '#e5cfa6', 2.2)}</g>`;
  const hat = worn.sombrero;
  const top = hat ? '' : fill('M-36,-44 C-43,-52 -48,-55 -54,-56 C-45,-61 -36,-60 -30,-56 C-33,-63 -36,-67 -41,-70 C-30,-71 -21,-67 -16,-61 C-17,-69 -17,-74 -13,-80 C-9,-72 -5,-67 0,-63 C4,-71 10,-75 18,-77 C15,-70 15,-66 17,-60 C23,-65 31,-67 40,-65 C34,-61 32,-57 33,-52 C39,-54 45,-52 50,-48 C43,-47 40,-44 37,-39Z', W);
  const big = (x, r) => `<g transform="translate(${x} 1)"><g class="blink">${oval(0, 0, r, r * 1.04, EYE)}${oval(0, r * .42, r * .7, r * .46, '#4b4a6b', 'opacity=".85"')}${oval(-r * .3, -r * .36, r * .36, r * .38, '#fff')}${oval(r * .4, r * .34, r * .16, r * .16, '#fff')}</g></g>`;
  const eyes = { calm: big(-26, 11.8) + big(26, 11.8), wow: big(-26, 13.4) + big(26, 13.4), happy: mir(line('M-38,5 C-34,-8 -19,-8 -15,5', EYE, 4.8)), sleep: mir(line('M-38,0 C-34,8 -19,8 -15,0', EYE, 4.2)) }[mood];
  // 開心時舌頭歪在一邊
  const tongue = `<g transform="translate(8 30) rotate(-14)">${fill('M-7,-2 C-8,10 -8,19 0,22 C9,23 12,13 9,-3Z', TONGUE)}${line('M1,2 C1,8 1,11 1,15', '#cf4f64', 2)}</g>`;
  const mouth = mood === 'happy' ? fill('M-14,27 C-6,32 6,32 14,27 C15,39 8,45 0,45 C-8,45 -15,39 -14,27Z', '#6d2338') + tongue + line('M0,23 V28 M-14,26 C-9,33 -3,33 0,28 C3,33 9,33 14,26', EYE, 2.6)
    : mood === 'wow' ? oval(0, 35, 6.5, 7.5, '#6d2338') + line('M0,23 V28', EYE, 2.4) : line('M0,23 V28 M-11,30 C-8,33 -3,33 0,28 C3,33 8,33 11,30', EYE, 2.4);
  return fluff(0, 2, 65, 58, 20, .1, S1, 5) + top + fluff(0, -2, 65, 58, 20, .1, FUR, 5)
    + wisps('M-8,-58 C-20,-50 -32,-38 -38,-22 M-2,-56 C-10,-44 -15,-32 -17,-20 M8,-57 C12,-44 14,-32 13,-20 M16,-58 C28,-50 36,-38 40,-24 M-24,-56 C-36,-48 -44,-38 -48,-26', 2.2)
    + mir(oval(-17, 12, 8, 8, STAIN, 'opacity=".38"') + oval(-47, 21, 9, 5.5, PINK, 'opacity=".45"') + wisps('M-50,34 C-48,40 -44,45 -40,48 M-38,40 C-36,45 -33,49 -30,51'))
    + puff(0, 29, 30, 19, 14, .15, 9, 0, W, 2.5) + oval(0, 19, 15, 9, GREY, 'opacity=".4"')
    + mouth + fill('M-10,12 C-10.500,4.500 10.500,4.500 10,12 C9.500,18.500 4.500,23 0,23.500 C-4.500,23 -9.500,18.500 -10,12Z', EYE) + oval(-2.5, 9.6, 3.8, 1.9, '#8a7c86')
    + eyes + ear(7) + `<g transform="scale(-1,1)">${ear(3)}</g>`
    + (hat ? at(0, -46, acc('sombrero', hat), 1.06) : '') + (worn.lazo && !hat ? at(0, -58, acc('lazo', worn.lazo)) : '') + (worn.flor ? at(-50, -36, acc('flor', worn.flor), 1.1) : '');
}
const tail = (x, y, flip = 1) => `<g transform="translate(${x} ${y}) scale(${flip} 1)"><g class="wag">${puff(22, -24, 20, 36, 13, .26, 11, 34)}${wisps('M12,-8 C20,-18 27,-28 32,-42 M22,-8 C30,-18 36,-26 41,-36', 2.2)}</g></g>`;
const paw = (x, y) => puff(x, y - 2, 20, 12.5, 10, .08, 5, 0, W, 2.5, S2) + line(`M${x - 6},${y + 1} v7 M${x + 6},${y + 1} v7`, S2, 2.4);
const pads = (x, y, r = 0, k = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${fill('M-7,5 C-7,-2 7,-2 7,5 C6,10 -6,10 -7,5Z', PAD)}${oval(-8.5, -4, 3, 3.8, PAD)}${oval(-3, -8, 3, 3.9, PAD)}${oval(3.4, -8, 3, 3.9, PAD)}${oval(8.8, -4, 3, 3.8, PAD)}</g>`;

// tilt：坐著時頭歪一邊的角度
function dog({ pose = 'sit', mood = 'calm', worn = {}, pawUp = false, tilt = 8 } = {}) {
  const head = (x, y, r = 0) => `<g transform="translate(${x} ${y})"><g class="head"><g transform="rotate(${r})">${dogHead({ mood, worn })}</g></g></g>`;
  const scarf = (x, y, k = 1, r = 0) => worn.bufanda ? `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${acc('bufanda', worn.bufanda)}</g>` : '';
  const shadow = (x, rx) => oval(x, 5, rx, 10, '#43203a', 'opacity=".16"');
  if (pose === 'sit') {
    const leg = puff(-22, -28, 18, 28, 12, .11, 6, 0, W, 2) + wisps('M-35,-36 C-37,-28 -37,-20 -36,-12 M-9,-30 C-8,-24 -8,-18 -8,-12', 2.2);
    const up = `<g transform="translate(56 -40)"><g class="paw-up">${puff(12, -8, 27, 15, 12, .14, 5, -38, W)}${puff(32, -26, 19, 18, 11, .1, 7, 0, W, 2)}${pads(33, -25, 16, 1.15)}</g></g>`;
    return shadow(0, 84) + tail(46, -24) + puff(0, -28, 64, 31, 17, .12, 4) + mir(puff(-46, -4, 19, 11, 9, .08, 3, 0, W, 2.5, S2)) + puff(0, -58, 50, 46, 16, .11, 6) + mir(wisps('M-50,-44 C-56,-35 -59,-26 -59,-18 M-43,-70 C-47,-62 -49,-54 -49,-46', 2.2))
      + leg + paw(-23, -2) + (pawUp ? '' : `<g transform="scale(-1,1)">${leg}</g>` + paw(23, -2))
      + [[-54, 27, 2], [-68, 36, 8], [-84, 44, 5]].map(([y, r, s]) => puff(0, y, r, 16, 13, .24, s, 0, W, 3)).join('') + (pawUp ? up : '') + head(0, -138, tilt) + scarf(0, -80, 1.05);
  }
  if (pose === 'lie') { // 側躺攤著，露出粉紅色的肚子
    const limb = (x, y, r, l, s) => `<g transform="translate(${x} ${y}) rotate(${r})">${puff(-1, l / 2, 14, l / 2 + 8, 11, .13, s, 0, W, 2)}${puff(0, l, 17, 15, 10, .1, s + 2, 0, W, 2)}${pads(0, l + 1, 180, 1)}</g>`;
    return shadow(4, 112) + `<g transform="translate(-2 0) scale(.86)">` + `<g transform="translate(98 -30) rotate(40)">${tail(0, 0)}</g>` + puff(36, -39, 74, 36, 20, .11, 5) + wisps('M14,-66 C20,-60 24,-54 25,-48 M42,-70 C48,-64 51,-58 52,-52 M72,-64 C78,-58 81,-52 82,-46', 2.2)
      + oval(54, -27, 36, 16, SKIN) + oval(66, -28, 13, 8, '#dcc3cb') + limb(100, -26, -34, 22, 2) + limb(76, -18, 8, 12, 6) + limb(24, -22, -12, 16, 4) + head(-46, -74, -24) + scarf(-10, -30, .8, -46) + limb(-26, -14, 30, 10, 8) + `</g>`;
  }
  // side：身體朝右、臉朝著你
  const lg = (x, i, far) => `<g transform="translate(${x} -34)"><g class="leg l${i}">${fluff(0, 12, 15, 21, 11, .11, far ? S1 : W, i + 3)}${fluff(3, 28, 17, 9.5, 10, .09, far ? S1 : W, i + 5)}${line('M6,27 v6 M13,26 v6', S2, 2)}</g></g>`;
  return shadow(2, 88) + tail(-54, -58, -1) + lg(-30, 2, true) + lg(44, 1, true) + lg(-48, 1) + lg(26, 2) + puff(-6, -52, 65, 33, 20, .12, 5)
    + wisps('M-50,-62 C-55,-54 -56,-47 -54,-40 M-30,-70 C-35,-62 -36,-55 -34,-48 M-8,-68 C-13,-60 -14,-53 -12,-46', 2.2) + puff(40, -52, 30, 26, 12, .2, 8, 0, W) + head(54, -108, 5) + scarf(50, -52, .95);
}

/* ---------- 派對上的狗朋友（大小、毛色、耳朵長短各不相同） ---------- */
function friend({ c, ears, size, wear }) {
  const [b, d] = COLORS[c], pale = c === 'blanco' ? '#fff' : c === 'negro' ? '#8d86a3' : '#f1d3ae', dark = c === 'blanco' ? '#b9b2d6' : d;
  const ear = ears === 'largas'
    ? fill('M-26,-32 C-46,-38 -62,-20 -62,10 C-62,40 -54,54 -44,52 C-32,50 -30,26 -32,2 C-32,-12 -28,-22 -26,-32Z', dark) + line('M-52,0 C-53,16 -51,30 -47,38', b, 3)
    : fill('M-42,-16 C-50,-40 -48,-60 -42,-66 C-28,-62 -14,-50 -10,-38Z', dark) + fill('M-37,-26 C-41,-40 -41,-50 -39,-55 C-30,-52 -22,-46 -18,-39Z', '#f3b0b0');
  const k = size === 'grande' ? 1.02 : .66;
  const body = fill('M-34,-66 C-50,-40 -54,-14 -48,0 L48,0 C54,-14 50,-40 34,-66Z', b) + fill('M34,-66 C50,-40 54,-14 48,0 L24,0 C36,-20 34,-46 22,-66Z', d, c === 'blanco' ? '' : 'opacity=".7"')
    + fill('M-18,-64 C-24,-40 -22,-16 -18,-2 L18,-2 C22,-16 24,-40 18,-64Z', pale) + mir(oval(-24, -2, 17, 10, b) + line('M-29,0 v6 M-20,0 v6', d, 2.4))
    + `<g transform="translate(44 -18)"><g class="wag">${fill('M0,8 C20,8 34,-8 36,-34 C36,-42 28,-42 26,-34 C22,-18 12,-10 -4,-8Z', dark)}</g></g>`;
  const head = fill('M0,-46 C30,-46 46,-26 46,0 C46,28 26,42 0,42 C-26,42 -46,28 -46,0 C-46,-26 -30,-46 0,-46Z', b) + fill('M0,-4 C18,-2 28,12 26,24 C22,38 10,42 0,42 C-10,42 -22,38 -26,24 C-28,12 -18,-2 0,-4Z', pale)
    + mir(oval(-19, -8, 7.4, 8.4, c === 'negro' ? '#17121f' : EYE) + oval(-32, 12, 7, 4.6, PINK, 'opacity=".55"')) + [-21.5, 16.5].map(x => oval(x, -11, 2.8, 3, W)).join('')
    + oval(0, 8, 9, 6.6, EYE) + oval(-2.5, 6, 3, 1.5, '#8a6b80') + line('M0,14 v5 M-11,19 C-8,25 -2,25 0,19 C2,25 8,25 11,19', EYE, 2.6) + mir(ear);
  const w = wear ? { bufanda: [0, -62, .95], lazo: [0, -48, .8], sombrero: [0, -36, .78], flor: [-34, -38, 1] }[wear[0]] : null;
  const wa = w && (wear[0] === 'bufanda' ? '' : at(w[0], w[1], acc(wear[0], wear[1]), w[2]));
  return at(0, 0, oval(0, 4, 62, 9, '#1b1030', 'opacity=".28"') + tailFix(body) + (wear && wear[0] === 'bufanda' ? at(0, -62, acc('bufanda', wear[1]), .95) : '') + at(0, -100, head + (wa || '')), k);
}
const tailFix = s => s;

/* ---------- 物品：大約 80×80，中心在原點 ---------- */
const ITEM = {
  pelota: () => oval(0, 0, 32, 32, '#ff6b5e') + fill('M0,-32 C18,-16 18,16 0,32 C34,32 34,-32 0,-32Z', '#d8434a') + fill('M-9,-31 C-20,-12 -20,12 -9,31 L9,31 C20,12 20,-12 9,-31Z', '#fff6df') + oval(0, -26, 9, 5, '#ffc83d') + oval(-18, -14, 5, 7, '#fff', 'opacity=".5"'),
  hueso: () => `<g transform="rotate(-24)">${fill('M-24,-9 C-22,-24 -44,-26 -44,-12 C-54,-8 -54,8 -44,12 C-44,26 -22,24 -24,9 L24,9 C22,24 44,26 44,12 C54,8 54,-8 44,-12 C44,-26 22,-24 24,-9Z', '#fff3d9')}${fill('M-24,9 L24,9 C22,24 44,26 44,12 C52,9 53,0 50,-5 C44,6 30,3 -30,3 C-40,6 -48,4 -51,-4 C-53,2 -50,10 -44,12 C-44,26 -22,24 -24,9Z', '#e8cfa4')}</g>`,
  manta: () => fill('M-44,8 C-44,-18 -36,-26 -20,-26 L30,-26 C42,-26 46,-16 46,-4 L46,22 C46,28 42,30 36,30 L-36,30 C-42,30 -44,26 -44,20Z', '#57b8dd') + fill('M-44,8 L46,8 L46,22 C46,28 42,30 36,30 L-36,30 C-42,30 -44,26 -44,20Z', '#2f8fbb') + line('M-42,-4 H46 M-42,18 H46', '#fff6df', 5) + line('M-36,31 v8 M-24,31 v8 M-12,31 v8 M0,31 v8 M12,31 v8 M24,31 v8 M36,31 v8', '#fff6df', 3.4),
  zapato: () => fill('M-38,-24 C-28,-18 -16,-18 -8,-24 C2,-8 18,2 34,4 C44,6 46,14 45,22 L-42,22 C-44,6 -44,-10 -38,-24Z', '#f2793a') + fill('M-43,10 C-20,14 20,16 45,14 L45,22 L-42,22Z', '#c9521c') + box(-44, 20, 90, 9, '#fff6df', 4) + line('M-4,-16 l8,-8 M4,-8 l8,-8 M12,-2 l8,-8', '#fff6df', 4),
  lampara: () => box(-5, -4, 10, 38, '#c98a3c', 3) + oval(0, 36, 24, 7, '#a86b27') + oval(0, 34, 24, 7, '#dba04c') + fill('M-20,-38 L20,-38 L36,2 C14,9 -14,9 -36,2Z', '#ffd24d') + fill('M6,-38 L20,-38 L36,2 C28,5 20,6.5 14,7Z', '#f3b02a') + line('M-31,-8 C-12,-3 12,-3 31,-8', '#ff6b5e', 4),
  ventana: () => box(-40, -44, 80, 88, '#fff6df', 8) + box(-33, -37, 66, 74, '#8fd8f2', 4) + oval(14, -18, 12, 12, '#ffd24d') + fill('M-33,20 C-20,6 -6,8 4,20 C14,10 24,10 33,16 V37 H-33Z', '#5fbf7e') + line('M0,-37 V37 M-33,0 H33', '#fff6df', 5) + box(-46, 40, 92, 9, '#e5b877', 3),
  agua: () => fill('M-28,-34 L28,-34 L22,34 C12,40 -12,40 -22,34Z', '#dff4fb') + fill('M-25.500,-12 C-10,-18 8,-6 25.500,-12 L22,34 C12,40 -12,40 -22,34Z', '#54b9e4') + fill('M10,-10 C16,-9 22,-11 25.500,-12 L22,34 C18,37 12,38 6,38.500Z', '#2f93c6') + line('M-18,-4 L-15,22', '#fff', 4),
  pollo: () => `<g transform="rotate(-32)">${box(-50, -5, 34, 10, '#fff3d9', 5)}${oval(-50, -6, 8, 7, '#fff3d9')}${oval(-50, 6, 8, 7, '#fff3d9')}${fill('M-26,-8 C-14,-10 -6,-28 16,-28 C38,-28 46,-12 46,0 C46,14 36,28 16,28 C-6,28 -14,10 -26,8Z', '#d9823a')}${fill('M-26,8 C-14,10 -6,28 16,28 C38,28 46,14 46,0 C36,14 4,16 -26,8Z', '#a8561f')}${line('M6,-16 C14,-20 24,-19 30,-14', '#f6bb7a', 5)}</g>`,
  arroz: () => fill('M-32,-2 C-34,-28 -14,-34 0,-32 C16,-36 34,-26 32,-2Z', '#fffdf6') + line('M-18,-14 l6,-3 M-4,-22 l5,4 M10,-16 l6,-3 M-10,-8 l6,2 M18,-10 l5,3 M2,-10 l5,-3', '#dcd3bd', 3) + fill('M-40,-4 H40 C38,20 24,34 0,34 C-24,34 -38,20 -40,-4Z', '#3d86ea') + fill('M14,-4 H40 C38,20 24,34 0,34 C14,26 18,10 14,-4Z', '#2259b4') + line('M-32,8 C-14,14 10,14 30,8', '#fff6df', 4),
  zanahoria: () => `<g transform="rotate(38)">${line('M0,-28 C-4,-40 -12,-46 -18,-46 M0,-28 C0,-42 2,-50 4,-54 M0,-28 C6,-40 14,-44 20,-42', '#38b06c', 7)}${fill('M0,-32 C18,-34 22,-22 18,-8 C12,14 6,34 0,46 C-6,34 -12,14 -18,-8 C-22,-22 -18,-34 0,-32Z', '#ff8a2b')}${fill('M6,-32 C20,-32 22,-22 18,-8 C12,14 6,34 0,46 C6,18 12,-10 6,-32Z', '#e0661a')}${line('M-14,-14 h10 M-10,2 h8 M12,-6 h-7 M8,12 h-6', '#c9540f', 3)}</g>`,
  manzana: () => fill('M0,-18 C10,-28 36,-26 36,2 C36,24 20,38 8,36 C4,35 -4,35 -8,36 C-20,38 -36,24 -36,2 C-36,-26 -10,-28 0,-18Z', '#e8404a') + fill('M12,-23 C26,-24 36,-16 36,2 C36,24 20,38 8,36 C26,22 26,-4 12,-23Z', '#b3243a') + line('M0,-16 C0,-26 2,-32 6,-37', '#7f4827', 5) + fill('M6,-28 C14,-42 28,-40 32,-36 C26,-26 16,-24 6,-28Z', '#38b06c') + oval(-20, -6, 5, 8, '#fff', 'opacity=".5"'),
  calabaza: () => oval(-20, 6, 21, 28, '#e0661a') + oval(20, 6, 21, 28, '#c9540f') + oval(0, 6, 20, 30, '#ff8a2b') + line('M-12,-14 C-20,0 -20,14 -12,28 M12,-14 C20,0 20,14 12,28', '#c9540f', 3) + fill('M-5,-20 C-4,-32 2,-38 12,-38 L14,-30 C8,-30 6,-26 6,-20Z', '#2f8a55') + oval(-6, -8, 4, 7, '#fff', 'opacity=".45"'),
  chocolate: () => `<g transform="rotate(-10)">${box(-28, -36, 56, 72, '#6b3a26', 5)}${[-24, 2].map(x => [-32, -10].map(y => box(x, y, 22, 18, '#8a4e33', 3) + box(x, y + 13, 22, 5, '#55291a', 2)).join('')).join('')}${fill('M-32,10 L-20,4 L-8,11 L4,4 L16,11 L32,4 V38 H-32Z', '#ffc83d')}${box(-32, 20, 64, 9, '#e8404a')}</g>`,
};
const pic = (id, x = 0, y = 0, k = 1) => at(x, y, ITEM[id](), k);

/* ---------- 背景：畫得比螢幕寬很多，寬螢幕會看到更多 ---------- */
const range = (a, b, s, f) => { let o = ''; for (let i = a; i < b; i += s) o += f(i, Math.round((i - a) / s)); return o; };
const azulejo = (x, y, s, a, b) => box(x, y, s, s, '#fffaf0') + fill(`M${x + s / 2},${y + 3} L${x + s - 3},${y + s / 2} L${x + s / 2},${y + s - 3} L${x + 3},${y + s / 2}Z`, a) + oval(x + s / 2, y + s / 2, s * .15, s * .15, b)
  + [[0, 0], [s, 0], [0, s], [s, s]].map(([p, q]) => `<path d="M${x + p},${y + q} L${x + p + (p ? -1 : 1) * s * .28},${y + q} A${s * .28},${s * .28} 0 0 ${(p && q) || (!p && !q) ? 1 : 0} ${x + p},${y + q + (q ? -1 : 1) * s * .28}Z" fill="${b}"/>`).join('');
const X0 = -1400, X1 = 1800, WIDE = X1 - X0;
const maceta = (c = '#e8404a') => fill('M-20,0 H20 L14,34 H-14Z', '#d9703f') + fill('M6,0 H20 L14,34 H2Z', '#b04e25') + box(-24, -6, 48, 10, '#e58a58', 3) + [[-14, -16], [0, -26], [14, -16], [-6, -12], [8, -34], [-18, -30]].map(([x, y]) => oval(x, y + 4, 9, 7, '#38945c')).join('') + [[-14, -20], [2, -30], [15, -20], [-20, -34], [9, -42]].map(([x, y]) => oval(x, y, 7, 6.500, c) + oval(x, y, 2.4, 2.2, '#ffd24d')).join('');
const naranjo = k => at(0, 0, box(-7, -60, 14, 62, '#8a5632', 4) + oval(0, -104, 54, 50, '#2f8a55') + oval(-12, -114, 40, 34, '#46a86b') + [[-26, -96], [8, -120], [28, -92], [-6, -76], [-16, -128], [34, -116]].map(([x, y]) => oval(x, y, 7.500, 7.500, '#ff9a2e') + oval(x - 2, y - 2, 2.2, 2.2, '#ffd08a')).join(''), k);

function casa(x, w, h, c, d, door) {
  const top = 330 - h;
  const win = (wx, wy) => box(wx - 15, wy, 30, 42, '#3f6f8f', 3) + box(wx - 27, wy, 12, 42, d, 2) + box(wx + 15, wy, 12, 42, d, 2) + line(`M${wx},${wy} v42 M${wx - 15},${wy + 20} h30`, '#fff6df', 3) + line(`M${wx - 30},${wy + 46} h60 M${wx - 28},${wy + 46} v-16 M${wx - 14},${wy + 46} v-16 M${wx},${wy + 46} v-16 M${wx + 14},${wy + 46} v-16 M${wx + 28},${wy + 46} v-16 M${wx - 30},${wy + 30} h60`, INK, 2.2);
  return box(x, top, w, h, c) + box(x + w - 14, top, 14, h, INK, 0, 'opacity=".08"') + fill(`M${x - 8},${top} h${w + 16} l-8,-18 h-${w}Z`, '#d9703f') + range(x - 2, x + w, 14, i => oval(i + 7, top - 1, 7, 5, '#b04e25'))
    + (w < 145 ? win(x + w / 2, top + 28) : win(x + w * .27, top + 28) + win(x + w * .73, top + 28)) + (door ? fill(`M${x + w / 2 - 22},330 v-58 a22,22 0 0 1 44,0 v58Z`, d) + oval(x + w / 2 + 12, 300, 3, 3, '#ffd24d') : win(x + w / 2, top + 108));
}
const BG = {
  home: () => box(X0, -1000, WIDE, 1400, 'url(#cielo)') + oval(330, 20, 44, 44, '#fff3c4') + oval(330, 20, 32, 32, '#ffd24d')
    + [[40, 30, 1], [-240, 70, 1.3], [620, 60, 1.2], [-620, 20, 1.1], [980, 10, 1.3]].map(([x, y, k]) => at(x, y, oval(0, 0, 44, 15, '#fff') + oval(-16, -12, 20, 16, '#fff') + oval(12, -15, 24, 20, '#fff'), k)).join('')
    + at(84, 138.6, [[-1000, 170, 240, '#ffc46b', '#3d86ea', 1], [-826, 150, 200, '#ff9c8a', '#2f8a55', 1], [-672, 176, 250, '#fff1d6', '#3d86ea', 1], [-492, 156, 210, '#8fd0e6', '#b04e25', 1], [-332, 170, 244, '#ffb0a0', '#2f8a55', 1], [-158, 156, 204, '#ffd873', '#3d86ea', 1], [2, 150, 236, '#ff9c8a', '#2f6f9a', 0], [156, 130, 190, '#fff1d6', '#2f8a55', 0], [290, 168, 226, '#ffc46b', '#3d86ea', 1], [462, 160, 250, '#8fd0e6', '#b04e25', 1], [626, 174, 206, '#ffb0a0', '#2f8a55', 1], [804, 160, 240, '#fff1d6', '#3d86ea', 1], [968, 170, 210, '#ffd873', '#b04e25', 1], [1142, 160, 240, '#ff9c8a', '#2f8a55', 1]].map(a => casa(...a)).join(''), .58)
    + box(X0, 330, WIDE, 900, '#f3c48e') + box(X0, 330, WIDE, 12, '#d99f66') + range(X0, X1, 90, (x, i) => line(`M${x},342 L${x + (x - 200) * .5},520`, '#e2ac72', 3)) + line(`M${X0},378 H${X1} M${X0},430 H${X1} M${X0},500 H${X1}`, '#e2ac72', 3)
    + [-60, 460, -420, 820].map((x, i) => at(x, 352, naranjo(1.1))).join('') + at(-8, 372, maceta(), 1.1) + at(408, 372, maceta('#ff8dbb'), 1.1),
  room: () => box(X0, -1000, WIDE, 1320, '#ffb48c') + range(X0, X1, 80, x => line(`M${x},-1000 V300`, '#ffbf9c', 18)) + box(X0, 288, WIDE, 14, '#fff6df') + box(X0, 302, WIDE, 900, '#c9774a') + range(X0, X1, 64, (x, i) => box(x, 302, 2.500, 900, '#b0623a')) + line(`M${X0},360 H${X1} M${X0},430 H${X1}`, '#b0623a', 2.500)
    + oval(200, 452, 190, 46, '#e8525c') + oval(200, 450, 172, 38, '#ffd873') + oval(200, 449, 150, 31, '#e8525c'),
  kitchen: () => box(X0, -1000, WIDE, 1320, '#ffd873') + range(X0, X1, 40, (x, i) => azulejo(x, 176, 40, '#b4d6f2', '#ffe7ab') + azulejo(x, 216, 40, i % 2 ? '#b4d6f2' : '#b5ddd2', '#ffe7ab')) + box(X0, 168, WIDE, 8, '#3d86ea') + box(X0, 256, WIDE, 20, '#fff6df') + box(X0, 272, WIDE, 6, '#e0c48e') + box(X0, 278, WIDE, 68, '#4aa3a0') + range(X0, X1, 130, x => box(x + 8, 288, 114, 50, '#3a8c8a', 6) + oval(x + 65, 298, 6, 4, '#ffd24d'))
    + box(X0, 346, WIDE, 900, '#e59a6b') + range(X0, X1, 76, (x, i) => line(`M${x},346 L${x + (x - 200) * .5},520`, '#cf8050', 2.500)) + line(`M${X0},386 H${X1} M${X0},440 H${X1}`, '#cf8050', 2.500)
    + [-190, 590, -560, 960].map(x => at(x, 222, maceta(), 1)).join(''),
  bath: () => box(X0, -1000, WIDE, 1340, '#7fd4dc') + range(X0, X1, 50, x => line(`M${x},-400 V330`, '#9be0e6', 3)) + range(-400, 330, 50, y => line(`M${X0},${y} H${X1}`, '#9be0e6', 3)) + range(X0, X1, 50, (x, i) => azulejo(x, 180, 50, i % 2 ? '#ff6b5e' : '#2f8fbb', '#ffc83d')) + box(X0, 330, WIDE, 900, '#f6e6cf') + range(X0, X1, 70, (x, i) => box(x, 330, 35, 24, '#3aa0b0') + box(x + 35, 354, 35, 24, '#3aa0b0')) + range(X0, X1, 70, (x) => box(x, 378, 70, 3, '#e0c8a4'))
    + at(330, 60, line('M0,-900 V4', '#fff6df', 9) + fill('M-30,8 C-26,-12 26,-12 30,8Z', '#fff6df') + line('M-18,18 v14 M-6,20 v22 M6,18 v14 M18,20 v20', '#dff7fb', 4)),
  closet: () => box(X0, -1000, WIDE, 1340, '#ff8fa3') + range(X0, X1, 120, (x, i) => range(-900, 300, 120, (y, j) => at(x + (j % 2) * 60, y, oval(0, 0, 7, 7, '#ffa9b8') + [0, 90, 180, 270].map(a => `<g transform="rotate(${a})">${oval(0, -13, 5, 7, '#ffa9b8')}</g>`).join('')))) + box(X0, 322, WIDE, 14, '#fff6df') + box(X0, 336, WIDE, 900, '#a8456a') + range(X0, X1, 100, x => box(x, 336, 3, 900, '#943a5c'))
    + fill('M70,400 V120 A130,130 0 0 1 330,120 V400Z', '#ffc83d') + fill('M84,400 V122 A116,116 0 0 1 316,122 V400Z', '#bfe9f5') + fill('M84,300 L250,20 C290,36 312,70 316,110 L150,400 H84Z', '#dcf5fb') + oval(200, 438, 128, 26, '#7a2f50') + oval(200, 430, 128, 26, '#ffd9a0'),
  party: () => box(X0, -1000, WIDE, 1340, 'url(#noche)') + [[30, 20], [90, -40], [160, 40], [240, -20], [330, 30], [380, -60], [-80, 10], [-200, -30], [-330, 30], [520, 0], [640, -40], [780, 20], [-520, -10], [960, -30]].map(([x, y]) => oval(x, y, 2.6, 2.6, '#fff3c4')).join('') + oval(350, -10, 26, 26, '#fff3c4') + oval(340, -16, 23, 23, '#3b2a78')
    + [[-700, 200, '#54408f'], [-480, 260, '#4a3783'], [-240, 210, '#54408f'], [-40, 250, '#4a3783'], [150, 200, '#54408f'], [330, 250, '#4a3783'], [560, 210, '#54408f'], [760, 250, '#4a3783'], [980, 210, '#54408f']].map(([x, h, c]) => box(x, 260 - h * .8, 190, h, c) + fill(`M${x - 8},${260 - h * .8} h206 l-10,-16 h-186Z`, '#37276b') + [30, 110].map(q => box(x + q, 290 - h * .8, 30, 38, '#ffd873', 15)).join('')).join('')
    + box(X0, 250, WIDE, 900, '#7a5bb5') + oval(200, 420, 460, 170, '#8f6fc9') + range(-800, 1200, 400, x => line(`M${x},20 C${x + 120},90 ${x + 280},90 ${x + 400},20`, '#2b1e57', 3) + [30, 90, 150, 210, 270, 330, 375].map((q, i) => { const t = q / 400, y = 20 + 210 * t * (1 - t); return fill(`M${x + q - 15},${y} h30 l-15,28Z`, ['#ff6b5e', '#ffc83d', '#58bfe6', '#ff8dbb', '#6fd08c'][i % 5]); }).join('')),
  park: () => '',
};
const DEFS = `<defs><radialGradient id="fur" cx=".42" cy=".3" r=".78"><stop offset=".45" stop-color="#fffefb"/><stop offset="1" stop-color="#f7e8d5"/></radialGradient><linearGradient id="earf" x1=".3" y1="0" x2=".6" y2="1"><stop offset=".1" stop-color="#fffaf0"/><stop offset="1" stop-color="#f3dcb4"/></linearGradient><linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="#4db6e8"/><stop offset=".95" stop-color="#c8eef5"/></linearGradient><linearGradient id="noche" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="#2a1c60"/><stop offset=".95" stop-color="#6a4aa8"/></linearGradient></defs>`;

/* 公園：三層景深，遠的走得慢 */
const PARK = {
  far: () => range(-1200, 4200, 300, (x, i) => oval(x, 290, 210, 90 + (i % 3) * 18, i % 2 ? '#a5dca0' : '#92d197')),
  mid: () => range(-1200, 5200, 230, (x, i) => i % 3 === 2 ? at(x, 322, line('M0,0 V-120 M0,-120 h22', INK, 6) + box(12, -118, 22, 26, '#fff3c4', 5)) : at(x, 322, naranjo(1 + (i % 2) * .22))),
  near: () => box(-1400, 314, 7000, 900, '#63bd6d') + box(-1400, 356, 7000, 104, '#f5d9a4') + box(-1400, 356, 7000, 7, '#e2bd7c') + range(-1400, 5200, 58, (x, i) => line(`M${x},${336 + (i % 3) * 4} l4,-10 l5,10 M${x + 24},488 l4,-11 l5,11`, '#3f9a52', 3)) + range(-1380, 5200, 170, (x, i) => at(x, 482 + (i % 2) * 8, acc('flor', ['rojo', 'amarillo', 'rosa', 'blanco'][i % 4]), .5)),
};
const paloma = (c = '#9aa6c9') => fill('M-26,-6 C-20,-24 4,-26 12,-14 C14,-30 32,-30 32,-16 L40,-12 L31,-9 C28,8 4,12 -8,6 L-30,8Z', c) + fill('M-20,-8 C-10,-20 6,-16 8,-4 C0,4 -12,2 -20,-8Z', '#7482b3') + oval(25, -18, 2.4, 2.4, INK) + line('M0,8 v10 M8,7 v11', '#e0661a', 3);
const PROP = {
  charco: () => oval(0, 430, 62, 15, '#3aa0d0') + oval(-4, 427, 54, 11, '#7fd0ee') + oval(-20, 425, 14, 3, '#fff'),
  palomas: () => at(-34, 412, paloma()) + at(34, 424, paloma('#e9e4f0')) + at(4, 392, paloma('#b7a7cf'), .9),
  mano: () => at(-40, 0, fill('M150,300 C110,330 74,352 30,366 C16,371 8,380 16,386 C24,391 40,386 52,384 C40,392 44,402 56,398 C92,390 140,370 180,344Z', '#f4bf98') + fill('M176,288 L120,318 L142,368 L210,340Z', '#ff6b5e')),
  rama: () => box(70, 120, 40, 300, '#8a5632', 8) + fill('M90,300 C40,290 -20,300 -70,322 L-68,334 C-20,316 40,312 90,328Z', '#8a5632') + [[-60, 318, 26], [-30, 302, 30], [6, 296, 30], [40, 290, 32]].map(([x, y, r]) => oval(x, y, r, r * .6, '#2f8a55') + oval(x - 4, y - 5, r * .7, r * .35, '#46a86b')).join('') + oval(86, 120, 100, 80, '#2f8a55') + oval(70, 104, 74, 54, '#46a86b'),
  pelota: () => at(20, 408, ITEM.pelota(), .62) + line('M-42,402 h-26 M-38,414 h-18', '#fff', 4),
  casa: () => at(0, 420, box(-46, -66, 92, 66, '#ff8fa3', 4) + fill('M-58,-62 L0,-112 L58,-62Z', '#d8434a') + fill('M-20,0 V-34 A20,20 0 0 1 20,-34 V0Z', '#7a2f50')),
  camara: () => at(20, 420, line('M0,-60 L-24,0 M0,-60 L24,0 M0,-60 V-4', INK, 6) + box(-34, -106, 68, 46, '#58bfe6', 9) + box(-14, -116, 28, 14, '#58bfe6', 4) + oval(0, -83, 17, 17, '#fff6df') + oval(0, -83, 11, 11, INK) + oval(-4, -87, 3.500, 3.500, '#fff')),
  musica: () => at(20, 420, box(-38, -66, 76, 66, '#ffc83d', 10) + oval(0, -30, 23, 23, INK) + oval(0, -30, 11, 11, '#ff6b5e') + oval(-22, -56, 5, 5, '#e8404a') + line('M-30,-92 v-26 l18,-5 v26 M34,-96 v-26', INK, 5) + oval(-35, -90, 7, 5, INK) + oval(-17, -95, 7, 5, INK) + oval(29, -94, 7, 5, INK)),
};
const hueso = on => `<svg viewBox="-52 -24 104 48" class="bone" aria-hidden="true">${fill('M-24,-9 C-22,-24 -44,-26 -44,-12 C-54,-8 -54,8 -44,12 C-44,26 -22,24 -24,9 L24,9 C22,24 44,26 44,12 C54,8 54,-8 44,-12 C44,-26 22,-24 24,-9Z', on ? '#ffb02e' : '#e9dccb')}</svg>`;
if (typeof module !== 'undefined') module.exports = { dog, dogHead, friend, ITEM, ACC, acc, COLORS, BG, DEFS, PARK, PROP, pic, at, box };
