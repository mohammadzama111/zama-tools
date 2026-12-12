/* Zama OS - batch 74: new unique rows #659-#668 (gaadi, petrol aur service ka hisaab) */
auto('mileage-check', 'Mileage kitna', 'Kitne km aur kitne litre - average nikaalo.', v => {
  const L = ['Mileage kitna:'];
  let km = 0, litre = 0, price = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(km|doori|chale)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { km = Number(m[2]); return; }
    m = t.match(/^(litre|tel|petrol)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { litre = Number(m[2]); return; }
    m = t.match(/^(rate|daam|price)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { price = Number(m[2]); return; }
  });
  if (!km || !litre) { L.push('  "km | 300", "litre | 6", "rate | 106" lines do.'); return L.join('\n'); }
  const mil = km / litre;
  L.push('  ' + km + ' km me ' + litre + ' litre -> mileage ' + (Math.round(mil * 10) / 10) + ' km/litre');
  if (price) {
    L.push('  Ek km ka kharcha: ' + (Math.round(price / mil * 100) / 100) + ' rupaye');
    L.push('  Roz 20 km chalo to mahine ka: ' + Math.round(20 * 30 * price / mil) + ' rupaye');
  }
  L.push('');
  if (mil < 35) L.push('  Mileage kam hai. Hawa pressure, chained, aur brake check karo. Dheere chalao - 40-50 km/h par sabse kam tel lagta hai.');
  else L.push('  Mileage theek hai. Poore bharne par hi naapo, aadha tank par hisaab galat aata hai.');
  L.push('  Naapne ka sahi tareeka: tank poora bharo, km likho, phir poora bharo - tab litre aur km ka hisaab karo.');
  return L.join('\n');
});

auto('monthly-commute-cost', 'Roz ka safar kharcha', 'Roz ke km se mahine ka petrol kharcha.', v => {
  const L = ['Roz ka safar kharcha:'];
  let daily = 0, days = 26, mil = 45, price = 106;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(roz|daily|km)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { daily = Number(m[2]); return; }
    m = t.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
    m = t.match(/^(mileage|average)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { mil = Number(m[2]); return; }
    m = t.match(/^(rate|price|petrol)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { price = Number(m[2]); return; }
  });
  if (!daily) { L.push('  "roz | 20" (km), "din | 26", "mileage | 45", "rate | 106" lines do.'); return L.join('\n'); }
  const monthKm = daily * days;
  const litres = monthKm / mil;
  L.push('  Roz ' + daily + ' km x ' + days + ' din = ' + monthKm + ' km mahine');
  L.push('  Petrol: ' + (Math.round(litres * 10) / 10) + ' litre -> ' + Math.round(litres * price) + ' rupaye');
  L.push('  Roz ka: ' + Math.round(daily / mil * price) + ' rupaye | ek km: ' + (Math.round(price / mil * 100) / 100) + ' rupaye');
  L.push('');
  L.push('  Bus ka kiraya isse sasta ho to bus se jao - gaadi ka service aur tyre ka kharcha alag hai.');
  L.push('  Ek saathi ko saath le lo to kharcha aadha. Roz ka 20 km bacha lo to mahine ka ' + Math.round(20 * 26 / mil * price) + ' rupaye bachte hain.');
  return L.join('\n');
});

auto('service-due', 'Service kab', 'Kitne km chale - agli service kab.', v => {
  const L = ['Service kab:'];
  let lastKm = 0, nowKm = 0, gap = 3000, day = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(pichhli|last|service)\s*\|?\s*(\d+)/i); if (m) { lastKm = Number(m[2]); return; }
    let n = t.match(/^(abhi|now|km)\s*\|?\s*(\d+)/i); if (n) { nowKm = Number(n[2]); return; }
    m = t.match(/^(gap|har)\s*\|?\s*(\d+)/i); if (m) { gap = Number(m[2]); return; }
    m = t.match(/(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?/); if (m) day = m[0];
  });
  if (!lastKm || !nowKm) { L.push('  "pichhli | 12000", "abhi | 14500", "har | 3000" lines do (km me).'); return L.join('\n'); }
  const done = nowKm - lastKm;
  const left = gap - done;
  L.push('  Pichhli service: ' + lastKm + ' km | abhi: ' + nowKm + ' km');
  L.push('  Uske baad chale: ' + done + ' km | agli service: ' + (gap - done <= 0 ? 'ab due hai' : left + ' km baad'));
  L.push('  Service karwane ki km: ' + (lastKm + gap) + ' km');
  L.push('');
  if (done >= gap) L.push('  Due ho gayi hai - is hafte karwao. Der karne se engine aur mileage dono kharab hote hain.');
  else if (done >= gap * 0.8) L.push('  Paas hai - ' + left + ' km bache hain, is mahine karwa lo.');
  else L.push('  Abhi waqt hai. ' + left + ' km aur chala sakte ho.');
  L.push('  Service ke baad jo km likha ho, wo notebook me likh lo. Yahi tareeka yaad rakhne ka hai.');
  return L.join('\n');
});

