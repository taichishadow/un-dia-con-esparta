'use strict';
{
const $ = id => document.getElementById(id);
const scene = $('scene'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY = 'un-dia-con-esparta';
const fresh = () => ({ v: 1, bones: {}, w: {}, best: 0, worn: {}, snd: true });
let S = fresh();
const load = d => { if (d && d.v === 1) S = { ...fresh(), ...d }; };
try { load(JSON.parse(localStorage.getItem(KEY))); } catch (e) { /* 存不了就只記在這次 */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* 同上 */ } };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.floor(Math.random() * a.length)];
const chapter = id => CHAPTERS.find(c => c.id === id);

/* ---------- 聲音 ---------- */
let voice = null;
const findVoice = () => {
  const all = window.speechSynthesis ? speechSynthesis.getVoices() : [], tag = v => v.lang.replace('_', '-').toLowerCase();
  const es = all.filter(v => /^es\b/.test(tag(v)));
  voice = es.find(v => tag(v) === 'es-es') || es[0] || null;
};
if (window.speechSynthesis) { findVoice(); speechSynthesis.addEventListener?.('voiceschanged', findVoice); }
// 先放語音檔（下載過的整包，或點到才載入的單句），沒有的話用裝置的西班牙語語音。asked：玩家自己按了播放，兩種都沒有時請玩家看音節
const clip = new Audio(), SHELF = 'esparta-voice';
let playing = 0, clips = null, pack = null, blobUrl = '';
const hush = () => { playing++; clip.pause(); window.speechSynthesis?.cancel(); };
function clipUrl(key) {
  const f = clips?.files[key]; if (!f) return '';
  if (!pack) return VOICE.dir + key + '.mp3';
  URL.revokeObjectURL(blobUrl);
  return blobUrl = URL.createObjectURL(pack.slice(f[0], f[0] + f[1], 'audio/mpeg'));
}
function speak(text, { slow = false, asked = false } = {}) {
  if (!text || (!S.snd && !asked)) return;
  hush(); const mine = playing, url = clipUrl((slow ? 's/' : 'n/') + clipId(text));
  if (!url) return device(text, slow, asked);
  clip.src = url;
  clip.play()?.catch(e => { if (mine === playing && e.name !== 'AbortError') device(text, slow, asked); });
}
// 下載語音：整包存在玩家的裝置上，下次打開還在。換了新語音（v 不同）就要重新下載
const packUrl = () => `${VOICE.dir}all.bin?v=${clips.v}`, mb = n => (n / 1e6).toFixed(1);
async function findClips() {
  try {
    const r = await fetch(VOICE.dir + 'index.json', { cache: 'no-cache' }); if (!r.ok) return;
    const d = await r.json(); if (!d.files || !d.v) return;
    clips = d; dlState('offer');
    const shelf = await caches.open(SHELF);
    for (const k of await shelf.keys()) if (!k.url.endsWith('v=' + clips.v)) await shelf.delete(k);
    const kept = await shelf.match(packUrl());
    if (kept) { const b = await kept.blob(); if (b.size === clips.bytes) { pack = b; dlState('kept'); } else await shelf.delete(packUrl()); }
  } catch (e) { /* 沒有語音檔或不能存放，照樣能玩 */ }
}
function dlState(state, got = 0) {
  const b = $('dl'), was = b.hidden, pc = clips ? Math.floor(got / clips.bytes * 100) : 0;
  b.hidden = state === 'kept'; b.disabled = state === 'busy' || state === 'done' || state === 'once';
  b.style.setProperty('--p', (state === 'busy' ? pc : 0) + '%');
  $('dltext').textContent = { offer: `下載語音（${mb(clips.bytes)} MB）`, busy: `下載中 ${pc}%（${mb(got)}／${mb(clips.bytes)} MB）`, done: '語音已下載', once: '語音已載入，下次要重新下載', fail: '下載中斷了，點一下再試' }[state] || '';
  if (was !== b.hidden && cur.id === 'home') layout(false);
}
async function download() {
  if (!clips || pack) return;
  dlState('busy');
  try {
    const r = await fetch(packUrl()); if (!r.ok) throw new Error(r.status);
    const parts = [], reader = r.body.getReader(); let got = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); got += value.length; dlState('busy', got); }
    const b = new Blob(parts); if (b.size !== clips.bytes) throw new Error('size');
    pack = b;
    try { await (await caches.open(SHELF)).put(packUrl(), new Response(b)); dlState('done'); } catch (e) { dlState('once'); }
    speak('¡Muy bien!');
  } catch (e) { dlState('fail'); }
}
function device(text, slow, asked) {
  text = spoken(text);
  if (voice) {
    const u = new SpeechSynthesisUtterance(text);
    u.voice = voice; u.lang = voice.lang; u.rate = slow ? .55 : .88;
    speechSynthesis.speak(u);
  } else if (asked) noVoice();
}
const noVoice = () => {
  const msg = '這台裝置沒有西班牙語語音，照音節唸就可以，大寫的那一節唸重一點。';
  if ($('sheet').hidden) { tell('', msg, ''); return layout(false); }
  if (!$('novoice')) $('sheet').querySelector('header').insertAdjacentHTML('afterend', `<p class="tip" id="novoice" role="status">${msg}</p>`);
  $('novoice').scrollIntoView({ block: 'nearest' });
};
let ctx = null;
function tone(f0, f1, t, d, type = 'sine', vol = .16) {
  if (!S.snd) return;
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const o = ctx.createOscillator(), g = ctx.createGain(), s = ctx.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f0, s); o.frequency.exponentialRampToValueAtTime(f1, s + d);
    g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(vol, s + .015); g.gain.exponentialRampToValueAtTime(.0001, s + d);
    o.connect(g).connect(ctx.destination); o.start(s); o.stop(s + d + .02);
  } catch (e) { /* 沒有音效也能玩 */ }
}
const sfx = {
  bark: () => { tone(520, 900, 0, .09, 'triangle', .22); tone(900, 420, .08, .1, 'triangle', .2); },
  pop: () => tone(420, 760, 0, .1), no: () => { tone(330, 250, 0, .16, 'triangle'); tone(260, 200, .15, .2, 'triangle'); },
  yes: () => [523, 659, 784].forEach((f, i) => tone(f, f, i * .08, .2, 'triangle', .14)),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, f, i * .11, .26, 'triangle', .15)),
};

