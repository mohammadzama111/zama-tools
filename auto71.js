/* Zama OS - batch 71: new unique rows #631-#640 (angrezi bolne ki practice) */
auto('english-day-plan', 'Angrezi ka roz ka plan', 'Roz kitne minute - bolne, sunne, likhne ka hisaab.', v => {
  const L = ['Angrezi ka roz ka plan:'];
  let mins = 30, days = 30, level = 'shuru';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(minute|roz|daily)\s*\|?\s*(\d+)/i); if (m) { mins = Number(m[2]); return; }
    m = t.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
    m = t.match(/^(level|halat)\s*\|?\s*(.+)$/i); if (m) { level = m[2].trim().toLowerCase(); return; }
  });
  const speak = Math.max(5, Math.round(mins * 0.4)), listen = Math.max(5, Math.round(mins * 0.25));
  const words = Math.max(3, Math.round(mins * 0.2)), write = Math.max(0, mins - speak - listen - words);
  L.push('  Roz ' + mins + ' minute, ' + days + ' din, level: ' + level);
  L.push('');
  L.push('  Bolna: ' + speak + ' minute - akela zor se bolo, awaaz record karo.');
  L.push('  Sunna: ' + listen + ' minute - ek hi video do baar, pehle bina rok, phir ruk ke.');
  L.push('  Naye shabd: ' + words + ' - likho aur ek-ek ka ek jumla banao.');
  L.push('  Likhna: ' + write + ' minute - 5 line diary angrezi me.');
  L.push('');
  L.push('  ' + days + ' din me: ' + (speak * days) + ' minute bola, ' + (words * days) + ' naye shabd');
  L.push('');
  L.push('  Niyam: galti se mat daro. Bolte waqt rok ke sochna band karo - pehle bolna, phir sudhar.');
  L.push('  Din chhoda to agle din se wahi din dobara gino, aage mat badho.');
  return L.join('\n');
});

auto('english-words-day', 'Roz ke naye shabd', 'Shabd kitne din me, aur dobara kab dohrana.', v => {
  const L = ['Roz ke naye shabd:'];
  let words = 50, days = 30;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(shabd|word|words)\s*\|?\s*(\d+)/i); if (m) { words = Number(m[2]); return; }
    m = t.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
  });
  const perDay = Math.max(1, Math.ceil(words / days));
  L.push('  ' + words + ' shabd, ' + days + ' din -> roz ' + perDay + ' naye shabd');
  L.push('');
  L.push('  Dohrane ka tareeka (har shabd 4 baar):');
  L.push('  - Usi din shaam ko ek baar.');
  L.push('  - 3 din baad.');
  L.push('  - 7 din baad.');
  L.push('  - 15 din baad.');
  L.push('');
  L.push('  Roz ka kaam: ' + perDay + ' naye + ' + (perDay * 3) + ' purane dohrao = ' + (perDay * 4) + ' shabd');
  L.push('  ' + days + ' din me ' + (perDay * days) + ' shabd, aur har shabd 4 baar dimaag me.');
  L.push('');
  L.push('  Kaagaz par 4 khane banao: shabd | matlab | apna jumla | dohrane ki tarikh.');
  L.push('  Jumla apna banao - kisi ki kitaab ka jumla yaad nahi rehta.');
  return L.join('\n');
});

