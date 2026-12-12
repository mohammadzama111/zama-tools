/* Zama OS - batch 83: new unique rows #751-#760 (ghar ki safai ka routine) */
auto('room-clean-minutes', 'Safai ka waqt', 'Kamre ke hisaab se safai ka minute.', v => {
  const L = ['Safai ka waqt:'];
  let rooms = 0, size = 'theek', people = 1;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kamre|rooms|ginti)\s*\|?\s*(\d+)/i); if (m) { rooms = Number(m[2]); return; }
    m = t.match(/^(size|naap|bada)\s*\|?\s*(chhota|theek|bada)/i); if (m) { size = m[2].toLowerCase(); return; }
    m = t.match(/^(log|people)\s*\|?\s*(\d+)/i); if (m) { people = Number(m[2]); return; }
  });
  if (!rooms) { L.push('  "kamre | 3", "size | theek", "log | 4" lines do.'); return L.join('\n'); }
  const base = size === 'bada' ? 30 : size === 'chhota' ? 12 : 20;
  const per = Math.round(base * (1 + (people - 1) * 0.1));
  L.push('  ' + rooms + ' kamre, size ' + size + ', ' + people + ' log');
  L.push('  Ek kamra: ' + per + ' minute | sab: ' + (per * rooms) + ' minute');
  L.push('  Hafte me 2 baar: ' + Math.round(per * rooms * 2 / 60 * 10) / 10 + ' ghanta');
  L.push('');
  L.push('  Tareeka: pehle jhadu (upar se neeche), phir pocha. Ek kamre me kachra ikattha karke doosre me jao - bhaag-daud kam.');
  L.push('  Roz 10 minute wala kaam: bistar, bartan, kachra. Hafte me ek baar poora kamra.');
  L.push('  ' + people + ' log hain to kaam baant do - ek jhadu, ek pocha.');
  return L.join('\n');
});

auto('bathroom-clean-steps', 'Bathroom ki safai', 'Bathroom saaf karne ka tarteeb.', v => {
  const L = ['Bathroom ki safai:'];
  let din = 7, kya = 'poora';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(din|hafte|kitne)\s*\|?\s*(\d+)/i); if (m) { din = Number(m[2]); return; }
    m = t.match(/^(kaam|kya|type)\s*\|?\s*(poora|roz|halka|deep)/i); if (m) { kya = m[2].toLowerCase(); return; }
  });
  L.push('  Kaam: ' + kya + ' | aakhri safai: ' + din + ' din pehle');
  L.push('');
  L.push('  Tarteeb (upar se neeche, saaf se gande tak):');
  L.push('  1. Sab saman bahar nikalo.');
  L.push('  2. Shower/nal aur tap par cleaning powder, 5 minute chhodo.');
  L.push('  3. Deewar aur tiles - brush se ragdo.');
  L.push('  4. Toilet: andar brush, bahar se alag kapda. Toilet ka kapda kisi aur kaam me mat use karo.');
  L.push('  5. Basin aur mirror - saaf kapde se pochho.');
  L.push('  6. Farsh: pehle saaf paani, phir phenyl.');
  L.push('  7. Sukha kapda se tap aur tiles pochho - daag nahi rehta.');
  L.push('');
  if (din >= 10) L.push('  ' + din + ' din ho gaye - is hafte poora karo. Zyada der me kai aur fungus lag jate hain.');
  L.push('  Roz: basin dhona aur farsh ka paani sookhna. Hafte me ek baar poora.');
  L.push('  Dhyan: toilet cleaner aur bleach kabhi saath mat milao - zeher banti hai. Ventilation ke liye khidki/darwaza kholo.');
  return L.join('\n');
});

auto('kitchen-clean-order', 'Rasoi ki safai', 'Rasoi kaunse tarteeb me saaf karein.', v => {
  const L = ['Rasoi ki safai:'];
  let kaam = 'roz', time = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kaam|kya)\s*\|?\s*(roz|hafte|poora|deep|daily)/i); if (m) { kaam = m[2].toLowerCase(); return; }
    m = t.match(/^(time|minute|samay)\s*\|?\s*(\d+)/i); if (m) { time = Number(m[2]); return; }
  });
  L.push('  Kaam: ' + kaam + (time ? ' | samay: ' + time + ' minute' : ''));
  L.push('');
  L.push('  Tarteek: khane ke baad turant, aur bhaari kaam hafte me ek baar.');
  L.push('  1. Bartan: pehle glass-paani wale, phir tel wale. Tel wale me garam paani.');
  L.push('  2. Chulha (stove): garam rehne par saaf karo - thanda hone par masala chipak jata hai.');
  L.push('  3. Slab (platform): jahan khana kata, wahi pehle. Namak-paani se saaf.');
  L.push('  4. Farsh: pehle jhadu, phir pocha. Rasoi me tel girta hai - thoda phenyl daalo.');
  L.push('  5. Kachra: roz shaam ko bahar. Rasoi ka kachra raat bhar rakhne se badbu aur makkhi.');
  L.push('');
  L.push('  Hafte me ek baar: almari ke bahar, fridge ka bahar, chimney/chhajja, aur parde.');
  L.push('  Kaam karte waqt hi saaf karo - ek bartan dhote raho, aakhir me dher nahi banega.');
  if (time) L.push('  ' + time + ' minute roz kaafi hai agar roz karo. ' + (time * 7) + ' minute hafte me ikattha karna mushkil hota hai.');
  return L.join('\n');
});

