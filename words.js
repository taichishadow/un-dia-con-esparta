// 所有學習內容都在這裡。改字、加字只要動這個檔案。
// 狗狗的名字和性別。SEX：'m' 公、'f' 母，還不知道就留空，會用公母都通的說法
const DOG = { es: 'Esparta', zh: '斯巴達' };
const SEX = 'm';
const bySex = (m, f, any) => ({ m, f })[SEX] ?? any;
// es：單字（名詞附冠詞）、zh：中文、syl：音節（大寫＝重音）、g：m 陽性／f 陰性、note：補充
const WORDS = {
  // 在家
  pelota: { es: 'la pelota', zh: '球', syl: 'pe·LO·ta', g: 'f' },
  hueso: { es: 'el hueso', zh: '骨頭', syl: 'HUE·so', g: 'm', note: 'h 不發音' },
  manta: { es: 'la manta', zh: '毯子', syl: 'MAN·ta', g: 'f', note: '拉丁美洲也常說 la cobija 或 la frazada' },
  zapato: { es: 'el zapato', zh: '鞋子', syl: 'za·PA·to', g: 'm' },
  lampara: { es: 'la lámpara', zh: '檯燈', syl: 'LÁM·pa·ra', g: 'f' },
  ventana: { es: 'la ventana', zh: '窗戶', syl: 'ven·TA·na', g: 'f' },
  // 早餐
  agua: { es: 'el agua', zh: '水', syl: 'A·gua', g: 'f', note: '其實是陰性名詞，只是 a 開頭又重讀，單數前面改用 el' },
  pollo: { es: 'el pollo', zh: '雞肉', syl: 'PO·llo', g: 'm' },
  arroz: { es: 'el arroz', zh: '米飯', syl: 'a·RROZ', g: 'm' },
  zanahoria: { es: 'la zanahoria', zh: '紅蘿蔔', syl: 'za·na·HO·ria', g: 'f' },
  manzana: { es: 'la manzana', zh: '蘋果', syl: 'man·ZA·na', g: 'f', note: '真的要給狗狗吃，記得去核去籽' },
  calabaza: { es: 'la calabaza', zh: '南瓜', syl: 'ca·la·BA·za', g: 'f' },
  chocolate: { es: 'el chocolate', zh: '巧克力', syl: 'cho·co·LA·te', g: 'm', note: '狗狗不能吃' },
  // 公園
  sientate: { es: 'siéntate', zh: '坐下', syl: 'SIÉN·ta·te' },
  tumbate: { es: 'túmbate', zh: '趴下', syl: 'TÚM·ba·te', note: '也可以說 échate' },
  salta: { es: 'salta', zh: '跳', syl: 'SAL·ta' },
  corre: { es: 'corre', zh: '跑', syl: 'CO·rre' },
  gira: { es: 'gira', zh: '轉圈', syl: 'GI·ra' },
  ven: { es: 'ven', zh: '過來', syl: 'VEN' },
  pata: { es: 'dame la pata', zh: '握手', syl: 'DA·me la PA·ta', note: '直譯是「把腳掌給我」' },
  quieta: bySex(
    { es: 'quieto', zh: '別動', syl: 'QUIE·to', note: '對母狗要說 quieta' },
    { es: 'quieta', zh: '別動', syl: 'QUIE·ta', note: '對公狗要說 quieto' },
    { es: 'espera', zh: '等一下', syl: 'es·PE·ra' }),
  // 洗澡
  cabeza: { es: 'la cabeza', zh: '頭', syl: 'ca·BE·za', g: 'f' },
  orejas: { es: 'las orejas', zh: '耳朵', syl: 'o·RE·jas', g: 'f' },
  nariz: { es: 'la nariz', zh: '鼻子', syl: 'na·RIZ', g: 'f' },
  barriga: { es: 'la barriga', zh: '肚子', syl: 'ba·RRI·ga', g: 'f' },
  patas: { es: 'las patas', zh: '腳掌', syl: 'PA·tas', g: 'f', note: '動物的腳，人的腳是 los pies' },
  cola: { es: 'la cola', zh: '尾巴', syl: 'CO·la', g: 'f' },
  // 打扮
  lazo: { es: 'un lazo', zh: '蝴蝶結', syl: 'LA·zo', g: 'm', zhUn: '一個' },
  sombrero: { es: 'un sombrero', zh: '帽子', syl: 'som·BRE·ro', g: 'm', zhUn: '一頂' },
  bufanda: { es: 'una bufanda', zh: '圍巾', syl: 'bu·FAN·da', g: 'f', zhUn: '一條' },
  flor: { es: 'una flor', zh: '花', syl: 'FLOR', g: 'f', zhUn: '一朵' },
  rojo: { es: 'rojo / roja', zh: '紅色', syl: 'RO·jo / RO·ja', c: 'rojo' },
  amarillo: { es: 'amarillo / amarilla', zh: '黃色', syl: 'a·ma·RI·llo / a·ma·RI·lla', c: 'amarillo' },
  azul: { es: 'azul', zh: '藍色', syl: 'a·ZUL', c: 'azul', note: '陽性陰性都一樣' },
  verde: { es: 'verde', zh: '綠色', syl: 'VER·de', c: 'verde', note: '陽性陰性都一樣' },
  rosa: { es: 'rosa', zh: '粉紅色', syl: 'RO·sa', c: 'rosa', note: '陽性陰性都一樣，所以是 un lazo rosa' },
  // 派對
  grande: { es: 'grande', zh: '大的', syl: 'GRAN·de', note: '陽性陰性都一樣' },
  pequeno: { es: 'pequeño / pequeña', zh: '小的', syl: 'pe·QUE·ño / pe·QUE·ña' },
  marron: { es: 'marrón', zh: '咖啡色', syl: 'ma·RRÓN', c: 'marron', note: '陽性陰性都一樣' },
  negro: { es: 'negro / negra', zh: '黑色', syl: 'NE·gro / NE·gra', c: 'negro' },
  blanco: { es: 'blanco / blanca', zh: '白色', syl: 'BLAN·co / BLAN·ca', c: 'blanco' },
  largo: { es: 'largo / larga', zh: '長的', syl: 'LAR·go / LAR·ga' },
  corto: { es: 'corto / corta', zh: '短的', syl: 'COR·to / COR·ta' },
};