auto('english-sentences', 'Roz ke jumle', 'Ek mauke ke liye 10 taiyar angrezi jumle.', v => {
  const L = ['Roz ke jumle:'];
  let sit = 'dukan';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const m = t.match(/^(mauka|situation|kahan)\s*\|?\s*(.+)$/i); if (m) sit = m[2].trim().toLowerCase(); else if (!t.includes('|')) sit = t.toLowerCase();
  });
  const SETS = {
    dukan: ['How much is this?', 'Do you have a bigger size?', 'Can you make it cheaper?', 'I will take this one.', 'Please give me a bill.', 'Do you have change for 500?', 'Is this the last price?', 'Can I see another one?', 'I will come back tomorrow.', 'Thank you, that is all.'],
    doctor: ['I have a headache since yesterday.', 'I feel weak.', 'I cannot sleep at night.', 'This medicine is not helping.', 'Do I need a test?', 'How many times a day should I take it?', 'Is it safe with my other medicine?', 'When should I come again?', 'I have pain here.', 'Thank you, doctor.'],
    interview: ['Good morning sir, I am here for the interview.', 'I completed my 10th class.', 'I can type and use a computer.', 'I am ready to learn new work.', 'I have never done this job before, but I learn fast.', 'May I ask what my daily work will be?', 'I can join from Monday.', 'Thank you for your time.', 'Please tell me if I should bring any documents.', 'I will wait for your call.'],
    phone: ['Hello, am I speaking to Mr Khan?', 'I am calling about the job.', 'Sorry, I could not hear you.', 'Can you say that again, please?', 'I will call you back in ten minutes.', 'Please send the address on WhatsApp.', 'Thank you for the information.', 'Sorry, wrong number.', 'Is this a good time to talk?', 'I will be there by 10 o\'clock.'],
    rasta: ['Excuse me, where is the bus stand?', 'How far is it from here?', 'Which bus goes to the market?', 'Is this the right way?', 'How long will it take?', 'Please tell me where to get down.', 'Is there a shorter way?', 'Thank you for your help.', 'Can you show me on the map?', 'I am new here.']
  };
  const key = Object.keys(SETS).find(k => sit.includes(k)) || 'dukan';
  L.push('  Mauka: ' + key);
  L.push('');
  SETS[key].forEach((s, i) => L.push('  ' + (i + 1) + '. ' + s));
  L.push('');
  L.push('  Aaj 3 jumle chuno, zor se 5 baar bolo, aur ek baar phone me record karo. Kal wahi 3 dobara.');
  L.push('  Mauke bhi likh sakte ho: dukan, doctor, interview, phone, rasta.');
  return L.join('\n');
});

auto('english-mistakes-log', 'Galtiyon ka hisaab', 'Kaunsi galti kitni baar - pehle kya sudharna hai.', v => {
  const L = ['Galtiyon ka hisaab:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2) return;
    rows.push([p[0], p[1].toLowerCase()]);
  });
  if (!rows.length) { L.push('  "main go school | tense" jaisi lines do (galti | kism).'); L.push('  Kism: tense, word, spelling, pronunciation, preposition.'); return L.join('\n'); }
  const count = {};
  rows.forEach(r => { count[r[1]] = (count[r[1]] || 0) + 1; });
  const order = Object.keys(count).sort((a, b) => count[b] - count[a]);
  L.push('  Total galtiyan: ' + rows.length);
  order.forEach(k => L.push('  ' + k + ': ' + count[k] + ' (' + Math.round(count[k] / rows.length * 100) + '%)'));
  L.push('');
  L.push('  Sabse pehle: ' + order[0] + ' (' + count[order[0]] + ' baar)');
  L.push('  Isi par 3 din kaam karo - ek waqt par ek galti.');
  L.push('');
  L.push('  Roz 3 galti likho, shaam ko sudhri hui line 5 baar bolo. Ek hafte baad wahi galti phir se hai kya, dekho.');
  L.push('  Jo galti 3 hafte me nahi lautti, wo chhod do.');
  return L.join('\n');
});

auto('english-self-talk', 'Akela bolne ke topic', 'Roz akela angrezi bolne ke 10 topic.', v => {
  const L = ['Akela bolne ke topic:'];
  let mins = 5;
  lines(v).forEach(l => { const m = l.match(/^(minute|samay)\s*\|?\s*(\d+)/i); if (m) mins = Number(m[2]); });
  const topics = ['Aaj subah se ab tak kya kiya', 'Mera ghar aur mohalla', 'Mujhe kaunsa kaam pasand hai aur kyun', 'Meri ek achhi aadat', 'Kal ka plan', 'Meri pasandida kitaab ya film', 'Ek din ki chhutti me kya karunga', 'Mera dost aur uski khaas baat', 'Paise bachane ka mera tareeka', 'Ek cheez jo main seekhna chahta hoon'];
  L.push('  Roz ' + mins + ' minute, ek topic. Ghadi dekh ke mat ruko - bolte raho.');
  L.push('');
  L.push('  Bolne ka dhancha (har topic par):');
  L.push('  1. Pehli line: topic kya hai.');
  L.push('  2. Do line: kya hua / kya hai.');
  L.push('  3. Ek line: mujhe kaisa laga.');
  L.push('  4. Aakhri line: aage kya karunga.');
  L.push('');
  L.push('  ' + mins + ' minute ke 10 topic:');
  topics.forEach((t, i) => L.push('  ' + (i + 1) + '. ' + t));
  L.push('');
  L.push('  Rukna pade to "umm" ki jagah chup raho, phir agli line se shuru karo. Har hafte ek topic record karo - aawaz khud sudhri milegi.');
  return L.join('\n');
});

