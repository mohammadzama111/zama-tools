/* Zama OS - batch 88: new unique rows #801-#810 (phone ka hisaab aur suraksha) */
auto('app-permission-check', 'App ki permission', 'Kaunsi app ko kaunsi permission theek hai.', v => {
  const L = ['App ki permission:'];
  const rows = [];
  lines(v).forEach(l => {
    const p = l.split('|').map(x => x.trim());
    if (p.length < 2) return;
    rows.push({ app: p[0], perms: p[1].toLowerCase() });
  });
  if (!rows.length) { L.push('  "app ka naam | permission list" jaisi lines do. Jaise: "torch | camera, contacts"'); return L.join('\n'); }
  const RISKY = [
    { k: /contacts|sms|call log/, why: 'contacts/SMS ki permission se aapke sab logon ko message ja sakta hai aur OTP padha ja sakta hai.' },
    { k: /camera|mic|microphone/, why: 'camera/mic sirf tab chahiye jab app photo/video/call karta ho.' },
    { k: /location|gps/, why: 'location sirf map/delivery/ride apps ko chahiye - torch ko nahi.' },
    { k: /storage|files|photos/, why: 'storage ki permission se poori gallery padhi ja sakti hai.' },
    { k: /accessibility|admin/, why: 'accessibility/admin permission sabse khatarnak - screen padh sakta hai.' }
  ];
  L.push('  ' + rows.length + ' app check kiye:');
  L.push('');
  rows.forEach(r => {
    const flags = RISKY.filter(x => x.k.test(r.perms));
    const simple = /torch|calculator|calendar|notes|clock|alarm|compass|level/i.test(r.app);
    if (!flags.length) { L.push('  ' + r.app + ': theek hai.'); return; }
    if (simple) { L.push('  ' + r.app + ': SHAK - ' + r.app + ' ko ' + flags.map(f => f.k.source).join(', ') + ' ki zaroorat nahi. Permission band karo.'); return; }
    L.push('  ' + r.app + ': ' + flags.length + ' risky permission');
    flags.forEach(f => L.push('    - ' + f.why));
  });
  L.push('');
  L.push('  Tareeka: Settings > Apps > [app] > Permissions. Jo kaam ke liye zaroori nahi, band kar do.');
  L.push('  App kaam na kare permission band karne se? To wahi app hata do - permission ke bina kaam karne wale app maujood hain.');
  return L.join('\n');
});

auto('notification-cleanup', 'Notification band karo', 'Kaunse app ka notification band karein.', v => {
  const L = ['Notification band karo:'];
  const apps = [];
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    const p = t.split('|').map(x => x.trim());
    if (p.length >= 2) apps.push({ name: p[0], perDay: Number((p[1] || '').replace(/[^\d]/g, '')) || 0 });
    else apps.push({ name: t, perDay: 0 });
  });
  if (!apps.length) { L.push('  "app | roz kitne notification" jaisi lines do.'); return L.join('\n'); }
  const keep = /call|phone|whatsapp|bank|otp|alarm|message|sms/i;
  const off = apps.filter(a => !keep.test(a.name));
  const stay = apps.filter(a => keep.test(a.name));
  const total = apps.reduce((x, a) => x + a.perDay, 0);
  L.push('  Kul notification roz: ' + (total || '?'));
  L.push('');
  if (off.length) {
    L.push('  Band kar do (' + off.length + '):');
    off.sort((a, b) => b.perDay - a.perDay).forEach(a => L.push('  ' + a.name + (a.perDay ? ' - roz ' + a.perDay : '')));
  }
  if (stay.length) {
    L.push('  Chalu rakho (' + stay.length + '): ' + stay.map(a => a.name).join(', '));
  }
  L.push('');
  L.push('  Tareeka: Settings > Notifications > [app] > band. Ya app ke andar se marketing notification band karo.');
  L.push('  Sirf 5 app ka notification chalu rakho - baaki band. Phone ka battery aur dhyan dono bachte hain.');
  L.push('  Kisi app ka notification band karne se uske messages nahi rukte - app kholne par sab dikhta hai.');
  return L.join('\n');
});