const CHAPTERS = [
  {
    id: 'room', es: 'En casa', zh: '起床找東西', icon: 'pelota',
    words: ['pelota', 'hueso', 'manta', 'zapato', 'lampara', 'ventana'],
    learn: '點點看房間裡的東西，聽聽它們叫什麼', end: bySex(['¡Gracias! ¡Ya estoy despierto!', '謝謝！我醒囉！'], ['¡Gracias! ¡Ya estoy despierta!', '謝謝！我醒囉！'], ['¡Gracias! ¡Ya no tengo sueño!', '謝謝！我不睏了！']),
    rounds: [
      { es: '¿Dónde está la pelota?', zh: '球在哪裡？', want: ['pelota'] },
      { es: '¿Dónde está el hueso?', zh: '骨頭在哪裡？', want: ['hueso'] },
      { es: 'Tengo frío. Quiero la manta.', zh: '我好冷，想要毯子。', want: ['manta'] },
      { es: 'Dame el zapato, por favor.', zh: '請把鞋子給我。', want: ['zapato'] },
      { es: 'Enciende la lámpara, por favor.', zh: '請把檯燈打開。', want: ['lampara'] },
      { es: 'Tengo calor. Abre la ventana.', zh: '我好熱，把窗戶打開。', want: ['ventana'] },
      { es: 'Quiero jugar con la pelota.', zh: '我想玩球。', want: ['pelota'] },
      { es: '¡Mi hueso! ¿Dónde está mi hueso?', zh: '我的骨頭！我的骨頭在哪裡？', want: ['hueso'] },
    ],
  },
  {
    id: 'kitchen', es: 'El desayuno', zh: '準備早餐', icon: 'pollo',
    words: ['agua', 'pollo', 'arroz', 'zanahoria', 'manzana', 'calabaza', 'chocolate'],
    learn: '點點看廚房裡有什麼', end: ['¡Qué rico!', '真好吃！'],
    rounds: [
      { es: 'Tengo sed. Quiero agua.', zh: '我口渴，想喝水。', want: ['agua'] },
      { es: 'Tengo hambre. Quiero pollo.', zh: '我肚子餓，想吃雞肉。', want: ['pollo'] },
      { es: 'Quiero arroz y zanahoria.', zh: '我想吃飯和紅蘿蔔。', want: ['arroz', 'zanahoria'] },
      { es: '¿Hay manzana? ¡Me gusta mucho!', zh: '有蘋果嗎？我好喜歡！', want: ['manzana'] },
      { es: 'Quiero pollo con calabaza.', zh: '我想吃雞肉配南瓜。', want: ['pollo', 'calabaza'] },
      { es: 'No quiero arroz. Quiero calabaza.', zh: '我不想吃飯，想吃南瓜。', want: ['calabaza'] },
      { es: 'Me gusta la zanahoria, pero hoy quiero manzana.', zh: '我喜歡紅蘿蔔，可是今天想吃蘋果。', want: ['manzana'] },
      { es: 'Quiero arroz, pollo y zanahoria.', zh: '我想吃飯、雞肉和紅蘿蔔。', want: ['arroz', 'pollo', 'zanahoria'] },
    ],
  },
  {
    id: 'park', es: 'El parque', zh: '公園散步', icon: 'parque',
    words: ['sientate', 'tumbate', 'salta', 'corre', 'gira', 'ven', 'pata', 'quieta'],
    learn: '斯巴達只聽得懂西班牙語。每個口令都說說看', end: ['¡Qué divertido!', '真好玩！'],
    // still：說錯口令時，斯巴達照做了，但情況還在
    rounds: [
      { prop: 'charco', zh: '前面有一灘水，讓斯巴達過去，別弄髒。', want: ['salta'], alt: ['corre', 'sientate', 'tumbate'], still: '水還在前面' },
      { prop: 'palomas', zh: '鴿子在吃東西，別讓斯巴達嚇到牠們。', want: ['quieta'], alt: ['corre', 'salta', 'ven'], still: '鴿子差點飛走了' },
      { prop: 'mano', zh: '你伸出手，想跟斯巴達握握手。', want: ['pata'], alt: ['sientate', 'gira', 'tumbate'], still: '你的手還空著' },
      { prop: 'rama', zh: '樹枝好低，站著會撞到頭。', want: ['tumbate'], alt: ['salta', 'corre', 'gira'], still: '樹枝還是太低' },
      { prop: 'pelota', zh: '球滾走了，快叫斯巴達去追。', want: ['corre'], alt: ['quieta', 'sientate', 'ven'], still: '球越滾越遠了' },
      { prop: 'camara', zh: '要拍照了，請斯巴達乖乖坐好。', want: ['sientate'], alt: ['salta', 'corre', 'pata'], still: '照片會拍糊' },
      { prop: 'musica', zh: '有音樂！請斯巴達轉一圈跳舞。', want: ['gira'], alt: ['tumbate', 'quieta', 'ven'], still: '音樂還在放' },
      { prop: 'casa', zh: '該回家了，叫斯巴達過來你這邊。', want: ['ven'], alt: ['quieta', 'corre', 'tumbate'], still: '牠還沒到你身邊' },
    ],
  },
  {
    id: 'bath', es: 'El baño', zh: '洗香香', icon: 'bano',
    words: ['cabeza', 'orejas', 'nariz', 'barriga', 'patas', 'cola'],
    learn: '點點斯巴達身上，聽聽每個地方怎麼說', end: bySex(['¡Qué limpio estoy!', '我好乾淨！'], ['¡Qué limpia estoy!', '我好乾淨！'], ['¡Qué bien huelo!', '我好香喔！']),
    rounds: [
      { es: 'Lávame la cabeza, por favor.', zh: '請幫我洗頭。', want: ['cabeza'] },
      { es: 'Ahora, las orejas.', zh: '現在洗耳朵。', want: ['orejas'] },
      { es: 'Lávame la barriga. ¡Qué cosquillas!', zh: '幫我洗肚子。好癢喔！', want: ['barriga'] },
      { es: 'Ahora, las patas.', zh: '現在洗腳掌。', want: ['patas'] },
      { es: 'La nariz no. Lávame la cola.', zh: '不要洗鼻子，幫我洗尾巴。', want: ['cola'] },
      { es: 'Primero la barriga y luego la cabeza.', zh: '先洗肚子，再洗頭。', want: ['barriga', 'cabeza'], order: true },
      { es: 'Primero las patas y luego las orejas.', zh: '先洗腳掌，再洗耳朵。', want: ['patas', 'orejas'], order: true },
      { es: '¡Tengo jabón en la nariz!', zh: '我鼻子上有肥皂泡！', want: ['nariz'] },
    ],
  },
  {
    id: 'closet', es: 'El armario', zh: '打扮斯巴達', icon: 'lazo',
    words: ['lazo', 'sombrero', 'bufanda', 'flor', 'rojo', 'amarillo', 'azul', 'verde', 'rosa'],
    learn: '', end: bySex(['¡Qué guapo estoy!', '我好帥！'], ['¡Qué guapa estoy!', '我好漂亮！'], ['¡Qué elegante estoy!', '我好優雅！']),
    rounds: [
      { want: ['lazo', 'rojo'] }, { want: ['bufanda', 'rojo'] }, { want: ['sombrero', 'amarillo'] },
      { want: ['flor', 'amarillo'] }, { want: ['lazo', 'azul'] }, { want: ['bufanda', 'verde'] }, { want: ['flor', 'rosa'] },
    ],
  },
  {
    id: 'party', es: 'La fiesta', zh: '派對找朋友', icon: 'fiesta',
    words: ['grande', 'pequeno', 'marron', 'negro', 'blanco', 'largo', 'corto'],
    learn: '點點看每隻狗，聽聽斯巴達怎麼介紹', end: ['¡Qué fiesta tan bonita!', '好棒的派對！'],
    rounds: [
      { es: 'Luna es pequeña y negra.', zh: 'Luna 小小隻，是黑色的。', want: ['luna'], uses: ['pequeno', 'negro'] },
      { es: 'Bruno es grande y marrón.', zh: 'Bruno 很大隻，是咖啡色的。', want: ['bruno'], uses: ['grande', 'marron'] },
      { es: 'Rayo es pequeño y tiene las orejas largas.', zh: 'Rayo 小小隻，耳朵長長的。', want: ['rayo'], uses: ['pequeno', 'largo'] },
      { es: 'Maya es blanca y lleva una flor rosa.', zh: 'Maya 是白色的，戴著一朵粉紅色的花。', want: ['maya'], uses: ['blanco', 'flor', 'rosa'] },
      { es: 'Coco es pequeño y marrón.', zh: 'Coco 小小隻，是咖啡色的。', want: ['coco'], uses: ['pequeno', 'marron'] },
      { es: 'Kira es negra y tiene las orejas largas.', zh: 'Kira 是黑色的，耳朵長長的。', want: ['kira'], uses: ['negro', 'largo'] },
      { es: '¿Quién lleva un sombrero verde?', zh: '誰戴著綠色的帽子？', want: ['rayo'], uses: ['sombrero', 'verde'] },
      { es: '¿Quién tiene las orejas cortas y un lazo amarillo?', zh: '誰的耳朵短短的，還有黃色的蝴蝶結？', want: ['luna'], uses: ['corto', 'lazo', 'amarillo'] },
    ],
  },
];