/* ---------- 單字熟悉度 ---------- */
const mark = (id, ok) => { const w = S.w[id] ||= { ok: 0, no: 0 }; ok ? w.ok++ : w.no++; w.last = ok; };
const meet = id => { S.w[id] ||= { ok: 0, no: 0 }; };
const level = id => { const w = S.w[id]; return !w ? 0 : Math.max(0, Math.min(3, w.ok - Math.floor(w.no / 2) - (w.last === false ? 1 : 0))); };
const cls = id => WORDS[id].g || '';
const wordHTML = id => { const w = WORDS[id]; if (!w.g) return w.es; const i = w.es.indexOf(' '); return `<i class="${w.g}">${w.es.slice(0, i)}</i>${w.es.slice(i)}`; };
const svgBox = (s, vb = '-50 -50 100 100') => `<svg viewBox="${vb}" aria-hidden="true">${s}</svg>`;
const CMD = { sientate: ['sit'], tumbate: ['lie'], salta: ['side', 'wow'], corre: ['side', 'happy'], gira: ['side', 'happy'], ven: ['side'], pata: ['sit', 'happy', true], quieta: ['side', 'wow'] };
function icon(id) {
  const w = WORDS[id];
  if (ITEM[id]) return svgBox(ITEM[id]());
  if (ACC[id]) return svgBox(at(0, id === 'bufanda' ? -18 : id === 'sombrero' ? 14 : 0, acc(id, 'rojo'), .74));
  if (CMD[id]) { const [pose, mood = 'calm', pawUp] = CMD[id]; return svgBox(dog({ pose, mood, pawUp }), pose === 'lie' ? '-130 -185 260 205' : '-118 -228 236 240'); }
  if (REGION[id]) return svgBox(dog({ tilt: 0 }) + REGION[id].map(r => `<ellipse cx="${r[0]}" cy="${r[1]}" rx="${r[2]}" ry="${r[3]}" fill="#ff6b5e" fill-opacity=".35" stroke="#ff6b5e" stroke-width="7"/>`).join(''), '-118 -228 236 240');
  if (w.c) return `<span class="dot" style="background:${COLORS[w.c][0]}"></span>`;
  if (id === 'grande' || id === 'pequeno') return svgBox(friend({ c: 'marron', ears: 'largas', size: id }), '-85 -160 170 170');
  return svgBox(friend({ c: 'marron', ears: id === 'largo' ? 'largas' : 'cortas', size: 'grande' }), '-85 -170 170 180');
}
const CHICON = {
  pelota: () => svgBox(ITEM.pelota()), pollo: () => svgBox(ITEM.pollo()), lazo: () => svgBox(acc('lazo', 'rojo')),
  parque: () => svgBox(naranjo(.62), '-50 -96 100 100'),
  bano: () => svgBox(box(-42, -4, 84, 38, '#58bfe6', 16) + box(-46, -8, 92, 12, '#2f8fbb', 6) + [[-24, -18, 12], [-4, -26, 15], [18, -18, 12], [30, -30, 7], [-34, -34, 6]].map(([x, y, r]) => oval(x, y, r, r, '#fff') + oval(x - r * .3, y - r * .3, r * .25, r * .25, '#bfe9f5')).join('')),
  fiesta: () => svgBox(fill('M0,-44 L30,36 C14,44 -14,44 -30,36Z', '#ff6b5e') + fill('M-17,0 C-4,8 8,4 15,-4 L21,12 C8,20 -10,20 -23,14Z', '#ffc83d') + oval(0, -42, 9, 9, '#58bfe6')),
};

/* ---------- 場景 ---------- */
const REGION = {
  cabeza: [[0, -188, 44, 24]], orejas: [[-78, -136, 26, 42], [78, -136, 26, 42]], nariz: [[0, -121, 20, 15]],
  barriga: [[0, -56, 32, 19]], patas: [[-24, -5, 22, 16], [24, -5, 22, 16]], cola: [[80, -48, 20, 30]],
};
const SPOT = {
  room: { ventana: [78, 120, 1.35], lampara: [328, 196, 1.15], manta: [58, 300, 1], zapato: [345, 388, .95], pelota: [46, 428, .95], hueso: [338, 478, .85] },
  kitchen: { pollo: [75, 112, .9], manzana: [200, 112, .86], chocolate: [325, 112, .8], agua: [50, 216, .9], arroz: [150, 216, .9], zanahoria: [250, 212, .84], calabaza: [350, 216, .9] },
  party: { bruno: [72, 300], luna: [200, 296], kira: [328, 300], rayo: [82, 458], maya: [205, 462], coco: [326, 458] },
};
// sh：直向至少要看到的高度；dog：[x, y, 大小]
const STAGE = { home: { sh: 250, dog: [200, 478, 1.04] }, room: { sh: 470, dog: [196, 462, .95] }, kitchen: { sh: 470, dog: [145, 482, .9] }, park: { sh: 320, dog: [96, 428, .82] }, bath: { sh: 400, dog: [200, 440, 1.32] }, closet: { sh: 292, dog: [200, 438, 1.1] }, party: { sh: 380 }, rain: { sh: 440, dog: [200, 486, .64] } };
let cur = { id: 'home' }, sp = 1, half = 200, look = { pose: 'sit', mood: 'calm' };
const sx = x => 200 + (x - 200) * sp;
const ring = (rx, ry, x = 0, y = 0) => `<ellipse class="ring" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" fill-opacity=".25" stroke="#43203a" stroke-width="4" stroke-dasharray="9 7"/>`;
const hit = (id, x, y, inner, label, w = 44, h = 46) => `<g class="hit" data-id="${id}" tabindex="0" role="button" aria-label="${label}" transform="translate(${x} ${y})"><rect x="${-w}" y="${-h}" width="${2 * w}" height="${2 * h}" fill="#fff" fill-opacity="0"/>${ring(w + 4, h + 4)}${inner}</g>`;
const label = (x, y, text, g = '') => { const w = text.length * 9.6 + 22; return `<g class="lab ${g}" transform="translate(${x} ${y})"><rect x="${-w / 2}" y="-15" width="${w}" height="28" rx="14" fill="#fffaf0"/><text y="5">${text}</text></g>`; };