auto('contact-backup-check', 'Contact ka backup', 'Number kho na jayein - jaanch.', v => {
  const L = ['Contact ka backup:'];
  let count = 0, lastDays = 0, account = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(contact|number|ginti)\s*\|?\s*(\d+)/i); if (m) { count = Number(m[2]); return; }
    m = t.match(/^(backup|aakhri)\s*\|?\s*(\d+)/i); if (m) { lastDays = Number(m[2]); return; }
    m = t.match(/^(account|google|email)\s*\|?\s*(.+)$/i); if (m) { account = m[2].trim(); return; }
  });
  L.push('  Contacts: ' + (count || '____') + ' | aakhri backup: ' + (lastDays || '?') + ' din pehle' + (account ? ' | account: ' + account : ''));
  L.push('');
  if (!lastDays) L.push('  Backup ka pata nahi - aaj hi check karo.');
  else if (lastDays > 30) L.push('  ' + lastDays + ' din se backup nahi - is hafte kar lo.');
  else L.push('  Backup theek hai.');
  L.push('');
  L.push('  Tareeka (Android): Settings > Google > Backup > "Contacts" chalu. Ya Contacts app > Settings > Export > .vcf file banao aur email me bhej do.');
  L.push('  Ek copy phone me aur ek copy Google account me rakho - phone kho jaye to number wapas mil jayenge.');
  L.push('  Number SIM me mat rakho - SIM kharab hui to sab gaye.');
  L.push('  Mahine me ek baar: Contacts > Import/Export > Export to file.');
  return L.join('\n');
});

auto('qr-safety-check', 'QR scan se pehle', 'QR code scan karne se pehle kya dekhein.', v => {
  const L = ['QR scan se pehle:'];
  let kahan = '', kaam = '';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kahan|source|kisne)\s*\|?\s*(.+)$/i); if (m) { kahan = m[2].trim(); return; }
    m = t.match(/^(kaam|kyun|why)\s*\|?\s*(.+)$/i); if (m) { kaam = m[2].trim(); return; }
  });
  L.push('  QR kahan se: ' + (kahan || '________') + (kaam ? ' | keh rahe hain: ' + kaam : ''));
  L.push('');
  L.push('  Scan karne se pehle 5 baatein:');
  L.push('  1. QR par chipka hua sticker hai? Upar se chipkaya gaya QR dhokha hota hai.');
  L.push('  2. Scan karke pehle link dekho (app dikhata hai) - asli site ka naam hai?');
  L.push('  3. "Paisa bhejne" wala QR ho to amount khud check karo - jo likha ho wahi.');
  L.push('  4. QR scan karke PIN daalne ko kaha jaye - samajh lo paisa jaa raha hai. PIN sirf bhejne par.');
  L.push('  5. Koi QR bhej ke bole "yeh refund ka QR hai, scan karo" - refund QR se nahi aata.');
  L.push('');
  L.push('  Yaad rakho: QR se paisa aata nahi, sirf jaata hai. Paisa lene ke liye koi QR scan nahi karna padta.');
  L.push('  Dukan wale ka QR har baar check karo - kai baar uske QR par doosre ka sticker chipka hota hai.');
  return L.join('\n');
});

auto('phone-share-steps', 'Phone se file bhejo', 'File bhejne ka sahi tareeka.', v => {
  const L = ['Phone se file bhejo:'];
  let kya = '', kahan = '', size = '0';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kya|file|cheez)\s*\|?\s*(.+)$/i); if (m) { kya = m[2].trim(); return; }
    m = t.match(/^(kahan|kisko|device)\s*\|?\s*(.+)$/i); if (m) { kahan = m[2].trim(); return; }
    m = t.match(/^(size|mb|size\s*mb)\s*\|?\s*(\d+)/i); if (m) { size = m[2]; return; }
  });
  L.push('  File: ' + (kya || '________') + (kahan ? ' | kahan: ' + kahan : '') + (Number(size) ? ' | size: ' + size + ' MB' : ''));
  L.push('');
  const big = Number(size) > 25;
  if (/laptop|computer|pc/.test(kahan)) {
    L.push('  Phone se laptop:');
    L.push('  1. Cable se jodo (sabse tez, data kharch nahi).');
    L.push('  2. Ya Google Drive me daal ke laptop par kholo.');
    L.push('  3. Ya WhatsApp "Apne aap ko" bhej ke laptop par WhatsApp Web se download karo.');
  } else if (/dost|friend|phone/.test(kahan)) {
    L.push('  Phone se phone:');
    L.push('  1. Paas me ho to Bluetooth/ShareIt (data nahi lagta).');
    L.push('  2. Door ho to Google Drive ka link bhejo - ' + (big ? 'bade file ke liye yahi theek hai.' : 'chhoti file WhatsApp par bhi chali jayegi.'));
  } else {
    L.push('  Tareeka: Google Drive (bade file), WhatsApp (25 MB tak), ya cable (sabse tez).');
  }
  L.push('');
  if (big) L.push('  ' + size + ' MB hai - WhatsApp par nahi jayegi. Drive ya cable use karo.');
  L.push('  Personal document bhej rahe ho to link ki permission "view only" rakho, aur public mat karo.');
  L.push('  Bhejne se pehle file ka naam badal do (IMG_2034 nahi, "aadhaar-front.jpg").');
  return L.join('\n');
});

