/* Zama OS - batch 72: new unique rows #641-#650 (ghar ki marammat ka hisaab) */
auto('wire-length', 'Bijli ka taar', 'Kamre ke point se taar kitna lagega.', v => {
  const L = ['Bijli ka taar:'];
  let len = 0, wid = 0, points = 0, board = 1, extra = 15;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(lambai|length)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { len = Number(m[2]); return; }
    m = t.match(/^(chaudai|width)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { wid = Number(m[2]); return; }
    m = t.match(/^(point|switch|socket)\s*\|?\s*(\d+)/i); if (m) { points = Number(m[2]); return; }
    m = t.match(/^(board|meter)\s*\|?\s*(\d+)/i); if (m) { board = Number(m[2]); return; }
    m = t.match(/^(extra|bachat)\s*\|?\s*(\d+)/i); if (m) { extra = Number(m[2]); return; }
  });
  if (!len || !wid || !points) { L.push('  "lambai | 12", "chaudai | 10", "point | 4" lines do (feet me).'); return L.join('\n'); }
  const perPoint = Math.round((len + wid) * 1.1);
  const total = perPoint * points * board;
  const withExtra = Math.round(total * (1 + extra / 100));
  L.push('  Kamra ' + len + ' x ' + wid + ' | point: ' + points + ' | board: ' + board);
  L.push('  Ek point ka taar (upar se ghumake): ' + perPoint + ' feet');
  L.push('  Total: ' + total + ' feet | ' + extra + '% extra ke saath: ' + withExtra + ' feet');
  L.push('  Coil (90 metre = 295 feet) me: ' + Math.ceil(withExtra / 295) + ' coil');
  L.push('');
  L.push('  Bijli ka kaam khud mat karo. Taar ka naap likh ke electrician ko do - wo tar hila ke laga dega.');
  L.push('  Switch board ki unchai 4 feet, socket 1.5 feet - pehle se tay kar lo.');
  return L.join('\n');
});

