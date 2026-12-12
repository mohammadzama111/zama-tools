/* Zama OS - batch 38: new unique rows #301-#310 (phone data, battery, storage) */
auto('data-plan', 'Data plan', 'Kitna data bacha hai aur kitne din - roz kitna chala sakte ho.', v => {
  const L = ['Data plan:'], rows = [];
  let left = 0, days = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const gb = t.match(/^(bacha|left|data)\s*\|?\s*([0-9.]+)\s*(gb|mb)?/i);
    if (gb) { left = Number(gb[2]) * (/mb/i.test(gb[3] || '') ? 1 / 1024 : 1); return; }
    const dy = t.match(/^(din|days)\s*\|?\s*(\d+)/i);
    if (dy) { days = Number(dy[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (p[0] && !isNaN(n)) rows.push({ n: p[0], m: n });
  });
  if (!left || !days) { L.push('  "bacha | 2.5 gb" aur "din | 12" lines do. App bhi likh sakte ho: youtube | 400'); return L.join('\n'); }
  const perDay = left / days;
  L.push('  Bacha: ' + (Math.round(left * 100) / 100) + ' GB | din: ' + days);
  L.push('  Roz: ' + (Math.round(perDay * 1024)) + ' MB');
  if (rows.length) {
    const tot = rows.reduce((a, b) => a + b.m, 0);
    L.push('  Aapke app (roz MB):');
    rows.sort((a, b) => b.m - a.m).forEach(r => L.push('    - ' + r.n + ': ' + r.m + ' MB'));
    L.push('  Total: ' + tot + ' MB/din');
    if (tot > perDay * 1024) L.push('  ' + (Math.round((tot - perDay * 1024) * 10) / 10) + ' MB zyada chal raha hai - ' + rows[0].n + ' par lagaam lagao.');
    else L.push('  ' + (Math.round(perDay * 1024 - tot)) + ' MB bach raha hai roz.');
  }
  L.push('');
  L.push('Yaad rakho: video sabse zyada data khaata hai. YouTube par 480p rakho to aadha bach jayega.');
  return L.join('\n');
});

auto('battery-hours', 'Battery hours', 'Battery % aur ghante me kitna % girta hai - kitni der chalega.', v => {
  const L = ['Battery hours:'], rows = [];
  let pct = 0, drain = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const b = t.match(/^(battery|charge|bacha)\s*\|?\s*(\d+)\s*%?/i);
    if (b) { pct = Number(b[2]); return; }
    const d = t.match(/^(drain|girta|kharch)\s*\|?\s*([0-9.]+)/i);
    if (d) { drain = Number(d[2]); return; }
    const p = t.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (p[0] && !isNaN(n) && n) rows.push({ n: p[0], d: n });
  });
  if (!pct || !drain) { L.push('  "battery | 40" aur "drain | 8" (ghante me 8%) do.'); return L.join('\n'); }
  const hours = pct / drain;
  L.push('  Battery: ' + pct + '% | gir rahi: ' + drain + '% per ghanta');
  L.push('  Chalega lagbhag: ' + (Math.round(hours * 10) / 10) + ' ghante');
  const usable = Math.max(0, pct - 15);
  L.push('  15% tak: ' + (Math.round(usable / drain * 10) / 10) + ' ghante');
  if (rows.length) {
    L.push('  Sabse zyada khaane wale app:');
    rows.sort((a, b) => b.d - a.d).slice(0, 4).forEach(r => L.push('    - ' + r.n + ': ' + r.d + '% per ghanta'));
    const rest = drain - rows[0].d;
    if (rest >= 1) L.push('  ' + rows[0].n + ' band karo to ' + (Math.round(pct / rest * 10) / 10) + ' ghante tak chalega (' + (Math.round((pct / rest - hours) * 10) / 10) + ' ghante zyada).');
    else L.push('  ' + rows[0].n + ' hi sabse bada kharch hai - usko band karo to battery kaafi der chalegi.');
  }
  L.push('');
  L.push('Bachane ke liye: brightness kam, location band, aur background app band.');
  return L.join('\n');
});