const foam = id => REGION[id].map(([x, y, rx, ry]) => [[-.5, -.2], [.1, -.5], [.55, .1], [-.1, .35], [-.75, .35], [.35, .6]].map(([a, b], i) => { const r = 9 + (i % 3) * 3; return oval(x + a * rx, y + b * ry, r, r, '#fff') + `<circle cx="${x + a * rx}" cy="${y + b * ry}" r="${r}" fill="none" stroke="#8ed6e6" stroke-width="2"/>`; }).join('')).join('');
const dogBody = () => dog({ worn: cur.id === 'bath' ? {} : S.worn, tilt: cur.id === 'bath' ? 0 : 8, ...look }) + (cur.id === 'bath' ? [...(cur.foam || [])].map(foam).join('') : '');
function setDog(l = {}, act = '') {
  look = { pose: STAGE[cur.id].side ? 'side' : 'sit', mood: 'calm', ...l };
  const g = $('dogA'); if (!g) return;
  g.innerHTML = dogBody();
  g.setAttribute('class', ''); void g.getBoundingClientRect(); // 讓同一個動作可以連續播放
  g.setAttribute('class', (look.mood === 'happy' ? 'happy ' : '') + act);
}
STAGE.park.side = STAGE.rain.side = true;

function items(id) {
  const shown = id === 'room' || id === 'kitchen' ? chapter(id).words : [];
  return shown.map(k => {
    const [x, y, s] = SPOT[id][k], X = sx(x);
    const extra = k === 'ventana' && cur.open ? oval(0, -10, 54, 60, '#fff8d8', 'opacity=".4"') : k === 'lampara' && cur.lit ? oval(0, 10, 78, 70, '#fff3b0', 'opacity=".55"') : '';
    return hit(k, X, y, extra + pic(k, 0, 0, s), WORDS[k].zh, k === 'ventana' ? 56 : 46, k === 'ventana' ? 64 : 46);
  }).join('');
}
const PROPS = {
  home: () => '',
  room: () => at(sx(328), 240, box(-46, 0, 92, 12, '#e5b877', 4) + box(-38, 12, 76, 62, '#c98a3c') + box(-28, 22, 56, 20, '#dba04c', 4) + oval(0, 32, 4, 4, INK) + box(-28, 48, 56, 20, '#dba04c', 4) + oval(0, 58, 4, 4, INK)) + at(sx(58), 330, box(-58, 0, 116, 14, '#e5b877', 5) + box(-50, 14, 10, 40, '#a86b27', 3) + box(40, 14, 10, 40, '#a86b27', 3)),
  kitchen: () => box(sx(200) - 190 * sp, 148, 380 * sp, 11, '#c98a3c', 4) + box(sx(200) - 190 * sp, 156, 380 * sp, 5, '#a86b27'),
  bath: () => oval(200, 444, 186, 44, '#c6b8a0') + oval(200, 436, 186, 44, '#fff') + oval(200, 432, 168, 35, '#54b9e4') + oval(190, 428, 140, 24, '#8fd8f2'),
  closet: () => '', party: () => '', rain: () => '', park: () => '',
};
function draw() {
  const id = cur.id, st = STAGE[id], n = st.dog;
  const nb = n ? `<g id="dogP" class="lane" transform="translate(${id === 'rain' ? laneX(cur.lane) : n[0]} ${n[1]}) scale(${n[2]})"><g id="dogA" class="${look.mood === 'happy' ? 'happy' : ''}">${dogBody()}</g></g>` : '';
  let s = '';
  if (id === 'park') s = box(X0, -1000, WIDE, 1400, 'url(#cielo)') + at(330, 40, oval(0, 0, 40, 40, '#fff3c4') + oval(0, 0, 29, 29, '#ffd24d'))
    + `<g id="far">${PARK.far()}</g><g id="mid">${PARK.mid()}</g><g id="near">${PARK.near()}${cur.phase === 'quiz' ? chapter('park').rounds.map((r, i) => at(290 + i * 400, 0, PROP[r.prop]())).join('') : ''}</g>` + nb;
  else if (id === 'party') s = BG.party() + Object.keys(FRIENDS).map(k => { const f = FRIENDS[k], [x, y] = SPOT.party[k], big = f.size === 'grande'; return hit(k, sx(x), y - 66, at(0, 66, friend(f)), f.name + ' 狗', 58, big ? 84 : 62); }).join('');
  else if (id === 'rain') s = BG.home() + [0, 1, 2].map(i => `<g class="hit" data-id="lane${i}" tabindex="0" role="button" aria-label="第 ${i + 1} 排"><rect x="${laneX(i) - 64}" y="-400" width="128" height="1000" rx="20" fill="#fffaf0" fill-opacity=".28"/></g>`).join('') + '<g id="drops" pointer-events="none"></g>' + nb;
  else if (id === 'bath') s = BG.bath() + PROPS.bath() + nb + Object.keys(REGION).sort((a, b) => (a === 'nariz') - (b === 'nariz')).map(k => `<g class="hit" data-id="${k}" tabindex="0" role="button" aria-label="${WORDS[k].zh}" transform="translate(${n[0]} ${n[1]}) scale(${n[2]})">${REGION[k].map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#fff" fill-opacity="0"/>` + ring(a, b, x, y)).join('')}</g>`).join('');
  else if (id === 'kitchen') s = BG.kitchen() + PROPS.kitchen() + items(id) + nb + at(290, 466, oval(0, 22, 58, 9, INK, 'opacity=".16"') + '<g id="bowl"></g>' + fill('M-50,-6 H50 L42,22 C20,28 -20,28 -42,22Z', '#ff6b5e') + fill('M26,-6 H50 L42,22 C34,25 24,26 14,26.500Z', '#d8434a') + `<g transform="translate(0 9) scale(.32)">${ITEM.hueso()}</g>`);
  else if (id === 'home') s = BG.home() + `<g class="hit" data-id="dog" tabindex="0" role="button" aria-label="摸摸斯巴達">${nb}</g>`;
  else s = BG[id]() + PROPS[id]() + items(id) + nb;
  scene.innerHTML = DEFS + s + '<g id="labels"></g>';
  if (id === 'park') slide();
  if (id === 'kitchen') fillBowl();
}
const slide = () => { const i = cur.phase === 'quiz' ? cur.i : 0; $('far').style.transform = `translateX(${-i * 70}px)`; $('mid').style.transform = `translateX(${-i * 230}px)`; $('near').style.transform = `translateX(${-i * 400}px)`; };
const fillBowl = () => { $('bowl').innerHTML = (cur.got || []).map((k, i, a) => pic(k, (i - (a.length - 1) / 2) * 30, -18, .5)).join(''); };

/* 場景鋪滿整個畫面，再依上下的文字框留出可以玩的範圍 */
function layout(redraw = true) {
  const app = $('app').getBoundingClientRect(), w = app.width || 390, h = app.height || 700, st = STAGE[cur.id];
  let t = 0, b = 0, r = 0;
  if (cur.id === 'home') {
    const m = $('menu').getBoundingClientRect(), ti = $('title').getBoundingClientRect();
    if (m.width && m.width < w - 2) r = m.width; else b = Math.max(0, h - (m.top - app.top));
    t = ti.bottom - app.top;
  } else {
    t = $('bubble').getBoundingClientRect().bottom - app.top + 6;
    b = $('panel').getBoundingClientRect().height;
  }
  t = Math.max(0, t); b = Math.max(0, b);
  const k = Math.max(.3, Math.min((w - r) / 400, Math.max(120, h - t - b) / st.sh, 1.7));
  half = (w - r) / 2 / k;
  const nsp = Math.max(1, Math.min(cur.id === 'party' ? 1.7 : 2, (w - r) / k / 420));
  const x = 200 - (w - r) / 2 / k, y = 506 - (h - b) / k;
  scene.setAttribute('viewBox', `${x.toFixed(1)} ${y.toFixed(1)} ${(w / k).toFixed(1)} ${(h / k).toFixed(1)}`);
  scene.setAttribute('preserveAspectRatio', 'xMidYMid slice');
  if (Math.abs(nsp - sp) > .01) { sp = nsp; redraw = true; }
  if (redraw) draw();
}

/* ---------- 對話框 ---------- */
let line1 = '';
function bubble({ es = '', html, zh = '', syl = '', show = true, veil = false, pic = '', tools = true }) {
  line1 = es;
  $('say').innerHTML = html ?? es; $('say').hidden = !(html ?? es);
  $('say').classList.toggle('veil', veil);
  $('syl').textContent = syl; $('zh').textContent = zh; $('zh').hidden = !zh || !show;
  $('bpic').hidden = !pic; $('bpic').innerHTML = pic;
  $('tools').hidden = !tools; $('peek').hidden = !zh || (show && !veil);
  $('peek').textContent = veil ? '看文字' : '看中文';
  tell('', '', '');
}
function tell(es, zh, kind) { const f = $('fb'); f.className = 'fb ' + kind; f.innerHTML = (es ? `<span class="es" lang="es">${es}</span> ` : '') + zh; f.hidden = !(es || zh); }
const unveil = () => { if ($('say').classList.contains('veil')) { $('say').classList.remove('veil'); $('peek').textContent = '看中文'; } };
const later = (f, ms) => { const c = cur; setTimeout(() => { if (cur === c) f(); }, ms); };
const face = mood => svgBox(dogHead({ mood, worn: S.worn.bufanda ? { ...S.worn, bufanda: null } : S.worn }), '-108 -98 216 178');

/* ---------- 關卡流程 ---------- */
function open(id) {
  const ch = chapter(id);
  cur = { id, ch, phase: 'learn', i: 0, seen: new Set(), firstTry: 0, foam: new Set(), got: [] };
  look = { pose: STAGE[id].side ? 'side' : 'sit', mood: 'calm' };
  screen('play');
  $('name').textContent = ch.es; $('count').textContent = ch.zh;
  if (id === 'closet') return start();
  bubble({ html: '', zh: ch.learn, tools: false, pic: id === 'party' ? face('calm') : '' });
  if (id === 'park') $('panel').innerHTML = `<div class="cmds all">${ch.words.map(cmdBtn).join('')}</div><div>${goBtn()}</div>`;
  else $('panel').innerHTML = `<div>${goBtn()}</div>`;
  layout();
}
const goBtn = () => `<button class="go" data-act="start">${cur.seen.size ? '開始玩' : '跳過，直接玩'}</button>`;
const cmdBtn = id => `<button class="cmd es" lang="es" data-cmd="${id}">¡${cap(WORDS[id].es)}!</button>`;
const cap = s => s[0].toUpperCase() + s.slice(1);
function screen(which) { $('home').hidden = which !== 'home'; $('play').hidden = which !== 'play'; $('sheet').hidden = true; hush(); }

function learn(id) {
  cur.seen.add(id); sfx.pop();
  if (cur.id === 'party') {
    const f = FRIENDS[id];
    bubble({ es: meetLine(f), zh: `名字叫 ${f.name}。${f.zh}`, pic: face('happy') });
    $('labels').innerHTML = friendLabel(id);
    speak(line1);
  } else {
    const w = WORDS[id]; meet(id); save();
    bubble({ es: w.es, html: wordHTML(id), syl: w.syl, zh: w.zh + (w.note ? `（${w.note}）` : '') });
    speak(w.es);
    if (cur.id === 'park') act(id);
    else { glow([id]); if (cur.id !== 'bath') $('labels').innerHTML = itemLabel(id); setDog({ mood: 'happy' }); later(() => setDog(), 1200); }
  }
  const all = cur.id === 'party' ? 6 : cur.ch.words.length;
  $('count').textContent = `認識了 ${cur.seen.size}／${all}`;
  const go = document.querySelector('.go'); if (go) go.textContent = cur.seen.size >= all ? '都認識了，開始玩！' : '開始玩';
  layout(false);
}
const itemLabel = id => { const [x, y] = SPOT[cur.id][id]; return label(Math.max(202 - half + 60, sx(x)), y + (id === 'ventana' ? 78 : 50), WORDS[id].es, cls(id)); };
const friendLabel = id => { const [x, y] = SPOT.party[id]; return label(sx(x), y + 20, FRIENDS[id].name); };
const glow = ids => document.querySelectorAll('.hit').forEach(h => h.classList.toggle('hint', ids.includes(h.dataset.id)));

function start() { cur.phase = 'quiz'; cur.i = 0; cur.firstTry = 0; cur.foam.clear(); $('labels') && ($('labels').innerHTML = ''); round(true); }
function round(redraw = false) {
  const { ch, i } = cur, r = ch.rounds[i];
  cur.miss = 0; cur.got = []; cur.busy = false;
  $('count').textContent = `${i + 1}／${ch.rounds.length}`;
  if (ch.id === 'closet') return dressRound();
  look = { pose: STAGE[ch.id].side ? 'side' : 'sit', mood: 'calm' };
  if (ch.id === 'park') {
    bubble({ html: '', zh: r.zh, tools: false });
    $('panel').innerHTML = `<div class="cmds">${shuffle([...r.want, ...r.alt]).map(cmdBtn).join('')}</div>`;
  } else {
    $('panel').innerHTML = '';
    // 前三題附中文；後面幾題有語音時先用聽的
    bubble({ es: r.es, zh: r.zh, show: i < 3, veil: i >= 5 && (!!clips || !!voice) && S.snd, pic: ch.id === 'party' ? face('calm') : '' });
    speak(r.es);
  }
  layout(redraw);
  if (!redraw) { setDog(); if (ch.id === 'kitchen') fillBowl(); if (ch.id === 'park') slide(); $('labels').innerHTML = ''; glow([]); }
}
function right() {
  const r = cur.ch.rounds[cur.i];
  cur.busy = true; if (!cur.miss) cur.firstTry++;
  (r.uses || r.want).forEach(w => WORDS[w] && mark(w, !cur.miss)); save();
  const [es, zh] = pick(PRAISE);
  unveil(); $('zh').hidden = !$('zh').textContent; $('peek').hidden = true;
  sfx.yes(); glow([]);
  return [es, zh];
}
const next = ms => later(() => { cur.i++; cur.i < cur.ch.rounds.length ? round() : finish(); }, ms);
function wrong(es, zh) { cur.miss++; sfx.no(); unveil(); tell(es, zh, 'no'); if (es) speak(es); if (cur.miss > 1) { $('zh').hidden = false; $('peek').hidden = true; } }

function choose(id) {
  if (cur.busy) return;
  if (cur.phase === 'learn') return learn(id);
  const r = cur.ch.rounds[cur.i], left = r.want.filter(w => !cur.got.includes(w));
  const ok = r.order ? left[0] === id : left.includes(id);
  if (cur.got.includes(id)) return;
  if (!ok) {
    setDog({ mood: 'wow' }, 'do-shake'); later(() => setDog(), 1100);
    if (cur.id === 'party') { const f = FRIENDS[id]; wrong(notHim(f), `不對，那是 ${f.name}。`); $('labels').innerHTML = friendLabel(id); $('bpic').innerHTML = face('wow'); }
    else if (id === 'chocolate') wrong(...CAREFUL);
    else {
      const w = WORDS[id];
      mark(id, false);
      r.order && left.includes(id) ? wrong('Primero…', `先洗的不是${w.zh}，再看一次順序。`) : wrong(noIts(id), `不對，這是${w.zh}。`);
      if (cur.id !== 'bath') $('labels').innerHTML = itemLabel(id);
    }
    if (cur.miss > 1) glow([left[0]]);
    return layout(false);
  }
  cur.got.push(id); sfx.pop();
  if (cur.id === 'kitchen') fillBowl();
  if (cur.id === 'bath') { cur.foam.add(id); }
  if (left.length > 1) { glow([]); setDog({ mood: 'happy' }); tell('', `${WORDS[id].zh}好了，還有別的喔。`, 'ok'); return layout(false); }
  const [es, zh] = right();
  if (id === 'ventana') cur.open = true;
  if (id === 'lampara') cur.lit = true;
  if (cur.id === 'room') draw();
  setDog({ mood: 'happy' }, 'do-hop'); sfx.bark();
  if (cur.id === 'party') { $('labels').innerHTML = friendLabel(id); $('bpic').innerHTML = face('happy'); }
  tell(es, zh, 'ok'); speak(es); layout(false); next(1700);
}

/* 公園：牠會照你說的做，說錯了就做錯 */
function act(id) {
  const [pose, mood = 'calm', pawUp = false] = CMD[id];
  setDog({ pose, mood, pawUp }, { salta: 'do-salta running', corre: 'do-corre running', gira: 'do-gira', ven: 'do-ven running' }[id] || '');
  clearTimeout(cur.t); const c = cur;
  cur.t = setTimeout(() => { if (cur === c && !cur.busy) setDog(); }, 1500);
}
function command(id) {
  if (cur.busy) return;
  if (cur.phase === 'learn') return learn(id);
  const r = cur.ch.rounds[cur.i], ok = r.want[0] === id;
  if (ok) {
    const [es, zh] = right(); act(id); speak(WORDS[id].es); later(sfx.bark, 500);
    tell(`¡${cap(WORDS[id].es)}!`, `${WORDS[id].zh}！${zh}`, 'ok'); layout(false);
    later(() => { if (cur.i + 1 < cur.ch.rounds.length) { setDog({ mood: 'happy' }, 'running'); cur.i++; slide(); later(() => round(), 1350); } else finish(); }, 1700);
    return;
  }
  mark(id, false); act(id);
  wrong('', `斯巴達聽到 <span class="es" lang="es">${WORDS[id].es}</span>，乖乖「${WORDS[id].zh}」了，可是${r.still}。`); speak(WORDS[id].es);
  document.querySelectorAll('.cmd').forEach(b => { b.innerHTML = `¡${cap(WORDS[b.dataset.cmd].es)}!<small lang="zh-Hant">${WORDS[b.dataset.cmd].zh}</small>`; b.classList.toggle('hint', cur.miss > 1 && b.dataset.cmd === r.want[0]); });
  layout(false);
}

/* 打扮：說得出來才穿得上，冠詞和顏色的詞尾要跟著名詞變 */
const SLOTS = { lazo: 'sombrero', sombrero: 'lazo' }; // 這兩個都在頭頂，只能戴一個
const dressPanel = () => {
  const s = cur.say, chip = (k, v, inner, zh) => `<button class="chip es" lang="es" data-chip="${k}:${v}" aria-pressed="${s[k] === v}" aria-label="${v} ${zh}">${inner}</button>`;
  const base = f => Object.keys(FORMS).find(c => FORMS[c].includes(f)), target = cur.free ? null : cur.ch.rounds[cur.i].want[1];
  // 每題五個顏色：題目那個顏色的兩種詞尾，加上不變化的顏色；自由打扮時全部都給
  const cols = target ? [...FORMS[new Set(FORMS[target]).size > 1 ? target : 'rojo'], 'azul', 'verde', 'rosa'] : [...new Set(Object.values(FORMS).flat())];
  const help = cur.free || cur.i < 4;
  return `<div class="row">${['un', 'una'].map(a => chip('art', a, a, '一個')).join('')}${['lazo', 'flor', 'sombrero', 'bufanda'].map(n => chip('noun', n, n + (help ? `<small lang="zh-Hant">${WORDS[n].zh}</small>` : ''), WORDS[n].zh)).join('')}</div>`
    + `<div class="row">${cols.map(f => chip('col', f, `<b style="background:${COLORS[base(f)][0]}"></b>${f}`, WORDS[base(f)].zh)).join('')}</div>`
    + `<div><button class="go" data-act="wear">說給斯巴達聽</button></div>`;
};
const slotText = k => `<span class="slot">${cur.say[k] || '&nbsp;'}</span>`;
function dressBubble(first) {
  const r = cur.free ? null : cur.ch.rounds[cur.i], art = r && pic3(r.want), done = cur.say.art && cur.say.noun && cur.say.col;
  const zh = r ? `我想要${WORDS[r.want[0]].zhUn}${WORDS[r.want[1]].zh}的${WORDS[r.want[0]].zh}。` : '想讓斯巴達穿什麼，就說什麼。';
  const keep = $('fb').innerHTML, k = $('fb').className;
  bubble({ es: done ? `Quiero ${cur.say.art} ${cur.say.noun} ${cur.say.col}.` : 'Quiero…', html: `Quiero ${slotText('art')} ${slotText('noun')} ${slotText('col')}`, zh, pic: art || '', tools: false });
  if (!first) { $('fb').innerHTML = keep; $('fb').className = k; $('fb').hidden = !keep; }
}
const pic3 = ([n, c]) => svgBox(at(0, n === 'bufanda' ? -18 : n === 'sombrero' ? 14 : 0, acc(n, c), .74));
function dressRound() {
  cur.say = {}; look = { pose: 'sit', mood: 'calm' };
  $('panel').innerHTML = dressPanel(); dressBubble(true);
  if (cur.i === 0) tell('', '<b>小提示：</b>un 配 o 結尾的顏色，una 配 a 結尾的。azul、verde、rosa 不用變。', '');
  layout();
}
function free() {
  cur = { id: 'closet', ch: chapter('closet'), phase: 'quiz', free: true, i: 0, say: {}, foam: new Set(), got: [] };
  screen('play'); $('name').textContent = 'El armario'; $('count').textContent = '自由打扮';
  look = { pose: 'sit', mood: 'calm' }; $('panel').innerHTML = dressPanel(); dressBubble(true);
  tell('', Object.values(S.worn).some(Boolean) ? '點一下斯巴達可以把身上的都脫下來。' : '', ''); layout();
}
function chipTap(v) { if (cur.busy) return; const [k, x] = v.split(':'); cur.say[k] = cur.say[k] === x ? null : x; if (cur.say[k]) speak(x); $('panel').innerHTML = dressPanel(); dressBubble(); document.querySelector(`[data-chip="${v}"]`)?.focus({ preventScroll: true }); layout(false); }
function wear() {
  if (cur.busy) return;
  const { art, noun, col } = cur.say;
  if (!art || !noun || !col) { tell('', '還沒說完，三格都要選喔。', 'no'); return layout(false); }
  const w = WORDS[noun], m = w.g === 'm', base = Object.keys(FORMS).find(c => FORMS[c].includes(col)), need = FORMS[base][m ? 0 : 1], sex = m ? '陽性' : '陰性';
  const bad = (zh, id) => { mark(id, false); save(); setDog({ mood: 'wow' }, 'do-shake'); later(() => setDog(), 1100); wrong('¿Cómo?', zh); layout(false); };
  if (art !== (m ? 'un' : 'una')) return bad(`「${noun}」是${sex}，要說 <span class="es ${w.g}" lang="es">${w.es}</span>。`, noun);
  if (col !== need) return bad(`「${noun}」是${sex}，顏色要跟著變成 <span class="es ${w.g}" lang="es">${need}</span>。`, base);
  const prev = { ...S.worn };
  S.worn = { ...S.worn, [noun]: base }; if (SLOTS[noun]) S.worn[SLOTS[noun]] = null;
  sfx.pop(); setDog({ mood: 'happy' }, 'do-hop');
  if (cur.free) { mark(noun, true); mark(base, true); save(); dressBubble(true); tell('¡Me encanta!', '我超喜歡！點一下斯巴達可以全部脫下來。', 'ok'); speak(line1); return layout(false); }
  const r = cur.ch.rounds[cur.i];
  if (noun !== r.want[0] || base !== r.want[1]) {
    speak(line1); cur.miss++; cur.busy = true; tell('', `說對了，這是${w.zhUn}${WORDS[base].zh}的${w.zh}，不過斯巴達想要的是圖上那個。`, 'no'); layout(false);
    return later(() => { S.worn = prev; cur.busy = false; setDog(); }, 2200);
  }
  const [es, zh] = right(); tell(es, zh, 'ok'); speak(line1); layout(false); next(2000);
}

/* ---------- 餅乾雨：不熟的字會比較常出現 ---------- */
const laneX = i => 200 + (i - 1) * 132;
const POOL = () => Object.keys(WORDS).filter(k => !['chocolate'].includes(k));
function rain() {
  const met = POOL().filter(k => S.w[k]), base = met.length >= 6 ? met : ['pelota', 'hueso', 'manta', 'zapato', 'lampara', 'ventana', 'agua', 'pollo', 'arroz', 'manzana'];
  const ask = shuffle(base).sort((a, b) => level(a) - level(b)).slice(0, 10);
  cur = { id: 'rain', ch: { id: 'rain', es: 'Lluvia de galletas' }, ask: shuffle(ask), base, i: 0, lane: 1, score: 0, hits: [], foam: new Set() };
  look = { pose: 'side', mood: 'calm' };
  screen('play'); $('name').textContent = cur.ch.es; $('panel').innerHTML = '';
  drop(true);
}
function drop(first) {
  const id = cur.ask[cur.i]; cur.busy = false; cur.fast = false;
  const same = CHAPTERS.find(c => c.words.includes(id)).words.filter(k => k !== id && k !== 'chocolate');
  cur.opts = shuffle([id, ...shuffle(same).slice(0, 2)]); cur.y = still ? 250 : null;
  $('count').textContent = `第 ${cur.i + 1} 塊，接到 ${cur.score}`;
  bubble({ html: '', zh: `接住「${WORDS[id].zh}」的餅乾`, pic: icon(id), tools: false });
  tell('', cur.i === 0 ? (still ? '點一排就選那塊餅乾。' : '點左邊、中間、右邊移動，或用方向鍵。點斯巴達站的那排，餅乾會掉快一點。') : '', '');
  layout(first); setDog();
  const view = scene.getAttribute('viewBox').split(' ').map(Number), t = $('bubble').getBoundingClientRect().bottom - $('app').getBoundingClientRect().top;
  cur.top = view[1] + (t / (($('app').getBoundingClientRect().height) || 700)) * view[3] + 34;
  if (!still) cur.y = cur.top;
  $('drops').innerHTML = cur.opts.map((k, i) => {
    const e = WORDS[k].es, sp2 = e.includes('/') ? [e.split(' / ')[0], e.split(' / ')[1]] : e.indexOf(' ') > 0 ? [e.slice(0, e.indexOf(' ')), e.slice(e.indexOf(' ') + 1)] : ['', e];
    return `<g class="cookie" transform="translate(${laneX(i)} 0)">${oval(0, 4, 61, 33, '#b9793a')}${oval(0, 0, 61, 33, '#f0c383')}${[[-44, -6], [44, 8], [-34, 16], [36, -15]].map(([x, y]) => oval(x, y, 4, 3.4, '#8a4e33')).join('')}${sp2[0] ? `<text class="a ${cls(k)}" y="-9">${sp2[0]}</text>` : ''}<text y="${sp2[0] ? 11 : 6}"${sp2[1].length > 9 ? ' textLength="104" lengthAdjust="spacingAndGlyphs"' : ''}>${sp2[1]}</text></g>`;
  }).join('');
  place(); if (!still) { cur.last = 0; const c = cur; requestAnimationFrame(t2 => tick(c, t2)); }
}
const place = () => $('drops').setAttribute('transform', `translate(0 ${cur.y.toFixed(1)})`);
function tick(c, now) {
  if (cur !== c || cur.busy) return;
  const dt = cur.last ? Math.min(50, now - cur.last) : 16; cur.last = now;
  cur.y += dt * (cur.fast ? .6 : (370 - cur.top) / Math.max(3600, 5600 - cur.i * 200)); place();
  if (cur.y >= 370) return land();
  requestAnimationFrame(t => tick(c, t));
}
function land() {
  cur.busy = true;
  const id = cur.ask[cur.i], got = cur.opts[cur.lane], ok = got === id;
  mark(id, ok); if (!ok) mark(got, false); save();
  [...$('drops').children].forEach((g, i) => { if (i !== cur.opts.indexOf(id)) g.setAttribute('opacity', '.25'); });
  if (ok) { cur.score++; cur.hits.push(id); sfx.yes(); setDog({ mood: 'happy' }, 'do-hop'); tell(WORDS[id].es, '接到了！', 'ok'); }
  else { sfx.no(); setDog({ mood: 'wow' }, 'do-shake'); tell(WORDS[id].es, `才是${WORDS[id].zh}。你接到的是「${WORDS[got].zh}」。`, 'no'); }
  speak(WORDS[id].es); $('count').textContent = `第 ${cur.i + 1} 塊，接到 ${cur.score}`; layout(false);
  later(() => { cur.i++; cur.i < cur.ask.length ? drop() : rainEnd(); }, ok ? 1300 : 2600);
}
function lane(i) {
  if (cur.busy) return; i = Math.max(0, Math.min(2, i));
  if (i === cur.lane && !still) { cur.fast = true; return; }
  cur.lane = i; $('dogP').setAttribute('transform', `translate(${laneX(i)} ${STAGE.rain.dog[1]}) scale(${STAGE.rain.dog[2]})`); sfx.pop();
  if (still) land();
}
function rainEnd() {
  const best = cur.score > S.best; S.best = Math.max(S.best, cur.score); save(); sfx.win();
  sheet('¡Ñam, ñam!', `<div class="mid">${hero({ pose: 'lie', mood: 'happy' })}<p>斯巴達吃到 ${cur.score} 塊餅乾，共 ${cur.ask.length} 塊。${best ? '這是新紀錄！' : `最高紀錄是 ${S.best} 塊。`}</p></div><h3>這次的字</h3>${list(cur.ask)}<div class="acts"><button class="go" data-act="rain">再來一次</button><button class="plain" data-act="home">回首頁</button></div>`);
}

/* ---------- 結果、單字本 ---------- */
const hero = l => `<svg class="hero" viewBox="-130 -236 260 248" aria-hidden="true"><g class="happy">${dog({ worn: S.worn, ...l })}</g></svg>`;
const pawIcon = on => `<svg viewBox="-12 -12 24 24" aria-hidden="true"><g fill="${on ? '#ff6b5e' : '#eadccb'}"><ellipse cx="0" cy="4" rx="6" ry="5"/><circle cx="-8" cy="-1" r="2.600"/><circle cx="8" cy="-1" r="2.600"/><circle cx="-3.400" cy="-6" r="2.800"/><circle cx="3.400" cy="-6" r="2.800"/></g></svg>`;
const list = ids => `<ul class="list">${ids.map(k => { const w = WORDS[k], l = level(k); return `<li>${icon(k)}<div><p class="es" lang="es">${wordHTML(k)}</p><p class="s">${w.syl}　${w.zh}</p></div><span class="paws" role="img" aria-label="熟悉度 ${l}／3">${[1, 2, 3].map(n => pawIcon(l >= n)).join('')}</span><button class="round" data-say="${k}" aria-label="聽 ${w.zh}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round"><path d="M4 10v4h3l5 4V6L7 10z" fill="currentColor"/><path d="M15.500 9a4 4 0 010 6"/></svg></button>${w.note ? `<p class="n">${w.note}</p>` : ''}</li>`; }).join('')}</ul>`;
function sheet(title, html) {
  $('sheet').innerHTML = `<section role="dialog" aria-modal="true" aria-label="${title}" tabindex="-1"><header><h2 class="es" lang="es">${title}</h2><button class="round" data-act="close" aria-label="關閉"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.800" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>${html}</section>`;
  $('sheet').hidden = false; $('sheet').firstChild.focus({ preventScroll: true });
}
const bones = n => `<div class="bones" role="img" aria-label="${n} 根骨頭，共 3 根">${[1, 2, 3].map(k => hueso(n >= k)).join('')}</div>`;
function finish() {
  const { ch } = cur, q = cur.firstTry / ch.rounds.length, n = q >= .8 ? 3 : q >= .5 ? 2 : 1;
  S.bones[ch.id] = Math.max(S.bones[ch.id] || 0, n); save(); sfx.win(); speak(ch.end[0]);
  const nx = CHAPTERS[CHAPTERS.indexOf(ch) + 1];
  sheet(ch.es, `<div class="mid">${hero({ mood: 'happy', pawUp: true })}<p class="es" lang="es">${ch.end[0]}</p><p>${ch.end[1]}</p>${bones(n)}<p>${ch.rounds.length} 題裡，第一次就答對 ${cur.firstTry} 題</p></div><div class="acts">${nx ? `<button class="go" data-ch="${nx.id}">下一站：${nx.zh}</button>` : '<button class="go" data-act="rain">去接餅乾，複習今天的字</button>'}<button class="plain" data-ch="${ch.id}">再玩一次</button><button class="plain" data-act="home">回首頁</button></div><h3>這一關的字</h3>${list(ch.words)}`);
}
function book() {
  const met = Object.keys(S.w).filter(k => WORDS[k]).length;
  sheet('Mis palabras', `<p>一共 ${Object.keys(WORDS).length} 個字，你遇過 ${met} 個。腳印越多，代表越熟。</p>
  <p class="tip"><b>怎麼唸：</b>大寫的那一節唸重音。冠詞 <span class="es m" lang="es">el、un</span> 是陽性，<span class="es f" lang="es">la、una</span> 是陰性。發音和用字以西班牙為主。</p>${clips ? `
  <p class="tip">語音是電腦合成的，用的是 Piper 的西班牙男聲。訓練資料：Sharvard Corpus（愛丁堡大學，CC BY 3.0）、Hi-Fi TTS（CC BY 4.0）。<a href="${VOICE.dir}CREDITS.txt">完整出處</a></p>` : ''}
  ${CHAPTERS.map(c => `<h3><span class="es" lang="es">${c.es}</span>　${c.zh}</h3>${list(c.words)}`).join('')}`);
}