auto('tyre-life', 'Tyre kab badle', 'Kitne km chale - tyre kitne mahine aur chalega.', v => {
  const L = ['Tyre kab badle:'];
  let used = 0, life = 30000, perMonth = 800;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(chale|used|km)\s*\|?\s*(\d+)/i); if (m) { used = Number(m[2]); return; }
    m = t.match(/^(life|umr|total)\s*\|?\s*(\d+)/i); if (m) { life = Number(m[2]); return; }
    m = t.match(/^(roz\s*ka|mahine|monthly|per\s*month)\s*\|?\s*(\d+)/i); if (m) { perMonth = Number(m[2]); return; }
  });
  if (!used) { L.push('  "chale | 22000" (km), "life | 30000", "mahine | 800" (mahine ke km) lines do.'); return L.join('\n'); }
  const left = life - used;
  L.push('  Tyre chala: ' + used + ' km | umr: ' + life + ' km | bacha: ' + Math.max(0, left) + ' km');
  if (left <= 0) L.push('  Km poore ho gaye - tyre badalne ka waqt hai.');
  else L.push('  Mahine ke ' + perMonth + ' km par: ' + Math.ceil(left / perMonth) + ' mahine aur');
  L.push('');
  L.push('  Km ke saath-saath yeh bhi dekho:');
  L.push('  1. Tyre ka gadda (tread) - 1.6 mm se kam ho to badlo.');
  L.push('  2. Side par daraar ya ubhaar - turant badlo, footne ka khatra.');
  L.push('  3. Hawa roz gir rahi hai - puncture ya valve kharab.');
  L.push('');
  L.push('  Dono tyre ek saath mat badlo (aage-peeche alag-alag umar theek hai). Hawa har hafte naapo - sasta tyre bachane ka tareeka yahi hai.');
  return L.join('\n');
});

auto('licence-steps', 'Licence ka tareeka', 'Driving licence ke liye kya-kya karna hai.', v => {
  const L = ['Licence ka tareeka:'];
  let age = 0, kind = 'bike';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(umar|age)\s*\|?\s*(\d+)/i); if (m) { age = Number(m[2]); return; }
    m = t.match(/^(kism|type|gaadi)\s*\|?\s*(bike|car|scooter|motorcycle|auto)/i); if (m) { kind = m[2].toLowerCase(); return; }
  });
  L.push('  Umar: ' + (age || '____') + ' | gaadi: ' + kind);
  if (age && age < 16) { L.push(''); L.push('  16 saal se kam - licence nahi milta. Gear-less bike (scooty) ke liye 16 saal, bike/car ke liye 18 saal chahiye.'); return L.join('\n'); }
  L.push('');
  L.push('  Tarteeb:');
  L.push('  1. Learning licence: online form (Sarathi portal), slot lo, office jao.');
  L.push('     Saath le jao: Aadhaar, 10th ka marksheet ya umar ka praman, 3 photo, aur medical form (36 saal se upar).');
  L.push('  2. Learning test: 20 sawal, 15 sahi chahiye. Traffic signs aur niyam padh lo.');
  L.push('  3. Learning licence 6 mahine tak chalta hai. Isi me practice karo.');
  L.push('  4. Permanent licence: 30 din baad form, phir driving test ki tarikh.');
  L.push('  5. Test me gaadi le jao, documents saath rakho. Test pass hone par licence ghar aata hai.');
  L.push('');
  L.push('  Yaad rakho: learning licence ke saath bina "L" board aur bina kisi licence wale ke gaadi chalana galat hai. Challan lagta hai.');
  L.push('  Form, fee aur slot ki tarikh apne RTO ki site par confirm karo - har jagah thoda farq hota hai.');
  return L.join('\n');
});

