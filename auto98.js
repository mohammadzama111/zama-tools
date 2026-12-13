/* Zama OS - batch 98: new unique rows #901-#910 (bakri, ghar aur school) */
auto('goat-sale-hisaab', 'Bakri ka munafa', 'Bakri kharidne se bechne tak ka hisaab - munafa ya nuksan.', v => {
  let buy = 0, feed = 0, months = 0, sell = 0, other = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(kharida|buy|kharid)\s*\|?\s*(\d+)/i); if (m) { buy = Number(m[2]); return; }
    m = l.match(/^(chara|feed|khana)\s*\|?\s*(\d+)/i); if (m) { feed = Number(m[2]); return; }
    m = l.match(/^(mahine|months)\s*\|?\s*(\d+)/i); if (m) { months = Number(m[2]); return; }
    m = l.match(/^(becha|sell|bikri)\s*\|?\s*(\d+)/i); if (m) { sell = Number(m[2]); return; }
    m = m || l.match(/^(dawa|other|anya)\s*\|?\s*(\d+)/i); if (m) { other = Number(m[2]); return; }
  });
  if (!buy || !sell) return 'Aise likho:\nkharida | 6000\nchara | 1200\nmahine | 5\nbecha | 9500\ndawa | 300';
  const feedTotal = feed * (months || 1);
  const cost = buy + feedTotal + other;
  const profit = sell - cost;
  const L = ['Kharida: ' + buy + ' | chara: ' + feed + '/mahina x ' + (months || 1) + ' = ' + feedTotal + ' | dawa: ' + other, ''];
  L.push('Poora kharch: ' + cost + ' rupaye');
  L.push('Bikri: ' + sell + ' rupaye');
  L.push((profit >= 0 ? 'MUNAFA: ' : 'NUKSAN: ') + Math.abs(profit) + ' rupaye');
  if (months) L.push('Mahine ka munafa: ' + Math.round(profit / months) + ' rupaye');
  L.push('');
  L.push('Dhyan:');
  L.push('  - Bakri ka wazan bhi likho - rate kilo par milta hai, poore jaanwar par nahi.');
  L.push('  - Chara mahine me badhta hai (sardi me zyada), isliye 10% extra jod kar rakho.');
  L.push('  - Bimari se ek bakri ja sakti hai - ek saath 2-3 paalna behtar hai.');
  L.push('  - Bechne se pehle 2-3 kharidar se rate poochho, ek par bharosa nahi.');
  L.push('  - Paisa UPI se lo to screenshot rakho, nakad ho to ginti do baar karo.');
  return L.join('\n');
});
auto('water-can-cost', 'Paani ke can ka kharcha', 'Can ya tanker se paani - mahine ka kharcha aur sasta tareeka.', v => {
  let cans = 0, rate = 0, family = 0, tanker = 0, tRate = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(can|cans|balti)\s*\|?\s*(\d+)/i); if (m) { cans = Number(m[2]); return; }
    m = l.match(/^(rate|daam)\s*\|?\s*(\d+)/i); if (m) { rate = Number(m[2]); return; }
    m = l.match(/^(log|family|bande)\s*\|?\s*(\d+)/i); if (m) { family = Number(m[2]); return; }
    m = l.match(/^(tanker|tanki)\s*\|?\s*(\d+)/i); if (m) { tanker = Number(m[2]); return; }
    m = m || l.match(/^(tanker-rate|trate)\s*\|?\s*(\d+)/i); if (m) { tRate = Number(m[2]); return; }
  });
  if (!cans || !rate) return 'Aise likho:\ncan | 8\nrate | 30\nlog | 5\ntanker | 1000\ntanker-rate | 600';
  const weekly = cans * rate;
  const monthly = Math.round(weekly * 4.3);
  const L = ['Can: ' + cans + '/hafte x ' + rate + ' rupaye | ghar me ' + (family || '____') + ' log', ''];
  L.push('Hafte ka kharcha: ' + weekly + ' rupaye');
  L.push('Mahine ka kharcha: ' + monthly + ' rupaye');
  if (family) L.push('Har banda par mahine: ' + Math.round(monthly / family) + ' rupaye');
  if (tanker && tRate) {
    const litres = tanker;
    L.push('');
    L.push('Tanker: ' + litres + ' litre ' + tRate + ' rupaye = ' + (tRate / litres).toFixed(2) + ' rupaye/litre');
    const canLitres = 20;
    L.push('Can: ' + (rate / canLitres).toFixed(2) + ' rupaye/litre (20 litre can maan kar)');
    L.push((rate / canLitres) < (tRate / litres) ? 'Can sasta hai - par tanker ek hi baar me zyada paani deta hai.' : 'Tanker sasta hai - agar jagah ho to tanker bharwao.');
  }
  L.push('');
  L.push('Paani bachane ke aasan tareeke:');
  L.push('  - Munh dhone ke liye mug, nal khula na chhodo.');
  L.push('  - Kapde dhone ka paani farsh par use karo.');
  L.push('  - Tapakta nal turant theek karo - ek boond per second = mahine me 1000 litre se zyada.');
  L.push('  - Barish ka paani chhat se tanki me modne se 2 mahine ka paani bachta hai.');
  return L.join('\n');
});
auto('gas-leak-steps', 'Gas ki boo aaye', 'Cylinder se gas leak lage to turant kya karna hai.', v => {
  const L = ['Gas ki boo aaye - TURANT:', ''];
  L.push('1. Koi switch NA chalao - na on, na off. Bijli ka chingari gas jala deti hai.');
  L.push('2. Lighter, matchstick, phone - kuch nahi jalana. Phone se call bahar jaakar karo.');
  L.push('3. Regulator ka knob band karo (cylinder par), phir burner band karo.');
  L.push('4. Khidkiyan aur darwaze khol do - hawa aane do. Pankha mat chalao.');
  L.push('5. Sab log bahar niklo, padosiyon ko batao.');
  L.push('6. Gas agency ko call karo (number cylinder ke bill par hota hai), ya 1906 par.');
  L.push('7. Boo na jaye to thana/fire brigade ko batao. Khud andar jaakar check karne ki koshish mat karo.');
  L.push('');
  L.push('Aag lag jaye to:');
  L.push('  - Cylinder ko hilane ki koshish mat karo.');
  L.push('  - Geela kapda odh kar neeche jhuk kar bahar niklo (dhuaan upar hota hai).');
  L.push('  - 101 par call karo.');
  L.push('');
  L.push('Leak ka pata lagane ka sahi tareeka: sabun ka jhaag pipe aur regulator par lagao - bulb bane to leak hai. Matchstick se kabhi nahi.');
  L.push('Har 2 saal me rubber pipe badlo, aur pipe par date likh do. Cylinder leta kar rakho, khada nahi.');
  L.push('Chhote bachchon ko chulha se door rakho, aur regulator ka knob kaise band karte hain, ghar ke bade sabko pata ho.');
  return L.join('\n');
});
auto('holiday-homework-plan', 'Chhutti ka homework', 'Chhutti ke din aur homework ka kaam - roz ka batwara banao.', v => {
  let days = 0, pages = 0, subjects = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(din|days|chhutti)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
    m = l.match(/^(kaam|pages|sawal)\s*\|?\s*(\d+)/i); if (m) { pages = Number(m[2]); return; }
    m = m || l.match(/^(subject|vishay)\s*\|?\s*(\d+)/i); if (m) { subjects = Number(m[2]); return; }
  });
  if (!days || !pages) return 'Aise likho:\ndin | 20\nkaam | 120\nsubject | 5';
  const workDays = Math.max(1, days - 4);
  const perDay = Math.ceil(pages / workDays);
  const L = ['Chhutti: ' + days + ' din | kaam: ' + pages + (subjects ? ' | subject: ' + subjects : ''), ''];
  L.push('Aaram ke din: 4 (pehla din, aakhri din, aur 2 beech me)');
  L.push('Kaam ke din: ' + workDays);
  L.push('Roz ka kaam: ' + perDay + ' (pages/sawal)');
  L.push('');
  L.push('Roz ka plan:');
  L.push('  - Subah 1 ghanta: naya kaam (sabse mushkil subject).');
  L.push('  - Shaam 40 minute: jo kal chhoot gaya, wo pehle.');
  L.push('  - Raat 10 minute: kal ka kaam dekh lo, kitaab tayyar rakho.');
  if (subjects) L.push('  - Har subject baari-baari: roz ek subject, taaki mann na bhare.');
  L.push('');
  L.push('Kaam kaise karein:');
  L.push('  - Pehle sabse mushkil subject, thakne se pehle.');
  L.push('  - 25 minute padho, 5 minute uth kar chalo - lambe ghante me dhyan nahi lagta.');
  L.push('  - Copy me tareekh likho, taaki pata rahe kahan tak hua.');
  L.push('  - Aakhri 3 din sirf revision, naya kaam nahi.');
  L.push('Chhutti ke aakhir me ek din poora khaali rakho - school khulte waqt thakan nahi honi chahiye.');
  return L.join('\n');
});
auto('festival-shopping-list', 'Tyohar ki shopping', 'Eid ya kisi tyohar ka saman aur budget - pehle se list banao.', v => {
  let budget = 0, people = 0;
  const items = [];
  lines(v).forEach(l => {
    let m = l.match(/^(budget|paisa)\s*\|?\s*(\d+)/i); if (m) { budget = Number(m[2]); return; }
    m = l.match(/^(log|family|bande)\s*\|?\s*(\d+)/i); if (m) { people = Number(m[2]); return; }
    const p = l.split('|').map(s => s.trim());
    if (p.length >= 2 && Number(p[1].replace(/[^\d]/g, ''))) items.push({ what: p[0], cost: Number(p[1].replace(/[^\d]/g, '')) });
  });
  if (!items.length) return 'Aise likho:\nbudget | 8000\nlog | 5\nkapde | 3000\nmithai | 1200\nbuzurg ko tohfa | 1000\ngas | 900';
  const total = items.reduce((a, b) => a + b.cost, 0);
  const L = ['Budget: ' + (budget || total) + ' rupaye' + (people ? ' | ghar me ' + people + ' log' : ''), ''];
  items.slice().sort((a, b) => b.cost - a.cost).forEach(i => {
    const pct = Math.round(i.cost / (budget || total) * 100);
    L.push('  ' + i.what + ': ' + i.cost + ' (' + pct + '%)');
  });
  L.push('');
  L.push('Total: ' + total + ' rupaye');
  if (budget) {
    L.push(total > budget ? 'BUDGET SE ' + (total - budget) + ' ZYADA - kuch kam karo.' : (budget - total) + ' rupaye bach rahe hain.');
    if (total > budget) {
      const cut = items.slice().sort((a, b) => b.cost - a.cost)[0];
      L.push('Sabse bada kharch "' + cut.what + '" hai (' + cut.cost + ') - wahin se kam karo, chhoti cheezon se nahi.');
    }
  }
  L.push('');
  L.push('Kaam ki baat:');
  L.push('  - Pehle zaroori (kapde, khana, gas), phir dikhawa (sajawat, naye parde).');
  L.push('  - Shopping ek hi din me na karo - 3 jagah ke daam poochhne se 20-30% bachta hai.');
  L.push('  - Kapde tyohar se 2 hafte pehle lo, aakhri hafte me mehnga milta hai.');
  L.push('  - Buzurg aur bachchon ka tohfa alag rakho - baad me "paisa nahi bacha" hota hai.');
  L.push('  - Udhaar par shopping nahi - tyohar ke baad mahina mushkil ho jata hai.');
  L.push('  - Kitna kharch hua, ek kaagaz par likho - agle saal andaaza ho jayega.');
  return L.join('\n');
});
auto('pocket-money-plan', 'Jeb kharch ka plan', 'Jeb kharch kitna milta hai - kis par kitna, aur bachat kaise.', v => {
  let total = 0, days = 30;
  lines(v).forEach(l => {
    let m = l.match(/^(paisa|total|jeb)\s*\|?\s*(\d+)/i); if (m) { total = Number(m[2]); return; }
    m = m || l.match(/^(din|days|mahina)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
  });
  if (!total) return 'Aise likho:\npaisa | 1500\ndin | 30';
  const perDay = Math.floor(total / days);
  const L = ['Jeb kharch: ' + total + ' rupaye | ' + days + ' din', ''];
  L.push('Roz: ' + perDay + ' rupaye');
  L.push('');
  L.push('Batwara (aisa hi rakho):');
  L.push('  - 60% khana-peena aur aana-jaana: ' + Math.round(total * 0.6) + ' rupaye');
  L.push('  - 25% apni cheez (kitaab, kapde, recharge): ' + Math.round(total * 0.25) + ' rupaye');
  L.push('  - 15% bachat (chhua na jaye): ' + Math.round(total * 0.15) + ' rupaye');
  L.push('');
  L.push('Bachat ka tareeka:');
  L.push('  - Bachat ka paisa pehle alag rakho, phir kharch karo.');
  L.push('  - Roz ka kharch likho (phone me hi) - 3 din me pata chal jata hai paisa kahan jata hai.');
  L.push('  - Mahine ke aakhir me jo bacha, usse agle mahine ki bachat badhao.');
  L.push('  - Dost ke peeche kharch na karo - dikhawa jeb khaali karta hai.');
  L.push('');
  L.push('Dhyan:');
  L.push('  - Udhaar dene ki aadat na daalo, khaas kar dost ko - dosti aur paisa dono jate hain.');
  L.push('  - Online game aur app ke "coins" par paisa nahi - wo kabhi wapas nahi aata.');
  L.push('  - Kisi ko OTP ya UPI PIN na batao, chahe dost ho.');
  return L.join('\n');
});
auto('exam-result-recheck', 'Result galat lage', 'Number kam aaye ya galti lage - recheck aur re-evaluation ka process.', v => {
  let board = '', marks = '', days = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(board|exam|class)\s*\|?\s*(.+)$/i); if (m) { board = m[2].trim(); return; }
    m = l.match(/^(marks|number|ank)\s*\|?\s*(.+)$/i); if (m) { marks = m[2].trim(); return; }
    m = m || l.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
  });
  const L = ['Result' + (board ? ': ' + board : '') + (marks ? ' | marks: ' + marks : '') + (days ? ' | result ko ' + days + ' din hue' : ''), ''];
  L.push('Sabse pehle yeh dekho:');
  L.push('  1. Marksheet par har subject ke number aur total jod kar dekho - jodne me galti hoti hai.');
  L.push('  2. Practical aur theory ke number alag-alag likhe hote hain - dono milao.');
  L.push('  3. Grace/fail subject ka rule board ke niyam me hota hai.');
  L.push('');
  L.push('Recheck vs re-evaluation:');
  L.push('  - Recheck: sirf judne aur likhe number ki jaanch (chhota fee, jaldi result).');
  L.push('  - Re-evaluation: copy dobara jaanch (zyada fee, zyada waqt, number badh bhi sakte hain aur kam bhi).');
  L.push('');
  L.push('Process (aam taur par):');
  L.push('  1. Board ki site par recheck/re-evaluation ka form aur last date dekho (result ke 15-30 din me hi hota hai).');
  L.push('  2. Fee online bharo, receipt rakho, form ka print/screenshot lo.');
  L.push('  3. School se bhi baat karo - school ke through bhi form jata hai.');
  L.push('  4. Result aane par marksheet dobara milti hai - usme number badle hote hain.');
  L.push('');
  L.push('Dhyan:');
  L.push('  - Last date ke baad koi request nahi mani jaati - aaj hi date check karo.');
  L.push('  - Har subject ke liye alag fee hoti hai - poora paisa ek subject par na lagao, jahan pakka shak ho wahan lagao.');
  L.push('  - Re-evaluation me number kam bhi ho sakte hain, yeh risk hota hai.');
  L.push('  - Result ke baad admission ki date bhi chalti rehti hai - dono saath dekho, admission na chhodo.');
  if (days > 20) L.push('');
  if (days > 20) L.push('Result ko ' + days + ' din ho gaye - zyadatar board 15-30 din me form band kar dete hain. Aaj hi board ki site kholo.');
  return L.join('\n');
});
auto('bike-paper-renewal', 'Bike ke kaghaz', 'Insurance, PUC aur RC ki tareekhein - kab kya karana hai.', v => {
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 2) return;
    const m = p[1].match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})/);
    if (!m) return;
    let y = Number(m[3]); if (y < 100) y += 2000;
    rows.push({ what: p[0], date: new Date(y, Number(m[2]) - 1, Number(m[1])) });
  });
  if (!rows.length) return 'Aise likho:\ninsurance | 12/03/2027\nPUC | 20/01/2027\nRC | 05/08/2035';
  const today = new Date();
  const L = ['Bike ke kaghaz (aaj ' + today.getDate() + '/' + (today.getMonth() + 1) + '/' + today.getFullYear() + '):', ''];
  rows.sort((a, b) => a.date - b.date).forEach(r => {
    const days = Math.ceil((r.date - today) / 86400000);
    const ds = r.date.getDate() + '/' + (r.date.getMonth() + 1) + '/' + r.date.getFullYear();
    let line = '  ' + r.what + ': ' + ds + ' - ';
    if (days < 0) line += 'EXPIRE ho gaya (' + Math.abs(days) + ' din pehle) - turant karwao, challan kat sakta hai';
    else if (days <= 30) line += 'sirf ' + days + ' din baaki';
    else line += days + ' din baaki';
    L.push(line);
  });
  L.push('');
  L.push('Kahan se:');
  L.push('  - Insurance: online (company ki site/app) ya agent se. Purani policy ki copy paas rakho, NCB ka fayda milta hai.');
  L.push('  - PUC: nazdiki fuel pump par, 10 minute me ho jata hai. Receipt rakho.');
  L.push('  - RC renewal: RTO / parivahan site par online (15 saal ke baad).');
  L.push('  - Address badla ho to RC me bhi badalwao, warna challan par purana pata aata hai.');
  L.push('');
  L.push('Dhyan:');
  L.push('  - Insurance expire hone ke baad naya lene par inspection karani pad sakti hai - samay par karwao.');
  L.push('  - Sab kaghaz (RC, insurance, PUC) ki photo phone me rakho aur ek copy ghar par.');
  L.push('  - Bike par kaghaz rakho - police check me kaam aate hain.');
  L.push('  - Insurance ki tareekh phone me reminder laga do, 15 din pehle.');
  return L.join('\n');
});
auto('cooler-servicing', 'Cooler ki safai', 'Cooler garmi se pehle theek karo - step by step aur kab.', v => {
  let last = null, size = '';
  lines(v).forEach(l => {
    let m = l.match(/(\d{1,2})[\/-](\d{1,2})[\/-](\d{2,4})/);
    if (m && !last) { let y = Number(m[3]); if (y < 100) y += 2000; last = new Date(y, Number(m[2]) - 1, Number(m[1])); return; }
    m = l.match(/^(size|litre|tanki)\s*\|?\s*(.+)$/i); if (m) { size = m[2].trim(); return; }
  });
  const L = ['Cooler ki safai' + (size ? ' (' + size + ')' : ''), ''];
  if (last) {
    const days = Math.ceil((new Date().getTime() - last.getTime()) / 86400000);
    L.push('Aakhri safai ' + days + ' din pehle - garmi me har 15-20 din me paani badlo aur safai karo.');
    L.push('');
  }
  L.push('Kaise (garmi shuru hone se pehle ek baar poora):');
  L.push('  1. Plug nikaalo. Paani poori tarah nikaal do.');
  L.push('  2. Cooling pad (ghas wala net) nikaalo, dhoop me sookho, halka brush se jhaado.');
  L.push('  3. Tanki ke andar ka keechad aur kai (algae) saaf karo - ek boond bleach ya baking soda se ragdo, phir saaf paani se 2 baar dhoo.');
  L.push('  4. Pump aur pipe check karo - chaar side ke chhote hole khule hone chahiye.');
  L.push('  5. Motor (pump) me tel na daalo, bas saaf paani se dhul jaye.');
  L.push('  6. Pankha ke blade aur jaali par jama dhool kapde se saaf karo.');
  L.push('  7. Sab jod kar 10 minute chalao, dekho paani sab taraf gir raha hai.');
  L.push('');
  L.push('Roj/mahine ka kaam:');
  L.push('  - Roz paani bharna hai, to purana paani pehle nikaalo (keechad neeche jama hota hai).');
  L.push('  - Hafte me ek baar tanki khali karke ragdo - machhar aur smell isi se aate hain.');
  L.push('  - Cooling pad sookha ho to paani chhod do, warna pump garam ho kar jal jata hai.');
  L.push('');
  L.push('Dhyan: cooler ka paani peene ke liye nahi, aur bachchon ko cooler ke paas akele na chhodo (bijli aur paani dono saath hain).');
  return L.join('\n');
});
auto('roof-leak-fix', 'Chhat tapak rahi', 'Chhat se paani tapak raha ho to kya karo - abhi aur pakka ilaaj.', v => {
  let where = '', since = 0;
  lines(v).forEach(l => {
    let m = l.match(/^(kahan|jagah)\s*\|?\s*(.+)$/i); if (m) { where = m[2].trim(); return; }
    m = m || l.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { since = Number(m[2]); return; }
  });
  const L = ['Chhat tapak rahi' + (where ? ' - ' + where : '') + (since ? ' | ' + since + ' din se' : ''), ''];
  L.push('Barish ke waqt (abhi):');
  L.push('  1. Balti ya bartan rakh do, aur paani ko raste se mod do (kambal, farash kharab hote hain).');
  L.push('  2. Chhat par chadh kar kuch mat karo - geeli chhat par girna sabse bada khatra hai.');
  L.push('  3. Bijli ke switch, fan aur light ke paas paani aaye to us kamre ki main switch band kar do.');
  L.push('  4. Geela plaster (chuna) jaldi hata do, warna deewar andar se gal jayegi.');
  L.push('  5. Chhat par paani ruk raha ho to naali (drain) patton se saaf karo - dhoop nikalne par.');
  L.push('');
  L.push('Pakka ilaaj (dhoop me):');
  L.push('  1. Daraar dhoondho - andar se tapakne ki jagah se bahar ki daraar hamesha door hoti hai. Chhat par 2-3 metre aas-paas dekho.');
  L.push('  2. Daraar ko kholo (chheni/khurpa se), dhool nikaalo, aur poori tarah sookhne do.');
  L.push('  3. Waterproofing: acrylic/elastomeric coating ya tarpaulin sheet. Sasta: cement + waterproof compound.');
  L.push('  4. Bade area ke liye ek baar brick-bat coba (chinai) + plaster + coating - sirf paint se kaam nahi chalta.');
  L.push('  5. Tanki, solar panel aur pipe ke base par bhi check karo - wahan se paani chupke se aata hai.');
  L.push('');
  L.push('Kaam karwate waqt: rate pehle tay karo, material ka bill apne naam par lo, aur 1 saal ki guarantee likhit me lo (barish ke baad dobara dikhao).');
  L.push('Barish ka mausam shuru hone se 1 mahina pehle karwana sabse sasta hai - mausam me mistri ka rate badh jata hai.');
  return L.join('\n');
});
