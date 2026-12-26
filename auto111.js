/* Zama OS - batch 111: asli internet wale tools (bina key, bina account).
   Har tool apni API se asli data laata hai. Internet na ho to saaf message deta hai. */
async function apiGet(url) {
  const r = await fetch(url, { headers: { 'Accept': 'application/json' } });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return await r.json();
}

auto('currency-convert', 'Paisa convert (asli rate)', 'Jaise "100 usd in inr" - aaj ka asli exchange rate (ECB data).', async v => {
  const t = String(v).toLowerCase().replace(/[,]/g, ' ');
  const m1 = t.match(/([\d.]+)\s*([a-z]{3})\s*(?:in|to|se|me)\s*([a-z]{3})/);
  const m2 = t.match(/([a-z]{3})\s*(?:in|to|se|me)\s*([a-z]{3})/);
  let amount = 1, from, to;
  if (m1) { amount = Number(m1[1]); from = m1[2].toUpperCase(); to = m1[3].toUpperCase(); }
  else if (m2) { from = m2[1].toUpperCase(); to = m2[2].toUpperCase(); }
  else return 'Aise likho: 100 usd in inr';
  const d = await apiGet('https://api.frankfurter.dev/v1/latest?base=' + from + '&symbols=' + to);
  const rate = d && d.rates && d.rates[to];
  if (!rate) return 'Is jodi ka rate nahi mila: ' + from + ' -> ' + to;
  return from + ' ' + amount + ' = ' + to + ' ' + (amount * rate).toFixed(2) +
    '\n\nRate: 1 ' + from + ' = ' + rate + ' ' + to + '\nDate: ' + (d.date || '-') + '\nSource: frankfurter.dev (ECB)';
});

auto('weather-now', 'Mausam abhi', 'Shehar ka naam likho - abhi ka temperature, nami aur barish.', async v => {
  const city = String(v).trim().split('\n')[0];
  if (!city) return 'Shehar ka naam likho, jaise: Akbarpur';
  const g = await apiGet('https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&format=json&name=' + encodeURIComponent(city));
  if (!g || !g.results || !g.results.length) return 'Ye shehar nahi mila: ' + city;
  const p = g.results[0];
  const w = await apiGet('https://api.open-meteo.com/v1/forecast?latitude=' + p.latitude + '&longitude=' + p.longitude +
    '&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,wind_speed_10m&timezone=auto');
  const c = w.current || {};
  return p.name + ', ' + (p.admin1 || '') + ' ' + (p.country_code || '') + '\n\n' +
    'Temperature: ' + c.temperature_2m + ' °C (mehsoos ' + c.apparent_temperature + ' °C)\n' +
    'Nami: ' + c.relative_humidity_2m + '%\nHawa: ' + c.wind_speed_10m + ' km/h\n' +
    'Barish abhi: ' + c.precipitation + ' mm\n\nSource: open-meteo.com';
});

auto('ip-lookup', 'Mera IP aur jagah', 'Internet ka IP, shehar aur network - bina kuch likhe.', async () => {
  const d = await apiGet('https://ipwho.is/');
  if (!d || d.success === false) return 'IP ki jaankari nahi mili.';
  return 'IP: ' + d.ip + ' (' + (d.type || '') + ')\n\nJagah: ' + [d.city, d.region, d.country].filter(Boolean).join(', ') +
    '\nNetwork: ' + ((d.connection && d.connection.isp) || '-') + '\nTimezone: ' + ((d.timezone && d.timezone.id) || '-') +
    '\n\nSource: ipwho.is';
});

auto('word-meaning', 'English word ka matlab', 'Ek English word likho - matlab, example aur pronunciation.', async v => {
  const w = String(v).trim().split(/\s+/)[0];
  if (!w) return 'Word likho, jaise: honest';
  const d = await apiGet('https://api.dictionaryapi.dev/api/v2/entries/en/' + encodeURIComponent(w));
  if (!Array.isArray(d) || !d.length) return 'Ye word nahi mila: ' + w;
  const e = d[0];
  const L = [e.word + (e.phonetic ? '  ' + e.phonetic : ''), ''];
  (e.meanings || []).slice(0, 3).forEach(m => {
    L.push(m.partOfSpeech + ':');
    (m.definitions || []).slice(0, 2).forEach(x => L.push('  - ' + x.definition + (x.example ? '  (jaise: ' + x.example + ')' : '')));
    L.push('');
  });
  L.push('Source: dictionaryapi.dev');
  return L.join('\n');
});