auto('screenshot-organize', 'Screenshot ka hisaab', 'Screenshots ka dher saaf karo.', v => {
  const L = ['Screenshot ka hisaab:'];
  let perWeek = 0, months = 0, size = 2;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(roz|hafte|screenshot)\s*\|?\s*(\d+)/i); if (m) { perWeek = Number(m[2]); return; }
    m = t.match(/^(mahine|months|kitne)\s*\|?\s*(\d+)/i); if (m) { months = Number(m[2]); return; }
    m = t.match(/^(size|mb)\s*\|?\s*(\d+)/i); if (m) { size = Number(m[2]); return; }
  });
  if (!perWeek) { L.push('  "hafte | 15" (hafte me kitne screenshot), "mahine | 6" lines do.'); return L.join('\n'); }
  const total = perWeek * 4.3 * (months || 6);
  const mb = Math.round(total * size);
  L.push('  Hafte me ' + perWeek + ' screenshot | ' + (months || 6) + ' mahine = ' + Math.round(total) + ' screenshot');
  L.push('  Jagah: lagbhag ' + (Math.round(mb / 10) / 100) + ' GB');
  L.push('');
  L.push('  Saaf karne ka tareeka (10 minute):');
  L.push('  1. Gallery > Screenshots folder kholo.');
  L.push('  2. Purane 3 mahine wale pehle dekho - 90% bekaar hote hain (OTP, purane order, memes).');
  L.push('  3. Jo rakhna hai (bill, prescription, address) use "Important" album me daalo.');
  L.push('  4. Baaki delete.');
  L.push('');
  L.push('  Aage se: zaroori screenshot turant album me daalo, warna wahi dher ban jayega.');
  L.push('  Mahine me ek baar 10 minute - phone ka storage aur dhoondhna dono aasan.');
  return L.join('\n');
});

auto('whatsapp-space', 'WhatsApp ki jagah', 'Chat se kitni jagah khali ho sakti hai.', v => {
  const L = ['WhatsApp ki jagah:'];
  let size = 0, chats = 0, videos = 'haan';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(size|jagah|gb|mb)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { size = Number(m[2]); return; }
    m = t.match(/^(chat|chats|ginti)\s*\|?\s*(\d+)/i); if (m) { chats = Number(m[2]); return; }
    m = t.match(/^(video|videos)\s*\|?\s*(haan|nahi|yes|no)/i); if (m) { videos = m[2].toLowerCase(); return; }
  });
  L.push('  WhatsApp: ' + (size || '?') + ' GB | chats: ' + (chats || '?') + ' | video: ' + videos);
  L.push('');
  L.push('  Tarteek (kam se kam nuksan, sabse zyada jagah):');
  L.push('  1. Settings > Storage and data > Manage storage > "Larger than 5 MB" - sabse badi files pehle.');
  L.push('  2. Forwarded videos (jo 10 logon ne bheje) - 80% jagah yahi leti hai. Delete.');
  L.push('  3. Settings > Storage > "Forwarded many times" - ek click me saaf.');
  L.push('  4. Purane group chat me media - "media" kholo aur sirf video delete karo, message rehne do.');
  L.push('');
  if (/haan|yes/.test(videos)) L.push('  Video sabse zyada jagah leti hai. Photo delete karne se utna fayda nahi.');
  L.push('  Auto-download band karo: Settings > Storage and data > Media auto-download - sirf Wi-Fi par.');
  L.push('  Zaroori chat ka backup pehle lo (Chat > Backup), phir media delete karo.');
  return L.join('\n');
});

auto('app-update-plan', 'Update ka plan', 'Kaunse app pehle update karein.', v => {
  const L = ['Update ka plan:'];
  let count = 0, pending = 0, storage = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(app|apps|ginti)\s*\|?\s*(\d+)/i); if (m) { count = Number(m[2]); return; }
    m = t.match(/^(pending|baaki|update)\s*\|?\s*(\d+)/i); if (m) { pending = Number(m[2]); return; }
    m = t.match(/^(storage|jagah|free)\s*\|?\s*(\d+(?:\.\d+)?)/i); if (m) { storage = Number(m[2]); return; }
  });
  L.push('  Apps: ' + (count || '?') + ' | update baaki: ' + (pending || '?') + (storage ? ' | free storage: ' + storage + ' GB' : ''));
  L.push('');
  L.push('  Tarteek:');
  L.push('  1. Pehle: bank, UPI, email, WhatsApp, browser - inme suraksha ke update aate hain.');
  L.push('  2. Phir: jo roz kaam aate hain.');
  L.push('  3. Aakhir me: jo mahine me ek baar kholte ho - ya unhe hata do.');
  L.push('');
  if (storage && storage < 2) L.push('  Storage ' + storage + ' GB hi bacha hai - update ke liye 1 GB khali karo warna update fail hoga.');
  if (pending > 10) L.push('  ' + pending + ' update baaki hain - Wi-Fi par ek saath kar do (data kharch na ho).');
  L.push('  Auto-update chalu rakho: Play Store > Settings > Network preferences > Auto-update apps (Wi-Fi only).');
  L.push('  "Modded" ya bahar se APK install kiya app update nahi hota - wahi app khatre me rehta hai. Original install karo.');
  return L.join('\n');
});

