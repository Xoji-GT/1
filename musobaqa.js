/* =====================================================================
   GT — Musobaqa sahifasi (dizayn prototipidagidek)
   Tablar: Bugun · Hamroh bilan · Katta musobaqalar
   Katta (rasmiy) musobaqaga yozilish: avval qoidalar, keyin chipta animatsiyasi.
   Ma'lumot va server funksiyalari o'zgarmagan: index.html dagi mavjud
   daily_checkin, missiya, 1v1 va guruh musobaqalari ishlatiladi.
   ===================================================================== */
(function(){
  const SPRING='linear(0, 0.009, 0.035 2.1%, 0.141 4.4%, 0.723 12.9%, 0.938 16.7%, 1.017 19.4%, 1.067, 1.099 24.3%, 1.106 26.2%, 1.098 28.5%, 1.042 34.5%, 1.012 38.6%, 0.995 43.7%, 0.997 55.6%, 1)';
  const EASE='cubic-bezier(.2,.8,.2,1)';
  const uz=()=>S.lang==='uz';
  const L2=(u,e)=>uz()?u:e;
  const q=(s,r=document)=>r.querySelector(s);
  const ic=d=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const CHECK='<svg class="b-check" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const IC={
    checkin:ic('<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/><path d="M9 15l2 2 4-4"/>'),
    mission:ic('<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6"/>')
  };

  /* ---------- uslub ---------- */
  const css=document.createElement('style');
  css.textContent=`
  .m-tabs{position:relative;display:inline-flex;gap:4px;padding:4px;border-radius:999px;background:rgba(255,255,250,.45);box-shadow:inset 0 1px 0 rgba(255,255,255,.9);border:1px solid rgba(255,255,255,.6);max-width:100%;overflow-x:auto;scrollbar-width:none}
  .m-tabs::-webkit-scrollbar{display:none}
  .m-tabs button{position:relative;z-index:1;height:32px;padding:0 14px;border-radius:999px;color:#55543F;white-space:nowrap;flex:none;transition:color .3s}
  .m-tabs button.on{color:#2B2E1A;font-weight:500}
  @media (max-width:440px){.m-tabs{display:flex;width:100%}.m-tabs button{flex:1 1 auto;padding:0 9px;font-size:13px}}
  .m-pill{position:absolute;z-index:0;top:4px;height:32px;border-radius:999px;background:#FFFDF6;box-shadow:inset 0 1px 0 #fff,0 2px 8px rgba(52,48,16,.10);transition:left .55s ${SPRING},width .55s ${SPRING}}
  .m-head{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin:4px 0 18px}
  .m-date{color:#6B6A55;font-size:13px}
  .m-grid{display:flex;flex-wrap:wrap;gap:24px;align-items:flex-start}
  .m-main{flex:999 1 420px;min-width:0;display:flex;flex-direction:column;gap:16px}
  .m-side{flex:1 1 280px;max-width:340px;min-width:0;display:flex;flex-direction:column;gap:12px}
  @media (max-width:700px){.m-side{max-width:none}}
  .m-h1{margin:0;font-weight:700;font-size:34px;line-height:1.08;letter-spacing:-1.2px}
  .m-sub{margin:8px 0 0;color:#6B6A55;font-size:14px}
  .m-g{border:1px solid rgba(255,255,255,.55);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:10px;
    background:linear-gradient(160deg,rgba(255,255,250,.58),rgba(255,252,240,.32));-webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%);
    box-shadow:inset 0 1px 0 rgba(255,255,255,.9),inset 0 0 0 1px rgba(255,255,255,.45),0 6px 20px rgba(52,48,16,.10)}
  .m-sum{flex-direction:row;gap:22px;align-items:center;flex-wrap:wrap;padding:16px 18px}
  .m-sum .k{color:#6B6A55;font-size:12px}.m-sum .v{font-weight:700;font-size:20px;letter-spacing:-.4px}
  .b-seg{display:grid;gap:4px}
  .b-seg i{display:block;height:6px;border-radius:6px;background:rgba(43,46,26,.10);overflow:hidden;position:relative}
  .b-seg i b{position:absolute;inset:0;background:#4E5A23;border-radius:6px;transform:scaleX(0);transform-origin:left;transition:transform .8s ${SPRING}}
  .b-seg i.on b{transform:scaleX(1)}
  .b-task{flex-direction:row;gap:14px;align-items:center;padding:14px 16px;animation:b-in .6s ${SPRING} both}
  @keyframes b-in{0%{opacity:0;transform:translateY(12px) scale(.98)}100%{opacity:1;transform:none}}
  .b-ic{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;flex:none;background:rgba(78,90,35,.12);color:#4E5A23;transition:background .5s,color .5s}
  .b-task.done .b-ic{background:#4E5A23;color:#F8F3E6}
  .b-task.done .b-title{color:#6B6A55}
  .b-title{font-weight:600;font-size:14.5px}
  .b-meta{color:#6B6A55;font-size:12.5px;margin-top:2px}
  .b-go{height:34px;padding:0 16px;border-radius:999px;background:#4E5A23;color:#F8F3E6;font-weight:500;flex:none}
  .b-res{flex:none;text-align:right;font-size:12.5px;color:#3F4A16;display:flex;align-items:center;gap:6px}
  @media (max-width:700px){.b-task{flex-wrap:wrap}.b-task>div:nth-child(2){flex:1 1 calc(100% - 60px)!important}.b-task .b-go,.b-task .b-res{margin-left:auto}}
  .m-link{color:#4E5A23;font-size:12.5px;font-weight:500}
  .m-row{display:grid;grid-template-columns:58px 1fr 34px;gap:8px;align-items:center;font-size:12px;color:#55543F}
  .m-row .t{height:6px;border-radius:6px;background:rgba(43,46,26,.10)}.m-row .t i{display:block;height:6px;border-radius:6px;background:#4E5A23}
  .m-row.them .t i{background:#A9AE6E}
  .m-big{font-weight:700;font-size:18px;letter-spacing:-.4px;line-height:1.2}
  .m-cd{font-weight:700;font-size:22px;letter-spacing:-.5px;font-variant-numeric:tabular-nums}
  .m-btn{height:36px;border-radius:999px;background:#4E5A23;color:#F8F3E6;font-weight:500;width:100%}
  .m-btn.done{background:rgba(78,90,35,.14);color:#3F4A16;display:inline-flex;align-items:center;justify-content:center;gap:6px}
  .m-btn[disabled]{opacity:.45}
  .m-empty{color:#6B6A55;font-size:13.5px;line-height:1.55;text-align:center;padding:26px 10px}
  .m-cards{display:grid;gap:12px}
  @media (min-width:700px){.m-cards{grid-template-columns:repeat(auto-fill,minmax(280px,1fr))}}
  .b-veil{position:fixed;inset:0;z-index:80;background:rgba(43,46,26,.18);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);display:grid;place-items:center;opacity:0;transition:opacity .35s}
  .b-veil.on{opacity:1}
  .b-modal{width:min(440px,calc(100vw - 32px));max-height:calc(100dvh - 40px);overflow:auto;border-radius:24px;padding:22px;display:flex;flex-direction:column;gap:14px;color:#2B2E1A;
    background:linear-gradient(160deg,rgba(255,253,244,.94),rgba(246,240,224,.86));-webkit-backdrop-filter:blur(24px);backdrop-filter:blur(24px);
    box-shadow:inset 0 1px 0 #fff,0 30px 80px rgba(43,46,26,.3);transform:translateY(24px) scale(.96);transition:transform .6s ${SPRING}}
  .b-veil.on .b-modal{transform:none}
  .b-modal h2{margin:0;font-size:20px;letter-spacing:-.4px;font-weight:700}
  .b-act{display:flex;gap:8px}.b-act button{flex:1;height:40px;border-radius:999px;font-weight:500}
  .b-pri{background:#4E5A23;color:#F8F3E6}.b-sec{border:1px solid rgba(255,255,255,.7)!important;background:rgba(255,255,250,.5);color:#3D402A}
  .b-pri[disabled]{opacity:.4;cursor:not-allowed}
  .b-check path{stroke-dasharray:26;stroke-dashoffset:26;animation:b-draw .55s .1s ${EASE} forwards}
  @keyframes b-draw{to{stroke-dashoffset:0}}
  .q-list{margin:0;padding:0 6px 0 0;list-style:none;display:flex;flex-direction:column;gap:10px;max-height:320px;overflow-y:auto}
  .q-list li{display:flex;gap:12px;font-size:13.5px;line-height:1.5;color:#33362A;font-weight:400;opacity:0;transform:translateY(8px);animation:b-in .5s ${SPRING} forwards}
  .q-list li>b{flex:none;width:24px;height:24px;border-radius:50%;background:rgba(78,90,35,.12);color:#4E5A23;display:grid;place-items:center;font-size:12px;font-weight:600}
  .q-agree{display:flex;gap:10px;align-items:flex-start;padding:12px;border-radius:14px;background:rgba(255,255,250,.6);border:1px solid rgba(255,255,255,.8);font-size:13.5px;cursor:pointer}
  .q-agree input{width:18px;height:18px;margin-top:1px;accent-color:#4E5A23;flex:none}
  .r-veil{position:fixed;inset:0;z-index:100;display:grid;place-items:center;background:rgba(30,34,16,0);-webkit-backdrop-filter:blur(0);backdrop-filter:blur(0);
    transition:background .6s ${EASE},backdrop-filter .6s ${EASE},-webkit-backdrop-filter .6s ${EASE}}
  .r-veil.on{background:rgba(30,34,16,.38);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
  .r-wrap{display:flex;flex-direction:column;align-items:center;gap:22px}
  .r-ticket{position:relative;width:min(440px,calc(100vw - 40px));border-radius:26px;padding:26px 28px;color:#2B2E1A;
    background:linear-gradient(155deg,rgba(255,253,244,.97),rgba(240,233,210,.93));box-shadow:inset 0 1px 0 #fff,0 40px 90px rgba(20,24,8,.45)}
  .r-ticket:before,.r-ticket:after{content:"";position:absolute;top:118px;width:26px;height:26px;border-radius:50%;background:rgba(58,64,32,.55)}
  .r-ticket:before{left:-13px}.r-ticket:after{right:-13px}
  .r-perf{position:absolute;left:24px;right:24px;top:130px;border-top:2px dashed rgba(43,46,26,.18)}
  .r-stamp{position:absolute;right:22px;top:16px;width:112px;height:112px;border-radius:50%;border:3px solid #4E5A23;color:#4E5A23;display:grid;place-items:center;
    text-align:center;font-weight:800;font-size:13px;letter-spacing:1.5px;line-height:1.25;transform:rotate(-14deg);opacity:0;background:rgba(78,90,35,.06)}
  .r-stamp:before{content:"";position:absolute;inset:6px;border-radius:50%;border:1.5px dashed rgba(78,90,35,.6)}
  .r-num{font-variant-numeric:tabular-nums}
  .r-msg{color:#F8F3E6;text-align:center;font-size:15px;line-height:1.5;opacity:0;transform:translateY(10px);transition:opacity .5s ${EASE},transform .6s ${SPRING};padding:0 20px}
  .r-msg.on{opacity:1;transform:none}
  .r-ok{height:44px;padding:0 28px;border-radius:999px;background:#F8F3E6;color:#2B2E1A;font-weight:600;font-size:15px;opacity:0;transform:scale(.8);transition:opacity .4s,transform .6s ${SPRING}}
  .r-ok.on{opacity:1;transform:none}
  .r-ring{position:fixed;border-radius:50%;border:2px solid rgba(248,243,230,.8);pointer-events:none;z-index:101}
  @media(prefers-reduced-motion:reduce){.b-task,.q-list li{animation:none;opacity:1;transform:none}}
  `;
  document.head.appendChild(css);

  /* ---------- yordamchilar ---------- */
  const MON_UZ=['yanvar','fevral','mart','aprel','may','iyun','iyul','avgust','sentabr','oktabr','noyabr','dekabr'];
  const DAY_UZ=['Yakshanba','Dushanba','Seshanba','Chorshanba','Payshanba','Juma','Shanba'];
  const DAY_EN=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const MON_EN=['January','February','March','April','May','June','July','August','September','October','November','December'];
  const today=()=>{const d=new Date();return uz()?`${DAY_UZ[d.getDay()]}, ${d.getDate()}-${MON_UZ[d.getMonth()]}`:`${DAY_EN[d.getDay()]}, ${MON_EN[d.getMonth()]} ${d.getDate()}`};
  const dLong=ts=>{const d=new Date(ts);return uz()?`${d.getDate()}-${MON_UZ[d.getMonth()]}`:`${MON_EN[d.getMonth()]} ${d.getDate()}`};
  const cdText=end=>{let s=Math.max(0,Math.floor((end-Date.now())/1000));const d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),x=s%60,p=n=>String(n).padStart(2,'0');
    return `${d} ${L2('kun','d')} ${p(h)}:${p(m)}:${p(x)}`};
  const gList=()=>(LIVE&&G&&G.gch)?G.gch:[];
  const officials=()=>gList().filter(g=>g.official&&gLive(g)).sort((a,b)=>(b.pinned-a.pinned)||(b.created-a.created));

  /* ---------- Bugun ---------- */
  function tasks(){
    const done=S.lastCheckin===todayTk(), m=missionFor(), md=msDone(), y=new Date(Date.now()+5*3600e3-864e5).toISOString().slice(0,10), gain=2+Math.min(S.lastCheckin===y?(S.streak||0):0,3);
    const list=[{k:'checkin',title:t('ck_title'),meta:S.streak?t('ck_streak',{n:S.streak}):t('ck_sub'),done,xp:done?null:gain,btn:t('ck_btn'),act:'checkin'}];
    if(m)list.push({k:'mission',title:esc(m.text),meta:md?t('mission'):L2('Bugungi vazifa · isbot bilan','Today’s mission · with proof'),done:md,xp:md?null:2,btn:L2('Bajarish','Do it'),act:'missionDone'});
    return list;
  }
  function taskRow(x,i){
    return `<div class="m-g b-task ${x.done?'done':''}" style="animation-delay:${120+i*70}ms">
      <div class="b-ic">${x.done?CHECK:IC[x.k]}</div>
      <div style="flex:1;min-width:0"><div class="b-title">${x.title}</div><div class="b-meta">${x.meta}${x.xp?` · +${x.xp} XP`:''}</div></div>
      ${x.done?`<div class="b-res">${L2('Bajarildi','Done')}</div>`:`<button class="b-go" data-act="${x.act}">${x.btn}</button>`}
    </div>`;
  }
  function sidePartner(){
    const c=S.ch.filter(x=>x.status==='active').sort((a,b)=>b.created-a.created)[0];
    if(!c)return `<div class="m-g"><div style="display:flex;justify-content:space-between;align-items:center"><span style="font-weight:600">${t('c_1v1')}</span><button class="m-link" data-act="mtab" data-v="partner">${L2('Hammasi','All')}</button></div>
      <div style="color:#6B6A55;font-size:13px;line-height:1.5">${esc(t('chnone')).replace(/\n/g,' ')}</div></div>`;
    const s=byId(c.pid), pm=clamp(c.mine/c.target*100,0,100), pt=clamp(c.theirs/c.target*100,0,100);
    const lead=c.mine>c.theirs?L2('siz oldindasiz','you are ahead'):(c.mine<c.theirs?L2(`${esc(s.n)} oldinda`,`${esc(s.n)} is ahead`):L2('teng','tied'));
    return `<div class="m-g" data-act="chOpen" data-id="${c.id}" style="cursor:pointer">
      <div style="display:flex;justify-content:space-between;align-items:center"><span style="font-weight:600">${t('c_1v1')}</span><button class="m-link" data-act="mtab" data-v="partner">${L2('Hammasi','All')}</button></div>
      <div style="font-size:13px;font-weight:500">${esc(chTitle(c))} · ${esc(s.n)}</div>
      <div class="m-row"><span>${t('you')}</span><div class="t"><i style="width:${pm}%"></i></div><span>${c.mine}</span></div>
      <div class="m-row them"><span>${esc(s.n.slice(0,8))}</span><div class="t"><i style="width:${pt}%"></i></div><span>${c.theirs}</span></div>
      <div style="color:#6B6A55;font-size:12px">${t('left',{n:daysLeft(c)})} · ${lead}</div></div>`;
  }
  function regBtn(g){
    const me=gMe(g);
    if(me)return `<button class="m-btn done" data-act="gOpen" data-id="${g.id}" data-greg="${g.id}">${CHECK.replace('width="20" height="20"','width="15" height="15"')}${L2('Ro‘yxatdasiz','Registered')}</button>`;
    if(g.n>=g.max)return `<button class="m-btn" disabled>${t('g_full')}</button>`;
    return `<button class="m-btn" data-act="gReg" data-id="${g.id}" data-greg="${g.id}">${L2('Ro‘yxatdan o‘tish','Register')}</button>`;
  }
  function compCard(g){
    return `<div class="m-g" data-act="gOpen" data-id="${g.id}" style="cursor:pointer">
      <div style="color:#6B6A55;font-size:12px">${L2('Katta musobaqa','Big competition')}</div>
      <div class="m-big">${esc(g.title)}</div>
      <div style="color:#55543F;font-size:13px;line-height:1.5">${g.target} ${esc(g.unit)} · ${g.days} ${L2('kun','days')}${g.prize?' · '+t('prize',{p:esc(g.prize)}):''}</div>
      <div class="m-cd" data-end="${gEnd(g)}">${cdText(gEnd(g))}</div>
      <div style="color:#6B6A55;font-size:12px">${L2(`${dLong(gEnd(g))} kuni tugaydi`,`Ends on ${dLong(gEnd(g))}`)}</div>
      ${regBtn(g)}</div>`;
  }
  function sideComp(){
    const g=officials()[0];
    if(g)return compCard(g);
    return `<div class="m-g"><div style="color:#6B6A55;font-size:12px">${L2('Katta musobaqa','Big competition')}</div>
      <div style="color:#55543F;font-size:13px;line-height:1.5">${L2('Hozircha e’lon qilinmagan. Admin yangi musobaqa ochganda shu yerda chiqadi.','Nothing announced yet. New competitions from the GT team will show up here.')}</div></div>`;
  }
  function viewToday(){
    const T=tasks(), n=T.filter(x=>x.done).length;
    return `<div class="m-grid"><section class="m-main">
      ${headsUp()}
      <div><h1 class="m-h1">${L2('Bugungi vazifalar','Today’s tasks')}</h1><p class="m-sub">${L2('Har kuni bajaring, seriyangiz o‘ssin.','Do them every day to grow your streak.')}</p></div>
      <div class="m-g m-sum">
        <div style="flex:1 1 220px;display:flex;flex-direction:column;gap:8px">
          <div style="display:flex;justify-content:space-between;font-size:13.5px"><span><b style="font-weight:600">${n}</b> / ${T.length} ${L2('bajarildi','done')}</span><span style="color:#6B6A55">${n<T.length?L2(`Yana ${T.length-n} ta`,`${T.length-n} left`):L2('Hammasi bajarildi','All done')}</span></div>
          <div class="b-seg" style="grid-template-columns:repeat(${T.length},minmax(0,1fr))">${T.map(x=>`<i class="${x.done?'on':''}"><b></b></i>`).join('')}</div>
        </div>
        <div style="display:flex;gap:22px"><div><div class="k">XP</div><div class="v">${S.xp}</div></div><div><div class="k">${L2('Seriya','Streak')}</div><div class="v">${S.streak||0} ${L2('kun','d')}</div></div></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:10px">${T.map(taskRow).join('')}</div>
      ${recsHtml()}
    </section>
    <section class="m-side">${sidePartner()}${sideComp()}</section></div>`;
  }

  /* ---------- Hamroh bilan ---------- */
  function viewPartnerTab(){
    expireChallenges();
    const act=S.ch.filter(c=>c.status==='active'||c.status==='pending').sort((a,b)=>b.created-a.created), fin=S.ch.filter(c=>c.status==='done').sort((a,b)=>b.created-a.created);
    const hasP=Object.values(S.req).includes('partner');
    return `<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:14px">
       <div><h1 class="m-h1">${t('c_1v1')}</h1><p class="m-sub">${hasP?L2('Hamrohingiz bilan bahslashing, natijani har kuni yozing.','Race your partner and log progress every day.'):t('needp')}</p></div>
       <button class="btn sm pri" data-act="newch" ${hasP?'':'disabled'}>＋ ${t('chnew')}</button></div>
     ${act.length?`<div class="sec">${t('chactive')}</div><div class="list m-cards">${act.map(chCard).join('')}</div>`:''}
     ${fin.length?`<div class="sec">${t('chdone')}</div><div class="list m-cards">${fin.map(chCard).join('')}</div>`:''}
     ${!act.length&&!fin.length?`<div class="m-empty">${esc(t('chnone')).replace(/\n/g,'<br>')}</div>`:''}`;
  }

  /* ---------- Katta musobaqalar ---------- */
  function viewCompTab(){
    const off=officials();
    const groups=LIVE?gList().filter(g=>!g.official&&gLive(g)):[];
    const past=LIVE?gList().filter(g=>gMe(g)&&!gLive(g)):[];
    return `<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:14px">
       <div><h1 class="m-h1">${L2('Katta musobaqalar','Competitions')}</h1><p class="m-sub">${L2('GT jamoasi e’lon qiladi. Qatnashish uchun ro‘yxatdan o‘ting.','Announced by the GT team. Register to take part.')}</p></div>
       ${LIVE?`<button class="btn sm" data-act="gNew">＋ ${t('g_newb')}</button>`:''}</div>
     ${off.length?`<div class="m-cards">${off.map(compCard).join('')}</div>`:`<div class="m-empty">${L2('Hozircha katta musobaqa e’lon qilinmagan.<br>Yangisi ochilganda shu yerda chiqadi.','No competitions announced yet.<br>New ones will show up here.')}</div>`}
     ${groups.length?`<div class="sec">${t('g_open')}</div><div class="list m-cards">${groups.map(gCard).join('')}</div>`:''}
     ${past.length?`<div class="sec">${t('g_past')}</div><div class="list m-cards">${past.map(gCard).join('')}</div>`:''}`;
  }

  /* ---------- sahifa ---------- */
  const TABS2=[['today',()=>L2('Bugun','Today')],['partner',()=>L2('Hamroh','Partner')],['solo',()=>L2('Shaxsiy','Solo')],['league',()=>L2('Liga','League')],['comp',()=>L2('Katta','Big')]];
  function viewChallenges2(){
    const cur=ui.mtab||'today';
    const body=cur==='partner'?viewPartnerTab():cur==='comp'?viewCompTab():cur==='solo'&&window.GT_viewSolo?GT_viewSolo():cur==='league'&&window.GT_viewLeague?GT_viewLeague():viewToday();
    return `<div class="top">${logo()}${langSwitch()}</div>
      <div class="m-head"><div class="m-tabs" role="tablist"><i class="m-pill"></i>${TABS2.map(([k,l])=>`<button role="tab" aria-selected="${cur===k}" class="${cur===k?'on':''}" data-act="mtab" data-v="${k}">${l()}</button>`).join('')}</div>
      <div class="m-date">${today()}</div></div>${body}`;
  }
  window.viewChallenges=viewChallenges2;

  function placePill(animate){
    const w=q('#app .m-tabs'); if(!w)return; const p=q('.m-pill',w), b=q('button.on',w); if(!p||!b)return;
    if(!animate)p.style.transition='none';
    p.style.left=b.offsetLeft+'px'; p.style.width=b.offsetWidth+'px';
    if(!animate){p.offsetWidth;p.style.transition=''}
  }
  let mtOld=null;
  new MutationObserver(()=>{
    const w=q('#app .m-tabs'); if(!w)return; const p=q('.m-pill',w);
    if(mtOld&&p){p.style.transition='none';p.style.left=mtOld.l+'px';p.style.width=mtOld.w+'px';p.offsetWidth;p.style.transition='';mtOld=null;requestAnimationFrame(()=>placePill(true))}
    else placePill(false);
  }).observe(document.getElementById('app'),{childList:true});
  setInterval(()=>document.querySelectorAll('#app [data-end]').forEach(e=>{e.textContent=cdText(+e.dataset.end)}),1000);

  /* ---------- modal ---------- */
  function modal(html,ready){
    const v=document.createElement('div'); v.className='b-veil';
    v.innerHTML=`<div class="b-modal" role="dialog" aria-modal="true">${html}</div>`;
    document.body.appendChild(v); requestAnimationFrame(()=>v.classList.add('on'));
    const close=()=>{v.classList.remove('on');setTimeout(()=>v.remove(),350)};
    v.addEventListener('click',e=>{if(e.target===v)close()});
    ready(v,close);
  }
  function rulesOf(g){
    const own=String(g.descr||'').split(/\n+/).map(s=>s.replace(/^\s*[-•\d.)]+\s*/,'').trim()).filter(Boolean);
    const base=uz()?[
      `Musobaqa <strong>${dLong(gEnd(g))}</strong> kuni tugaydi.`,
      `Maqsad: har bir qatnashchi uchun <strong>${g.target} ${esc(g.unit)}</strong>. Natijani ilovada yozib borasiz.`,
      'Faqat haqiqiy natijani yozing. Soxta natija aniqlansa, natija bekor qilinadi.',
      ...(g.prize?[`Sovrin: <strong>${esc(g.prize)}</strong>.`]:[]),
      'Qatnashchilarni hurmat qiling. Qoida buzilsa, musobaqadan chetlashtiriladi.'
    ]:[
      `The competition ends on <strong>${dLong(gEnd(g))}</strong>.`,
      `Goal: <strong>${g.target} ${esc(g.unit)}</strong> per participant. Log your progress in the app.`,
      'Log only real results. Fake results are cancelled.',
      ...(g.prize?[`Prize: <strong>${esc(g.prize)}</strong>.`]:[]),
      'Respect other participants. Breaking the rules gets you removed.'
    ];
    return [...own.map(esc),...base];
  }
  function openRules(id,btn){
    const g=gById(id); if(!g)return;
    const R=rulesOf(g);
    modal(`<h2>${L2('Musobaqa qoidalari','Competition rules')}</h2>
      <div style="color:#6B6A55;font-size:13px;margin-top:-6px">${esc(g.title)} · ${L2('ro‘yxatdan o‘tishdan oldin o‘qib chiqing','please read before registering')}</div>
      <ol class="q-list">${R.map((r,i)=>`<li style="animation-delay:${80+i*55}ms"><b>${i+1}</b><span>${r}</span></li>`).join('')}</ol>
      <label class="q-agree"><input type="checkbox"><span>${L2('Qoidalar bilan tanishdim va ularga roziman','I have read the rules and agree to them')}</span></label>
      <div class="b-act"><button class="b-sec">${L2('Bekor qilish','Cancel')}</button><button class="b-pri" disabled>${L2('Ro‘yxatdan o‘tish','Register')}</button></div>`,(v,close)=>{
      const cb=q('.q-agree input',v), go=q('.b-pri',v);
      cb.addEventListener('change',()=>{go.disabled=!cb.checked;if(cb.checked)go.animate([{transform:'scale(.94)'},{transform:'none'}],{duration:450,easing:SPRING})});
      q('.b-sec',v).addEventListener('click',close);
      go.addEventListener('click',async()=>{
        if(go.disabled)return; go.disabled=true; close();
        const start=(btn&&btn.isConnected?btn:q(`[data-greg="${id}"]`)||document.body).getBoundingClientRect();
        await gJoin(id);
        if(gMe(gById(id)||g))setTimeout(()=>celebrate(gById(id)||g,start),200);
      });
    });
  }

  /* ---------- ro'yxatdan o'tish bayrami ---------- */
  function burst(x,y,n,spread,colors){
    if(typeof RM!=='undefined'&&RM)return;
    for(let i=0;i<n;i++){
      const l=document.createElement('i'), big=i%4===0;
      l.style.cssText=`position:fixed;left:${x}px;top:${y}px;width:${big?16:10}px;height:${big?6:4}px;border-radius:50%;background:${colors[i%colors.length]};pointer-events:none;z-index:102`;
      document.body.appendChild(l);
      const a=Math.random()*Math.PI*2, d=spread*(0.4+Math.random()), rot=Math.random()*360;
      l.animate([
        {transform:`translate(-50%,-50%) rotate(${rot}deg) scale(.4)`,opacity:1},
        {transform:`translate(calc(-50% + ${Math.cos(a)*d*.7}px), calc(-50% + ${Math.sin(a)*d*.7-30}px)) rotate(${rot+160}deg) scale(1)`,opacity:1,offset:.55},
        {transform:`translate(calc(-50% + ${Math.cos(a)*d}px), calc(-50% + ${Math.sin(a)*d+120}px)) rotate(${rot+320}deg) scale(.9)`,opacity:0}
      ],{duration:1600+Math.random()*900,easing:'cubic-bezier(.15,.7,.3,1)',fill:'forwards'});
      setTimeout(()=>l.remove(),2600);
    }
  }
  function ring(x,y){
    const r=document.createElement('div'); r.className='r-ring';
    Object.assign(r.style,{left:x+'px',top:y+'px',width:'10px',height:'10px',transform:'translate(-50%,-50%)'});
    document.body.appendChild(r);
    r.animate([{width:'10px',height:'10px',opacity:1},{width:'520px',height:'520px',opacity:0}],{duration:1100,easing:EASE,fill:'forwards'});
    setTimeout(()=>r.remove(),1200);
  }
  function celebrate(g,start){
    hapOk&&hapOk();
    const left=gLeft(g), lvTxt=S.me&&S.me.a?lvOf(S.me.a.goal,S.me.a.level):'';
    const v=document.createElement('div'); v.className='r-veil';
    v.innerHTML=`<div class="r-wrap">
      <div class="r-ticket" role="dialog" aria-modal="true" aria-label="${L2('Ro‘yxatdan o‘tdingiz','You are registered')}">
        <div style="color:#6B6A55;font-size:12px;letter-spacing:.6px">GROW TOGETHER · ${L2('KATTA MUSOBAQA','COMPETITION')}</div>
        <div style="font-weight:800;font-size:26px;letter-spacing:-.8px;line-height:1.1;margin-top:8px;max-width:250px">${esc(g.title)}</div>
        <div style="color:#55543F;font-size:13.5px;margin-top:8px">${g.target} ${esc(g.unit)} · ${L2(`${dLong(gEnd(g))}gacha`,`until ${dLong(gEnd(g))}`)}</div>
        <div class="r-perf"></div>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:44px;gap:12px">
          <div><div style="color:#6B6A55;font-size:12px">${L2('Tugashiga','Ends in')}</div><div class="r-num" style="font-weight:800;font-size:44px;letter-spacing:-1.5px;line-height:1"><span>0</span> <small style="font-size:20px;font-weight:700">${L2('kun','days')}</small></div></div>
          <div style="text-align:right;min-width:0"><div style="color:#6B6A55;font-size:12px">${L2('Ism','Name')}</div><div style="font-weight:600;font-size:15px">${esc(S.me.name||'')}</div><div style="color:#6B6A55;font-size:12px">${esc(lvTxt)}</div></div>
        </div>
        <div class="r-stamp" aria-hidden="true">${L2('RO‘YXAT<br>DASIZ','REGIS<br>TERED')}</div>
      </div>
      <div class="r-msg">${L2('Siz ro‘yxatdasiz! Natijangizni har kuni yozib boring.','You are in! Log your progress every day.')}</div>
      <button class="r-ok">${L2('Zo‘r!','Great!')}</button>
    </div>`;
    document.body.appendChild(v);
    const tk=q('.r-ticket',v), st=q('.r-stamp',v), num=q('.r-num span',v);
    requestAnimationFrame(()=>v.classList.add('on'));
    const tr=tk.getBoundingClientRect();
    const dx=start.left+start.width/2-(tr.left+tr.width/2), dy=start.top+start.height/2-(tr.top+tr.height/2);
    tk.animate([
      {transform:`translate(${dx}px,${dy}px) scale(.12) rotate(10deg)`,opacity:0},
      {transform:`translate(${dx*.25}px,${dy*.25-40}px) scale(.8) rotate(-6deg)`,opacity:1,offset:.55},
      {transform:'none',opacity:1}
    ],{duration:900,easing:'cubic-bezier(.2,.9,.25,1.15)',fill:'both'});
    setTimeout(()=>{const t0=performance.now();const step=tt=>{const k=Math.min(1,(tt-t0)/900),e=1-Math.pow(1-k,4);num.textContent=Math.round(left*e);if(k<1)requestAnimationFrame(step)};requestAnimationFrame(step)},650);
    setTimeout(()=>{
      st.animate([{transform:'rotate(-30deg) scale(2.6)',opacity:0},{transform:'rotate(-12deg) scale(.92)',opacity:1,offset:.7},{transform:'rotate(-14deg) scale(1)',opacity:1}],{duration:520,easing:'cubic-bezier(.5,0,.75,1)',fill:'forwards'});
      setTimeout(()=>{
        tk.animate([{transform:'translate(0,0)'},{transform:'translate(-4px,3px) rotate(-.6deg)'},{transform:'translate(3px,-2px) rotate(.4deg)'},{transform:'translate(0,0)'}],{duration:320,easing:'ease-out'});
        const s=st.getBoundingClientRect(), cx=s.left+s.width/2, cy=s.top+s.height/2;
        ring(cx,cy); burst(cx,cy,70,260,['#4E5A23','#A9AE6E','#F8F3E6','#6B7A33']);
        setTimeout(()=>{const t2=tk.getBoundingClientRect();burst(t2.left+30,t2.top+t2.height/2,30,200,['#A9AE6E','#F8F3E6']);burst(t2.right-30,t2.top+t2.height/2,30,200,['#4E5A23','#F8F3E6'])},180);
      },360);
    },1500);
    setTimeout(()=>{q('.r-msg',v).classList.add('on');q('.r-ok',v).classList.add('on')},2200);
    let closing=false;
    const finish=()=>{
      if(closing)return; closing=true;
      const target=q(`[data-greg="${g.id}"]`), b=(target||document.body).getBoundingClientRect(), t2=tk.getBoundingClientRect();
      const ex=b.left+b.width/2-(t2.left+t2.width/2), ey=b.top+b.height/2-(t2.top+t2.height/2);
      tk.animate([{transform:'none',opacity:1},{transform:`translate(${ex}px,${ey}px) scale(.1) rotate(-8deg)`,opacity:.2}],{duration:650,easing:'cubic-bezier(.6,0,.4,1)',fill:'forwards'});
      [q('.r-msg',v),q('.r-ok',v)].forEach(e=>e.style.opacity='0');
      v.classList.remove('on');
      setTimeout(()=>{v.remove();const nb=q(`[data-greg="${g.id}"]`);if(nb)nb.animate([{transform:'scale(1.12)'},{transform:'scale(1)'}],{duration:600,easing:SPRING})},620);
    };
    q('.r-ok',v).addEventListener('click',finish);
    v.addEventListener('click',e=>{if(e.target===v)finish()});
  }

  /* ---------- tugmalar ---------- */
  Object.assign(A,{
    mtab(d){if((ui.mtab||'today')===d.v)return;try{hapSel()}catch(e){}const p=q('#app .m-pill');if(p)mtOld={l:p.offsetLeft,w:p.offsetWidth};ui.mtab=d.v;render(true)},
    gReg(d,el){openRules(d.id,el)},
    gJoin(d,el){const g=gById(d.id);if(g&&g.official)openRules(d.id,el);else gJoin(d.id)}
  });

  if(typeof canRender==='function'&&ui.tab==='challenges'&&canRender())render(true);
})();