auto('storage-free', 'Storage cleanup', 'Folder | MB lines do - kya delete karo, kitni jagah bachegi.', v => {
  const L = ['Storage cleanup:'], rows = [];
  let total = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], m: n });
    total += n;
  });
  if (!rows.length) { L.push('  Format: WhatsApp media | 3200'); return L.join('\n'); }
  rows.sort((a, b) => b.m - a.m);
  L.push('  Total: ' + (Math.round(total / 1024 * 10) / 10) + ' GB (' + rows.length + ' jagah)');
  L.push('  Pehle yahan se hatao:');
  let freed = 0;
  rows.slice(0, 3).forEach(r => { freed += r.m; L.push('    - ' + r.n + ': ' + r.m + ' MB (' + Math.round(r.m / total * 100) + '%)'); });
  L.push('  Top 3 se: ' + (Math.round(freed / 1024 * 10) / 10) + ' GB free');
  L.push('');
  L.push('Yaad rakho: delete se pehle dekh lo ki koi zaroori cheez nahi hai. WhatsApp media me purani videos sabse bhaari hoti hain.');
  return L.join('\n');
});

auto('photo-fit', 'Photos that fit', 'Ek photo ka MB aur bachi jagah - aur kitni photo aa sakti hai.', v => {
  const L = ['Photos that fit:'];
  let avg = 0, free = 0, freeUnit = 'MB';
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const a = t.match(/^(photo|tasveer|avg)\s*\|?\s*([0-9.]+)\s*(mb)?/i);
    if (a) { avg = Number(a[2]); return; }
    const f = t.match(/^(free|bachi|jagah)\s*\|?\s*([0-9.]+)\s*(gb|mb)?/i);
    if (f) { free = Number(f[2]); freeUnit = /gb/i.test(f[3] || '') ? 'GB' : 'MB'; return; }
  });
  if (!avg || !free) { L.push('  "photo | 3" (MB) aur "free | 2 gb" do.'); return L.join('\n'); }
  const freeMB = freeUnit === 'GB' ? free * 1024 : free;
  const n = Math.floor(freeMB / avg);
  L.push('  Ek photo: ' + avg + ' MB | bachi jagah: ' + free + ' ' + freeUnit);
  L.push('  Aa sakti hain: ' + n + ' photo');
  L.push('  Ek mahine me roz 5 photo: ' + Math.floor(n / 150) + ' mahine');
  L.push('');
  L.push('Yaad rakho: photo ka size kam karne ke liye camera me quality "medium" rakho - aadhi jagah bach jati hai.');
  return L.join('\n');
});

auto('download-time', 'Download time', 'File ka MB aur speed Mbps - kitna time lagega.', v => {
  const L = ['Download time:'], rows = [];
  let speed = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const s = t.match(/^(speed|net|mbps)\s*\|?\s*([0-9.]+)/i);
    if (s) { speed = Number(s[2]); return; }
    const p = t.split('|').map(x => x.trim());
    const mb = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    const unit = /gb/i.test(p[1] || '') ? 1024 : 1;
    if (p[0] && !isNaN(mb)) rows.push({ n: p[0], mb: mb * unit });
  });
  if (!rows.length || !speed) { L.push('  "speed | 4" (Mbps) aur phir: video | 700 (MB)'); return L.join('\n'); }
  const mbps = speed / 8;
  L.push('  Speed: ' + speed + ' Mbps (asli ' + (Math.round(mbps * 100) / 100) + ' MB/s)');
  rows.forEach(r => {
    const sec = r.mb / mbps;
    const txt = sec < 60 ? Math.round(sec) + ' second' : sec < 3600 ? Math.round(sec / 60) + ' minute' : (Math.round(sec / 360) / 10) + ' ghanta';
    L.push('  - ' + r.n + ' (' + Math.round(r.mb) + ' MB): ' + txt);
  });
  L.push('');
  L.push('Yaad rakho: 4G par asli speed aadhi milti hai. Raat me download karo to signal behtar milta hai.');
  return L.join('\n');
});