/* ---------- 首頁 ---------- */
function home() {
  cur = { id: 'home', foam: new Set() }; look = { pose: 'sit', mood: 'happy' }; screen('home');
  const nx = CHAPTERS.find(c => !S.bones[c.id]);
  $('tiles').innerHTML = CHAPTERS.map(c => `<button class="tile ${c === nx ? 'next' : ''}" data-ch="${c.id}">${CHICON[c.icon]()}<span class="es" lang="es">${c.es}</span><small>${c.zh}</small>${bones(S.bones[c.id] || 0)}</button>`).join('');
  layout();
  hello(GREET(new Date().getHours()), false);
  nap();
}
// 沒人理牠的時候，牠就側躺下來攤著
function nap() { clearTimeout(cur.t); const c = cur; cur.t = setTimeout(() => { if (cur !== c || !$('sheet').hidden) return; $('labels').innerHTML = ''; setDog({ pose: 'lie' }); }, 9000); }
function hello([es, zh], talk = true) {
  const lie = look.pose === 'lie', [x, y] = [STAGE.home.dog[0] - (lie ? 30 : 0), STAGE.home.dog[1] + (lie ? 76 : 0)], w = Math.max(es.length * 11, zh.length * 16) + 34;
  $('labels').innerHTML = `<g transform="translate(${Math.min(x + 104, 200 + half - w / 2 - 18).toFixed(1)} ${y - 238})"><path d="M-26,18 L-44,40 L-4,22Z" fill="#fffaf0"/><rect x="${-w / 2 + 8}" y="-28" width="${w}" height="54" rx="24" fill="#fffaf0"/><text class="es" x="8" y="-5" text-anchor="middle" font-size="18" fill="${INK}">${es}</text><text x="8" y="16" text-anchor="middle" font-size="15" fill="${INK}">${zh}</text></g>`;
  if (talk) speak(es);
}
let chatN = 0;