auto('english-word-count', 'Kitne shabd aate hain', 'Roz ke shabd aur din se poora hisaab.', v => {
  const L = ['Kitne shabd aate hain:'];
  let known = 0, perDay = 0, days = 0, goal = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(aate|known|abhi)\s*\|?\s*(\d+)/i); if (m) { known = Number(m[2]); return; }
    m = t.match(/^(roz|daily|per\s*day)\s*\|?\s*(\d+)/i); if (m) { perDay = Number(m[2]); return; }
    m = t.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
    m = t.match(/^(lakshya|goal|target)\s*\|?\s*(\d+)/i); if (m) { goal = Number(m[2]); return; }
  });
  if (!perDay || !days) { L.push('  "aate | 800", "roz | 10", "din | 90", "lakshya | 3000" lines do.'); return L.join('\n'); }
  const total = known + perDay * days;
  L.push('  Abhi: ' + (known || 0) + ' shabd | roz ' + perDay + ' x ' + days + ' din = ' + (perDay * days) + ' naye');
  L.push('  ' + days + ' din baad: ' + total + ' shabd');
  if (goal) {
    const need = goal - total;
    if (need <= 0) L.push('  Lakshya ' + goal + ' - poora ho jayega. ' + Math.abs(need) + ' shabd upar.');
    else L.push('  Lakshya ' + goal + ' ke liye ' + Math.ceil(need / days) + ' shabd roz chahiye (abhi ' + perDay + ' kar rahe ho).');
  }
  L.push('');
  L.push('  Yaad rakho: 2,000-3,000 shabd roz ke kaam ke liye kaafi hote hain. 20,000 yaad karne ki zaroorat nahi.');
  L.push('  Kaam ka shabd wahi jo tum bolte ho. Kitaab ke mushkil shabd bhool jate hain.');
  return L.join('\n');
});

auto('english-shadowing', 'Shadowing ka hisaab', 'Video ke saath bolne ki practice ka plan.', v => {
  const L = ['Shadowing ka hisaab:'];
  let len = 0, mins = 15, speed = 'normal';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(video|length|minute)\s*\|?\s*(\d+)/i); if (m) { len = Number(m[2]); return; }
    m = t.match(/^(roz|daily)\s*\|?\s*(\d+)/i); if (m) { mins = Number(m[2]); return; }
    m = t.match(/^(speed|raftar)\s*\|?\s*(.+)$/i); if (m) { speed = m[2].trim().toLowerCase(); return; }
  });
  if (!len) { L.push('  "video | 6", "roz | 15", "speed | slow" lines do (video ke minute).'); return L.join('\n'); }
  const plays = Math.max(1, Math.floor(mins / len));
  L.push('  Video ' + len + ' minute, roz ' + mins + ' minute, raftar: ' + speed);
  L.push('  Roz video ' + plays + ' baar chalega (ya ' + len + ' minute ka hissa ' + plays + ' baar).');
  L.push('');
  L.push('  Tareeka:');
  L.push('  1. Pehli baar: sirf suno, bolo nahi.');
  L.push('  2. Doosri baar: dheema karke (0.75x) saath-saath bolo.');
  L.push('  3. Teesri baar: normal speed par saath bolo - peeche rehna nahi hai.');
  L.push('  4. Aakhri baar: bina dekhe, sirf sunke bolo.');
  L.push('');
  L.push('  Hafta 1: 0.75x par hi karo. Hafta 2 se normal. ' + (plays * 7) + ' baar hafte me.');
  L.push('  Ek hi video 10 baar karna, 10 video ek-ek baar se behtar hai.');
  return L.join('\n');
});

auto('english-reply-lines', 'Angrezi me jawab', 'Message par angrezi me kya likhna hai.', v => {
  const L = ['Angrezi me jawab:'];
  let sit = 'haan';
  lines(v).forEach(l => { const m = l.match(/^(mauka|situation|baat)\s*\|?\s*(.+)$/i); if (m) sit = m[2].trim().toLowerCase(); });
  const SETS = {
    haan: ['Yes, sure.', 'Yes, that works for me.', 'Okay, I will do it.', 'Done, thank you.', 'Yes, I am available.'],
    nahi: ['Sorry, I cannot do that.', 'Not possible for me right now.', 'I will not be able to come today.', 'Sorry, that is too much for me.', 'No, thank you.'],
    samay: ['Can we do it tomorrow?', 'I will be there by 10 am.', 'Sorry, I am running late by 15 minutes.', 'Is 5 pm okay for you?', 'Please give me one hour.'],
    paisa: ['What is the last price?', 'That is a bit high for me.', 'Can I pay half now and half later?', 'Please send the bill.', 'I have sent the payment.'],
    maafi: ['Sorry for the late reply.', 'Sorry, I could not pick up the call.', 'My mistake, I will fix it.', 'Sorry for the confusion.', 'It will not happen again.'],
    kaam: ['I will send it today.', 'I am working on it.', 'It will take two more days.', 'Please check and tell me.', 'I have finished the work.']
  };
  const key = Object.keys(SETS).find(k => sit.includes(k)) || 'haan';
  L.push('  Mauka: ' + key);
  L.push('');
  SETS[key].forEach((s, i) => L.push('  ' + (i + 1) + '. ' + s));
  L.push('');
  L.push('  Message me chhote jumle likho. Lamba likhne ki koshish me galti hoti hai.');
  L.push('  Mauke: haan, nahi, samay, paisa, maafi, kaam.');
  return L.join('\n');
});

