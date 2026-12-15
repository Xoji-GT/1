/* =====================================================================
   GT — har bir bo'lim uchun qisqa yo'riqnoma.
   Bo'limga (yoki hamjamiyat xonasiga) birinchi marta kirganda tepada kichik karta chiqadi.
   "Tushunarli" bosilsa, qayta chiqmaydi (brauzer xotirasida saqlanadi).
   ===================================================================== */
(function(){
  const KEY='gt_guide_seen_v1';
  const seen=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return {}}};
  const mark=k=>{const s=seen();s[k]=1;try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}};
  const uz=()=>S.lang==='uz';

  const G={
    discover:{uz:['Topish','Bu yerda maqsadi, darajasi va o‘qish vaqti sizga mos o‘quvchilar chiqadi.',['Kartani bosing: o‘quvchining profili ochiladi.','«Birga o‘qiylik» taklif yuboradi, u qabul qilsa hamroh bo‘lasiz.','Kartani o‘ngga sursangiz taklif, chapga sursangiz o‘tkazib yuborish.']],
              en:['Discover','Students whose goal, level and study time fit yours show up here.',['Tap a card to see the full profile.','“Ask to study together” sends a request. If they accept, you become partners.','Swipe right to ask, left to skip.']]},
    partners:{uz:['Hamrohlar','Takliflar va hamrohlaringiz shu yerda.',['Kelgan taklifni «Qabul qilish» yoki «Rad etish» qiling.','Hamrohni bossangiz chat ochiladi.','Chatdagi kompas tugmasi o‘qish rejasini, bayroq tugmasi musobaqani ochadi.']],
              en:['Partners','Your requests and study partners live here.',['Accept or decline incoming requests.','Tap a partner to open the chat.','In the chat, the compass opens your study plan and the flag starts a challenge.']]},
    challenges:{uz:['Musobaqalar','Bu yerda har kungi ishlaringiz va musobaqalar.',['«Bugun»: kundalik belgilanish va bugungi vazifa. Har kuni bajarsangiz seriya o‘sadi.','«Hamroh»: kuniga bir marta isbot bilan yozasiz (izoh shart, rasm ixtiyoriy). Hamrohingiz ✓ yoki ⚑ qo‘yadi.','«Shaxsiy»: o‘zingiz uchun maqsad (masalan, 06:30 da turish) va grafik.','«Liga»: haftalik reyting — dushanba kuni yangilanadi.']],
                en:['Challenges','Your daily tasks and challenges.',['“Today”: daily check-in and today’s mission. Do them every day to grow your streak.','“Partner”: log once a day with proof (a note, photo optional). Your partner marks it ✓ or ⚑.','“Solo”: a goal just for you (like waking up at 06:30) with a chart.','“League”: the weekly ranking — it resets every Monday.']]},
    community:{uz:['Hamjamiyat','Barcha GT o‘quvchilari uchun umumiy joy.',['Xonalar: Umumiy suhbat, Maslahat, Yutuqlar, Manbalar. Har birining o‘z mavzusi bor.','«Odamlar» qidiruvida ism yoki nik bo‘yicha odam topasiz.','Hobbi xonalari: sport zali, yugurish, pazandachilik va boshqalar.']],
               en:['Community','A shared space for all GT students.',['Rooms: Lounge, Advice, Wins, Resources. Each has its own topic.','Use “People” search to find someone by name or nick.','Hobby rooms: gym, running, cooking and more.']]},
    me:{uz:['Profil','Sizning profilingiz va sozlamalar.',['XP va daraja: vazifa va musobaqalar uchun XP olasiz.','«Kutubxona»da maqsadingizga mos kitob, sayt va testlar.','«Fikr va yordam» orqali bizga yozing.']],
        en:['Profile','Your profile and settings.',['XP and level: you earn XP for tasks and challenges.','The Library has books, sites and tests for your goal.','Write to us via “Feedback & support”.']]},
    'room:lounge':{uz:['Umumiy suhbat','Hamma uchun ochiq xona.',['O‘zingizni tanishtiring, savol bering, gaplashing.','Hurmat bilan yozing. Reklama va spam o‘chiriladi.','Xabarni bosib turib javob yoki reaksiya qo‘shasiz.']],
                   en:['Lounge','Open to everyone.',['Introduce yourself, ask questions, chat.','Be respectful. Ads and spam are removed.','Press and hold a message to reply or react.']]},
    'room:advice':{uz:['Maslahat','O‘qish bo‘yicha savol va maslahatlar.',['Qiyin mavzu, imtihon yoki reja haqida so‘rang.','Javob bergan odamga reaksiya qo‘yib minnatdorchilik bildiring.','Aniq savol tezroq javob oladi: maqsad va darajangizni yozing.']],
                   en:['Advice','Study questions and tips.',['Ask about hard topics, exams or plans.','React to thank people who help.','Specific questions get faster answers: mention your goal and level.']]},
    'room:wins':{uz:['Yutuqlar','Natijalaringiz bilan bo‘lishing.',['Imtihon bali, tugatilgan kitob, uzun seriya: hammasi yutuq.','Boshqalarni tabriklang.','Isbot sifatida qisqa izoh yozing: nima qildingiz, qancha vaqtda.']],
                 en:['Wins','Share your results.',['Exam scores, finished books, long streaks all count.','Congratulate others.','Add a short note: what you did and how long it took.']]},
    'room:resources':{uz:['Manbalar','Foydali kitob, sayt va videolar.',['Havolani qisqa izoh bilan yuboring: nima uchun foydali.','Pullik yoki noqonuniy fayllarni tarqatmang.','Eng yaxshilari kutubxonaga qo‘shiladi.']],
                      en:['Resources','Useful books, sites and videos.',['Share a link with a short note on why it helps.','No pirated or paid files.','The best ones get added to the Library.']]},
  };

  const css=document.createElement('style');
  css.textContent=`
  .qg{position:relative;margin:4px 0 16px;padding:16px 16px 14px;border-radius:18px;border:1px solid rgba(255,255,255,.65);
    background:linear-gradient(160deg,rgba(255,255,250,.78),rgba(255,252,240,.5));-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);
    box-shadow:inset 0 1px 0 #fff,0 8px 22px rgba(52,48,16,.10);animation:qg-in .6s cubic-bezier(.22,1.28,.36,1) both}
  @keyframes qg-in{from{opacity:0;transform:translateY(10px) scale(.98)}}
  .qg .h{display:flex;align-items:center;gap:10px}
  .qg .ic{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;background:#4E5A23;color:#F8F3E6;flex:none}
  .qg .ic svg{width:17px;height:17px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
  .qg b.t{font-weight:600;font-size:15px}
  .qg p{margin:8px 0 0;color:#55543F;font-size:13.5px;line-height:1.5}
  .qg ol{margin:10px 0 0;padding:0;list-style:none;display:flex;flex-direction:column;gap:7px}
  .qg li{display:flex;gap:10px;font-size:13.5px;line-height:1.45;color:#33362A}
  .qg li i{flex:none;width:20px;height:20px;border-radius:50%;background:rgba(78,90,35,.12);color:#4E5A23;display:grid;place-items:center;font-style:normal;font-size:11px;font-weight:600;margin-top:1px}
  .qg .ok{margin-top:12px;height:34px;padding:0 16px;border-radius:999px;background:#4E5A23;color:#F8F3E6;font-weight:500;font-size:13.5px}
  .qg .x{position:absolute;top:10px;right:10px;width:28px;height:28px;border-radius:50%;display:grid;place-items:center;color:#6B6A55}
  .qg .x svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
  .qg.out{animation:qg-out .35s ease forwards}
  @keyframes qg-out{to{opacity:0;transform:translateY(-6px) scale(.98)}}
  #chat .qg{position:absolute;left:12px;right:12px;top:calc(var(--qg-top,64px) + 8px);z-index:6;margin:0;max-width:520px;margin-inline:auto}
  `;
  document.head.appendChild(css);

  const BULB='<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>';
  const X='<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  function card(k){
    const g=G[k]; if(!g)return null; const [title,lead,steps]=g[uz()?'uz':'en'];
    const d=document.createElement('div'); d.className='qg'; d.dataset.k=k;
    d.innerHTML=`<button class="x" aria-label="${uz()?'Yopish':'Close'}">${X}</button>
      <div class="h"><span class="ic">${BULB}</span><b class="t">${title}</b></div><p>${lead}</p>
      <ol>${steps.map((s,i)=>`<li><i>${i+1}</i><span>${s}</span></li>`).join('')}</ol>
      <button class="ok">${uz()?'Tushunarli':'Got it'}</button>`;
    const close=()=>{mark(k);d.classList.add('out');setTimeout(()=>d.remove(),340)};
    d.querySelector('.ok').addEventListener('click',e=>{e.stopPropagation();close()});
    d.querySelector('.x').addEventListener('click',e=>{e.stopPropagation();close()});
    return d;
  }

  function onApp(){
    if(typeof ui==='undefined'||ui.stage!=='main')return;
    const k=ui.tab==='ceo'?null:ui.tab; if(!k||seen()[k]||!G[k])return;
    const app=document.getElementById('app'); if(!app||app.querySelector('.qg'))return;
    const c=card(k); const top=app.querySelector('.top');
    if(top&&top.nextSibling)app.insertBefore(c,top.nextSibling); else app.prepend(c);
  }
  function onChat(){
    const ch=document.getElementById('chat'); if(!ch)return;
    const room=(!ch.hidden&&typeof ui.chat==='string'&&ui.chat.startsWith('room:'))?ui.chat.slice(5):'';
    if(room)ch.dataset.room=room; else delete ch.dataset.room;
    ch.querySelectorAll('.qg').forEach(q=>{if(!room||q.dataset.k!=='room:'+room)q.remove()});
    if(!room)return; const k='room:'+room; if(seen()[k]||ch.querySelector('.qg'))return;
    const hd=ch.querySelector('header'); if(hd)ch.style.setProperty('--qg-top',hd.offsetHeight+'px');
    const c=card(k); if(c)ch.appendChild(c);
  }
  new MutationObserver(()=>onApp()).observe(document.getElementById('app'),{childList:true});
  const chEl=document.getElementById('chat');
  if(chEl)new MutationObserver(()=>onChat()).observe(chEl,{attributes:true,attributeFilter:['hidden']});
  onApp();
})();
