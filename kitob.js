/* =====================================================================
   GT — Kitob almashish (Book exchange), Telegram-style contact card,
   direct messages to anyone (not only partners), photo previews.
   Server: book_items, book_add, book_set, set_block, dm_blocks, room "books".
   ===================================================================== */
(function(){
  const uz=()=>S.lang==='uz', L2=(a,b)=>uz()?a:b;
  const s1=window.GT_s1||{};

  /* ---------- strings ---------- */
  Object.assign(T.en,{room_books:'Book club',room_books_d:'Talk about books and plan swaps',
    e_blocked:'This person does not accept your messages.',e_dm_wait:'Wait for a reply — up to 3 messages a day until they answer.',
    e_dm_limit:'You wrote to many new people today. Try again tomorrow.',e_bad_user:'User not found.',e_bad_title:'Write the book title (2–120 characters).'});
  Object.assign(T.uz,{room_books:'Kitob klubi',room_books_d:'Kitoblar haqida suhbat, almashishni kelishish',
    e_blocked:'Bu odam sizdan xabar qabul qilmaydi.',e_dm_wait:'Javobini kuting — u javob bermaguncha kuniga 3 tagacha xabar.',
    e_dm_limit:'Bugun ko‘p yangi odamga yozdingiz. Ertaga yana urinib ko‘ring.',e_bad_user:'Foydalanuvchi topilmadi.',e_bad_title:'Kitob nomini yozing (2–120 belgi).'});
  ['blocked','dm_wait','dm_limit'].forEach(k=>{if(!ERRMAP.includes(k))ERRMAP.unshift(k)});

  /* ---------- helpers ---------- */
  const PH_RE=/(?:(?:Rasm|Photo)\s*)?https:\/\/\S+\/storage\/v1\/object\/public\/photos\/\S+/g;
  const VC_RE=/(?:(?:Ovozli xabar|Voice message)\s*(?:\(\d+ s\))?\s*)?https:\/\/\S+\/storage\/v1\/object\/public\/voice\/\S+/g;
  const prev=s=>String(s||'').replace(PH_RE,'📷 '+L2('Rasm','Photo')).replace(VC_RE,'🎤 '+L2('Ovozli xabar','Voice message')).trim();
  window.GT_prev=prev;
  const norm=s=>String(s||'').toLowerCase().replace(/[^\p{L}\p{N} ]+/gu,'').replace(/\s+/g,' ').trim();
  const same=(a,b)=>{const x=norm(a),y=norm(b);return !!x&&!!y&&(x===y||(Math.min(x.length,y.length)>=5&&(x.includes(y)||y.includes(x))))};
  const ago=ts=>{const m=Math.round((Date.now()-ts)/6e4);if(m<60)return L2(`${Math.max(1,m)} daq`,`${Math.max(1,m)}m`);const h=Math.round(m/60);if(h<24)return L2(`${h} soat`,`${h}h`);return dDay(ts)};
  const BOOK='<svg class="si" viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>';
  const SEND='<svg viewBox="0 0 24 24"><path d="M4 12l16-8-6 16-2.5-6.5z"/></svg>';

  G.books=G.books||[]; G.blocks=G.blocks||new Set();
  let booksAt=0;
  async function loadBooks(force){
    if(!LIVE){if(!G.books.length)demoBooks();return}
    if(!force&&booksAt&&Date.now()-booksAt<20000)return; booksAt=Date.now();
    try{
      const [open,mine,bl]=await Promise.all([
        BE.get('book_items?select=*&status=eq.open&order=id.desc&limit=1000'),
        BE.get('book_items?select=*&user_id=eq.'+BE.uid+'&order=id.desc&limit=80'),
        BE.get('dm_blocks?select=blocked_id').catch(()=>[])]);
      const m=new Map();[...(open||[]),...(mine||[])].forEach(b=>m.set(b.id,b));
      G.books=[...m.values()].sort((a,b)=>b.id-a.id).map(b=>({id:b.id,uid:b.user_id,kind:b.kind,title:b.title,author:b.author||'',note:b.note||'',photo:b.photo_url||null,status:b.status,ts:Date.parse(b.created_at)}));
      G.blocks=new Set((bl||[]).map(x=>x.blocked_id));
      await ensureProfiles(G.books.map(b=>b.uid));
    }catch(e){booksAt=0}
  }
  function demoBooks(){
    const ids=STUDENTS.slice(0,4).map(s=>s.id);
    const me=meKey(), d=Date.now();
    G.books=[
      {id:1,uid:ids[0]||'x',kind:'have',title:'Can’t Hurt Me',author:'David Goggins',note:L2('Yaxshi holatda, Yunusobodda uchrashsak bo‘ladi','Good condition, can meet in Yunusobod'),photo:null,status:'open',ts:d-3600e3},
      {id:2,uid:ids[1]||'x',kind:'want',title:'The Almanack of Naval Ravikant',author:'Eric Jorgenson',note:'',photo:null,status:'open',ts:d-7200e3},
      {id:3,uid:ids[2]||'x',kind:'have',title:'Atomic Habits',author:'James Clear',note:L2('Inglizcha','In English'),photo:null,status:'open',ts:d-864e5},
      {id:4,uid:me,kind:'want',title:'Can’t Hurt Me',author:'',note:'',photo:null,status:'open',ts:d-2*864e5},
      {id:5,uid:me,kind:'have',title:'The Almanack of Naval Ravikant',author:'',note:'',photo:null,status:'open',ts:d-2*864e5}];
  }
  const mine=()=>G.books.filter(b=>b.uid===meKey());
  function fitsMe(b){
    if(b.uid===meKey()||b.status!=='open')return false;
    const my=mine().filter(x=>x.status==='open');
    return b.kind==='have'?my.some(x=>x.kind==='want'&&same(x.title,b.title)):my.some(x=>x.kind==='have'&&same(x.title,b.title));
  }
  const nameOf=id=>id===meKey()?L2('Siz','You'):((byId(id)||{}).n||L2('Foydalanuvchi','User'));

  /* ---------- open a direct chat with anyone ---------- */
  async function openDM(id,draft){
    if(!id||id===meKey())return;
    if(LIVE&&!STUDENTS.find(s=>s.id===id)){G.unk.delete(id);await ensureProfiles([id])}
    ui.modal=null;ui.sheet=null;ui.lib=null;renderLayer();
    if(ui.chat)closeChat();
    openChat(id);
    if(draft){const i=$('#cin');if(i){i.value=draft;setTimeout(()=>{try{i.focus();i.setSelectionRange(draft.length,draft.length)}catch(e){}},60)}}
  }
  window.GT_openDM=openDM;

  /* ---------- styles ---------- */
  const css=document.createElement('style');
  css.textContent=`
  .ri-books{--rt:rgba(120,72,48,.8);background-position:-120px -60px!important}
  .bk-hd{display:flex;gap:14px;align-items:center;margin:4px 0 14px}
  .bk-hd .bi{flex:none;width:56px;height:56px;border-radius:18px;display:grid;place-items:center;color:#F8F3E6;background:linear-gradient(145deg,#7A4E33,#4E5A23);box-shadow:0 8px 18px rgba(52,48,16,.22)}
  .bk-hd .bi .si{width:28px;height:28px;stroke:currentColor;fill:none;stroke-width:1.8}
  .bk-hd h2{font-size:22px;font-weight:850;letter-spacing:-.4px;margin:0}
  .bk-acts{display:flex;gap:8px;margin-bottom:12px}.bk-acts .btn{flex:1}
  .bk-tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:6px 0 10px}
  .bk-tabs .chip.on{background:#4E5A23;color:#F8F3E6}
  .bk-it{display:flex;gap:12px;padding:12px;border-radius:18px;background:rgba(255,253,245,.82);border:1px solid rgba(255,255,255,.7);box-shadow:0 4px 14px rgba(52,48,16,.08);margin-bottom:10px;align-items:flex-start}
  .bk-it.fit{box-shadow:inset 0 0 0 2px #4E5A23,0 6px 18px rgba(78,90,35,.18)}
  .bk-it.done{opacity:.6}
  img.mph.bk-ph,.bk-cov{flex:none;width:62px!important;height:86px!important;min-width:0!important;min-height:0!important;max-width:none!important;border-radius:10px!important;margin:0!important;object-fit:cover}
  .bk-cov{display:grid;place-items:center;color:#F8F3E6;background:linear-gradient(160deg,hsl(var(--h) 38% 42%),hsl(calc(var(--h) + 40) 34% 28%));box-shadow:inset 3px 0 0 rgba(255,255,255,.25)}
  .bk-cov .si{width:26px;height:26px;stroke:currentColor;fill:none;stroke-width:1.8}
  .bk-b{min-width:0;flex:1}
  .bk-b b{display:block;font-size:15.5px;font-weight:750;line-height:1.25;color:#2B2E1A;word-break:break-word}
  .bk-b small{display:block;color:#6B6A55;font-size:12.5px;margin-top:1px}
  .bk-b p{margin:6px 0 0;font-size:13px;color:#3D402A;line-height:1.4;word-break:break-word}
  .bk-k{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.4px;text-transform:uppercase;padding:3px 8px;border-radius:999px;margin-bottom:5px}
  .bk-k.have{background:rgba(78,90,35,.14);color:#3F4A16}.bk-k.want{background:rgba(168,100,42,.16);color:#7A4A1C}
  .bk-k.fit{background:#4E5A23;color:#F8F3E6;margin-left:4px}
  .bk-own{display:flex;align-items:center;gap:7px;margin-top:9px;font-size:12.5px;color:#55543F;cursor:pointer}
  .bk-own .av{width:24px!important;height:24px!important;border-radius:8px!important;font-size:11px!important}
  .bk-own b{display:inline;font-size:12.5px;font-weight:600}
  .bk-do{display:flex;gap:6px;margin-top:10px;flex-wrap:wrap}
  .bk-form .seg .chip.on{background:#4E5A23;color:#F8F3E6}
  .bk-photo{margin-top:12px;min-height:84px;border-radius:14px;border:1.5px dashed rgba(78,90,35,.35);display:flex;align-items:center;justify-content:center;gap:12px;padding:10px;color:#55543F;font-size:13.5px;cursor:pointer}
  .bk-photo img{width:62px;height:86px;object-fit:cover;border-radius:10px}
  .bk-fitb{display:block;width:100%;text-align:left;margin:0 0 10px;padding:11px 14px;border-radius:14px;background:rgba(78,90,35,.10);color:#3F4A16;font-size:13.5px;font-weight:600}
  .bk-fitb.on{background:#4E5A23;color:#F8F3E6}
  .bk-po{padding:12px;border-radius:18px;background:rgba(255,253,245,.82);border:1px solid rgba(255,255,255,.7);box-shadow:0 4px 14px rgba(52,48,16,.08);margin-bottom:10px}
  .bk-ph2{display:flex;align-items:center;gap:10px;cursor:pointer}
  .bk-ph2 b{display:block;font-size:15px;font-weight:700;color:#2B2E1A}.bk-ph2 small{display:block;color:#6B6A55;font-size:12.5px}
  .bk-pl{margin-top:8px;display:flex;flex-direction:column;gap:4px}
  .bk-pr{font-size:13.5px;color:#2B2E1A;padding:6px 10px;border-radius:10px;background:rgba(43,46,26,.04);line-height:1.35}
  .bk-pr i{color:#6B6A55;font-style:normal}.bk-pr em{font-style:normal}
  .bk-pr.fit{background:rgba(78,90,35,.14);font-weight:600}
  .bk-empty{text-align:center;padding:26px 10px;color:#6B6A55;font-size:14px;line-height:1.5}
  .bk-how{margin:4px 0 12px;padding:12px 14px;border-radius:16px;background:rgba(78,90,35,.08);font-size:13px;line-height:1.5;color:#3F4A16}
  .bk-how b{color:#2B2E1A}
  /* contact card */
  .ct{display:flex;flex-direction:column;align-items:center;text-align:center;padding-top:6px}
  .ct .av.ct-av{width:104px!important;height:104px!important;border-radius:36px!important;font-size:42px!important;box-shadow:0 12px 30px rgba(52,48,16,.22)}
  .ct h2{font-size:23px;font-weight:850;margin:12px 0 0;letter-spacing:-.4px}
  .ct .ct-sub{color:#6B6A55;font-size:13.5px;margin-top:3px}
  .ct-msg{display:flex;gap:8px;width:100%;margin-top:16px}
  .ct-msg input{flex:1;height:48px;border-radius:999px;border:1px solid rgba(43,46,26,.14);background:#FFFDF6;padding:0 18px;font:inherit;font-size:15px;color:#2B2E1A;min-width:0}
  .ct-msg button{flex:none;width:48px;height:48px;border-radius:50%;background:#4E5A23;color:#F8F3E6;display:grid;place-items:center}
  .ct-msg svg{width:20px;height:20px;fill:currentColor}
  .ct-row{display:flex;gap:8px;width:100%;margin-top:10px}.ct-row .btn{flex:1}
  .ct-bio{margin-top:14px;font-size:14.5px;line-height:1.45;color:#3D402A}
  .ct-sec{align-self:stretch;text-align:left}
  .ct-books{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px}
  .ct-books .tag{max-width:100%;white-space:normal;text-align:left}
  .ct-books .tag.hit{background:#4E5A23;color:#F8F3E6}
  .ct-blk{margin-top:16px;color:#8A8870!important}
  .dm-sec .item .last{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .dm-pill{flex:none;font-size:11px;font-weight:700;padding:3px 8px;border-radius:999px;background:rgba(78,90,35,.1);color:#4E5A23}
  #msgs .who{cursor:pointer}
  `;
  document.head.appendChild(css);

  /* ---------- book exchange sheet ---------- */
  function bookCard(b){
    const me=b.uid===meKey(), fit=fitsMe(b), p=me?null:byId(b.uid);
    const cover=b.photo?`<img class="mph bk-ph" src="${esc(b.photo)}" alt="" loading="lazy">`:`<div class="bk-cov" style="--h:${hueOf(b.title)}">${BOOK}</div>`;
    const kind=b.kind==='have'?`<span class="bk-k have">${me?L2('Beraman','I give'):L2('Beradi','Gives')}</span>`:`<span class="bk-k want">${me?L2('Izlayman','I look for'):L2('Izlayapti','Looking for')}</span>`;
    let act='';
    if(me){
      act=`<div class="bk-do">${b.status==='open'?`<button class="btn sm" data-act="bkDone" data-id="${b.id}">✓ ${L2('Almashildi','Swapped')}</button>`:`<button class="btn sm" data-act="bkReopen" data-id="${b.id}">↺ ${L2('Qayta ochish','Reopen')}</button>`}
        <button class="btn sm ghost" data-act="bkDel" data-id="${b.id}">${ui.bkDel===b.id?L2('O‘chirish uchun yana bosing','Tap again to delete'):L2('O‘chirish','Delete')}</button></div>`;
    }else act=`<div class="bk-do"><button class="btn sm pri" data-act="bkMsg" data-id="${b.id}">✉️ ${L2('Yozish','Message')}</button></div>`;
    return `<div class="bk-it ${fit?'fit':''} ${b.status==='done'?'done':''}">${cover}<div class="bk-b">${kind}${fit?`<span class="bk-k fit">✨ ${L2('Sizga mos','Fits you')}</span>`:''}${b.status==='done'?`<span class="bk-k have">✓ ${L2('Almashildi','Swapped')}</span>`:''}
      <b>${esc(b.title)}</b>${b.author?`<small>${esc(b.author)}</small>`:''}${b.note?`<p>${esc(b.note)}</p>`:''}
      ${me?`<div class="bk-own">${avatar(S.me.name||'?',myHue(),'',tgUser&&tgUser.photo_url)}<b>${L2('Siz','You')}</b><span>· ${ago(b.ts)}</span></div>`:`<div class="bk-own" data-act="contact" data-id="${esc(b.uid)}">${avatar(p.n||'?',p.hue||hueOf(b.uid),'',p.photo)}<b>${esc(p.n||L2('Foydalanuvchi','User'))}</b><span>· ${ago(b.ts)}</span></div>`}
      ${act}</div></div>`;
  }
  // everyone sees every available book (theirs and yours), newest first; nothing is hidden
  function bookList(){
    const tab=ui.bkTab||'all', q=norm(ui.bkQ||''), lim=ui.bkLim||60;
    let list=G.books.filter(b=>!G.blocks.has(b.uid));
    if(tab==='mine')list=list.filter(b=>b.uid===meKey());
    else{list=list.filter(b=>b.status==='open');if(tab==='have'||tab==='want')list=list.filter(b=>b.kind===tab)}
    if(q)list=list.filter(b=>norm(b.title+' '+b.author+' '+b.note+' '+nameOf(b.uid)+' '+((byId(b.uid)||{}).nick||'')).includes(q));
    if(ui.bkFit&&tab!=='mine'&&tab!=='people')list=list.filter(fitsMe);
    list.sort((a,b)=>b.ts-a.ts);
    if(tab==='people')return peopleList(list,q);
    if(!list.length){
      if(tab==='mine')return `<div class="bk-empty">${L2('Hali kitob qo‘shmadingiz.<br>O‘qib bo‘lgan kitobingizni qo‘shing — kimdir aynan uni izlayotgan bo‘lishi mumkin.','You have not added any books yet.<br>Add a book you finished — someone may be looking for exactly that one.')}</div>`;
      return `<div class="bk-empty">${q?L2('Hech narsa topilmadi.','Nothing found.'):L2('Hozircha bo‘sh. Birinchi bo‘lib kitob qo‘shing!','Empty for now. Be the first to add a book!')}</div>`;
    }
    const more=list.length>lim?`<button class="btn block" data-act="bkMore">${L2(`Yana ko‘rsatish (${list.length-lim})`,`Show more (${list.length-lim})`)}</button>`:'';
    return list.slice(0,lim).map(bookCard).join('')+more;
  }
  // "People" view: every owner with all of their books
  function peopleList(list,q){
    const by=new Map();list.forEach(b=>{if(!by.has(b.uid))by.set(b.uid,[]);by.get(b.uid).push(b)});
    if(!by.size)return `<div class="bk-empty">${q?L2('Hech narsa topilmadi.','Nothing found.'):L2('Hozircha bo‘sh. Birinchi bo‘lib kitob qo‘shing!','Empty for now. Be the first to add a book!')}</div>`;
    const owners=[...by.entries()].sort((a,b)=>(b[0]===meKey())-(a[0]===meKey())||b[1].length-a[1].length);
    return owners.map(([uid,bs])=>{const me=uid===meKey(), p=me?{n:L2('Siz','You'),hue:myHue(),photo:tgUser&&tgUser.photo_url}:byId(uid);
      const have=bs.filter(b=>b.kind==='have'), want=bs.filter(b=>b.kind==='want');
      const row=b=>`<div class="bk-pr ${fitsMe(b)?'fit':''}" ${me?'':`data-act="bkMsg" data-id="${b.id}" style="cursor:pointer"`}>${b.kind==='have'?'📗':'🔎'} <span>${esc(b.title)}${b.author?` <i>· ${esc(b.author)}</i>`:''}</span>${fitsMe(b)?' <em>✨</em>':''}</div>`;
      return `<div class="bk-po"><div class="bk-ph2" ${me?'':`data-act="contact" data-id="${esc(uid)}"`}>${avatar(p.n||'?',p.hue||hueOf(uid),'sm',p.photo)}<div class="grow"><b>${esc(p.n||L2('Foydalanuvchi','User'))}</b><small>${have.length?L2(`${have.length} ta beradi`,`gives ${have.length}`):''}${have.length&&want.length?' · ':''}${want.length?L2(`${want.length} ta izlaydi`,`looks for ${want.length}`):''}</small></div>
        ${me?'':`<button class="btn sm pri" data-act="dm" data-id="${esc(uid)}">✉️</button>`}</div>
        ${have.length?`<div class="bk-pl">${have.map(row).join('')}</div>`:''}${want.length?`<div class="bk-pl">${want.map(row).join('')}</div>`:''}</div>`}).join('');
  }
  function sheetBooks(){
    if(LIVE&&!booksAt)loadBooks().then(()=>{if(ui.modal==='books')renderLayer()});
    const open=G.books.filter(b=>b.status==='open'&&!G.blocks.has(b.uid));
    const fits=open.filter(fitsMe).length, my=mine().filter(b=>b.status==='open').length, owners=new Set(open.map(b=>b.uid)).size;
    const tabs=[['all',L2('Hammasi','All')+` · ${open.length}`],['have',L2('Beriladi','Giving')],['want',L2('Izlanmoqda','Looking for')],['people',L2('Egalari','Owners')+(owners?` · ${owners}`:'')],['mine',L2('Meniki','Mine')+(my?` · ${my}`:'')]]
      .map(([k,l])=>`<button class="chip ${((ui.bkTab||'all')===k)?'on':''}" data-act="bkTab" data-v="${k}">${l}</button>`).join('');
    return `<div class="bk-hd"><div class="bi">${BOOK}</div><div><h2>${L2('Kitob almashish','Book exchange')}</h2><p class="mute small">${L2('O‘qib bo‘lgan kitobingizni bering, keragini oling. Pul tejang, ko‘proq o‘qing.','Give a book you finished, get the one you need. Save money, read more.')}</p></div></div>
      ${!my&&!ui.bkHowOff?`<div class="bk-how">${L2('<b>Qanday ishlaydi:</b> 1) «Kitob qo‘shish» — bera oladigan va izlayotgan kitoblaringizni yozing. 2) Mos kitobni ko‘rsangiz — «Yozish» ni bosing. 3) Uchrashing va almashing. Mos kitob paydo bo‘lsa, bot sizga xabar beradi 🔔','<b>How it works:</b> 1) “Add a book” — list books you can give and books you want. 2) See a fit? Tap “Message”. 3) Meet and swap. When a fitting book appears, the bot tells you 🔔')}</div>`:''}
      <div class="bk-acts"><button class="btn pri" data-act="bkAdd">+ ${L2('Kitob qo‘shish','Add a book')}</button><button class="btn" data-act="bkRoom">💬 ${t('room_books')}</button></div>
      ${fits?`<button class="bk-fitb ${ui.bkFit?'on':''}" data-act="bkFit">✨ ${ui.bkFit?L2('Faqat mos kitoblar ko‘rsatilmoqda — hammasini ko‘rish','Showing only books that fit you — show all'):L2(`${fits} ta kitob sizga mos — faqat ularni ko‘rish`,`${fits} book${fits>1?'s':''} fit you — show only those`)}</button>`:''}
      <div class="search"><input class="inp" id="bk-q" placeholder="${esc(L2('Kitob yoki muallif qidirish…','Search a book or author…'))}" autocomplete="off" value="${esc(ui.bkQ||'')}"></div>
      <div class="bk-tabs">${tabs}</div>
      <div id="bk-list">${bookList()}</div>`;
  }
  function sheetBookAdd(){
    const f=ui.bk||(ui.bk=newBk()), c=f.d[f.kind];
    return `<div class="bk-form"><h2 style="font-size:22px;font-weight:850">${L2('Kitob qo‘shish','Add a book')}</h2>
      <div class="seg" style="margin-top:12px"><button class="chip ${f.kind==='have'?'on':''}" data-act="bkKind" data-v="have">📗 ${L2('Bera olaman','I can give')}</button><button class="chip ${f.kind==='want'?'on':''}" data-act="bkKind" data-v="want">🔎 ${L2('Izlayapman','I’m looking for')}</button></div>
      <div class="field"><label>${L2('Kitob nomi','Book title')} *</label><input class="inp" id="bk-t-${f.kind}" maxlength="120" placeholder="${esc(L2('Masalan: Atomic Habits','e.g. Atomic Habits'))}" value="${esc(c.title)}"></div>
      <div class="field"><label>${L2('Muallif','Author')}</label><input class="inp" id="bk-a-${f.kind}" maxlength="80" placeholder="${esc(L2('Masalan: James Clear','e.g. James Clear'))}" value="${esc(c.author)}"></div>
      <div class="field"><label>${L2('Izoh','Note')}</label><textarea class="inp" id="bk-n-${f.kind}" rows="2" maxlength="300" placeholder="${esc(f.kind==='have'?L2('Holati, tili, qayerda uchrashish mumkin…','Condition, language, where you can meet…'):L2('Qaysi tilda kerak, nima evaziga bera olasiz…','Which language, what you can give in return…'))}">${esc(c.note)}</textarea></div>
      ${f.kind==='have'?`<div class="bk-photo" data-act="bkPhoto">${c.purl?`<img src="${esc(c.purl)}" alt=""><span>${L2('Rasmni almashtirish','Change photo')}</span>`:`<span>📷 ${L2('Kitob rasmini qo‘shish (ixtiyoriy)','Add a photo of the book (optional)')}</span>`}</div>`:''}
      <button class="btn pri block" style="margin-top:16px" data-act="bkSave" ${f.busy?'disabled':''}>${f.busy?L2('Saqlanmoqda…','Saving…'):L2('Saqlash','Save')}</button>
      <button class="btn ghost block" style="margin-top:8px" data-act="booksOpen">${L2('Orqaga','Back')}</button></div>`;
  }
  // "I can give" and "I'm looking for" keep separate drafts
  const newBk=()=>({kind:'have',busy:false,d:{have:{title:'',author:'',note:'',photo:null,purl:''},want:{title:'',author:'',note:'',photo:null,purl:''}}});
  const syncBk=()=>{const f=ui.bk;if(!f)return;const c=f.d[f.kind],k=f.kind,v=id=>{const e=$('#'+id+'-'+k);return e?e.value:null};
    const a=v('bk-t'),b=v('bk-a'),n=v('bk-n');if(a!=null)c.title=a;if(b!=null)c.author=b;if(n!=null)c.note=n};

  /* ---------- Telegram-style contact card ---------- */
  function sheetContact(id){
    const s=byId(id), st=S.req[id], blocked=G.blocks.has(id);
    if(LIVE&&!STUDENTS.find(x=>x.id===id)){ensureProfiles([id]).then(()=>{if(ui.modal==='contact:'+id)renderLayer()})}
    const has=G.books.filter(b=>b.uid===id&&b.status==='open'&&b.kind==='have'), want=G.books.filter(b=>b.uid===id&&b.status==='open'&&b.kind==='want');
    const my=mine().filter(b=>b.status==='open');
    const tag=(b,k)=>{const hit=my.some(x=>x.kind===k&&same(x.title,b.title));return `<span class="tag ${hit?'hit':''}">${esc(b.title)}${b.author?` · ${esc(b.author)}`:''}</span>`};
    let pct='';try{if(s.goal&&typeof score==='function')pct=score(S.me.a,s).total+'%'}catch(e){}
    const sub=[s.nick?'@'+esc(s.nick):'',s.online?`<span style="color:#4E5A23;font-weight:600">${t('online')}</span>`:t('offline')].filter(Boolean).join(' · ');
    return `<div class="ct">${avatar(s.n||'?',s.hue||hueOf(id),'ct-av',s.photo)}
      <h2>${esc(s.n||L2('Foydalanuvchi','User'))}</h2><div class="ct-sub">${sub}</div>
      ${st==='partner'?`<div class="ct-sub" style="margin-top:6px">🤝 ${L2('O‘quv hamrohingiz','Your study partner')}</div>`:''}
      ${blocked?`<div class="done-note lost" style="margin-top:14px">${L2('Siz bu odamni bloklagansiz.','You blocked this person.')}</div>`:`
      <form class="ct-msg" data-ct="${esc(id)}" onsubmit="return false"><input id="ct-in" maxlength="500" autocomplete="off" placeholder="${esc(L2(`${s.n||''}ga xabar…`,`Message ${s.n||''}…`))}"><button type="button" data-act="ctSend" data-id="${esc(id)}" aria-label="Send">${SEND}</button></form>`}
      <div class="ct-row"><button class="btn" data-act="dm" data-id="${esc(id)}">💬 ${L2('Chatni ochish','Open chat')}</button>${s.goal?`<button class="btn" data-act="ctProfile" data-id="${esc(id)}">👤 ${L2('Profil','Profile')}${pct?' · '+pct:''}</button>`:''}</div>
      ${s.bio?`<div class="ct-bio">${esc(s.bio)}</div>`:''}
      ${has.length?`<div class="ct-sec"><div class="sec">📗 ${L2('Bera oladi','Can give')}</div><div class="ct-books">${has.map(b=>tag(b,'want')).join('')}</div></div>`:''}
      ${want.length?`<div class="ct-sec"><div class="sec">🔎 ${L2('Izlayapti','Looking for')}</div><div class="ct-books">${want.map(b=>tag(b,'have')).join('')}</div></div>`:''}
      ${LIVE&&st!=='partner'?`<button class="btn sm ghost ct-blk" data-act="ctBlock" data-id="${esc(id)}">${blocked?L2('Blokdan chiqarish','Unblock'):(ui.blkArm===id?L2('Bloklash uchun yana bosing','Tap again to block'):L2('Bloklash','Block'))}</button>`:''}</div>`;
  }

  /* ---------- sheet router ---------- */
  const wrap=inner=>`<div class="layer" data-act="closeLayer"><div class="sheet" data-stop="1"><i class="gz"></i><div class="grab"></div>${inner}</div></div>`;
  const _sm=window.sheetModal;
  window.sheetModal=function(){
    const m=ui.modal||'';
    if(m==='books')return wrap(sheetBooks());
    if(m==='bookadd')return wrap(sheetBookAdd());
    if(m.startsWith('contact:'))return wrap(sheetContact(m.slice(8)));
    return _sm.apply(this,arguments);
  };
  const openM=k=>{ui.modal=k;renderLayer();syncBack()};
  const openContact=id=>{if(!id)return;if(id===meKey())return;ui.blkArm=null;openM('contact:'+id)};
  window.GT_openContact=openContact;

  // live search inside the books sheet
  document.addEventListener('input',e=>{if(e.target&&e.target.id==='bk-q'){ui.bkQ=e.target.value;ui.bkLim=60;const l=$('#bk-list');if(l)l.innerHTML=bookList()}});
  // Enter in the contact card's message box sends
  document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.id==='ct-in'){e.preventDefault();const f=e.target.closest('.ct-msg');if(f)A.ctSend({id:f.dataset.ct})}});

  // in group chats: tap an avatar or a name -> contact card (like Telegram)
  document.addEventListener('click',e=>{
    const box=e.target.closest&&e.target.closest('#msgs'); if(!box||typeof isRoom!=='function'||!isRoom())return;
    let uid=null;
    const av=e.target.closest('.mav[data-id]'); if(av)uid=av.dataset.id;
    const who=!uid&&e.target.closest('.who'); if(who){const b=who.closest('.msg');const m=b&&findMsg(b.dataset.id);if(m)uid=m.uid}
    if(!uid||uid===meKey())return;
    e.preventDefault();e.stopPropagation();openContact(uid);
  },true);

  Object.assign(A,{
    booksOpen(){ui.bkDel=null;ui.bk=null;openM('books');loadBooks(true).then(()=>{if(ui.modal==='books')renderLayer()});trackEv('books_open','')},
    bkTab(d){ui.bkTab=d.v;ui.bkDel=null;ui.bkLim=60;renderLayer()},
    bkMore(){ui.bkLim=(ui.bkLim||60)+60;const l=$('#bk-list');if(l)l.innerHTML=bookList()},
    bkFit(){ui.bkFit=!ui.bkFit;ui.bkLim=60;renderLayer()},
    bkAdd(){ui.bk=null;openM('bookadd')},
    bkKind(d){syncBk();ui.bk.kind=d.v;renderLayer()},
    async bkPhoto(){syncBk();const f=await (s1.pickImage||(()=>Promise.resolve(null)))();if(!f)return;
      try{const b=await s1.shrink(f);const c=ui.bk.d[ui.bk.kind];c.photo=b;c.purl=URL.createObjectURL(b);renderLayer()}catch(e){toast(t('e_bad_photo'))}},
    async bkSave(){
      syncBk();const f=ui.bk;if(!f||f.busy)return;const c=f.d[f.kind];
      const title=c.title.trim().replace(/\s+/g,' ');
      if(title.length<2){toast(t('e_bad_title'));return}
      f.busy=true;renderLayer();
      try{
        if(LIVE){
          const url=f.kind==='have'&&c.photo?await s1.upload(c.photo):null;
          await BE.rpc('book_add',{p_kind:f.kind,p_title:title,p_author:c.author.trim()||null,p_note:c.note.trim()||null,p_photo:url});
          await loadBooks(true);
        }else G.books.unshift({id:Date.now(),uid:meKey(),kind:f.kind,title,author:c.author.trim(),note:c.note.trim(),photo:c.purl||null,status:'open',ts:Date.now()});
        hapOk();
        const fit=G.books.some(b=>b.uid!==meKey()&&b.status==='open'&&b.kind!==f.kind&&same(b.title,title));
        toast(fit?L2('Qo‘shildi! ✨ Mos kitob allaqachon bor.','Added! ✨ A fitting book is already here.'):L2('Qo‘shildi! Mos kitob paydo bo‘lsa, xabar beramiz 🔔','Added! We will tell you when a fitting book appears 🔔'));
        ui.bk=null;ui.bkTab=fit?'all':'mine';ui.bkFit=!!fit;openM('books');trackEv('book_add',f.kind);
      }catch(e){f.busy=false;renderLayer();toast(String(e&&e.message||e).includes('duplicate')?L2('Bu kitob ro‘yxatingizda bor.','This book is already on your list.'):errText(e))}
    },
    async bkDone(d){await bkSet(d.id,'done',L2('Zo‘r! Yaxshi o‘qishlar 📚','Nice! Enjoy the read 📚'))},
    async bkReopen(d){await bkSet(d.id,'open','↺')},
    async bkDel(d){const id=+d.id;if(ui.bkDel!==id){ui.bkDel=id;renderLayer();return}ui.bkDel=null;await bkSet(id,'delete','✓')},
    bkMsg(d){
      const b=G.books.find(x=>String(x.id)===String(d.id));if(!b)return;
      const draft=b.kind==='have'?L2(`Salom! «${b.title}» kitobingizni almashsak bo‘ladimi? `,`Hi! Could we swap for your book “${b.title}”? `)
                                 :L2(`Salom! Siz «${b.title}» kitobini izlayotgan ekansiz — menda bor. `,`Hi! You are looking for “${b.title}” — I have it. `);
      trackEv('book_msg',b.kind);openDM(b.uid,draft);
    },
    bkRoom(){ui.modal=null;renderLayer();openRoom('books')},
    contact(d){openContact(d.id)},
    dm(d){openDM(d.id)},
    ctProfile(d){ui.modal=null;ui.sheet=d.id;renderLayer();syncBack()},
    async ctSend(d){
      const i=$('#ct-in'), text=(i&&i.value||'').trim(), id=d.id;
      await openDM(id);
      if(text){sendMsg(text);trackEv('dm_card','')}
    },
    async ctBlock(d){
      const id=d.id, on=!G.blocks.has(id);
      if(on&&ui.blkArm!==id){ui.blkArm=id;renderLayer();return}
      ui.blkArm=null;
      try{await BE.rpc('set_block',{p_user:id,p_on:on});if(on)G.blocks.add(id);else G.blocks.delete(id);toast(on?L2('Bloklandi','Blocked'):L2('Blokdan chiqarildi','Unblocked'));renderLayer();if(canRender())render(true)}
      catch(e){toast(errText(e))}
    }
  });
  async function bkSet(id,st,msg){
    const b=G.books.find(x=>String(x.id)===String(id));
    try{
      if(LIVE)await BE.rpc('book_set',{p_id:+id,p_status:st});
      if(st==='delete')G.books=G.books.filter(x=>String(x.id)!==String(id)); else if(b)b.status=st;
      hap();toast(msg);renderLayer();
    }catch(e){toast(errText(e))}
  }

  /* ---------- someone's full profile: message button + their books ---------- */
  const _ss=window.sheetStudent;
  window.sheetStudent=function(s){
    let h=_ss.apply(this,arguments); if(!s||!h)return h;
    const st=S.req[s.id];
    if(st!=='partner'&&!G.blocks.has(s.id))h=h.replace('<div style="margin-top:22px">',`<div style="margin-top:22px"><button class="btn block" style="margin-bottom:10px" data-act="dm" data-id="${s.id}">✉️ ${L2('Xabar yozish','Send a message')}</button>`);
    const bk=G.books.filter(b=>b.uid===s.id&&b.status==='open');
    if(bk.length){const sec=`<div class="sec">📚 ${L2('Kitoblari','Books')}</div><div class="ct-books">${bk.slice(0,12).map(b=>`<span class="tag ${fitsMe(b)?'hit':''}">${b.kind==='have'?'📗':'🔎'} ${esc(b.title)}</span>`).join('')}</div>`;
      h=h.replace('<div style="margin-top:22px">',sec+'<div style="margin-top:22px">')}
    return h;
  };

  /* ---------- chat with someone who is not a partner ---------- */
  const _bc=window.buildChat;
  window.buildChat=function(){
    const r=_bc.apply(this,arguments);
    if(ui.chat&&!isRoom()&&S.req[ui.chat]!=='partner'){
      const id=ui.chat, st=S.req[id];
      $('#chbtn').hidden=true;$('#planbtn').hidden=true;
      const chips=$('#chips');
      if(chips)chips.innerHTML=st==='incoming'?`<button class="chip" data-act="accept" data-id="${id}">🤝 ${t('accept')}</button>`
        :st==='sent'?'':`<button class="chip" data-act="ask" data-id="${id}">🤝 ${L2('Birga o‘qishni taklif qilish','Ask to study together')}</button>`;
      const head=$('#chead .row');if(head){head.dataset.act='contact';head.dataset.id=id}
    }
    return r;
  };

  /* ---------- photo/voice previews instead of raw links ---------- */
  const _vc=window.viewCommunity;
  window.viewCommunity=function(){
    let h=_vc.apply(this,arguments);
    h=h.replace(/(?:(?:Rasm|Photo)\s*)?https:\/\/[^\s<"]+\/storage\/v1\/object\/public\/photos\/[^\s<"]+/g,'📷 '+L2('Rasm','Photo'))
       .replace(/(?:(?:Ovozli xabar|Voice message)\s*(?:\(\d+ s\))?\s*)?https:\/\/[^\s<"]+\/storage\/v1\/object\/public\/voice\/[^\s<"]+/g,'🎤');
    if(LIVE&&!booksAt)loadBooks().then(()=>{if(canRender()&&ui.tab==='community')render(true)});
    const open=G.books.filter(b=>b.status==='open'&&!G.blocks.has(b.uid)).length, fits=G.books.filter(fitsMe).length;
    const l=G.roomLast.books;
    const card=`<div class="room bk-card" data-act="booksOpen"><div class="ri ri-books">${BOOK}</div><div class="grow"><h3 style="font-size:16px;font-weight:800">📚 ${L2('Kitob almashish','Book exchange')}</h3>
      <div class="mute small">${fits?`<b style="color:#4E5A23">✨ ${L2(`${fits} ta kitob sizga mos`,`${fits} book${fits>1?'s':''} fit you`)}</b>`:open?L2(`${open} ta kitob almashishga tayyor`,`${open} book${open>1?'s':''} ready to swap`):L2('O‘qigan kitobingizni bering, keragini oling','Give a book you read, get the one you need')}</div></div>${roomUnread('books')&&l?'<i class="ud"></i>':''}<span class="mute" style="font-size:20px">›</span></div>`;
    const i=h.indexOf('<div class="room" data-act="room"');
    return i>0?h.slice(0,i)+card+h.slice(i):h+card;
  };

  /* ---------- partners tab: direct messages section ---------- */
  const lastOf=id=>(S.chats[id]||[]).filter(x=>x.from!=='sys').slice(-1)[0];
  function dmIds(){
    return Object.keys(S.chats).filter(id=>S.req[id]!=='partner'&&id!==meKey()&&!G.blocks.has(id)&&(S.chats[id]||[]).some(m=>m.from!=='sys'))
      .sort((a,b)=>((lastOf(b)||{}).ts||0)-((lastOf(a)||{}).ts||0));
  }
  const _vp=window.viewPartners;
  window.viewPartners=function(){
    let h=_vp.apply(this,arguments);
    h=h.replace(/(<div class="last">)([^<]*)(<\/div>)/g,(m,a,b,c)=>a+esc(prev(b.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'")))+c);
    const ids=dmIds(); if(!ids.length)return h;
    const rows=ids.map(id=>{const s=byId(id),last=lastOf(id),st=S.req[id];
      return `<div class="item" data-act="chat" data-id="${id}">${avS(s)}<div class="grow"><h3>${nameAge(s)}<span class="dot ${s.online?'on':''}"></span></h3>
        <div class="last">${last?(last.from==='me'?L2('Siz: ','You: '):'')+esc(prev(last.text)):'—'}</div></div>${st==='incoming'?`<span class="dm-pill">${L2('Taklif','Request')}</span>`:''}${last&&last.ts?`<time class="pi-t">${hhmm(last.ts)}</time>`:''}</div>`}).join('');
    const sec=`<div class="dm-sec"><div class="sec">✉️ ${L2('Xabarlar','Messages')}</div>${rows}</div>`;
    const k=`<div class="sec">${t('mypartners')}</div>`, i=h.indexOf(k);
    return i>=0?h.slice(0,i)+sec+h.slice(i):h+sec;
  };

  /* ---------- unread badge counts everyone, not only partners ---------- */
  window.GT_UNREAD=function(){
    try{const st=JSON.parse(localStorage.getItem('gt_unread_v1')||'{}');return Object.keys(st.n||{}).reduce((a,k)=>a+(G.blocks.has(k)?0:(st.n[k]||0)),0)}catch(e){return 0}
  };

  /* ---------- sync: profiles of people who wrote to you + books ---------- */
  const _sync=window.syncAll;
  window.syncAll=async function(){
    const r=await _sync.apply(this,arguments);
    if(LIVE){
      const unknown=Object.keys(S.chats).filter(id=>!STUDENTS.find(s=>s.id===id));
      if(unknown.length){unknown.forEach(id=>G.unk.delete(id));await ensureProfiles(unknown)}
      loadBooks().catch(()=>{});
    }
    return r;
  };

  /* ---------- push links: books + chats with anyone ---------- */
  const _ag=window.applyGo;
  window.applyGo=function(){
    let go='';try{go=new URLSearchParams(location.search).get('go')||''}catch(e){}
    const g=go.split('~')[0], tag=go.split('~')[1];
    if(ui.stage==='main'&&(g==='books'||(g.startsWith('chat:')&&S.req[g.slice(5)]!=='partner'))){
      if(tag)trackEv('notif_open',tag.slice(0,12));
      if(g==='books'){ui.tab='community';render();A.booksOpen()}
      else{ui.tab='partners';render();openDM(g.slice(5))}
      return;
    }
    return _ag.apply(this,arguments);
  };
})();