auto('battery-health-check', 'Battery ki halat', 'Battery kharab ho rahi hai kya.', v => {
  const L = ['Battery ki halat:'];
  let mahine = 0, drop = 0, charge = 0;
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(mahine|age|purana)\s*\|?\s*(\d+)/i); if (m) { mahine = Number(m[2]); return; }
    m = t.match(/^(drop|girti|kam)\s*\|?\s*(\d+)/i); if (m) { drop = Number(m[2]); return; }
    m = t.match(/^(charge|bar|charging)\s*\|?\s*(\d+)/i); if (m) { charge = Number(m[2]); return; }
  });
  L.push('  Phone: ' + (mahine || '?') + ' mahine purana | 1 ghante me battery gira: ' + (drop || '?') + '% | roz charge: ' + (charge || '?') + ' baar');
  L.push('');
  const bad = (drop && drop > 20) || (charge && charge > 2) || mahine > 30;
  L.push('  ' + (bad ? 'Battery kamzor lag rahi hai.' : 'Battery theek lag rahi hai.'));
  L.push('');
  L.push('  Umar badhane ke 6 niyam:');
  L.push('  1. 20-80% ke beech rakho - 0% tak mat lao, 100% par lambi der mat chhodo.');
  L.push('  2. Raat bhar charge par mat chhodo (purane phone me battery garam hoti hai).');
  L.push('  3. Original ya achha charger use karo - sasta charger battery kharab karta hai.');
  L.push('  4. Garam jagah (dhoop, gaadi) me mat rakho - garmi battery ki sabse badi dushman.');
  L.push('  5. Charging ke waqt bhaari game/video mat chalao.');
  L.push('  6. Battery saver chalu rakho jab charge kam ho.');
  L.push('');
  L.push('  Settings > Battery me "Battery usage" dekho - kaunsa app sabse zyada kha raha hai. Wahi app hatao ya band karo.');
  L.push('  Battery phool gayi ho (peechhe se ubhar aaye) to turant badlo - aag ka khatra hai.');
  return L.join('\n');
});

auto('phone-reset-steps', 'Phone de rahe ho', 'Phone kisi ko dene se pehle kya karo.', v => {
  const L = ['Phone de rahe ho:'];
  let kisko = '', kyun = 'bech rahe';
  lines(v).forEach(l => {
    const t = l.trim(); if (!t) return;
    let m = t.match(/^(kisko|who|kise)\s*\|?\s*(.+)$/i); if (m) { kisko = m[2].trim(); return; }
    m = t.match(/^(kyun|why|kaam)\s*\|?\s*(bech|sell|de|gift|repair)/i); if (m) { kyun = m[2].toLowerCase(); return; }
  });
  L.push('  Kisko: ' + (kisko || '________') + ' | kyun: ' + kyun);
  L.push('');
  L.push('  Tarteek (isi tarteeb se):');
  L.push('  1. Backup lo: photo, contacts, WhatsApp chat, documents. Google Drive me.');
  L.push('  2. Sab account se logout karo - Google, WhatsApp, bank apps, email.');
  L.push('  3. WhatsApp: Chat > Settings > "Delete my account" (phone number badal rahe ho to zaroori).');
  L.push('  4. Google account se phone nikalo: Settings > Accounts > Remove account. Warna naya malik aapke account me ghus sakta hai.');
  L.push('  5. SIM aur memory card nikaalo.');
  L.push('  6. Factory reset: Settings > System > Reset > Erase all data.');
  L.push('  7. Reset ke baad phone chalu karke dekho - welcome screen aaye, purana account na maange.');
  L.push('');
  L.push('  Dhyan: sirf gallery delete karke phone dena khatra hai - photo wapas mil sakti hain. Factory reset hi sahi tareeka hai.');
  L.push('  Bech rahe ho to bill aur charger saath do, aur IMEI number likh lo.');
  return L.join('\n');
});
