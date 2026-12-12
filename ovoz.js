/* =====================================================================
   GT — ovozli xabar (hamroh bilan chatda).
   Ovoz Supabase Storage'dagi "voice" papkasiga yuklanadi, xabarga havolasi yoziladi.
   "voice" bucket yo'q bo'lsa (SQL hali ishga tushmagan), mikrofon tugmasi ko'rinmaydi.
   ===================================================================== */
(function(){
  /* ---- ovozli xabar pleyeri (har doim ishlaydi) ---- */
  const pcss=document.createElement('style');
  pcss.textContent=`
  .vp{display:flex;align-items:center;gap:10px;min-width:210px;padding:2px 0}
  .vp-b{flex:none;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:#4E5A23;color:#F8F3E6}
  .msg.me .vp-b{background:#F8F3E6;color:#4E5A23}
  .vp-b svg{width:16px;height:16px;fill:currentColor}
  .vp-bar{flex:1;height:4px;border-radius:4px;background:rgba(43,46,26,.15);overflow:hidden}
  .msg.me .vp-bar{background:rgba(248,243,230,.3)}
  .vp-bar i{display:block;height:100%;width:0;background:currentColor;border-radius:4px}
  .vp-t{font-size:12px;font-variant-numeric:tabular-nums;opacity:.8;min-width:32px;text-align:right}`;
  document.head.appendChild(pcss);
  const PLAY='<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>', PAUSE='<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>';
  let cur=null;
  const fmt=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
  document.addEventListener('click',e=>{
    const b=e.target.closest&&e.target.closest('.vp-b'); if(!b)return;
    e.preventDefault(); e.stopPropagation();
    const box=b.closest('.vp'), src=box.dataset.src, bar=box.querySelector('.vp-bar i'), tm=box.querySelector('.vp-t');
    if(cur&&cur.box===box){ if(cur.a.paused){cur.a.play();b.innerHTML=PAUSE}else{cur.a.pause();b.innerHTML=PLAY} return }
    if(cur){cur.a.pause();cur.b.innerHTML=PLAY}
    const a=new Audio(src); cur={a,box,b};
    a.ontimeupdate=()=>{const d=a.duration&&isFinite(a.duration)?a.duration:(+box.dataset.d||1);bar.style.width=Math.min(100,a.currentTime/d*100)+'%';tm.textContent=fmt(a.currentTime)};
    a.onended=()=>{b.innerHTML=PLAY;bar.style.width='0';tm.textContent=fmt(+box.dataset.d||0);cur=null};
    a.onerror=()=>{b.innerHTML=PLAY;cur=null;try{toast(S.lang==='uz'?'Ovozni ochib bo‘lmadi':'Could not play')}catch(_){}};
    a.play().then(()=>{b.innerHTML=PAUSE}).catch(()=>{});
  },true);
  if(typeof LIVE==='undefined'||!LIVE)return;
  if(!window.MediaRecorder||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return;
  const MAX_SEC=120;
  const uz=()=>S.lang==='uz', L=(a,b)=>uz()?a:b;
  let ready=null; // null: tekshirilmagan, true/false
  async function probe(){
    if(ready!==null||!BE.token)return ready;
    // mavjud bo'lmagan faylni so'raymiz: bucket bor bo'lsa "Object not found", yo'q bo'lsa "Bucket not found" keladi
    try{const r=await fetch(CFG.SUPABASE_URL+'/storage/v1/object/public/voice/__gt_probe');const t=r.ok?'':await r.text();ready=r.ok||!/bucket not found/i.test(t)}catch(e){ready=false}
    place(); return ready;
  }

  const css=document.createElement('style');
  css.textContent=`
  #cform .mic{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:rgba(255,253,245,.75);color:#4E5A23;box-shadow:inset 0 0 0 1px rgba(255,255,255,.8),0 4px 12px rgba(52,48,16,.12)}
  #cform .mic svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
  .vrec{position:absolute;inset:0;z-index:3;display:flex;align-items:center;gap:10px;padding:0 6px;border-radius:999px;background:rgba(255,253,245,.97);box-shadow:inset 0 0 0 1px rgba(255,255,255,.9)}
  .vrec .dot{width:10px;height:10px;border-radius:50%;background:#B4442F;animation:vr-blink 1s ease-in-out infinite;margin-left:10px}
  @keyframes vr-blink{50%{opacity:.25}}
  .vrec .t{font-variant-numeric:tabular-nums;font-weight:600;color:#2B2E1A}
  .vrec .h{flex:1;color:#6B6A55;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .vrec button{height:36px;padding:0 14px;border-radius:999px;font-weight:500;font-size:13.5px}
  .vrec .x{color:#8A5020}
  .vrec .go{background:#4E5A23;color:#F8F3E6}
  .vmsg audio{display:block;width:230px;max-width:100%;height:36px}
  .msg .tk{font-style:normal;margin-left:4px;letter-spacing:-2px;opacity:.75}
  .msg .tk.rd{color:#9FD86B;opacity:1}
  .msg.them .tk.rd{color:#4E5A23}
  `;
  document.head.appendChild(css);

  const MIC='<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  function place(){
    const f=document.getElementById('cform'); if(!f)return;
    const isDm=typeof ui.chat==='string'&&!ui.chat.startsWith('room:');
    let b=f.querySelector('.mic');
    if(!ready||!isDm){if(b)b.remove();return}
    if(!b){b=document.createElement('button');b.type='button';b.className='mic';b.setAttribute('aria-label',L('Ovozli xabar','Voice message'));b.innerHTML=MIC;
      const send=f.querySelector('button[type=submit]'); f.insertBefore(b,send); b.addEventListener('click',start)}
  }

  let rec=null, chunks=[], t0=0, tick=null, stream=null, ui2=null, to=null;
  async function start(){
    if(rec)return; to=ui.chat;
    try{stream=await navigator.mediaDevices.getUserMedia({audio:true})}
    catch(e){toast(L('Mikrofonga ruxsat berilmadi','Microphone permission denied'));return}
    const types=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg'];
    const mime=types.find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch(e){return false}})||'';
    rec=new MediaRecorder(stream,mime?{mimeType:mime}:undefined); chunks=[];
    rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
    rec.start(); t0=Date.now();
    const f=document.getElementById('cform'); f.style.position='relative';
    ui2=document.createElement('div'); ui2.className='vrec';
    ui2.innerHTML=`<span class="dot"></span><span class="t">0:00</span><span class="h">${L('Yozilmoqda…','Recording…')}</span><button type="button" class="x">${L('Bekor','Cancel')}</button><button type="button" class="go">${L('Yuborish','Send')}</button>`;
    f.appendChild(ui2);
    ui2.querySelector('.x').addEventListener('click',()=>stop(false));
    ui2.querySelector('.go').addEventListener('click',()=>stop(true));
    tick=setInterval(()=>{const s=Math.floor((Date.now()-t0)/1000);ui2.querySelector('.t').textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(s>=MAX_SEC)stop(true)},250);
    try{tg&&tg.HapticFeedback.impactOccurred('light')}catch(e){}
  }
  function cleanup(){clearInterval(tick);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;if(ui2)ui2.remove();ui2=null;rec=null}
  function stop(send){
    if(!rec)return; const r=rec, dur=(Date.now()-t0)/1000, pid=to;
    r.onstop=async()=>{
      const type=(r.mimeType||'audio/webm').split(';')[0], blob=new Blob(chunks,{type});
      cleanup();
      if(!send||dur<1||!blob.size)return;
      if(!pid||pid!==ui.chat){toast(L('Chat yopilgan, yuborilmadi','Chat closed, not sent'));return}
      try{
        toast(L('Yuborilmoqda…','Sending…'));
        const ext=type.includes('mp4')?'m4a':type.includes('ogg')?'ogg':'webm';
        const path=`${BE.uid}/${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`;
        const up=await fetch(`${CFG.SUPABASE_URL}/storage/v1/object/voice/${path}`,{method:'POST',headers:{apikey:CFG.SUPABASE_KEY,Authorization:'Bearer '+BE.token,'Content-Type':type},body:blob});
        if(!up.ok)throw new Error('upload '+up.status);
        const url=`${CFG.SUPABASE_URL}/storage/v1/object/public/voice/${path}`;
        await BE.rpc('send_message',{p_to:pid,p_text:`${L('Ovozli xabar','Voice message')} (${Math.round(dur)} s)\n${url}`});
        try{tg&&tg.HapticFeedback.notificationOccurred('success')}catch(e){}
        pollThread(pid).catch(()=>{});
      }catch(e){toast(L('Ovozli xabar yuborilmadi','Voice message failed'))}
    };
    r.stop();
  }

  // chat ochilganda mikrofon tugmasini joylash
  const chEl=document.getElementById('chat');
  if(chEl)new MutationObserver(()=>{if(!chEl.hidden){probe();place()}else if(rec)stop(false)}).observe(chEl,{attributes:true,attributeFilter:['hidden']});
})();