auto('shelf-wood', 'Lakdi ka hisaab', 'Almari ya shelf ke liye lakdi kitni lagegi.', v => {
  const L = ['Lakdi ka hisaab:'];
  let len = 0, wid = 0, hgt = 0, shelves = 3, rate = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(lambai|length)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { len = Number(m[2]); return; }
    m = t.match(/^(gehrai|depth|chaudai)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { wid = Number(m[2]); return; }
    m = t.match(/^(unchai|height)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { hgt = Number(m[2]); return; }
    m = t.match(/^(khane|shelf|rack)\s*\|?\s*(\d+)/i); if (m) { shelves = Number(m[2]); return; }
    m = t.match(/^(rate|daam|sqft)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { rate = Number(m[2]); return; }
  });
  if (!len || !wid || !hgt) { L.push('  "lambai | 3", "gehrai | 1.5", "unchai | 6" lines do (feet me).'); return L.join('\n'); }
  const side = 2 * wid * hgt;
  const top = len * wid;
  const shelfArea = shelves * top;
  const total = side + top + shelfArea;
  const withCut = total * 1.2;
  L.push('  Almari: ' + len + ' x ' + wid + ' x ' + hgt + ' feet | khane: ' + shelves);
  L.push('  Lakdi: ' + (Math.round(total * 10) / 10) + ' sq ft | katne ke saath: ' + (Math.round(withCut * 10) / 10) + ' sq ft');
  if (rate) L.push('  Kharcha: ' + Math.round(withCut * rate) + ' rupaye (' + rate + ' per sq ft)');
  L.push('');
  L.push('  Peeche ki patti (back) alag lagti hai - usme 2-3 mm ki ply chalti hai, sasti hoti hai.');
  L.push('  Dukan wale se naap likh ke do: "itne sq ft ply chahiye, kat ke do". Katne ka paisa alag lete hain.');
  return L.join('\n');
});

auto('curtain-size', 'Parde ka kapda', 'Khidki ke naap se parde ka kapda.', v => {
  const L = ['Parde ka kapda:'];
  let wid = 0, hgt = 0, pleat = 2, panels = 2;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(chaudai|width)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { wid = Number(m[2]); return; }
    m = t.match(/^(unchai|height|lambai)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { hgt = Number(m[2]); return; }
    m = t.match(/^(fold|pleat|ghair)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { pleat = Number(m[2]); return; }
    m = t.match(/^(parde|panels|parda)\s*\|?\s*(\d+)/i); if (m) { panels = Number(m[2]); return; }
  });
  if (!wid || !hgt) { L.push('  "chaudai | 4", "unchai | 5" lines do (feet me).'); return L.join('\n'); }
  const clothW = wid * pleat;
  const clothH = hgt + 0.8;
  const perPanel = clothW / panels;
  L.push('  Khidki: ' + wid + ' x ' + hgt + ' feet | fold: ' + pleat + 'x | parde: ' + panels);
  L.push('  Kapde ki chaudai: ' + (Math.round(clothW * 10) / 10) + ' feet (fold ke liye ' + pleat + ' guna)');
  L.push('  Kapde ki lambai: ' + (Math.round(clothH * 10) / 10) + ' feet (upar-neeche 4-4 inch)');
  L.push('  Ek parde ka kapda: ' + (Math.round(perPanel * 10) / 10) + ' x ' + (Math.round(clothH * 10) / 10) + ' feet');
  L.push('');
  L.push('  Kapda metre me milta hai: ' + (Math.round(clothW * 0.3048 * 10) / 10) + ' metre chaudai, ' + (Math.round(clothH * 0.3048 * 10) / 10) + ' metre lambai.');
  L.push('  Silai wale ko fold ka naap batao, wo khud hisaab kar lega. Hook, ring aur rod ka kharcha alag.');
  return L.join('\n');
});

auto('putty-kg', 'Putty aur labour', 'Deewar ki putty kitni kilo lagegi.', v => {
  const L = ['Putty aur labour:'];
  let area = 0, coats = 2, rate = 0, worker = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(area|sqft|naap)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { area = Number(m[2]); return; }
    m = t.match(/^(coat|layer)\s*\|?\s*(\d+)/i); if (m) { coats = Number(m[2]); return; }
    m = t.match(/^(rate|daam|kilo)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { rate = Number(m[2]); return; }
    m = t.match(/^(mistry|labour|worker)\s*\|?\s*(\d+)/i); if (m) { worker = Number(m[2]); return; }
  });
  if (!area) { L.push('  "area | 450" (sq ft), "coat | 2", "rate | 30" (per kg) lines do.'); return L.join('\n'); }
  const kg = area * coats / 12;
  L.push('  Area: ' + area + ' sq ft | coat: ' + coats + ' | 1 kg se: 12 sq ft');
  L.push('  Putty: ' + (Math.round(kg * 10) / 10) + ' kg -> ' + Math.ceil(kg / 40) + ' bori (40 kg)');
  if (rate) L.push('  Putty ka kharcha: ' + Math.round(kg * rate) + ' rupaye');
  if (worker) L.push('  Ek mistry roz ' + worker + ' sq ft karta hai -> ' + Math.ceil(area / worker) + ' din');
  L.push('');
  L.push('  Putty se pehle deewar par seelan ka ilaaj karo - warna putty utar jayegi.');
  L.push('  Do coat ke beech 4-6 ghante chhodo, aur halka regmal (sandpaper) lagao.');
  return L.join('\n');
});

auto('roof-sheet-count', 'Chhat ki sheet', 'Chhat ke area se sheet aur patti ka hisaab.', v => {
  const L = ['Chhat ki sheet:'];
  let area = 0, sl = 8, sw = 3, overlap = 6;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(area|chhat|sqft)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { area = Number(m[2]); return; }
    m = t.match(/^(sheet\s*lambai|sl)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { sl = Number(m[2]); return; }
    m = t.match(/^(sheet\s*chaudai|sw)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { sw = Number(m[2]); return; }
    m = t.match(/^(overlap|chadh)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { overlap = Number(m[2]); return; }
  });
  if (!area) { L.push('  "area | 400" (chhat ka sq ft) lines do. "sheet lambai | 8", "sheet chaudai | 3" bhi.'); return L.join('\n'); }
  const effW = sw * (1 - overlap / 100);
  const perSheet = sl * effW;
  const sheets = Math.ceil(area / perSheet * 1.05);
  L.push('  Chhat: ' + area + ' sq ft | sheet: ' + sl + ' x ' + sw + ' feet | overlap: ' + overlap + '%');
  L.push('  Ek sheet se: ' + (Math.round(perSheet * 100) / 100) + ' sq ft');
  L.push('  Sheet chahiye: ' + sheets + ' (5% extra ke saath)');
  L.push('  Screw: ' + (sheets * 9) + ' piece (ek sheet par 9)');
  L.push('  Patti (purlin): ' + Math.ceil(area / (sl * 2)) + ' piece, sheet ki lambai ke hisaab se');
  L.push('');
  L.push('  Sheet ki motai (0.35, 0.40, 0.47 mm) par daam badalta hai - dukan par likhwao.');
  L.push('  Hawa tez wali jagah ho to screw zyada lagao. Purani chhat par naya daal rahe ho to purane screw nikal do.');
  return L.join('\n');
});

auto('fan-light-count', 'Kitne fan aur light', 'Kamre ke naap se fan, bulb aur light ki ginti.', v => {
  const L = ['Kitne fan aur light:'];
  let area = 0, use = 'kamra';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(area|naap|sqft)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { area = Number(m[2]); return; }
    m = t.match(/^(kism|use|jagah)\s*\|?\s*(.+)$/i); if (m) { use = m[2].trim().toLowerCase(); return; }
  });
  if (!area) { L.push('  "area | 120" (sq ft), "kism | kamra" lines do. Kism: kamra, dukan, hall, rasoi.'); return L.join('\n'); }
  const perFan = /dukan|hall|shop/.test(use) ? 100 : 140;
  const fans = Math.max(1, Math.ceil(area / perFan));
  const lights = Math.max(1, Math.ceil(area / 60));
  const extra = /dukan|shop/.test(use) ? 2 : 1;
  L.push('  ' + use + ': ' + area + ' sq ft');
  L.push('  Fan: ' + fans + ' (ek fan se ' + perFan + ' sq ft tak)');
  L.push('  Light/bulb: ' + lights + ' (ek se 60 sq ft)');
  L.push('  Socket: ' + extra + ' (charger/mobile ke liye)');
  L.push('');
  L.push('  LED bulb 9-12 watt kaafi hai - 60 watt ka purana bulb bijli khaata hai.');
  L.push('  Fan ke neeche light mat lagao, aadha andhera rehta hai. Switch board darwaze ke paas, 4 feet unchai par.');
  L.push('  Dukan ho to bahar ki light aur board alag rakho - bina chhat wali jagah ke liye.');
  return L.join('\n');
});