const FRIENDS = {
  bruno: { name: 'Bruno', g: 'm', c: 'marron', ears: 'largas', size: 'grande', es: 'Es grande y marrón.', zh: '牠很大隻，是咖啡色的。' },
  luna: { name: 'Luna', g: 'f', c: 'negro', ears: 'cortas', size: 'pequeno', wear: ['lazo', 'amarillo'], es: 'Es pequeña y negra.', zh: '牠小小隻，是黑色的。' },
  kira: { name: 'Kira', g: 'f', c: 'negro', ears: 'largas', size: 'grande', wear: ['bufanda', 'rojo'], es: 'Es grande y negra.', zh: '牠很大隻，是黑色的。' },
  rayo: { name: 'Rayo', g: 'm', c: 'blanco', ears: 'largas', size: 'pequeno', wear: ['sombrero', 'verde'], es: 'Es pequeño y blanco. Tiene las orejas largas.', zh: '牠小小隻，是白色的，耳朵長長的。' },
  maya: { name: 'Maya', g: 'f', c: 'blanco', ears: 'cortas', size: 'grande', wear: ['flor', 'rosa'], es: 'Es grande y blanca. Tiene las orejas cortas.', zh: '牠很大隻，是白色的，耳朵短短的。' },
  coco: { name: 'Coco', g: 'm', c: 'marron', ears: 'cortas', size: 'pequeno', es: 'Es pequeño y marrón.', zh: '牠小小隻，是咖啡色的。' },
};