auto('bike-symptom-note', 'Mechanic ko kya batao', 'Gaadi ki takleef ka note - mechanic ko dikhane ke liye.', v => {
  const L = ['Mechanic ko kya batao:'];
  const syms = [];
  let km = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const m = t.match(/^(km|chale)\s*\|?\s*(\d+)/i);
    if (m) { km = Number(m[2]); return; }
    if (t.includes('|')) { const p = t.split('|').map(x => x.trim()); if (p[1]) syms.push([p[0], p[1]]); }
    else syms.push([t, '']);
  });
  L.push('  Gaadi: ______ | km: ' + (km || '______'));
  L.push('');
  if (syms.length) {
    L.push('  Takleef:');
    syms.forEach((s, i) => L.push('  ' + (i + 1) + '. ' + s[0] + (s[1] ? ' - ' + s[1] : '')));
  } else {
    L.push('  Takleef likho, jaise: "subah start nahi hoti | 3 baar kick karni padti hai"');
  }
  L.push('');
  L.push('  Mechanic se yeh poocho:');
  L.push('  1. Kya kharab hai, aur kaise pata chala?');
  L.push('  2. Kitna kharcha, aur kitna saman badlega?');
  L.push('  3. Purana saman dikhao (jo badla ho).');
  L.push('  4. Kitne din ki guarantee?');
  L.push('  5. Likh ke bill do.');
  L.push('');
  L.push('  "Dekh lo bhai" keh ke gaadi chhodna mehnga padta hai. Pehle andaaza lo, phir kaam karwao.');
  L.push('  Jo saman badla jaye, purana saman apne saath le jao.');
  return L.join('\n');
});

auto('fuel-log', 'Petrol ka hisaab', 'Bharne ke entry likho - total aur average.', v => {
  const L = ['Petrol ka hisaab:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2) return;
    const litre = Number((p[0] || '').replace(/[^\d.]/g, ''));
    const price = Number((p[1] || '').replace(/[^\d.]/g, ''));
    if (!litre) return;
    rows.push({ litre: litre, price: price || 0, day: p[2] || '' });
  });
  if (!rows.length) { L.push('  "6.2 | 660 | 10/12" jaisi lines do (litre | rupaye | tarikh).'); return L.join('\n'); }
  let litres = 0, money = 0;
  rows.forEach(r => { litres += r.litre; money += r.price; });
  L.push('  Bhar: ' + rows.length + ' baar | kul: ' + (Math.round(litres * 10) / 10) + ' litre');
  L.push('  Kul kharcha: ' + money + ' rupaye | ausat rate: ' + (litres ? Math.round(money / litres * 100) / 100 : 0) + ' rupaye/litre');
  L.push('  Ek bharne me ausat: ' + (Math.round(litres / rows.length * 10) / 10) + ' litre');
  L.push('');
  L.push('  Rate badal raha hai to pata chalta hai kab bharwana sasta tha. Mahine ke aakhir me jod ke apne petrol ka budget banao.');
  L.push('  Kilometre bhi likho to mileage ka poora hisaab ho jata hai - "Mileage kitna" tool me daal do.');
  return L.join('\n');
});

auto('bike-service-items', 'Service me kya hota', 'Service me kya-kya check hota hai aur kya kehna hai.', v => {
  const L = ['Service me kya hota:'];
  let km = 0, type = 'normal';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(km|chale)\s*\|?\s*(\d+)/i); if (m) { km = Number(m[2]); return; }
    m = t.match(/^(kism|type)\s*\|?\s*(normal|bada|engine|major)/i); if (m) { type = m[2].toLowerCase(); return; }
  });
  L.push('  Km: ' + (km || '______') + ' | service: ' + type);
  L.push('');
  L.push('  Har service me yeh hona chahiye:');
  L.push('  1. Engine oil badalna.');
  L.push('  2. Hawa filter saaf ya naya.');
  L.push('  3. Chain ki safai aur grease (bike me).');
  L.push('  4. Brake check - aage-peeche.');
  L.push('  5. Tyre ki hawa aur gadda.');
  L.push('  6. Battery ka paani (purani battery) aur terminal saaf.');
  L.push('  7. Sabji (clutch/accelerator cable) ki setting.');
  if (/bada|major/.test(type)) {
    L.push('  8. Spark plug, brake shoe/pad, aur petrol filter.');
    L.push('  9. Coolant (scooty me).');
  }
  L.push('');
  L.push('  Service se pehle: "kitna kharcha hoga, aur kya-kya badloge?" - likhwa lo.');
  L.push('  Service ke baad ek line likho: km, tarikh, kya badla, kitna diya. Agli baar kaam aata hai.');
  L.push('  Har 3,000 km ya 3 mahine - jo pehle aaye.');
  return L.join('\n');
});