auto('fridge-clean-steps', 'Fridge ki safai', 'Fridge saaf karne ka tarteeb aur samay.', v => {
  const L = ['Fridge ki safai:'];
  let din = 30, saman = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(din|hafte|mahine)\s*\|?\s*(\d+)/i); if (m) { din = Number(m[2]); return; }
    m = t.match(/^(saman|item|cheezein)\s*\|?\s*(\d+)/i); if (m) { saman = Number(m[2]); return; }
  });
  L.push('  Aakhri safai: ' + din + ' din pehle' + (saman ? ' | saman: ' + saman + ' cheezein' : ''));
  L.push('');
  L.push('  Tarteek:');
  L.push('  1. Fridge ka plug nikaalo (ya temperature full thanda karke jaldi karo).');
  L.push('  2. Sab saman ek dabbe me nikalo - doodh, sabzi, achar.');
  L.push('  3. Khane layak cheez check karo: jo kharab ho, phenko. Kholi hui cheez par tarikh dekho.');
  L.push('  4. Shelf nikaal ke paani se dho - garam paani se plastic kadak ho sakta hai, halka garam lo.');
  L.push('  5. Andar soda aur paani se pochho (badbu jata hai).');
  L.push('  6. Freezer ki barf jama ho to hata do - zyada barf se bijli zyada lagti hai.');
  L.push('  7. Sab kuch sukha ke wapas rakho, tarikh wali cheez aage.');
  L.push('');
  if (din >= 45) L.push('  ' + din + ' din ho gaye - is hafte karo. Andar ki badbu se pata chalta hai.');
  L.push('  Har mahine ek baar. Roz: kharab cheez nikaalo, bartan dhak ke rakho.');
  L.push('  Garam khana seedha mat rakho - pehle thanda karo. Isse fridge par bojh kam padta hai.');
  return L.join('\n');
});

auto('dust-control-steps', 'Dhool ka ilaaj', 'Ghar me dhool kam karne ke tareeke.', v => {
  const L = ['Dhool ka ilaaj:'];
  let kahan = '', mausam = 'normal';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kahan|jagah|kamra)\s*\|?\s*(.+)$/i); if (m) { kahan = m[2].trim(); return; }
    m = t.match(/^(mausam|weather)\s*\|?\s*(garmi|sardi|barish|normal)/i); if (m) { mausam = m[2].toLowerCase(); return; }
  });
  L.push('  Jagah: ' + (kahan || 'poore ghar') + ' | mausam: ' + mausam);
  L.push('');
  L.push('  Dhool ke 4 srot: bahar se aane wali hawa, darwaza-khidki, jute, aur kapde/bistar.');
  L.push('');
  L.push('  Tareeke:');
  L.push('  1. Jute ghar ke andar mat utaaro - bahar ya darwaze par rakho.');
  L.push('  2. Khidki par parda, aur safai ke waqt khidki band.');
  L.push('  3. Bistar roz jhaado - dhool sabse zyada wahin baithti hai.');
  L.push('  4. Pochha geele kapde se, sookhe jhadu ke baad - dhool udti nahi.');
  L.push('  5. Almari ke upar aur palang ke neeche hafte me ek baar.');
  if (/garmi/.test(mausam)) L.push('  Garmi me dhool zyada - khidki subah band rakho, shaam ko kholo.');
  if (/barish/.test(mausam)) L.push('  Barish me dhool kam, par geelapan se deewar par daag - sookha kapda use karo.');
  L.push('');
  L.push('  Saans ya aankh me dikkat hoti ho to dhool wale kaam me kapda (mask) baandh lo, aur safai ke baad munh dho lo.');
  L.push('  Ghar ke bahar jute utaarne se andar ki dhool aadhi ho jati hai - sabse sasta tareeka.');
  return L.join('\n');
});