auto('screen-split', 'Screen time split', 'App | minute lines do - din ka kitna hissa kahan gaya.', v => {
  const L = ['Screen time split:'], rows = [];
  let total = 0;
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    const n = Number((p[1] || '').replace(/[^0-9]/g, ''));
    if (!p[0] || isNaN(n)) return;
    rows.push({ n: p[0], m: n });
    total += n;
  });
  if (!rows.length) { L.push('  Format: YouTube | 120   (minute me)'); return L.join('\n'); }
  rows.sort((a, b) => b.m - a.m);
  const day = 24 * 60;
  L.push('  Total: ' + Math.floor(total / 60) + ' ghanta ' + (total % 60) + ' minute (' + (Math.round(total / day * 1000) / 10) + '% din)');
  rows.forEach(r => {
    const bar = '#'.repeat(Math.max(1, Math.round(r.m / total * 20)));
    L.push('  ' + r.n + ': ' + r.m + ' min ' + bar);
  });
  L.push('');
  L.push('Sabse zyada: ' + rows[0].n + '. Roz 20 minute kam karo to mahine me ' + Math.round(rows[0].m * 30 / 60) + ' ghante bach jayenge.');
  return L.join('\n');
});

auto('recharge-compare', 'Recharge compare', 'Plan | price | din | GB lines do - per din aur per GB kaun sasta.', v => {
  const L = ['Recharge compare:'], rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(s => s.trim());
    if (p.length < 4) return;
    const price = Number(p[1].replace(/[^0-9.]/g, ''));
    const days = Number(p[2].replace(/[^0-9.]/g, ''));
    const gb = Number(p[3].replace(/[^0-9.]/g, ''));
    if (!p[0] || isNaN(price) || !days) return;
    rows.push({ n: p[0], price, days, gb, perDay: price / days, perGB: gb ? price / gb : 0 });
  });
  if (!rows.length) { L.push('  Format: Plan 299 | 299 | 28 | 1.5'); return L.join('\n'); }
  rows.forEach(r => L.push('  ' + r.n + ': Rs ' + r.price + ' | ' + r.days + ' din | Rs ' + (Math.round(r.perDay * 100) / 100) + '/din' + (r.perGB ? ' | Rs ' + Math.round(r.perGB) + '/GB' : '')));
  rows.sort((a, b) => a.perDay - b.perDay);
  L.push('');
  L.push('Roz ke hisaab se sabse sasta: ' + rows[0].n + ' (Rs ' + (Math.round(rows[0].perDay * 100) / 100) + ' per din).');
  const byGB = rows.filter(r => r.gb).sort((a, b) => a.perGB - b.perGB);
  if (byGB.length) L.push('Data ke hisaab se sabse sasta: ' + byGB[0].n + ' (Rs ' + Math.round(byGB[0].perGB) + ' per GB).');
  L.push('Yaad rakho: sasta plan tabhi lo jab poora mahina chalana ho - beech me band ho gaya to paisa doob jata hai.');
  return L.join('\n');
});

auto('update-check', 'Update space check', 'Update ka MB aur free MB - ho payega ya kitna khaali karna hai.', v => {
  const L = ['Update space check:'], rows = [];
  let need = 0, free = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const n = t.match(/^(update|need|chahiye)\s*\|?\s*([0-9.]+)\s*(mb|gb)?/i);
    if (n) { need = Number(n[2]) * (/gb/i.test(n[3] || '') ? 1024 : 1); return; }
    const f = t.match(/^(free|bacha|jagah)\s*\|?\s*([0-9.]+)\s*(mb|gb)?/i);
    if (f) { free = Number(f[2]) * (/gb/i.test(f[3] || '') ? 1024 : 1); return; }
    const p = t.split('|').map(x => x.trim());
    const m = Number((p[1] || '').replace(/[^0-9.]/g, ''));
    if (p[0] && !isNaN(m)) rows.push({ n: p[0], m });
  });
  if (!need || !free) { L.push('  "update | 800" (MB) aur "free | 500" (MB) do.'); return L.join('\n'); }
  const want = need * 1.5;
  L.push('  Update: ' + Math.round(need) + ' MB | free: ' + Math.round(free) + ' MB');
  L.push('  Update ko chahiye lagbhag: ' + Math.round(want) + ' MB (install ke liye extra)');
  if (free >= want) L.push('  Ho jayega. Update kar sakte ho.');
  else {
    L.push('  ' + Math.round(want - free) + ' MB aur khaali karna hoga.');
    if (rows.length) {
      rows.sort((a, b) => b.m - a.m);
      let got = 0, use = [];
      for (const r of rows) { if (got >= want - free) break; got += r.m; use.push(r.n + ' (' + r.m + ' MB)'); }
      L.push('  Inhe hatao: ' + use.join(', '));
      L.push('  Milega: ' + got + ' MB');
    }
  }
  L.push('');
  L.push('Yaad rakho: update ke waqt phone charge par rakho aur Wi-Fi use karo.');
  return L.join('\n');
});