auto('hinge-lock-count', 'Darwaza ka saman', 'Ek darwaza par kitna saman lagta hai.', v => {
  const L = ['Darwaza ka saman:'];
  let doors = 1, type = 'kamra';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(darwaza|door|kitne)\s*\|?\s*(\d+)/i); if (m) { doors = Number(m[2]); return; }
    m = t.match(/^(kism|type)\s*\|?\s*(.+)$/i); if (m) { type = m[2].trim().toLowerCase(); return; }
  });
  const main = /bahar|main|gate|bahari/.test(type);
  const hinges = main ? 4 : 3;
  L.push('  Darwaze: ' + doors + ' | kism: ' + (main ? 'bahari (main)' : 'andar ka'));
  L.push('');
  L.push('  Ek darwaze par:');
  L.push('  - Kabza (hinge): ' + hinges + ' -> total ' + (doors * hinges));
  L.push('  - Lock: 1 -> total ' + doors + (main ? ' (bahari darwaze par achha lock lagao)' : ''));
  L.push('  - Tower bolt: ' + (main ? 2 : 1) + ' -> total ' + (doors * (main ? 2 : 1)));
  L.push('  - Handle: 2 (andar-bahar) -> total ' + (doors * 2));
  L.push('  - Screw: ' + (hinges * 4 + 8) + ' per darwaza -> total ' + (doors * (hinges * 4 + 8)));
  L.push('  - Aldrop/haspatal: ' + (main ? '1 (bahari ke liye zaroori)' : 'zaroorat nahi'));
  L.push('');
  L.push('  Kabza lagane se pehle darwaze ka wazan dekho - bhaari darwaze par 4 kabza lagao.');
  L.push('  Lock kharidne se pehle darwaze ki motai naapo, warna fitting nahi baithegi.');
  return L.join('\n');
});

auto('damp-fix-plan', 'Seelan ka ilaaj', 'Deewar par seelan (damp) - kya karna hai.', v => {
  const L = ['Seelan ka ilaaj:'];
  let wall = 'andar', area = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(deewar|wall|kahan)\s*\|?\s*(andar|bahar|chhat|floor|outer|inner)/i); if (m) { wall = m[2].toLowerCase(); return; }
    m = t.match(/^(area|naap|sqft)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { area = Number(m[2]); return; }
  });
  L.push('  Seelan: ' + wall + (area ? ' | area: ' + area + ' sq ft' : ''));
  L.push('');
  L.push('  Tarteeb (ulti karna bekar hai):');
  L.push('  1. Wajah dhoondo: chhat se paani, pipe ka risav, ya zameen ki nami. Bina wajah theek karne se seelan lautti hai.');
  L.push('  2. Puri putty, paint aur kamzor plaster kured ke hatao - sirf upar se paint mat karo.');
  L.push('  3. Deewar 3-4 din sukhne do. Jaldi karna = wahi problem.');
  L.push('  4. Damp-proof coat (waterproof chemical) 2 coat lagao, beech me 6 ghante.');
  L.push('  5. Phir putty, phir paint. Ek-ek coat sukha ke.');
  L.push('  6. Bahar wali deewar par cracks bharo aur chhajja/slope theek karo.');
  L.push('');
  if (area) L.push('  ' + area + ' sq ft ke liye chemical: ' + (Math.ceil(area / 40)) + ' litre andaza (dukan par confirm karo).');
  L.push('  Barish ke mausam me kaam mat karo. Seelan wali jagah par almari ya palang mat lagao - kapde kharab hote hain.');
  L.push('  Seelan bar bar aaye to mason se dekhwao, sirf paint se theek nahi hoti.');
  return L.join('\n');
});