const PRAISE = [['¡Muy bien!', '很好！'], ['¡Sí!', '對！'], ['¡Gracias!', '謝謝！'], ['¡Perfecto!', '太完美了！'], ['¡Eso es!', '就是這個！']];
const GREET = h => h >= 6 && h < 13 ? ['¡Buenos días!', '早安！'] : h >= 13 && h < 20 ? ['¡Buenas tardes!', '午安！'] : ['¡Buenas noches!', '晚上好！'];
// 顏色形容詞的詞尾：陽性、陰性
const FORMS = { rojo: ['rojo', 'roja'], amarillo: ['amarillo', 'amarilla'], azul: ['azul', 'azul'], verde: ['verde', 'verde'], rosa: ['rosa', 'rosa'] };
// 遊戲裡會說的每一句西班牙語。錄音檔照這份清單產生，檔名用 clipId 算
const CHAT = [['¡Guau!', '汪！'], ['¡Hola!', '你好！'], ['¿Jugamos?', '我們來玩吧？'], [`Soy ${DOG.es}.`, `我是${DOG.zh}。`], ['Soy un bichón maltés.', '我是馬爾濟斯。'], ['¿Qué tal?', '你好嗎？']];
const CAREFUL = ['¡Cuidado! El chocolate es malo para los perros.', '小心！巧克力對狗狗有害。'];
const noIts = id => `No, ${{ las: 'esas son' }[WORDS[id].es.split(' ')[0]] || (chapterOf(id) === 'bath' ? 'esa es' : 'eso es')} ${WORDS[id].es}.`;
const chapterOf = id => CHAPTERS.find(c => c.words.includes(id)).id;
const meetLine = f => `Se llama ${f.name}. ${f.es}`, notHim = f => `No, ${f.g === 'm' ? 'ese' : 'esa'} es ${f.name}.`;
const spoken = t => t.replace(' / ', ', ');
function allLines() {
  const out = [...Object.values(WORDS).map(w => w.es), ...CHAPTERS.flatMap(c => [c.end[0], ...c.rounds.map(r => r.es).filter(Boolean)]), ...PRAISE.map(p => p[0]), ...CHAT.map(p => p[0]), ...[7, 15, 22].map(h => GREET(h)[0]), CAREFUL[0], 'Primero…', '¿Cómo?',
    ...[...chapterWords('room'), ...chapterWords('kitchen').filter(k => k !== 'chocolate'), ...chapterWords('bath')].map(noIts), ...Object.values(FRIENDS).flatMap(f => [meetLine(f), notHim(f)]), 'un', 'una', 'lazo', 'sombrero', 'bufanda', 'flor', ...Object.values(FORMS).flat()];
  for (const n of ['lazo', 'sombrero', 'bufanda', 'flor']) for (const c of Object.keys(FORMS)) out.push(`Quiero ${WORDS[n].es} ${FORMS[c][WORDS[n].g === 'm' ? 0 : 1]}.`);
  return [...new Set(out.map(spoken))];
}
const chapterWords = id => CHAPTERS.find(c => c.id === id).words;
const clipId = t => spoken(t).toLowerCase().replace(/ñ/g, 'nn').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
// 語音檔的資料夾。裡面有 index.json 時遊戲才會用：n（正常）、s（慢速）是一句一個檔，all.bin 是全部合在一起，給「下載語音」用
const VOICE = { dir: 'voice/' };
if (typeof module !== 'undefined') module.exports = { WORDS, CHAPTERS, FRIENDS, PRAISE, GREET, FORMS, CHAT, allLines, clipId, VOICE };
