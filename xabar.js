/* =====================================================================
   GT — yangi xabarlar: har soniyada tekshirish, o'qilmaganlar soni, bildirishnoma.
   Serverga tegmaydi: mavjud `messages` jadvalidan faqat o'qiydi.
   O'qilganlik shu qurilmada (brauzer xotirasida) saqlanadi.
   ===================================================================== */
(function(){
  if(typeof LIVE==='undefined'||!LIVE)return;
  const KEY='gt_unread_v1';
  let st; try{st=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){st=null}
  // st.read[pid] = o'sha hamrohdan o'qilgan oxirgi xabar id; st.n[pid] = o'qilmaganlar soni; st.last = tekshirilgan oxirgi id
  if(!st||typeof st!=='object')st={read:{},n:{},last:0,init:false};
  st.read=st.read||{}; st.n=st.n||{};
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
  const total=()=>Object.keys(st.n).reduce((a,k)=>a+(S.req[k]==='partner'?(st.n[k]||0):0),0);
  window.GT_UNREAD=total;

  /* ---- ko'rinish ---- */
  const css=document.createElement('style');
  css.textContent=`
  .item.unread h3{font-weight:700!important}
  .item.unread .last{color:#2B2E1A!important;font-weight:500}
  .item .un{flex:none;min-width:22px;height:22px;padding:0 7px;border-radius:999px;background:#4E5A23;color:#F8F3E6;font-size:12px;font-weight:600;display:grid;place-items:center;font-variant-numeric:tabular-nums;animation:un-pop .5s cubic-bezier(.22,1.28,.36,1)}
  @keyframes un-pop{from{transform:scale(.4)}}
  .xb-note{position:fixed;left:50%;top:calc(10px + env(safe-area-inset-top,0px) + var(--tg-content-safe-area-inset-top,0px));z-index:120;width:min(420px,calc(100vw - 20px));
    display:flex;align-items:center;gap:12px;padding:10px 14px 10px 10px;border-radius:18px;cursor:pointer;color:#2B2E1A;
    background:rgba(255,253,245,.88);-webkit-backdrop-filter:blur(22px) saturate(160%);backdrop-filter:blur(22px) saturate(160%);
    box-shadow:inset 0 1px 0 #fff,0 14px 36px rgba(43,46,26,.22);border:1px solid rgba(255,255,255,.7);
    transform:translate(-50%,-140%);transition:transform .55s cubic-bezier(.22,1.28,.36,1)}
  .xb-note.on{transform:translate(-50%,0)}
  .xb-note .av{width:38px!important;height:38px!important;font-size:15px!important;flex:none}
  .xb-note b{display:block;font-size:14px;font-weight:600}
  .xb-note span{display:block;font-size:13px;color:#55543F;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  `;
  document.head.appendChild(css);

  function decorate(){
    if(ui.tab!=='partners')return;
    document.querySelectorAll('#app .item[data-act="chat"][data-id]').forEach(it=>{
      const n=st.n[it.dataset.id]||0, has=it.querySelector('.un');
      it.classList.toggle('unread',n>0);
      if(n>0){ if(has)has.textContent=n>99?'99+':n; else{const s=document.createElement('span');s.className='un';s.textContent=n>99?'99+':n;it.appendChild(s)} }
      else if(has)has.remove();
    });
  }
  function refresh(){try{updateNav(false)}catch(e){} decorate()}
  new MutationObserver(decorate).observe(document.getElementById('app'),{childList:true});

  let noteT;
  function note(pid,text){
    const p=byId(pid)||{}; let n=document.querySelector('.xb-note');
    if(!n){n=document.createElement('div');n.className='xb-note';document.body.appendChild(n);
      n.addEventListener('click',()=>{n.classList.remove('on');const id=n.dataset.pid;if(id){if(ui.tab!=='partners'){ui.tab='partners';render()}openChat(id)}})}
    n.dataset.pid=pid;
    n.innerHTML=`${avatar(p.n||'?',p.hue||hueOf(pid),'',p.photo)}<div style="min-width:0;flex:1"><b>${esc(p.n||'Hamroh')}</b><span>${esc(text)}</span></div>`;
    requestAnimationFrame(()=>n.classList.add('on'));
    clearTimeout(noteT); noteT=setTimeout(()=>n.classList.remove('on'),4500);
    try{tg&&tg.HapticFeedback.notificationOccurred('success')}catch(e){}
  }

  function markRead(pid){
    const msgs=(S.chats[pid]||[]).filter(m=>m.id); const top=msgs.length?Math.max(...msgs.map(m=>+m.id||0)):0;
    st.read[pid]=Math.max(st.read[pid]||0,top,st.last||0); st.n[pid]=0; save(); refresh();
  }
  // chat ochilganda va chat ichida turganda o'qilgan deb belgilash
  const _open=window.openChat;
  if(typeof _open==='function')window.openChat=function(pid){_open.apply(this,arguments);if(typeof pid==='string'&&!pid.startsWith('room:')){st.n[pid]=0;save();refresh();setTimeout(()=>markRead(pid),1500)}};

  /* ---- har soniyada tekshirish ---- */
  let busy=false;
  async function tick(){
    if(busy||document.hidden||!BE.token||!BE.uid)return; busy=true;
    try{
      if(!st.init){ // birinchi marta: eski xabarlarni o'qilmagan deb sanamaymiz
        const r=await BE.get(`messages?select=id&to_id=eq.${BE.uid}&order=id.desc&limit=1`);
        st.last=r&&r[0]?+r[0].id:0; st.init=true; save(); return;
      }
      const rows=await BE.get(`messages?select=id,from_id,text,created_at&to_id=eq.${BE.uid}&id=gt.${st.last||0}&order=id.asc&limit=50`);
      if(!rows||!rows.length)return;
      let newest=null;
      rows.forEach(m=>{
        st.last=Math.max(st.last,+m.id);
        if(m.id<=(st.read[m.from_id]||0))return;
        if(ui.chat===m.from_id){st.read[m.from_id]=+m.id;return}
        st.n[m.from_id]=(st.n[m.from_id]||0)+1; newest=m;
      });
      save();
      if(ui.chat&&typeof ui.chat==='string'&&!ui.chat.startsWith('room:')&&rows.some(m=>m.from_id===ui.chat))pollThread(ui.chat).catch(()=>{});
      if(newest){
        if(S.req[newest.from_id]!=='partner'){syncAll().then(()=>{if(canRender())render(true);refresh()}).catch(()=>{})}
        note(newest.from_id,window.GT_prev?GT_prev(newest.text):String(newest.text||'').replace(typeof VOICE_RE!=='undefined'?VOICE_RE:/$^/,'').trim());
        const c=(S.chats[newest.from_id]=S.chats[newest.from_id]||[]);
        if(!c.some(x=>x.id===newest.id))c.push({id:newest.id,from:'them',text:newest.text,ts:Date.parse(newest.created_at),reacts:{}});
        if(canRender()&&ui.tab==='partners')render(true);
      }
      refresh();
    }catch(e){}finally{busy=false}
  }
  setInterval(tick,1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)tick()});
})();
