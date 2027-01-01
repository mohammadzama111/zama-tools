/* Zama OS - working rules (rulebook). Ye sirf batata hai Zama OS kaise chalta hai;
   ye koi naya haq, paisa ya publish karne ki ijazat nahi deta. */
const RULES = [
  { n: 'Pehle sabooot, phir baat', d: 'Koi cheez "ho gaya" tabhi likhega jab uska sabooot ho. Dashboard par har raay ke neeche "evidence: N sources" dikhta hai. Sabooot na ho to seedha likhega "report nahi hai" - khud se kahani nahi banayega.' },
  { n: 'Raay alag, kaam alag', d: 'Raay deta hai, kaam khud nahi karta. Publish, delete, payment ya kisi ka account badalne ka koi button hi nahi hai. Aisa kaam aapke haath me rehta hai - woh aap dabate ho.' },
  { n: 'Paisa aur account - pehle poochho', d: 'Kharcha, kharidari, booking, billing ya account change ka rasta Zama Tools ke andar band hai. Wahan sirf checklist milti hai: kya-kya chahiye. Aage aap karte ho.' },
  { n: 'Jo browser me hai, wahi sach', d: 'Note aur status isi browser me save hote hain. Doosre phone par apne aap nahi jate - page par yahi likha hai. Isliye "save ho gaya" ka matlab yahi hai, sync nahi.' },
  { n: 'Chhota kaam pehle', d: 'Dashboard "Aaj baaki" gin kar dikhata hai, aur Brain "Pehle: Upload" jaisa ek pehla kadam deta hai. Poori list nahi - ek kaam, jo aaj ho sakta hai.' },
  { n: 'Rule aur AI ka farq likha jayega', d: 'Har jawab batata hai kis cheez se aaya: "provider: local-rules" (aapke data par rule) ya koi model. Model juda nahi hai to likha hai "AI provider not connected". Rules ko AI nahi kahega.' },
  { n: 'Fail chhupayega nahi', d: 'Test report me jo line samajh na aaye, use alag list me dikhata hai - "ye lines samajh nahi aayi". Ek fail check chup-chaap gayab nahi ho sakta.' },
  { n: 'Live tabhi, jab page par chala kar dekh liya', d: 'Teen level alag-alag gine jate hain: page par maujood, logic test, aur asli page par chala kar dekha. Demo ya nakli model ko live nahi kaha jayega.' },
  { n: 'Purana kaam naya nahi ginega', d: 'Ek hi kaam do naam se aaye to dono nahi gine jayenge. Har cheez ka ek number, aur jo pehle se live hai use "legacy" likha jayega - 1,000 ke count me nahi.' },
  { n: 'Jo bhi ho, log me likho', d: 'Har save, status badalna aur site check Log me likha jata hai. Isliye "kab kya hua" poochhna nahi padta - Log khol lo.' },
  { n: 'Aapka data aapke paas', d: 'Aapka code, notes ya chat kisi AI provider ko nahi jata. Model jodna ho to pehle aapse poochha jayega, aur tab bhi sirf jitna zaroori hai.' },
  { n: 'Samajh na aaye to poochho', d: 'Zama Tools guess nahi karega. Jo cheez uske paas nahi hai (jaise kisi project ka link), woh "nahi pata" likhega aur aapse poochhega.' }
];
function renderRules(app) {
  const back = h('a', 'back', '\u2190 Dashboard'); back.href = '#/'; app.appendChild(back);
  app.appendChild(h('h1', '', 'Zama Tools ke rules'));
  app.appendChild(h('div', 'muted', 'Ye rulebook batata hai Zama Tools kaise kaam karta hai. Ye koi naya haq nahi deta - na paisa, na publish, na kisi ka account.'));
  const b = h('div', 'box');
  b.appendChild(h('b', '', 'Ek line me:'));
  b.appendChild(h('div', 'muted', 'Sabooot pehle, phir raay. Kaam aap karte ho. Jo hua, Log me likha jata hai.'));
  app.appendChild(b);
  RULES.forEach((r, i) => {
    const c = h('div', 'card');
    const t = h('div', 'cardhead'); t.style.display = 'block'; t.appendChild(h('b', '', (i + 1) + '. ' + r.n));
    const pill = h('span', 'pill', 'RULE'); pill.style.width = 'fit-content'; pill.style.marginTop = '6px'; t.appendChild(pill);
    c.appendChild(t);
    c.appendChild(h('div', 'muted', r.d));
    app.appendChild(c);
  });
  const no = h('div', 'box');
  no.appendChild(h('b', '', 'Ye kabhi khud nahi karega:'));
  no.appendChild(h('div', 'muted', 'publish karna, delete karna, paisa kharch karna, booking, billing badalna, kisi ka account ya password badalna, aapka data kisi provider ko bhejna.'));
  app.appendChild(no);
}