/* ---------- 操作 ---------- */
const sndIcon = () => document.querySelectorAll('[data-act=sound]').forEach(b => { b.setAttribute('aria-pressed', S.snd); b.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10v4h3l5 4V6L7 10z" fill="currentColor"/><path d="${S.snd ? 'M15.500 9a4 4 0 010 6M18 6.500a8 8 0 010 11' : 'M16 9.500l5 5M21 9.500l-5 5'}"/></svg>`; });
const ACT = {
  home, rain, book, dress: free, start, wear,
  close: () => { cur.id === 'home' ? ($('sheet').hidden = true) : home(); },
  voice: download,
  sound: () => { S.snd = !S.snd; save(); sndIcon(); if (!S.snd) hush(); else sfx.bark(); },
  hear: () => speak(line1, { asked: true }), slow: () => speak(line1, { asked: true, slow: true }),
  peek: () => { if ($('say').classList.contains('veil')) unveil(); else { $('zh').hidden = false; $('peek').hidden = true; } layout(false); },
};
$('app').addEventListener('click', e => {
  const b = e.target.closest('button'), h = e.target.closest('.hit');
  if (b) { const d = b.dataset; if (d.act) ACT[d.act](); else if (d.ch) { sfx.bark(); open(d.ch); } else if (d.cmd) command(d.cmd); else if (d.chip) chipTap(d.chip); else if (d.say) speak(WORDS[d.say].es, { asked: true }); return; }
  if (h) return tap(h.dataset.id);
  if (cur.free && e.target.closest('#dogP')) { S.worn = {}; save(); sfx.pop(); setDog(); tell('', '都脫下來了，重新打扮吧。', ''); layout(false); }
});
function tap(id) {
  if (cur.id === 'home') { sfx.bark(); chatN % 3 === 2 ? setDog({ pose: 'lie', mood: 'happy' }) : setDog({ mood: 'happy' }, 'do-hop'); nap(); const say = [GREET(new Date().getHours()), ...CHAT]; return hello(say[chatN++ % say.length]); }
  if (cur.id === 'rain') return lane(+id.slice(4));
  if (cur.ch) choose(id);
}
addEventListener('keydown', e => {
  const h = document.activeElement?.closest?.('.hit');
  if (h && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); return tap(h.dataset.id); }
  if (!$('sheet').hidden) { if (e.key === 'Escape') ACT.close(); return; }
  if (cur.id === 'rain') { if (e.key === 'ArrowLeft') lane(cur.lane - 1); if (e.key === 'ArrowRight') lane(cur.lane + 1); if (e.key === 'ArrowDown') { e.preventDefault(); still ? land() : (cur.fast = true); } }
});
let rs = 0; addEventListener('resize', () => { cancelAnimationFrame(rs); rs = requestAnimationFrame(() => { layout(cur.id !== 'rain'); }); });
document.fonts?.ready?.then(() => layout(false));
findClips();

sndIcon(); home();
}
