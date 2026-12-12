/* =====================================================================
   GT — rasm yuborish, bugungi vazifaga isbot, reaksiya qo'yganlar ro'yxati.
   Rasm va ovoz Supabase Storage'ga yuklanadi ("photos" va "voice" bucket).
   Bucket hali yo'q bo'lsa (SQL ishga tushmagan) tegishli tugmalar ko'rinmaydi.
   ===================================================================== */
(function(){
  const uz=()=>S.lang==='uz', L=(a,b)=>uz()?a:b;
  const PHOTO_RE=/https:\/\/[^\s]+\/storage\/v1\/object\/public\/photos\/[^\s]+/;
  window.PHOTO_RE=PHOTO_RE;

  const css=document.createElement('style');
  css.textContent=`
  .mph{display:block;max-width:240px;min-width:180px;width:100%;border-radius:14px;margin:2px 0 4px;cursor:zoom-in;background:rgba(43,46,26,.06);min-height:80px;object-fit:cover}
  .mph-view{position:fixed;inset:0;z-index:130;background:rgba(20,22,12,.88);display:grid;place-items:center;padding:20px;cursor:zoom-out;animation:mv-in .25s ease}
  .mph-view img{max-width:100%;max-height:100%;border-radius:12px}
  @keyframes mv-in{from{opacity:0}}
  #cform .att{flex:none;width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:rgba(255,253,245,.75);color:#4E5A23;box-shadow:inset 0 0 0 1px rgba(255,255,255,.8),0 4px 12px rgba(52,48,16,.12)}
  #cform .att svg,.pf-tabs svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
  .pf-veil{position:fixed;inset:0;z-index:95;background:rgba(43,46,26,.28);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .3s}
  .pf-veil.on{opacity:1}
  .pf{width:min(520px,100vw);border-radius:28px 28px 0 0;padding:18px 18px calc(16px + env(safe-area-inset-bottom,0px));color:#2B2E1A;display:flex;flex-direction:column;gap:14px;
    background:linear-gradient(170deg,rgba(255,253,244,.98),rgba(246,240,224,.96));box-shadow:0 -20px 60px rgba(43,46,26,.25),inset 0 1px 0 #fff;transform:translateY(40px);transition:transform .55s cubic-bezier(.22,1.28,.36,1)}
  .pf-veil.on .pf{transform:none}
  @media (min-width:700px){.pf-veil{align-items:center}.pf{border-radius:26px}}
  .pf h2{margin:0;font-size:20px;letter-spacing:-.4px}
  .pf .task{padding:12px 14px;border-radius:14px;background:rgba(78,90,35,.08);color:#3F4A16;font-size:14px;line-height:1.45}
  .pf-tabs{display:flex;gap:4px;padding:4px;border-radius:999px;background:rgba(255,255,250,.6);border:1px solid rgba(255,255,255,.8)}
  .pf-tabs button{flex:1;height:36px;border-radius:999px;display:inline-flex;align-items:center;justify-content:center;gap:6px;color:#55543F;font-size:13.5px}
  .pf-tabs button.on{background:#FFFDF6;color:#2B2E1A;font-weight:500;box-shadow:0 2px 8px rgba(52,48,16,.10)}
  .pf-tabs button[disabled]{opacity:.4}
  .pf textarea{width:100%;min-height:110px;resize:vertical;border-radius:14px;border:1px solid rgba(43,46,26,.14);background:#FFFDF6;padding:12px;font:inherit;font-size:14.5px;color:#2B2E1A;box-sizing:border-box}
  .pf .box{min-height:110px;border-radius:14px;border:1.5px dashed rgba(78,90,35,.35);display:grid;place-items:center;text-align:center;color:#55543F;font-size:13.5px;padding:12px;gap:8px;cursor:pointer}
  .pf .box img{max-width:100%;max-height:220px;border-radius:12px}
  .pf .rec{display:flex;align-items:center;gap:10px}
  .pf .rec .dot{width:10px;height:10px;border-radius:50%;background:#B4442F;animation:vr-blink 1s ease-in-out infinite}
  @keyframes vr-blink{50%{opacity:.25}}
  .pf .big{height:44px;padding:0 20px;border-radius:999px;background:#4E5A23;color:#F8F3E6;font-weight:500}
  .pf .act{display:flex;gap:8px}.pf .act button{flex:1;height:44px;border-radius:999px;font-weight:500}
  .pf .act .no{background:rgba(255,255,250,.7);border:1px solid rgba(255,255,255,.9)!important;color:#3D402A}
  .pf .act .ok{background:#4E5A23;color:#F8F3E6}.pf .act .ok[disabled]{background:rgba(43,46,26,.12);color:#6B6A55}
  .pf .hint{color:#6B6A55;font-size:12.5px;line-height:1.45;margin-top:-6px}
  .pf select{height:40px;border-radius:12px;border:1px solid rgba(43,46,26,.14);background:#FFFDF6;padding:0 10px;font:inherit}
  .rxv{position:fixed;inset:0;z-index:95;background:rgba(43,46,26,.22);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .25s}
  .rxv.on{opacity:1}
  .rxv .in{width:min(440px,100vw);max-height:72dvh;display:flex;flex-direction:column;border-radius:26px 26px 0 0;color:#2B2E1A;
    background:linear-gradient(170deg,rgba(255,253,244,.97),rgba(246,240,224,.94));-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px);
    box-shadow:0 -18px 50px rgba(43,46,26,.24),inset 0 1px 0 #fff;transform:translateY(30px);transition:transform .5s cubic-bezier(.22,1.28,.36,1)}
  .rxv.on .in{transform:none}
  @media (min-width:700px){.rxv{align-items:center}.rxv .in{border-radius:24px}}
  .rxv .gr{width:40px;height:5px;border-radius:5px;background:rgba(43,46,26,.16);margin:8px auto 2px}
  .rxv .hd{display:flex;align-items:center;justify-content:space-between;padding:8px 16px 4px}
  .rxv .hd b{font-size:17px;font-weight:700;letter-spacing:-.3px}
  .rxv .hd button{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:rgba(43,46,26,.06);color:#55543F}
  .rxv .hd svg{width:14px;height:14px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round}
  .rxv .ch{display:flex;gap:6px;padding:8px 16px 10px;overflow-x:auto;scrollbar-width:none}
  .rxv .ch button{flex:none;height:32px;padding:0 12px;border-radius:999px;display:inline-flex;align-items:center;gap:6px;font-size:14px;color:#3D402A;background:rgba(255,255,250,.7);box-shadow:inset 0 0 0 1px rgba(43,46,26,.08)}
  .rxv .ch button i{font-style:normal;font-size:12.5px;font-weight:600;font-variant-numeric:tabular-nums}
  .rxv .ch button.on{background:#4E5A23;color:#F8F3E6;box-shadow:none}
  .rxv .ls{overflow:auto;padding:0 10px 6px}
  .rxv .r{display:flex;align-items:center;gap:12px;padding:8px 6px;border-radius:14px;animation:rxr .4s cubic-bezier(.22,1.28,.36,1) both}
  @keyframes rxr{from{opacity:0;transform:translateY(6px)}}
  .rxv .r .w{position:relative;flex:none}
  .rxv .r .av{width:40px!important;height:40px!important;font-size:16px!important}
  .rxv .r .e{position:absolute;right:-4px;bottom:-4px;width:22px;height:22px;border-radius:50%;display:grid;place-items:center;font-size:13px;background:#FFFDF6;box-shadow:0 1px 4px rgba(43,46,26,.2)}
  .rxv .r b{display:block;font-weight:600;font-size:14.5px}
  .rxv .r small{display:block;color:#8A8870;font-size:12.5px}
  .rxv .r.me{background:rgba(78,90,35,.07)}
  .rxv .pk{display:flex;justify-content:space-between;gap:4px;padding:10px 14px calc(12px + env(safe-area-inset-bottom,0px));border-top:1px solid rgba(43,46,26,.07)}
  .rxv .pk button{flex:1;height:42px;border-radius:14px;font-size:21px;transition:transform .35s cubic-bezier(.22,1.28,.36,1),background .2s}
  .rxv .pk button:active{transform:scale(.85)}
  .rxv .pk button.on{background:rgba(78,90,35,.14);box-shadow:inset 0 0 0 1.5px #4E5A23}
  .chm{min-width:220px}
  .chm-h{display:flex;align-items:center;gap:8px;margin-bottom:6px}
  .chm-i{width:28px;height:28px;border-radius:9px;display:grid;place-items:center;background:#4E5A23;color:#F8F3E6}
  .msg.me .chm-i{background:#F8F3E6;color:#4E5A23}
  .chm-i .si{width:15px;height:15px}
  .chm-t{font-size:14px;line-height:1.45}
  .chm-b{margin-top:10px;width:100%;height:36px;border-radius:999px;font-weight:500;font-size:13.5px;background:#4E5A23;color:#F8F3E6}
  .msg.me .chm-b{background:#F8F3E6;color:#4E5A23}
  .msg.sys.chs{background:rgba(255,253,245,.92)!important;color:#2B2E1A!important;text-align:left;font-weight:400;max-width:300px;padding:12px 14px;border-radius:18px;box-shadow:0 4px 14px rgba(52,48,16,.1)}`;
  document.head.appendChild(css);

  const IMG='<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M21 16l-5-5-8 8"/></svg>';
  const MIC='<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
  const PEN='<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>';

  /* ---- Storage ---- */
  const ok={};
  async function bucketOk(b){
    if(typeof LIVE==='undefined'||!LIVE)return false;
    if(b in ok)return ok[b];
    try{const r=await fetch(CFG.SUPABASE_URL+'/storage/v1/object/public/'+b+'/__gt_probe');const t=r.ok?'':await r.text();ok[b]=r.ok||!/bucket not found/i.test(t)}catch(e){ok[b]=false}
    return ok[b];
  }
  async function upload(b,blob,type,ext){
    const path=`${BE.uid}/${Date.now()}-${Math.random().toString(36).slice(2,8)}.${ext}`;
    const r=await fetch(`${CFG.SUPABASE_URL}/storage/v1/object/${b}/${path}`,{method:'POST',headers:{apikey:CFG.SUPABASE_KEY,Authorization:'Bearer '+BE.token,'Content-Type':type},body:blob});
    if(!r.ok)throw new Error('upload '+r.status);
    return `${CFG.SUPABASE_URL}/storage/v1/object/public/${b}/${path}`;
  }
  function shrink(file,max=1280){
    return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();
      im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
        c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?res(b):rej(new Error('img')),'image/jpeg',.82)};
      im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('img'))};im.src=u});
  }
  function pickImage(){return new Promise(res=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>res(i.files&&i.files[0]||null);i.click()})}

  /* ---- chatdagi rasmlarni ko'rsatish (msgBody ni kengaytirish) ---- */
  const _body=window.msgBody;
  if(typeof _body==='function')window.msgBody=function(x){
    const t=String(x.text||''), m=t.match(PHOTO_RE);
    if(!m)return _body.apply(this,arguments);
    const cap=t.replace(PHOTO_RE,'').trim();
    return `<img class="mph" src="${esc(m[0])}" alt="" loading="lazy">${cap&&!/^(Rasm|Photo)$/i.test(cap)?esc(cap):''}`;
  };
  document.addEventListener('click',e=>{
    const im=e.target.closest&&e.target.closest('.mph'); if(!im)return;
    e.preventDefault(); e.stopPropagation();
    const v=document.createElement('div'); v.className='mph-view'; v.innerHTML=`<img src="${esc(im.src)}" alt="">`;
    v.addEventListener('click',()=>v.remove()); document.body.appendChild(v);
  },true);

  /* ---- chatga rasm yuborish tugmasi ---- */
  async function placeAtt(){
    const f=document.getElementById('cform'), ch=document.getElementById('chat'); if(!f||!ch||ch.hidden)return;
    const has=f.querySelector('.att');
    if(!(await bucketOk('photos'))){if(has)has.remove();return}
    if(has)return;
    const b=document.createElement('button'); b.type='button'; b.className='att'; b.setAttribute('aria-label',L('Rasm yuborish','Send photo')); b.innerHTML=IMG;
    f.insertBefore(b,f.firstChild);
    b.addEventListener('click',async()=>{
      const file=await pickImage(); if(!file)return;
      try{toast(L('Rasm yuborilmoqda…','Sending photo…'));const blob=await shrink(file);const url=await upload('photos',blob,'image/jpeg','jpg');await liveSend(L('Rasm','Photo')+'\n'+url,null)}
      catch(e){toast(L('Rasm yuborilmadi','Photo failed'))}
    });
  }
  const chEl=document.getElementById('chat');
  if(chEl)new MutationObserver(()=>placeAtt()).observe(chEl,{attributes:true,attributeFilter:['hidden']});

  /* ---- reaksiya qo'yganlar (umumiy xonalarda) ---- */
  const XI='<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  function rxView(id,focus){
    const m=findMsg(id); if(!m)return;
    const me=meKey(), r=m.reacts||{};
    const people=Object.keys(r).map(uid=>{const p=uid===me?{n:L('Siz','You'),nick:S.me.nick,hue:myHue(),photo:tgUser&&tgUser.photo_url}:(byId(uid)||{});return {uid,e:r[uid],p,me:uid===me}});
    const cnt={}; people.forEach(x=>cnt[x.e]=(cnt[x.e]||0)+1);
    let f=focus&&cnt[focus]?focus:'';
    const v=document.createElement('div'); v.className='rxv';
    const draw=()=>{
      const list=people.filter(x=>!f||x.e===f).sort((a,b)=>(b.me-a.me));
      v.innerHTML=`<div class="in" role="dialog" aria-modal="true"><div class="gr"></div>
        <div class="hd"><b>${L('Reaksiyalar','Reactions')}</b><button class="x" aria-label="${L('Yopish','Close')}">${XI}</button></div>
        <div class="ch"><button data-f="" class="${f?'':'on'}">${L('Hammasi','All')} <i>${people.length}</i></button>${Object.keys(cnt).map(e=>`<button data-f="${esc(e)}" class="${f===e?'on':''}">${esc(e)} <i>${cnt[e]}</i></button>`).join('')}</div>
        <div class="ls">${list.map((x,i)=>`<div class="r ${x.me?'me':''}" style="animation-delay:${i*30}ms"><span class="w">${avatar(x.p.n||'?',x.p.hue||hueOf(x.uid),'',x.p.photo)}<span class="e">${esc(x.e)}</span></span><span><b>${esc(x.p.n||L('Foydalanuvchi','User'))}</b>${x.p.nick?`<small>@${esc(x.p.nick)}</small>`:''}</span></div>`).join('')}</div>
        <div class="pk">${(typeof EMO!=='undefined'?EMO:['👍','❤️','🔥','😂','🎉','👏']).map(e=>`<button data-e="${esc(e)}" class="${r[me]===e?'on':''}" aria-label="${esc(e)}">${esc(e)}</button>`).join('')}</div></div>`;
      v.querySelector('.x').onclick=close;
      v.querySelectorAll('.ch button').forEach(b=>b.onclick=()=>{f=b.dataset.f;draw();requestAnimationFrame(()=>v.classList.add('on'))});
      v.querySelectorAll('.pk button').forEach(b=>b.onclick=()=>{close();reactMsg(id,b.dataset.e)});
    };
    const close=()=>{v.classList.remove('on');setTimeout(()=>v.remove(),260)};
    v.addEventListener('click',e=>{if(e.target===v)close()});
    draw(); document.body.appendChild(v); requestAnimationFrame(()=>v.classList.add('on'));
  }
  document.addEventListener('click',e=>{
    const b=e.target.closest&&e.target.closest('.rxb'); if(!b||typeof isRoom!=='function'||!isRoom())return;
    e.preventDefault(); e.stopPropagation(); rxView(b.dataset.id,b.dataset.e);
  },true);

  /* ---- chatdagi musobaqa kartasi: "Musobaqani ochish" ---- */
  Object.assign(A,{chatChOpen(){
    const pid=ui.chat, c=S.ch.filter(x=>x.pid===pid).sort((a,b)=>b.created-a.created)[0];
    closeChat(); ui.tab='challenges'; ui.mtab='partner'; render();
    if(c)setTimeout(()=>A.chOpen({id:c.id}),250);
  }});

  /* ---- bugungi vazifaga isbot ---- */
  let rec=null, recChunks=[], recStream=null, recT0=0, recTick=null;
  async function proof(d,el){
    const m=missionFor(); if(!m)return;
    const partners=Object.keys(S.req).filter(id=>S.req[id]==='partner');
    const [voiceOk,photoOk]=await Promise.all([bucketOk('voice'),bucketOk('photos')]);
    const canMic=voiceOk&&window.MediaRecorder&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia;
    let mode='text', photo=null, audio=null, dur=0;
    const v=document.createElement('div'); v.className='pf-veil';
    v.innerHTML=`<div class="pf" role="dialog" aria-modal="true">
      <h2>${L('Vazifani bajaring','Complete the task')}</h2>
      <div class="task">${esc(m.text)}</div>
      <div class="pf-tabs">
        <button data-m="text" class="on">${PEN}${L('Yozish','Write')}</button>
        <button data-m="voice" ${canMic?'':'disabled'}>${MIC}${L('Ovoz','Voice')}</button>
        <button data-m="photo" ${photoOk?'':'disabled'}>${IMG}${L('Rasm','Photo')}</button></div>
      <div class="pane"></div>
      ${partners.length?`<label class="hint" style="display:flex;align-items:center;gap:8px;margin:0">${L('Isbot yuboriladi:','Proof goes to:')} <select class="to">${partners.map(id=>`<option value="${esc(id)}">${esc((byId(id)||{}).n||'Hamroh')}</option>`).join('')}</select></label>`
        :`<div class="hint">${L('Hamrohingiz yo‘q. Isbot faqat sizda saqlanadi.','No partner yet. The proof stays with you.')}</div>`}
      ${(!canMic||!photoOk)&&LIVE?`<div class="hint">${L('Ovoz va rasm tez orada yoqiladi.','Voice and photo are coming soon.')}</div>`:''}
      <div class="act"><button class="no">${L('Bekor qilish','Cancel')}</button><button class="ok" disabled>${L('Yuborish va bajarish','Send & complete')}</button></div></div>`;
    document.body.appendChild(v); requestAnimationFrame(()=>v.classList.add('on'));
    const pane=v.querySelector('.pane'), okb=v.querySelector('.ok');
    const close=()=>{stopRec(false);v.classList.remove('on');setTimeout(()=>v.remove(),320)};
    const valid=()=>{okb.disabled=!(mode==='text'?(pane.querySelector('textarea')||{}).value?.trim().length>=20:mode==='photo'?!!photo:!!audio)};
    function draw(){
      if(mode==='text'){pane.innerHTML=`<textarea placeholder="${L('Nima qildingiz? Kamida 20 ta harf yozing…','What did you do? At least 20 characters…')}" maxlength="480"></textarea>`;pane.querySelector('textarea').addEventListener('input',valid)}
      if(mode==='photo'){pane.innerHTML=`<div class="box">${photo?`<img src="${URL.createObjectURL(photo)}" alt="">`:L('Rasm tanlash uchun bosing','Tap to choose a photo')}</div>`;
        pane.querySelector('.box').addEventListener('click',async()=>{const f=await pickImage();if(f){photo=await shrink(f).catch(()=>null);draw();valid()}})}
      if(mode==='voice'){pane.innerHTML=audio?`<div class="box"><div>${L('Ovoz yozildi','Recorded')} · ${Math.round(dur)} s</div><button class="big again">${L('Qayta yozish','Record again')}</button></div>`
          :`<div class="box"><div class="rec" hidden><span class="dot"></span><b class="t">0:00</b></div><button class="big go">${L('Yozishni boshlash','Start recording')}</button></div>`;
        const go=pane.querySelector('.go'), again=pane.querySelector('.again');
        if(again)again.addEventListener('click',()=>{audio=null;draw();valid()});
        if(go)go.addEventListener('click',async()=>{
          if(rec){stopRec(true);return}
          try{recStream=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){toast(L('Mikrofonga ruxsat berilmadi','Microphone permission denied'));return}
          const mt=['audio/webm;codecs=opus','audio/webm','audio/mp4','audio/ogg'].find(t=>{try{return MediaRecorder.isTypeSupported(t)}catch(e){return false}})||'';
          rec=new MediaRecorder(recStream,mt?{mimeType:mt}:undefined); recChunks=[];
          rec.ondataavailable=e=>{if(e.data&&e.data.size)recChunks.push(e.data)};
          rec.onstop=()=>{const type=(rec&&rec.mimeType||'audio/webm').split(';')[0];audio={blob:new Blob(recChunks,{type}),type};dur=(Date.now()-recT0)/1000;cleanRec();draw();valid()};
          rec.start(); recT0=Date.now(); go.textContent=L('To‘xtatish','Stop'); pane.querySelector('.rec').hidden=false;
          recTick=setInterval(()=>{const s=Math.floor((Date.now()-recT0)/1000);const t=pane.querySelector('.t');if(t)t.textContent=Math.floor(s/60)+':'+String(s%60).padStart(2,'0');if(s>=180)stopRec(true)},250);
        })}
    }
    v.querySelectorAll('.pf-tabs button').forEach(b=>b.addEventListener('click',()=>{if(b.disabled)return;stopRec(false);mode=b.dataset.m;v.querySelectorAll('.pf-tabs button').forEach(x=>x.classList.toggle('on',x===b));draw();valid()}));
    v.querySelector('.no').addEventListener('click',close);
    v.addEventListener('click',e=>{if(e.target===v)close()});
    okb.addEventListener('click',async()=>{
      if(okb.disabled)return; okb.disabled=true; okb.textContent=L('Yuborilmoqda…','Sending…');
      const to=(v.querySelector('.to')||{}).value;
      try{
        let body='';
        if(mode==='text')body=pane.querySelector('textarea').value.trim();
        if(mode==='photo')body=await upload('photos',photo,'image/jpeg','jpg');
        if(mode==='voice'){const ext=audio.type.includes('mp4')?'m4a':audio.type.includes('ogg')?'ogg':'webm';body=`${L('Ovozli xabar','Voice message')} (${Math.round(dur)} s)\n`+await upload('voice',audio.blob,audio.type,ext)}
        if(LIVE&&to)await BE.rpc('send_message',{p_to:to,p_text:(L('Bugungi vazifa','Today’s task')+': '+m.text).slice(0,220)+'\n'+body});
        close(); _done.call(A,d,el);
      }catch(e){okb.disabled=false;okb.textContent=L('Yuborish va bajarish','Send & complete');toast(errText?errText(e):String(e))}
    });
    draw();
  }
  function cleanRec(){clearInterval(recTick);if(recStream)recStream.getTracks().forEach(t=>t.stop());recStream=null;rec=null}
  function stopRec(keep){if(!rec)return;if(keep)rec.stop();else{rec.onstop=null;try{rec.stop()}catch(e){}cleanRec()}}
  const _done=A.missionDone;
  Object.assign(A,{missionDone(d,el){proof(d,el)}});
})();
