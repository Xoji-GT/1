/* =====================================================================
   GT — "So'zlar" musobaqasi: ikkala hamrohga bir xil so'zlar ro'yxati.
   Ro'yxat musobaqa raqamidan hisoblanadi, shuning uchun ikkala telefonda bir xil chiqadi
   (server kerak emas). Yodlash boshlangach 10 daqiqa o'tmaguncha "Tugatdim" bosilmaydi.
   ===================================================================== */
(function(){
  const MIN_MS=10*60*1000;
  /* IELTS uchun so'zlar: [inglizcha, o'zbekcha] — B1 → B2 → C1 */
  const BANK=[
  // B1
  ['achieve','erishmoq'],['advantage','afzallik, ustunlik'],['affect','ta’sir qilmoq'],['afford','qurbi yetmoq'],['agree','rozi bo‘lmoq'],
  ['allow','ruxsat bermoq'],['amount','miqdor'],['announce','e’lon qilmoq'],['apply','ariza bermoq; qo‘llamoq'],['arrange','tartibga solmoq, kelishib olmoq'],
  ['attend','qatnashmoq'],['available','mavjud, bo‘sh'],['avoid','qochmoq, oldini olmoq'],['aware','xabardor'],['behaviour','xulq-atvor'],
  ['benefit','foyda'],['borrow','qarz olmoq'],['career','kasb yo‘li, karyera'],['challenge','qiyin vazifa, sinov'],['choice','tanlov'],
  ['common','keng tarqalgan, umumiy'],['compare','solishtirmoq'],['complain','shikoyat qilmoq'],['condition','holat, shart'],['confident','o‘ziga ishongan'],
  ['consider','o‘ylab ko‘rmoq'],['contain','o‘z ichiga olmoq'],['convenient','qulay'],['crowded','gavjum'],['culture','madaniyat'],
  ['damage','zarar'],['decrease','kamaymoq'],['degree','daraja; diplom'],['deliver','yetkazib bermoq'],['depend','bog‘liq bo‘lmoq'],
  ['describe','tasvirlamoq'],['develop','rivojlantirmoq'],['disappointed','hafsalasi pir bo‘lgan'],['earn','ishlab topmoq'],['effect','natija, ta’sir'],
  ['effort','harakat, kuch'],['encourage','ruhlantirmoq'],['environment','atrof-muhit'],['equipment','jihoz, uskuna'],['especially','ayniqsa'],
  ['experience','tajriba'],['explain','tushuntirmoq'],['familiar','tanish'],['force','majbur qilmoq; kuch'],['frequent','tez-tez bo‘ladigan'],
  ['generation','avlod'],['goal','maqsad'],['habit','odat'],['improve','yaxshilamoq'],['increase','oshmoq'],
  ['independent','mustaqil'],['influence','ta’sir'],['knowledge','bilim'],['manage','uddalamoq, boshqarmoq'],['method','usul'],
  ['opportunity','imkoniyat'],['opinion','fikr'],['patient','sabrli'],['prefer','afzal ko‘rmoq'],['prepare','tayyorlanmoq'],
  ['prevent','oldini olmoq'],['provide','ta’minlamoq'],['purpose','maqsad, niyat'],['reduce','kamaytirmoq'],['region','hudud, mintaqa'],
  ['rely','ishonmoq, tayanmoq'],['responsible','mas’ul'],['save','tejamoq; saqlab qolmoq'],['skill','ko‘nikma'],['solution','yechim'],
  ['support','qo‘llab-quvvatlamoq'],['traditional','an’anaviy'],['valuable','qimmatli'],['various','turli xil'],['wealthy','boy, badavlat'],
  // B2
  ['abandon','tashlab ketmoq'],['abundant','mo‘l-ko‘l'],['accurate','aniq'],['acquire','egallamoq'],['adequate','yetarli'],
  ['advocate','tarafdori bo‘lmoq'],['alternative','muqobil'],['analyse','tahlil qilmoq'],['anticipate','oldindan kutmoq'],['approach','yondashuv'],
  ['appropriate','mos, o‘rinli'],['aspect','jihat'],['assess','baholamoq'],['assume','faraz qilmoq'],['attitude','munosabat'],
  ['beneficial','foydali'],['capacity','sig‘im; qobiliyat'],['circumstance','vaziyat, holat'],['collapse','qulamoq'],['commitment','sodiqlik, majburiyat'],
  ['compensate','o‘rnini qoplamoq'],['comprehensive','har tomonlama'],['concept','tushuncha'],['conclude','xulosa qilmoq'],['consequence','oqibat'],
  ['considerable','ancha katta'],['consistent','izchil, barqaror'],['constantly','doimiy ravishda'],['contribute','hissa qo‘shmoq'],['controversial','bahsli'],
  ['crucial','hal qiluvchi'],['decline','pasayish'],['demand','talab'],['demonstrate','ko‘rsatib bermoq'],['deny','inkor qilmoq'],
  ['deteriorate','yomonlashmoq'],['diverse','xilma-xil'],['dominate','ustunlik qilmoq'],['efficient','samarali'],['eliminate','yo‘q qilmoq'],
  ['emerge','paydo bo‘lmoq'],['emphasise','urg‘u bermoq'],['enhance','kuchaytirmoq, yaxshilamoq'],['essential','zarur, muhim'],['evaluate','baholamoq'],
  ['evidence','dalil'],['evolve','rivojlanmoq'],['exceed','oshib ketmoq'],['expand','kengaymoq'],['exposure','ta’sirga uchrash'],
  ['facilitate','osonlashtirmoq'],['factor','omil'],['flexible','moslashuvchan'],['fundamental','asosiy, tub'],['guarantee','kafolat'],
  ['impact','ta’sir'],['implement','amalga oshirmoq'],['inevitable','muqarrar'],['initial','boshlang‘ich'],['innovative','yangilik kirituvchi'],
  ['insufficient','yetarli emas'],['interpret','talqin qilmoq'],['issue','masala, muammo'],['justify','oqlamoq, asoslamoq'],['maintain','saqlab turmoq'],
  ['majority','ko‘pchilik'],['negative','salbiy'],['obstacle','to‘siq'],['obtain','olmoq, qo‘lga kiritmoq'],['obvious','aniq-ravshan'],
  ['occur','sodir bo‘lmoq'],['outcome','natija'],['overall','umuman olganda'],['participate','ishtirok etmoq'],['perspective','nuqtai nazar'],
  ['potential','salohiyat'],['priority','ustuvorlik'],['promote','targ‘ib qilmoq'],['pursue','intilmoq'],['rapid','tez'],
  ['relevant','tegishli, dolzarb'],['reluctant','istamaydigan'],['restrict','cheklamoq'],['significant','muhim, sezilarli'],['sustainable','barqaror'],
  // C1
  ['ambiguous','noaniq, ikki ma’noli'],['arbitrary','o‘zboshimcha, tasodifiy'],['coherent','izchil, mantiqli'],['compelling','ishontiruvchi'],['comprise','tashkil topmoq'],
  ['conscientious','vijdonli, sinchkov'],['convey','yetkazmoq (fikr)'],['detrimental','zararli'],['diminish','kamaymoq'],['discrepancy','nomuvofiqlik'],
  ['disparity','tengsizlik'],['dispose','tashlab yubormoq'],['elaborate','batafsil tushuntirmoq'],['empirical','tajribaga asoslangan'],['endeavour','urinish, sa’y-harakat'],
  ['exacerbate','yomonlashtirmoq'],['explicit','aniq, ochiq'],['feasible','amalga oshirish mumkin'],['hinder','to‘sqinlik qilmoq'],['hypothesis','gipoteza, taxmin'],
  ['implication','oqibat; nazarda tutilgan ma’no'],['incentive','rag‘bat'],['inherent','ichki, tabiiy xos'],['integral','ajralmas'],['intrinsic','ichki, asl'],
  ['meticulous','juda sinchkov'],['mitigate','yumshatmoq, kamaytirmoq'],['notion','tushuncha, g‘oya'],['nuance','nozik farq'],['paradigm','namuna, model'],
  ['perpetuate','davom ettirmoq (yomon narsani)'],['plausible','ishonarli'],['precede','oldin kelmoq'],['predominant','ustun'],['prevalent','keng tarqalgan'],
  ['profound','chuqur'],['proliferation','tez ko‘payish'],['pragmatic','amaliy'],['reconcile','yarashtirmoq, moslashtirmoq'],['redundant','ortiqcha'],
  ['resilient','chidamli'],['scrutinise','sinchiklab tekshirmoq'],['subsequent','keyingi'],['substantial','katta, salmoqli'],['undermine','zaiflashtirmoq'],
  ['unprecedented','misli ko‘rilmagan'],['viable','yashovchan, amalga oshadigan'],['vulnerable','zaif, himoyasiz'],['widespread','keng tarqalgan'],['yield','hosil; natija bermoq'],
  ];

  /* ---- bir xil ro'yxat: musobaqa raqamidan urug' (seed) ---- */
  function hash(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
  function rng(seed){let a=seed||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
  /* daraja: ikkala hamrohning pastrog'i (ikkalasida bir xil chiqishi uchun). 1–2 → B1, 3 → B2, 4 → C1 */
  function levelFor(c){
    const mine=(S.me&&S.me.a&&S.me.a.level)||2, other=(byId(c.pid)||{}).level||mine, lv=Math.min(mine,other);
    return lv>=4?'c1':lv>=3?'b2':'b1';
  }
  const CACHE={};
  async function loadLevel(lv){
    if(CACHE[lv])return CACHE[lv];
    try{const t=await (await fetch('words/'+lv+'.txt')).text();
      const arr=t.split('\n').map(x=>x.split('|')).filter(x=>x.length===2&&x[0]&&x[1]);
      if(arr.length>=50){CACHE[lv]=arr;return arr}}catch(e){}
    return BANK;
  }
  async function wordsFor(c){
    const lv=levelFor(c), list=await loadLevel(lv);
    const r=rng(hash('gt-words:'+lv+':'+c.id)), idx=list.map((_,i)=>i);
    for(let i=idx.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[idx[i],idx[j]]=[idx[j],idx[i]]}
    return {lv,W:idx.slice(0,Math.min(c.target,list.length)).sort((a,b)=>a-b).map(i=>list[i])};
  }

  const KEY='gt_words_v1';
  const load=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return {}}};
  const store=o=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}};
  const uz=()=>S.lang==='uz', L=(a,b)=>uz()?a:b;
  const isWords=c=>c&&c.type==='words';
  const mmss=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};

  /* ---- ko'rinish ---- */
  const css=document.createElement('style');
  css.textContent=`
  .wd-open{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;height:42px;margin-top:12px;border-radius:999px;background:#4E5A23;color:#F8F3E6;font-weight:500;font-size:14.5px}
  .wd-open.sec{background:rgba(78,90,35,.12);color:#3F4A16}
  .wd-veil{position:fixed;inset:0;z-index:90;background:rgba(43,46,26,.28);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);display:flex;align-items:flex-end;justify-content:center;opacity:0;transition:opacity .3s}
  .wd-veil.on{opacity:1}
  .wd{width:min(560px,100vw);max-height:92dvh;display:flex;flex-direction:column;border-radius:28px 28px 0 0;color:#2B2E1A;
    background:linear-gradient(170deg,rgba(255,253,244,.97),rgba(246,240,224,.95));box-shadow:0 -20px 60px rgba(43,46,26,.25),inset 0 1px 0 #fff;
    transform:translateY(40px);transition:transform .55s cubic-bezier(.22,1.28,.36,1)}
  .wd-veil.on .wd{transform:none}
  @media (min-width:700px){.wd-veil{align-items:center}.wd{border-radius:28px;max-height:86dvh}}
  .wd-h{padding:18px 20px 12px;border-bottom:1px solid rgba(43,46,26,.07)}
  .wd-h h2{margin:0;font-size:22px;letter-spacing:-.5px;font-weight:700}
  .wd-h p{margin:4px 0 0;color:#6B6A55;font-size:13px}
  .wd-tools{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px}
  .wd-tg{display:inline-flex;align-items:center;gap:8px;font-size:13px;color:#55543F;cursor:pointer}
  .wd-tg i{width:38px;height:22px;border-radius:999px;background:rgba(43,46,26,.16);position:relative;transition:background .3s}
  .wd-tg i:after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:left .35s cubic-bezier(.22,1.28,.36,1)}
  .wd-tg.on i{background:#4E5A23}.wd-tg.on i:after{left:19px}
  .wd-time{font-variant-numeric:tabular-nums;font-size:13px;color:#6B6A55}
  .wd-list{overflow:auto;padding:8px 14px 14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px}
  .wd-w{display:flex;align-items:baseline;gap:10px;padding:11px 14px;border-radius:14px;background:rgba(255,255,250,.7);border:1px solid rgba(255,255,255,.85);cursor:pointer;text-align:left;font:inherit;color:inherit}
  .wd-w .n{flex:none;width:22px;color:#8A8870;font-size:12px;font-variant-numeric:tabular-nums}
  .wd-w b{font-weight:600;font-size:15px}
  .wd-w span{display:block;color:#55543F;font-size:13px;margin-top:2px;transition:filter .3s,opacity .3s}
  .wd.hide .wd-w span{filter:blur(5px);opacity:.6}
  .wd.hide .wd-w.show span{filter:none;opacity:1}
  .wd-f{padding:12px 16px calc(14px + env(safe-area-inset-bottom,0px));border-top:1px solid rgba(43,46,26,.07);display:flex;gap:8px}
  .wd-f button{flex:1;height:44px;border-radius:999px;font-weight:500;font-size:14.5px}
  .wd-f .ok{background:#4E5A23;color:#F8F3E6}
  .wd-f .ok[disabled]{background:rgba(43,46,26,.12);color:#6B6A55;cursor:not-allowed}
  .wd-f .cl{background:rgba(255,255,250,.7);border:1px solid rgba(255,255,255,.9)!important;color:#3D402A;flex:0 0 auto;padding:0 18px}
  .wd-note{margin:0 16px 0;padding:10px 12px;border-radius:12px;background:rgba(78,90,35,.08);color:#3F4A16;font-size:12.5px;line-height:1.45}
  `;
  document.head.appendChild(css);

  /* ---- oyna ---- */
  let tmr=null;
  async function openWords(id){
    const c=S.ch.find(x=>x.id==id); if(!c)return;
    const all=await wordsFor(c), lv=all.lv, dm=window.GT_ch?GT_ch.dayMax(c):all.W.length, lt=window.GT_ch?GT_ch.loggedToday(c):null;
    const from=Math.max(0,c.mine-(lt?lt.amount:0)), W=all.W.slice(from,from+(lt?lt.amount:dm));
    const st=load(); const k=String(c.id)+':'+todayTk();
    if(!st[k]){st[k]={start:Date.now()};store(st)}
    const start=st[k].start, p=byId(c.pid)||{};
    const v=document.createElement('div'); v.className='wd-veil';
    v.innerHTML=`<div class="wd" role="dialog" aria-modal="true">
      <div class="wd-h"><h2>${L(`${W.length} ta so‘z`,`${W.length} words`)} <span style="font-size:13px;font-weight:600;color:#3F4A16;background:#E6E9C9;border-radius:999px;padding:3px 9px;vertical-align:middle">${lv.toUpperCase()}</span></h2>
        <p>${L(`${esc(p.n||'Hamroh')} bilan bir xil ro‘yxat. Ikkalangiz shu so‘zlarni yodlaysiz.`,`Same list as ${esc(p.n||'your partner')}. You both learn these words.`)}</p>
        <div class="wd-tools"><span class="wd-tg" role="switch" aria-checked="false"><i></i>${L('Ma’nosini yashirish','Hide meanings')}</span><span class="wd-time"></span></div></div>
      <div class="wd-list">${W.map(([e,u],i)=>`<button class="wd-w"><span class="n">${i+1}</span><div><b>${esc(e)}</b><span>${esc(u)}</span></div></button>`).join('')}</div>
      <div class="wd-note">${L('Yodlab bo‘lgach «Tugatdim» ni bosing. U 10 daqiqadan keyin ochiladi. Halol bo‘ling: bu sizning vijdoningizga havola.','Press “Done” when you have learned them. It unlocks after 10 minutes. Be honest — it’s on your conscience.')}</div>
      <div class="wd-f"><button class="cl">${L('Yopish','Close')}</button><button class="ok" disabled></button></div></div>`;
    document.body.appendChild(v); requestAnimationFrame(()=>v.classList.add('on'));
    const box=v.querySelector('.wd'), ok=v.querySelector('.ok'), tm=v.querySelector('.wd-time'), tg=v.querySelector('.wd-tg');
    const close=()=>{clearInterval(tmr);v.classList.remove('on');setTimeout(()=>v.remove(),320)};
    const upd=()=>{const el=Date.now()-start, left=MIN_MS-el;
      tm.textContent=L('Boshlanganiga ','Started ')+mmss(el)+L('',' ago');
      if(left>0){ok.disabled=true;ok.textContent=L(`Tugatdim · ${mmss(left)}`,`Done · ${mmss(left)}`)}else{ok.disabled=false;ok.textContent=L('Tugatdim','Done')}};
    upd(); clearInterval(tmr); tmr=setInterval(upd,1000);
    tg.addEventListener('click',()=>{const on=!box.classList.contains('hide');box.classList.toggle('hide',on);tg.classList.toggle('on',on);tg.setAttribute('aria-checked',on)});
    v.querySelectorAll('.wd-w').forEach(b=>b.addEventListener('click',()=>b.classList.toggle('show')));
    v.querySelector('.cl').addEventListener('click',close);
    v.addEventListener('click',e=>{if(e.target===v)close()});
    ok.addEventListener('click',()=>{
      if(ok.disabled)return;
      const cur=S.ch.find(x=>x.id==id); if(!cur)return close();
      if(window.GT_ch&&GT_ch.loggedToday(cur)){close();toast(L('Bugungi so‘zlar yozilgan. Ertaga yangilari!','Today’s words are logged. New ones tomorrow!'));return}
      const n=Math.min(W.length,cur.target-cur.mine); close();
      if(n>0){logProgress(cur.id,n,(L('Yodladim','Learned')+': '+W.slice(0,8).map(w=>w[0]).join(', ')).slice(0,200))} else toast(L('Siz allaqachon tugatgansiz','You already finished'));
      const s2=load(); s2[k].done=Date.now(); store(s2);
    });
  }
  window.GT_openWords=openWords;

  function btnHtml(c){
    const st=load()[String(c.id)+':'+todayTk()], lt=window.GT_ch&&GT_ch.loggedToday(c), done=c.mine>=c.target||!!lt, n=window.GT_ch?Math.min(GT_ch.dayMax(c),Math.max(0,c.target-c.mine)):c.target;
    const label=lt?L('Bugungi so‘zlar ✓','Today’s words ✓'):done?L('So‘zlarni ko‘rish','View words'):(st?L('So‘zlarni davom ettirish','Continue words'):L(`Bugungi ${n} ta so‘z`,`Today’s ${n} words`));
    return `<button class="wd-open ${done?'sec':''}" data-act="wordsOpen" data-id="${esc(String(c.id))}">${label}</button>`;
  }

  /* ---- karta: qo'lda +5/+10 o'rniga so'zlar tugmasi ---- */
  const _card=window.chCard;
  if(typeof _card==='function')window.chCard=function(c){
    let h=_card.apply(this,arguments);
    if(isWords(c)&&c.status==='active')h=h.replace(/<div class="quick">[\s\S]*?<\/div>/,btnHtml(c));
    return h;
  };
  /* ---- batafsil oyna: qo'lda raqam kiritish o'rniga so'zlar tugmasi ---- */
  const _form=window.logFormHtml;
  if(typeof _form==='function')window.logFormHtml=function(){
    const c=S.ch.find(x=>x.id===ui.chView);
    if(isWords(c))return btnHtml(c);
    return _form.apply(this,arguments);
  };
  Object.assign(A,{wordsOpen(d){ui.chView=null;try{renderLayer()}catch(e){}openWords(d.id)}});
})();