auto('broom-mop-life', 'Jhadu aur pocha', 'Kab badalna hai - hisaab.', v => {
  const L = ['Jhadu aur pocha:'];
  let jhadu = 0, pocha = 0, log = 1;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(jhadu|broom)\s*\|?\s*(\d+)/i); if (m) { jhadu = Number(m[2]); return; }
    m = t.match(/^(pocha|mop)\s*\|?\s*(\d+)/i); if (m) { pocha = Number(m[2]); return; }
    m = t.match(/^(log|people)\s*\|?\s*(\d+)/i); if (m) { log = Number(m[2]); return; }
  });
  L.push('  Jhadu: ' + (jhadu || 0) + ' mahine purani | pocha: ' + (pocha || 0) + ' mahine | log: ' + log);
  L.push('');
  const jLife = log > 4 ? 4 : 6;
  const pLife = log > 4 ? 2 : 3;
  L.push('  Jhadu ki umar: ' + jLife + ' mahine' + (jhadu >= jLife ? ' - BADAL DO, baal mud gaye honge.' : ' - ' + (jLife - jhadu) + ' mahine bache.'));
  L.push('  Pocha ki umar: ' + pLife + ' mahine' + (pocha >= pLife ? ' - BADAL DO, dhaage gale honge.' : ' - ' + (pLife - pocha) + ' mahine bache.'));
  L.push('');
  L.push('  Purani jhadu se dhool uth kar wapas baithti hai - mehnat zaya. Naya lena sasta padta hai.');
  L.push('  Jhadu ko mahine me ek baar dhoop me rakho, pocha dhote waqt thoda phenyl daalo.');
  L.push('  Pocha ka paani roz badlo - wahi paani se ghar me badbu failti hai.');
  return L.join('\n');
});

auto('cleaning-supplies-list', 'Safai ka saman', 'Ghar me safai ka kya rakhein.', v => {
  const L = ['Safai ka saman:'];
  let budget = 0, ghar = 'normal';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(budget|kharcha|paisa)\s*\|?\s*(\d+)/i); if (m) { budget = Number(m[2]); return; }
    m = t.match(/^(ghar|size)\s*\|?\s*(chhota|normal|bada)/i); if (m) { ghar = m[2].toLowerCase(); return; }
  });
  L.push('  Ghar: ' + ghar + (budget ? ' | budget: ' + budget + ' rupaye mahina' : ''));
  L.push('');
  L.push('  Zaroori (kam se kam):');
  L.push('  - Jhadu aur pocha (2 kapde: ek rasoi, ek baaki ghar)');
  L.push('  - Surf/powder (kapde), sabun (bartan), phenyl (farsh)');
  L.push('  - Toilet cleaner aur ek alag brush');
  L.push('  - Sukha kapda (pochhne ke liye) aur ek geele ke liye');
  L.push('  - Dustbin ke liye theli');
  L.push('');
  L.push('  Rakho par sambhal ke:');
  L.push('  - Bleach (kabhi toilet cleaner ke saath nahi)');
  L.push('  - Acid (bartan aur farsh par nahi, sirf toilet me)');
  L.push('  - Keede marne wali dawa (bachchon se door, khane se door)');
  L.push('');
  if (budget) L.push('  ' + budget + ' rupaye me: ' + (budget < 500 ? 'sirf jhadu, pocha, surf aur sabun - baaki agle mahine.' : 'poora basic saman aa jata hai.'));
  L.push('  Bade dabbe me lena sasta padta hai, par bleach aur acid chhote le - purane ho jate hain.');
  L.push('  Har cheez par label aur dhakkan - bachche aur jaanwar galti se na pi lein.');
  return L.join('\n');
});