auto('petrol-share', 'Petrol ka batwara', 'Saath chalne walon me petrol ka hisaab.', v => {
  const L = ['Petrol ka batwara:'];
  let km = 0, mil = 45, price = 106, people = 2, driver = 'haan';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(km|doori)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { km = Number(m[2]); return; }
    m = t.match(/^(mileage|average)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { mil = Number(m[2]); return; }
    m = t.match(/^(rate|price|petrol)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { price = Number(m[2]); return; }
    m = t.match(/^(log|people|dost)\s*\|?\s*(\d+)/i); if (m) { people = Number(m[2]); return; }
    m = t.match(/^(gaadi|driver)\s*\|?\s*(meri|mine|haan|nahi)/i); if (m) { driver = m[2].toLowerCase(); return; }
  });
  if (!km) { L.push('  "km | 120", "log | 3", "mileage | 45", "rate | 106" lines do. "gaadi | meri" bhi.'); return L.join('\n'); }
  const cost = km / mil * price;
  const share = cost / people;
  L.push('  ' + km + ' km | ' + people + ' log | kharcha: ' + Math.round(cost) + ' rupaye');
  L.push('  Har ek ka hissa: ' + Math.round(share) + ' rupaye');
  if (/meri|mine|haan/.test(driver)) {
    L.push('  Gaadi aapki hai - service aur tyre ka kharcha aapka. Baki log petrol ka hissa dein to insaaf hai.');
    L.push('  Ya gol-gol karo: agli baar doosra bharwa de.');
  } else {
    L.push('  Gaadi kisi aur ki hai to usko thoda kam lena chahiye, ya agli baar aap bharwa do.');
  }
  L.push('');
  L.push('  Paisa lete waqt jhijhak mat karo - pehle se tay karo, baad me dosti kharab hoti hai.');
  return L.join('\n');
});

auto('trip-fuel-stops', 'Safar me petrol', 'Lambi doori - kahan bharwana padega.', v => {
  const L = ['Safar me petrol:'];
  let km = 0, mil = 45, tank = 10, price = 106;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(doori|km|trip)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { km = Number(m[2]); return; }
    m = t.match(/^(mileage|average)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { mil = Number(m[2]); return; }
    m = t.match(/^(tank|capacity)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { tank = Number(m[2]); return; }
    m = t.match(/^(rate|price)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { price = Number(m[2]); return; }
  });
  if (!km) { L.push('  "doori | 320" (km), "mileage | 45", "tank | 10" (litre) lines do.'); return L.join('\n'); }
  const range = mil * tank;
  const litres = km / mil;
  L.push('  Doori: ' + km + ' km | ek tank me: ' + Math.round(range) + ' km');
  L.push('  Lagenge: ' + (Math.round(litres * 10) / 10) + ' litre -> ' + Math.round(litres * price) + ' rupaye');
  L.push('  Bharwane ki baar: ' + Math.max(1, Math.ceil(km / range)));
  L.push('');
  const stops = Math.max(0, Math.ceil(km / (range * 0.8)) - 1);
  L.push(stops ? '  Raste me ' + stops + ' baar bharwana padega (80% tank par bharwao, khali hone ka intezar mat karo).' : '  Ek tank me ho jayega - bhar ke niklo.');
  L.push('  Reserve par chalne se petrol pump dhoondhna padta hai aur engine me gandagi jati hai.');
  L.push('  Lambi doori par petrol pump wali jagah pehle se dekh lo, khaas kar raat me.');
  return L.join('\n');
});