auto('english-writing-day', 'Roz likhne ka kaam', 'Roz angrezi me kitna aur kya likhna hai.', v => {
  const L = ['Roz likhne ka kaam:'];
  let linesGoal = 5, days = 30;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(line|lines)\s*\|?\s*(\d+)/i); if (m) { linesGoal = Number(m[2]); return; }
    m = t.match(/^(din|days)\s*\|?\s*(\d+)/i); if (m) { days = Number(m[2]); return; }
  });
  const topics = ['Aaj ka din', 'Mera ghar', 'Mera dost', 'Ek cheez jo mujhe pasand hai', 'Kal ka plan', 'Ek mushkil jo aayi', 'Mera sapna', 'Meri maa ka khana', 'Mera mobile', 'Ek nayi cheez jo seekhi'];
  L.push('  Roz ' + linesGoal + ' line, ' + days + ' din = ' + (linesGoal * days) + ' line. Ek notebook me.');
  L.push('');
  L.push('  ' + days + ' din ke topic (baari-baari):');
  topics.forEach((t, i) => L.push('  Din ' + (i + 1) + ': ' + t));
  L.push('');
  L.push('  Likhne ke 3 niyam:');
  L.push('  1. Pehle bina ruke likho, galti ki parwah nahi.');
  L.push('  2. Phir padho aur galti sudharo - 2 minute.');
  L.push('  3. Jo naya shabd aaj seekha, wo ek line me daalo.');
  L.push('');
  L.push('  Galti sudharne ka tareeka: kriya (verb) aur kaal (tense) pehle dekho, chhoti-badi (capital) baad me.');
  return L.join('\n');
});

auto('english-daily-log', 'Bola kitna - hisaab', 'Roz ke minute likho, hafte ka total dekho.', v => {
  const L = ['Bola kitna - hisaab:'];
  const rows = [];
  let target = 20;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const m = t.match(/^(lakshya|target)\s*\|?\s*(\d+)/i);
    if (m) { target = Number(m[2]); return; }
    const p = t.split('|').map(x => x.trim());
    if (p.length >= 2 && Number(p[1])) rows.push([p[0], Number(p[1])]);
    else if (/^\d+$/.test(t)) rows.push(['din ' + (rows.length + 1), Number(t)]);
  });
  if (!rows.length) { L.push('  "somvar | 25" jaisi lines do, ya sirf "25" likho (ek din ka minute).'); L.push('  "lakshya | 20" bhi de sakte ho.'); return L.join('\n'); }
  let total = 0, best = rows[0], worst = rows[0], hit = 0;
  rows.forEach(r => {
    total += r[1];
    if (r[1] > best[1]) best = r;
    if (r[1] < worst[1]) worst = r;
    if (r[1] >= target) hit++;
  });
  L.push('  Din: ' + rows.length + ' | total: ' + total + ' minute | roz ka ausat: ' + Math.round(total / rows.length));
  L.push('  Lakshya ' + target + ' minute: ' + hit + '/' + rows.length + ' din poora');
  L.push('  Sabse achha: ' + best[0] + ' (' + best[1] + ') | sabse kam: ' + worst[0] + ' (' + worst[1] + ')');
  L.push('');
  if (hit === rows.length) L.push('  Har din poora kiya - ab level badhao, lakshya ' + (target + 10) + ' karo.');
  else if (hit * 2 >= rows.length) L.push('  Aadhe se zyada din poore. Jo din chhoota, uska karan likho - bhookh, neend, ya waqt.');
  else L.push('  Lakshya bada hai. ' + Math.max(5, Math.round(target / 2)) + ' minute karo aur 7 din poore karo, phir badhao.');
  L.push('  Bolne ka waqt: akela, zor se, phone me record. Sirf sunne se bolna nahi aata.');
  return L.join('\n');
});