auto('translate-now', 'Anuvaad (Hindi/English)', 'Text likho. Pehli line me bhasha likh sakte ho jaise "en>hi", warna English se Hindi.', async v => {
  const raw = String(v).trim();
  if (!raw) return 'Text likho. Jaise:\nhello world\n\nYa bhasha ke saath:\nhi>en namaste duniya';
  let pair = 'en|hi', text = raw;
  const m = raw.match(/^([a-z]{2})\s*>\s*([a-z]{2})\s+([\s\S]+)$/i);
  if (m) { pair = m[1].toLowerCase() + '|' + m[2].toLowerCase(); text = m[3]; }
  const d = await apiGet('https://api.mymemory.translated.net/get?q=' + encodeURIComponent(text) + '&langpair=' + encodeURIComponent(pair));
  const out = d && d.responseData && d.responseData.translatedText;
  if (!out) return 'Anuvaad nahi mila.';
  return out + '\n\n(' + pair.replace('|', ' -> ') + ') Source: mymemory.translated.net';
});

auto('word-synonyms', 'Synonyms (milte-julte shabd)', 'Ek word likho - uske synonyms.', async v => {
  const w = String(v).trim().split(/\s+/)[0];
  if (!w) return 'Word likho, jaise: happy';
  const d = await apiGet('https://api.datamuse.com/words?max=12&rel_syn=' + encodeURIComponent(w));
  if (!Array.isArray(d) || !d.length) return 'Is word ke synonyms nahi mile: ' + w;
  return w + ' ke synonyms:\n' + d.map(x => '  - ' + x.word).join('\n') + '\n\nSource: datamuse.com';
});

auto('pin-code-lookup', 'PIN code se post office', '6 ank ka PIN code likho - uske saare post office, district aur state (asli data, internet chahiye).', async v => {
  const pin = (String(v).match(/\b(\d{6})\b/) || [])[1];
  if (!pin) return '6 ank ka PIN code likho, jaise: 224122';
  const d = await apiGet('https://api.postalpincode.in/pincode/' + pin);
  const r = Array.isArray(d) ? d[0] : null;
  if (!r || r.Status !== 'Success' || !r.PostOffice || !r.PostOffice.length) return 'Is PIN code ki jaankari nahi mili: ' + pin;
  const L = [r.Message + ' (' + pin + ')', ''];
  r.PostOffice.slice(0, 8).forEach(p => {
    L.push('  - ' + p.Name + ' (' + p.BranchType + ')');
    L.push('    ' + p.District + ', ' + p.State + ' - ' + p.Pincode);
  });
  L.push('', 'Source: postalpincode.in');
  return L.join('\n');
});

auto('sun-times', 'Suraj kab nikalta aur doobta hai', 'Shehar ka naam likho - aaj ka sunrise aur sunset.', async v => {
  const city = String(v).trim().split('\n')[0];
  if (!city) return 'Shehar ka naam likho, jaise: Akbarpur';
  const g = await apiGet('https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&format=json&name=' + encodeURIComponent(city));
  if (!g || !g.results || !g.results.length) return 'Ye shehar nahi mila: ' + city;
  const p = g.results[0];
  const d = await apiGet('https://api.sunrise-sunset.org/json?formatted=0&lat=' + p.latitude + '&lng=' + p.longitude);
  const r = d && d.results;
  if (!r) return 'Sun times nahi mile.';
  const fmt = iso => new Date(iso).toLocaleTimeString('en-IN', { timeZone: p.timezone || 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' });
  return p.name + ', ' + (p.country_code || '') + '\n\nSuraj nikalta hai: ' + fmt(r.sunrise) +
    '\nSuraj doobta hai: ' + fmt(r.sunset) + '\nDin ki lambai: ' + Math.round(r.day_length / 60) + ' minute\n\nSource: sunrise-sunset.org';
});

auto('book-search-live', 'Kitaab dhoondo (Open Library)', 'Kitaab ka naam ya topic likho - asli kitaabein, author aur saal ke saath.', async v => {
  const q = String(v).trim();
  if (!q) return 'Kitaab ka naam ya topic likho, jaise: Nahj al-Balagha';
  const d = await apiGet('https://openlibrary.org/search.json?limit=8&q=' + encodeURIComponent(q));
  if (!d || !d.docs || !d.docs.length) return 'Kuch nahi mila: ' + q;
  const L = ['"' + q + '" ke liye ' + d.numFound + ' kitaabein mili. Pehli ' + d.docs.length + ':', ''];
  d.docs.forEach((b, i) => {
    L.push((i + 1) + '. ' + b.title + (b.author_name ? ' - ' + b.author_name.slice(0, 2).join(', ') : '') +
      (b.first_publish_year ? ' (' + b.first_publish_year + ')' : ''));
    if (b.key) L.push('   https://openlibrary.org' + b.key);
  });
  L.push('', 'Source: openlibrary.org');
  return L.join('\n');
});

auto('qr-code-image', 'QR code banao', 'Text ya link likho - QR code ka image link mil jayega.', async v => {
  const t = String(v).trim();
  if (!t) return 'Text ya link likho, jaise: https://zamaos.vercel.app';
  const u = 'https://api.qrserver.com/v1/create-qr-code/?size=400x400&data=' + encodeURIComponent(t);
  return 'QR code taiyar hai - ye link kholo (image khul jayegi):\n' + u + '\n\nContent: ' + t + '\nSource: goqr.me';
});