auto('hotspot-cost', 'Hotspot data cost', 'Ghante me data aur kitne ghante - total aur limit ke andar hai ya nahi.', v => {
  const L = ['Hotspot data cost:'];
  let perHour = 0, hours = 0, limit = 0;
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const p = t.match(/^(per\s*ghanta|per\s*hour|rate)\s*\|?\s*([0-9.]+)/i);
    if (p) { perHour = Number(p[2]); return; }
    const h = t.match(/^(ghante|hours|use)\s*\|?\s*([0-9.]+)/i);
    if (h) { hours = Number(h[2]); return; }
    const li = t.match(/^(limit|plan)\s*\|?\s*([0-9.]+)\s*(gb)?/i);
    if (li) { limit = Number(li[2]) * (/gb/i.test(li[3] || '') ? 1024 : 1); return; }
  });
  if (!perHour || !hours) { L.push('  "per ghanta | 300" (MB) aur "ghante | 4" do. "limit | 1.5 gb" bhi likh sakte ho.'); return L.join('\n'); }
  const used = perHour * hours;
  L.push('  ' + perHour + ' MB per ghanta x ' + hours + ' ghante = ' + (used >= 1024 ? (Math.round(used / 102.4) / 10) + ' GB' : Math.round(used) + ' MB'));
  if (limit) {
    L.push('  Limit: ' + (Math.round(limit / 102.4) / 10) + ' GB');
    if (used > limit) L.push('  Limit se ' + Math.round(used - limit) + ' MB zyada - plan kat jayega.');
    else L.push('  Bacha: ' + Math.round(limit - used) + ' MB (' + Math.floor((limit - used) / perHour) + ' ghante aur)');
  }
  L.push('');
  L.push('Yaad rakho: hotspot par video mat chalao - ek ghante me GB nikal jata hai. Sirf kaam ke liye on karo.');
  return L.join('\n');
});

auto('offline-plan', 'Offline video size', 'Video ka minute aur quality - download me kitna data lagega.', v => {
  const L = ['Offline video size:'];
  const rate = { '144p': 3, '240p': 5, '360p': 9, '480p': 15, '720p': 30, '1080p': 60 };
  let mins = 0;
  const q = [];
  lines(v).forEach(l => {
    const t = l.trim();
    if (!t) return;
    const m = t.match(/^(video|minute|min)\s*\|?\s*([0-9.]+)/i);
    if (m) { mins = Number(m[2]); return; }
    const qq = t.match(/(144p|240p|360p|480p|720p|1080p)/i);
    if (qq) { q.push(qq[1].toLowerCase()); return; }
    const n = Number(t.replace(/[^0-9.]/g, ''));
    if (!isNaN(n) && n) mins = n;
  });
  if (!mins) { L.push('  "video | 45" (minute) do, aur quality: 360p 480p 720p'); return L.join('\n'); }
  const list = q.length ? q : ['360p', '480p', '720p'];
  L.push('  Video: ' + mins + ' minute');
  list.forEach(k => {
    if (!rate[k]) return;
    const mb = rate[k] * mins;
    L.push('  - ' + k + ': ' + (mb >= 1024 ? (Math.round(mb / 102.4) / 10) + ' GB' : Math.round(mb) + ' MB'));
  });
  L.push('');
  L.push('Yaad rakho: 360p par lecture saaf padha ja sakta hai - aadha data bach jata hai.');
  return L.join('\n');
});