auto('ac-tonnage', 'AC ya cooler kitna', 'Kamre ke naap se AC ka ton aur cooler ka size.', v => {
  const L = ['AC ya cooler kitna:'];
  let area = 0, sun = 'kam', people = 2;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(area|naap|sqft)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { area = Number(m[2]); return; }
    m = t.match(/^(dhoop|sun)\s*\|?\s*(kam|zyada|tez|full)/i); if (m) { sun = m[2].toLowerCase(); return; }
    m = t.match(/^(log|people|aadmi)\s*\|?\s*(\d+)/i); if (m) { people = Number(m[2]); return; }
  });
  if (!area) { L.push('  "area | 120" (sq ft), "dhoop | kam", "log | 3" lines do.'); return L.join('\n'); }
  let ton = area / 150;
  if (/zyada|tez|full/.test(sun)) ton = ton * 1.2;
  if (people > 3) ton = ton * 1.1;
  const rounded = ton <= 0.9 ? 0.75 : ton <= 1.3 ? 1 : ton <= 1.8 ? 1.5 : 2;
  L.push('  Kamra: ' + area + ' sq ft | dhoop: ' + sun + ' | log: ' + people);
  L.push('  AC: ' + rounded + ' ton');
  L.push('  Cooler: ' + (area <= 100 ? 'chhota (100 sq ft tak)' : area <= 200 ? 'darmiyana (150-200 sq ft)' : 'bada (200 sq ft se upar)') + ', 3 side khuli');
  L.push('');
  L.push('  1 ton = 150 sq ft ka andaza. Chhat seedhi dhoop me ho to ek size bada lo.');
  L.push('  AC lene se pehle bijli ka meter aur connection dekho - 1.5 ton par alag wire lagti hai.');
  L.push('  Cooler sasta chalta hai par nami badhata hai. AC me servising har saal, warna bijli zyada khata hai.');
  return L.join('\n');
});

auto('switchboard-count', 'Switch aur socket', 'Kamre me kitne switch, socket aur board.', v => {
  const L = ['Switch aur socket:'];
  let rooms = 1, points = 0, fans = 0, lights = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kamre|rooms)\s*\|?\s*(\d+)/i); if (m) { rooms = Number(m[2]); return; }
    m = t.match(/^(point|plug)\s*\|?\s*(\d+)/i); if (m) { points = Number(m[2]); return; }
    m = t.match(/^(fan)\s*\|?\s*(\d+)/i); if (m) { fans = Number(m[2]); return; }
    m = t.match(/^(light|bulb)\s*\|?\s*(\d+)/i); if (m) { lights = Number(m[2]); return; }
  });
  if (!rooms) { L.push('  "kamre | 2", "fan | 2", "light | 3", "point | 2" lines do.'); return L.join('\n'); }
  if (!fans) fans = rooms;
  if (!lights) lights = rooms * 2;
  if (!points) points = rooms * 2;
  const switches = fans + lights;
  const boards = rooms + (points > rooms ? 1 : 0);
  L.push('  ' + rooms + ' kamre | fan: ' + fans + ' | light: ' + lights + ' | socket: ' + points);
  L.push('');
  L.push('  Switch (on-off): ' + switches + ' (har fan aur light ka apna)');
  L.push('  Socket (plug): ' + points + ' + ' + rooms + ' extra (charger, TV, cooler)');
  L.push('  Board: ' + boards + ' (ek board par 6-8 switch tak)');
  L.push('  MCB: ' + Math.max(1, Math.ceil((switches + points) / 10)) + ' (10 point par ek)');
  L.push('');
  L.push('  Har kamre me kam se kam ek socket charger ke liye rakho, extension cord se kaam mat chalao.');
  L.push('  Rasoi aur bathroom ke socket par cover lagwao - paani se bachne ke liye.');
  L.push('  Board ki unchai 4 feet, aur bacchon ki pahunch se door.');
  return L.join('\n');
});