auto('sofa-mattress-clean', 'Gadda aur sofa', 'Gadda aur sofa saaf karne ka tareeka.', v => {
  const L = ['Gadda aur sofa:'];
  let kya = 'gadda', mahine = 0, daag = 'nahi';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kya|cheez)\s*\|?\s*(gadda|sofa|takhiya|takiya|rajai|curtain)/i); if (m) { kya = m[2].toLowerCase(); return; }
    m = t.match(/^(mahine|kitne|aakhri)\s*\|?\s*(\d+)/i); if (m) { mahine = Number(m[2]); return; }
    m = t.match(/^(daag|stain)\s*\|?\s*(haan|nahi|yes|no)/i); if (m) { daag = m[2].toLowerCase(); return; }
  });
  L.push('  Cheez: ' + kya + (mahine ? ' | aakhri safai: ' + mahine + ' mahine pehle' : '') + ' | daag: ' + daag);
  L.push('');
  L.push('  Tarteek (sab par ek jaisa):');
  L.push('  1. Pehle vacuum ya jhaadu se sookha kachra - dhool neeche jati hai.');
  L.push('  2. Thoda soda 30 minute ke liye chhidko - badbu aur nami kheenchta hai, phir sookh lo.');
  L.push('  3. Daag par halka sabun aur thoda paani, kapde se dabao - ragdo nahi (failta hai).');
  L.push('  4. Dhoop me 2-3 ghante rakho - dhoop se keede marte hain. Zyada der se kapda phika padta hai.');
  L.push('  5. Poora sukhne ke baad hi wapas bichhao, warna andar se seeleya lag jata hai.');
  L.push('');
  if (/gadda|takhiya|takiya/.test(kya)) L.push('  Gadda: 3-4 mahine me ek baar palat do (upar-neeche). Takhiya har mahine dho - chehra wahin lagta hai.');
  if (/sofa/.test(kya)) L.push('  Sofa: cover ho to cover dhote raho - asli sofa kam ganda hota hai.');
  if (mahine >= 6) L.push('  ' + mahine + ' mahine ho gaye - is hafte kar lo, khaas kar barish se pehle.');
  L.push('  Roz: bistar seedha karo aur 15 minute khula rakho - nami nikal jati hai.');
  return L.join('\n');
});

auto('monsoon-cleaning', 'Barish ke baad safai', 'Barish ke mausam me ghar ka dhyan.', v => {
  const L = ['Barish ke baad safai:'];
  let kahan = '';
  lines(v).forEach(l => { const m = l.match(/^(kahan|jagah)\s*\|?\s*(.+)$/i); if (m) kahan = m[2].trim(); });
  L.push('  Jagah: ' + (kahan || 'poora ghar'));
  L.push('');
  L.push('  Barish me 7 cheezein dekho:');
  L.push('  1. Chhat se paani tapak raha hai? Bartan rakho aur jaldi theek karo - deewar jaldi kharab hoti hai.');
  L.push('  2. Naali (drain) saaf hai? Patton se band ho to chhat par paani rukta hai.');
  L.push('  3. Deewar par geela daag (seelan) - 2 din me dikhe to safai aur waterproof karo.');
  L.push('  4. Almari ke peeche aur palang ke neeche - wahan fungus sabse pehle lagta hai.');
  L.push('  5. Jute bahar, aur geele jute ghar me mat laao.');
  L.push('  6. Kapde poore sookhne do - adhoora sookha kapda badbu deta hai.');
  L.push('  7. Kachra roz bahar - barish me makkhi aur machhar badhte hain.');
  L.push('');
  L.push('  Machhar se bachao: paani kahin rukne na do - gamle, tyre, tanki ka dhakkan.');
  L.push('  Barish ke baad ek baar poora ghar sookha pochha - nami kam hoti hai.');
  L.push('  Bijli ke switch geele haath se mat chhuo. Paani tapak raha ho to us kamre ka MCB band karo.');
  return L.join('\n');
});

auto('ghar-safai-checklist', 'Safai ka checklist', 'Roz, hafte aur mahine ka safai kaam.', v => {
  const L = ['Safai ka checklist:'];
  let log = 1, kamre = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(log|people)\s*\|?\s*(\d+)/i); if (m) { log = Number(m[2]); return; }
    m = t.match(/^(kamre|rooms)\s*\|?\s*(\d+)/i); if (m) { kamre = Number(m[2]); return; }
  });
  L.push('  Ghar: ' + log + ' log' + (kamre ? ', ' + kamre + ' kamre' : ''));
  L.push('');
  L.push('  Roz (10-15 minute):');
  L.push('  - Bistar seedha, kamra hawa');
  L.push('  - Bartan dhone, slab saaf');
  L.push('  - Kachra bahar');
  L.push('  - Jute darwaze par');
  L.push('');
  L.push('  Hafte me (1 ghanta):');
  L.push('  - Jhadu-pocha sab kamron me');
  L.push('  - Bathroom ek baar');
  L.push('  - Kapde dhona');
  L.push('  - Farsh ke kone aur palang ke neeche');
  L.push('');
  L.push('  Mahine me (2-3 ghante):');
  L.push('  - Fridge andar se');
  L.push('  - Almari ke upar, parde, chhajja');
  L.push('  - Gadda palatna, takhiye dhona');
  L.push('  - Purani cheezein nikaalna (jo 6 mahine se use nahi hui)');
  L.push('');
  L.push('  Kaam baant do: ' + log + ' log hain to roz ka kaam ' + log + ' hisson me. Ek din ek banda, warna ek par bojh.');
  L.push('  Checklist deewar par chipka do - yaad rakhne ki zaroorat nahi.');
  return L.join('\n');
});
