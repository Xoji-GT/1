/* =====================================================================
   GT — Season 1
   XP ranks · proof logs · partner check · solo challenges · weekly league
   aura & profile style · multi-goal survey · hobbies · better matching
   Loads right after musobaqa.js (sozlar.js wraps the card/log form after this).
   ===================================================================== */
(function(){
  const uz=()=>S.lang==='uz', L2=(u,e)=>uz()?u:e;
  const q=(s,r=document)=>r.querySelector(s);
  const tkDay=ts=>new Date((ts||Date.now())+5*3600e3).toISOString().slice(0,10);
  const hm=m=>{m=Math.round(+m||0);m=((m%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
  const toMin=s=>{const x=String(s||'').match(/^(\d{1,2}):(\d{2})$/);if(!x)return null;const h=+x[1],m=+x[2];return h<24&&m<60?h*60+m:null};
  const ic=d=>`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const I={
    cam:ic('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
    ok:ic('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    flag:ic('<path d="M5 21V4"/><path d="M5 4h12l-2 4 2 4H5"/>'),
    clock:ic('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
    crown:ic('<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>'),
    up:ic('<path d="M4 16l6-6 4 4 6-6"/><path d="M15 8h5v5"/>'),
    down:ic('<path d="M4 8l6 6 4-4 6 6"/><path d="M15 16h5v-5"/>'),
    x:ic('<path d="M6 6l12 12M18 6L6 18"/>'),
    spark:ic('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>')
  };

  /* ================= ranks ================= */
  STG.splice(0,STG.length,0,50,200,600,1500,3000);
  const stageOf=x=>{let i=0;STG.forEach((v,k)=>{if((+x||0)>=v)i=k});return i};
  window.GT_stageOf=stageOf;
  const THEMES=[['base',0],['mint',200],['forest',600],['gold',1500],['aurora',3000]];
  const TITLES={
    streak7:['7 kunlik seriya','7-Day Streak','7 kun ketma-ket check-in','Check in 7 days in a row'],
    streak30:['To‘xtatib bo‘lmas','Unstoppable','30 kun ketma-ket check-in','Check in 30 days in a row'],
    finisher:['Oxirigacha','Finisher','3 ta musobaqani bonus bilan tugating','Finish 3 challenges with the bonus'],
    proof:['Dalil ustasi','Receipts','10 ta rasmli isbot','Log 10 times with a photo'],
    early:['Erta qush','Early Bird','Erta turish musobaqasida 7 ta muvaffaqiyatli kun','7 good days in a wake-up challenge'],
    gym:['Zal mashinasi','Gym Machine','Sport zali musobaqasida 10 ta yozuv','10 logs in a gym challenge'],
    reader:['Kitobxon','Bookworm','O‘qish musobaqasida 10 ta yozuv','10 logs in a reading challenge'],
    words:['So‘z ovchisi','Word Hunter','So‘z musobaqasida 10 ta yozuv','10 logs in a words challenge'],
    podium:['Shohsupa','Podium','Haftalik ligada top-3','Finish a week in the league top 3']
  };
  const titleName=k=>TITLES[k]?L2(TITLES[k][0],TITLES[k][1]):'';
  const themeName=k=>({base:L2('Oddiy','Classic'),mint:L2('Yalpiz','Mint'),forest:L2('O‘rmon','Forest'),gold:L2('Oltin','Gold'),aurora:L2('Shafaq','Aurora')})[k]||k;

  /* ================= strings ================= */
  Object.assign(T.en,{stage5:'Legend',cat_hobby:'Hobbies',ceo_flag:'Flagged',ceo_notif:'Pushes',
    e_note_short:'Write at least 10 characters about what you did.',e_already_today:'You already logged today. Come back tomorrow!',
    e_too_much:'That is more than today’s maximum.',e_bad_photo:'The photo could not be used. Try another one.',e_bad_value:'Enter a valid value.',
    e_already_verified:'This log was already checked.',e_locked:'Not unlocked yet.',e_bad_days:'A challenge lasts 3 to 60 days.',
    e_not_member:'Join the challenge first.',
    'room_h:gym':'Gym','room_h:gym_d':'Workouts, splits and progress pics','room_h:run':'Running','room_h:run_d':'Runs, routes and race plans',
    'room_h:football':'Football','room_h:football_d':'Games, teams and training','room_h:swim':'Swimming','room_h:swim_d':'Laps, technique and pools',
    'room_h:cook':'Cooking & baking','room_h:cook_d':'Recipes and kitchen wins','room_h:read':'Reading','room_h:read_d':'Books you are reading now',
    'room_h:chess':'Chess','room_h:chess_d':'Games, puzzles and openings','room_h:draw':'Drawing & design','room_h:draw_d':'Share sketches and designs',
    'room_h:music':'Music','room_h:music_d':'Practice, songs and gear','room_h:photo':'Photo & video','room_h:photo_d':'Shots, edits and ideas',
    'room_h:code':'Coding projects','room_h:code_d':'What you are building','room_h:games':'Gaming','room_h:games_d':'Games and squads'});
  Object.assign(T.uz,{stage5:'Afsona',cat_hobby:'Hobbilar',ceo_flag:'Shubhalar',ceo_notif:'Bildirishnomalar',
    e_note_short:'Nima qilganingizni kamida 10 ta harf bilan yozing.',e_already_today:'Bugun allaqachon yozdingiz. Ertaga qayting!',
    e_too_much:'Bu bugungi maksimumdan ko‘p.',e_bad_photo:'Rasmdan foydalanib bo‘lmadi. Boshqasini tanlang.',e_bad_value:'To‘g‘ri qiymat kiriting.',
    e_already_verified:'Bu yozuv allaqachon tekshirilgan.',e_locked:'Hali ochilmagan.',e_bad_days:'Musobaqa 3 kundan 60 kungacha bo‘ladi.',
    e_not_member:'Avval musobaqaga qo‘shiling.',
    'room_h:gym':'Sport zali','room_h:gym_d':'Mashg‘ulotlar, reja va natijalar','room_h:run':'Yugurish','room_h:run_d':'Yugurishlar, yo‘nalishlar, marafon rejalari',
    'room_h:football':'Futbol','room_h:football_d':'O‘yinlar, jamoalar, mashg‘ulot','room_h:swim':'Suzish','room_h:swim_d':'Basseyn, texnika, natijalar',
    'room_h:cook':'Pazandachilik','room_h:cook_d':'Retseptlar va oshxona yutuqlari','room_h:read':'Kitob o‘qish','room_h:read_d':'Hozir o‘qiyotgan kitoblar',
    'room_h:chess':'Shaxmat','room_h:chess_d':'O‘yinlar, masalalar, debyutlar','room_h:draw':'Rasm va dizayn','room_h:draw_d':'Chizgan ishlaringizni ulashing',
    'room_h:music':'Musiqa','room_h:music_d':'Mashq, qo‘shiqlar, cholg‘ular','room_h:photo':'Foto va video','room_h:photo_d':'Suratlar, montaj, g‘oyalar',
    'room_h:code':'Dasturlash loyihalari','room_h:code_d':'Nima qurayotganingiz','room_h:games':'O‘yinlar','room_h:games_d':'O‘yinlar va jamoalar'});
  ERRMAP.unshift('already_verified','already_today','note_short','too_much','bad_photo','not_member','locked');
  ADM_TABS.push('flag','notif');

  /* ================= survey: up to 3 goals + hobbies ================= */
  const HOB=[['gym','Gym','Sport zali'],['run','Running','Yugurish'],['football','Football','Futbol'],['swim','Swimming','Suzish'],
    ['cook','Cooking & baking','Pazandachilik'],['read','Reading','Kitob o‘qish'],['chess','Chess','Shaxmat'],['draw','Drawing & design','Rasm va dizayn'],
    ['music','Music','Musiqa'],['photo','Photo & video','Foto va video'],['code','Coding projects','Dasturlash loyihalari'],['games','Gaming','O‘yinlar']];
  window.GT_HOB=HOB;
  const gq=Q.find(x=>x.id==='goal');
  if(gq){gq.id='goals';gq.multi=3;gq.en='What are you preparing for?';gq.uz='Nimaga tayyorlanyapsiz?';OPT.goals=OPT.goal}
  if(!Q.find(x=>x.id==='hobbies')){
    const hq={id:'hobbies',multi:6,grid:1,opt0:1,en:'What do you do for fun?',uz:'Bo‘sh vaqtda nima bilan shug‘ullanasiz?',opts:HOB.map(([v,en,u])=>({v,i:'',en,uz:u}))};
    const ii=Q.findIndex(x=>x.id==='interests'); Q.splice(ii>=0?ii+1:Q.length,0,hq);
    OPT.hobbies={}; hq.opts.forEach(o=>OPT.hobbies[o.v]=o);
  }
  const normA=a=>{if(!a)return a;if(!Array.isArray(a.goals))a.goals=a.goal?[a.goal]:[];if(a.goals.length&&a.goal!==a.goals[0])a.goal=a.goals[0];if(!Array.isArray(a.hobbies))a.hobbies=[];return a};
  normA(S.me.a);
  const goalsOf=x=>(x&&x.goals&&x.goals.length?x.goals:(x&&x.goal?[x.goal]:[]));
  window.GT_goalsOf=goalsOf;

  window.viewSurvey=function(){
    const qq=Q[ui.qi], a=normA(S.me.a), cur=qq.id==='goals'?a.goals:a[qq.id], n=Q.length, list=qOpts(qq);
    const sel=v=>qq.multi?(cur||[]).includes(v):cur===v;
    const hint=o=>o.d&&((qq.id!=='level'&&qq.id!=='target')||grp(a.goal)==='lang')?`<small>${o.d}</small>`:'';
    const main=v=>qq.id==='goals'&&(cur||[])[0]===v&&(cur||[]).length>1?`<small class="s1-main">${L2('Asosiy','Main')}</small>`:'';
    const btn=o=>`<button class="opt ${sel(o.v)?'on':''}" data-act="${qq.multi?'tog':'pick'}" data-v="${o.v}">
       <span class="ic">${o.i}</span><span>${L(o)}</span>${hint(o)}${main(o.v)}</button>`;
    const body=qq.groups?qq.groups.map(g=>`<div class="gh">${t('gr_'+g)}</div><div class="opts">${list.filter(o=>o.g===g).map(btn).join('')}</div>`).join(''):`<div class="opts ${qq.grid?'grid':''}">${list.map(btn).join('')}</div>`;
    const ok=qq.multi?((cur||[]).length>0||qq.opt0):cur!==undefined;
    const sub=qq.id==='goals'?L2('3 tagacha tanlang. Birinchi tanlagan — asosiy maqsadingiz.','Pick up to 3. The first one you pick is your main goal.')
      :qq.id==='hobbies'?L2('Hobbi do‘stlar topish uchun. Ixtiyoriy — o‘tkazib yuborsangiz ham bo‘ladi.','Used to find hobby buddies. Optional — you can skip it.')
      :(qq.multi?t('upto',{n:qq.multi}):'');
    return `
   <div class="top"><button class="btn sm ghost" data-act="prev">← ${t('back')}</button>${langSwitch()}</div>
   <div class="prog"><i style="width:${(ui.qi+1)/n*100}%"></i></div>
   <div class="q fade" key="${qq.id}">
    <p class="mute small" style="margin-top:14px;font-weight:700">${t('qof',{n:ui.qi+1,m:n})}</p>
    <h2>${L(qq)}</h2>${sub?`<p class="mute small">${sub}</p>`:''}
    ${body}
   </div>
   ${qq.multi?`<div class="foot"><button class="btn pri block" data-act="next" ${ok?'':'disabled'}>${qq.opt0&&!(cur||[]).length?L2('O‘tkazib yuborish','Skip'):t('next')} →</button></div>`:''}`};

  const _tog=A.tog;
  A.tog=function(d){
    const qq=Q[ui.qi];
    if(qq&&qq.id==='goals'){
      const a=normA(S.me.a), arr=a.goals.slice(), i=arr.indexOf(d.v);
      if(i>=0)arr.splice(i,1); else if(arr.length<3)arr.push(d.v); else {toast(t('upto',{n:3}));return}
      a.goals=arr; a.goal=arr[0];
      const sk=Q.find(x=>x.id==='skills'); if(sk){const okv=new Set(qOpts(sk).map(o=>o.v));a.skills=(a.skills||[]).filter(v=>okv.has(v))}
      save(); hap(); render(); return;
    }
    return _tog.apply(this,arguments);
  };
  // retake from the Me tab can jump straight to the hobbies question
  A.addHobbies=function(){ui.stage='survey';ui.qi=Math.max(0,Q.findIndex(x=>x.id==='hobbies'));render()};

  /* ================= matching ================= */
  window.score=function(a,c){
    const ga=goalsOf(a), gc=goalsOf(c);
    let gs=0; ga.forEach((x,i)=>gc.forEach((y,j)=>{const v=goalSim(x,y)*((i===0&&j===0)?1:.92);if(v>gs)gs=v}));
    const Lv=(lvDir(a,c)+lvDir(c,a))/2;
    const td=Math.min(3,Math.abs((TI[a.time]??2)-(TI[c.time]??2)));
    const tm=27*[1,.6,.3,.1][td], hr=7*[1,.65,.3,0][Math.min(3,Math.abs((a.hours||2)-(c.hours||2)))];
    const gl=17*gs, tr=5*[1,.65,.3,0][Math.min(3,Math.abs((a.target||2)-(c.target||2)))], sk=7*dice(a.skills,c.skills);
    const lv=14*Lv, stl=7*dice(a.style,c.style), vb=3*vibeSim(a.vibe,c.vibe), lg=3*langSim(a.lang,c.lang), it=4*dice(a.interests,c.interests), hb=6*dice(a.hobbies||[],c.hobbies||[]);
    const hasH=(a.hobbies||[]).length&&(c.hobbies||[]).length;
    const raw=(tm+hr+gl+tr+sk+lv+stl+vb+lg+it+hb)*(hasH?1:100/94);
    const sameArea=ga.some(x=>gc.some(y=>grp(x)===grp(y)));
    const GG=gs>=.5?1:(sameArea?.95:.75);
    return {total:Math.min(100,Math.round(raw*GG)),td,g:Math.round((gl+tr+sk)/29*100),l:Math.round(lv/14*100),s:Math.round((tm+hr)/34*100),y:Math.round((stl+vb+lg)/13*100),i:Math.round((it+hb)/10*100)};
  };
  function hobbyScore(a,c){
    const sh=inter(a.hobbies||[],c.hobbies||[]); if(!sh.length)return 0;
    const td=Math.min(3,Math.abs((TI[a.time]??2)-(TI[c.time]??2)));
    return Math.min(100,Math.round(30+45*dice(a.hobbies,c.hobbies)+12*[1,.6,.3,.1][td]+8*langSim(a.lang,c.lang)+5*vibeSim(a.vibe,c.vibe)));
  }
  const gShort=v=>lab('goal',v).split(' (')[0].split(' — ')[0].trim();
  const hobName=v=>{const h=HOB.find(x=>x[0]===v);return h?L2(h[2],h[1]):v};
  function whyLine(a,s,hob){
    const p=[];
    const sg=inter(goalsOf(a),goalsOf(s)); if(sg.length&&!hob)p.push(sg.slice(0,2).map(gShort).join(', '));
    if(a.time&&a.time===s.time)p.push(lab('time',a.time).trim().toLowerCase());
    const sh=inter(a.hobbies||[],s.hobbies||[]); if(sh.length)p.push(sh.slice(0,2).map(hobName).join(', ').toLowerCase());
    if(!hob){const si=inter(a.interests||[],s.interests||[]);if(si.length&&p.length<3)p.push(lab('interests',si[0]).trim().toLowerCase())}
    return p.length?L2('Ikkalangiz: ','Both: ')+p.join(' · '):'';
  }
  window.GT_whyLine=whyLine;

  window.discoverList=function(){
    const a=S.me.a, F=ui.filter; let R=ranked();
    if(F==='goal'){const g=goalsOf(a);R=R.filter(r=>goalsOf(r.s).some(x=>g.includes(x)))}
    if(F==='level')R=R.filter(r=>Math.abs((r.s.level||2)-(a.level||2))<=1);
    if(F==='time')R=R.filter(r=>r.s.time===a.time);
    if(F==='online')R=R.filter(r=>r.s.online);
    const list=R.filter(r=>r.m.total>=MINM);
    if(list.length<5){const have=new Set(list.map(r=>r.s.id));for(const r of R){if(list.length>=5)break;if(!have.has(r.s.id)){r.good=1;list.push(r)}}}
    return list;
  };
  const medalOf=id=>((G.medals||{})[id])||0;
  const avAura=(name,hue,cls,photo,xp,id)=>{const st=stageOf(xp), m=medalOf(id);
    return `<span class="s1-avw">${avatar(name,hue,(cls||'')+' s1-au'+st,photo)}${m?`<i class="s1-md m${m}">${m}</i>`:''}</span>`};
  window.GT_avAura=avAura;
  window.studentCard=function(r,i){
    const {s,m}=r, a=S.me.a, hob=ui.dmode==='hobby', pct=hob?r.h:m.total;
    const why=whyLine(a,s,hob), sent=S.req[s.id]==='sent';
    const tag=hob?`<span class="pc-tag">${pct}%</span>`:(r.good?`<span class="pc-tag s1-good">${L2('Yaxshi','Good')} · ${pct}%</span>`:`<span class="pc-tag s1-great">${L2('Zo‘r','Great')} · ${pct}%</span>`);
    const sub=hob?(s.hobbies||[]).slice(0,3).map(hobName).join(' · '):`${goalsOf(s).slice(0,2).map(gShort).join(' + ')} · ${lv(s)} · ${lab('time',s.time).trim()}`;
    return `<article class="card stu pc fade" style="animation-delay:${Math.min(i,5)*40}ms" data-act="open" data-id="${s.id}" role="button" tabindex="0">
     <span class="stamp yes">${t('st_yes')}</span><span class="stamp no">${t('st_no')}</span>
     <div class="pc-h">${avAura(s.n,s.hue,'',s.photo,s.xp,s.id)}<div class="grow"><div class="pc-n">${nameAge(s)}${s.online?'<span class="pc-on"></span>':''}</div>
       ${s.title&&TITLES[s.title]?`<div class="s1-ttl sm">${esc(titleName(s.title))}</div>`:''}
       <div class="pc-m">${esc(sub)}</div></div>${tag}</div>
     ${bioOf(s)?`<p class="pc-q">“${esc(bioOf(s))}”</p>`:''}
     ${why?`<div class="pc-why">${esc(why)}</div>`:''}
     <div class="pc-a"><button class="btn pri" data-act="ask" data-id="${s.id}" ${sent?'disabled':''}>${sent?t('sent'):hob?L2('Birga shug‘ullanish','Do it together'):t('ask')}</button>
      <button class="btn" data-act="pass" data-id="${s.id}">${t('pass')}</button></div>
    </article>`};
  function hobbyList(){
    const a=S.me.a;
    return STUDENTS.filter(s=>!S.hidden.includes(s.id)&&S.req[s.id]!=='declined'&&S.req[s.id]!=='partner').map(s=>({s,m:{total:0},h:hobbyScore(a,s)})).filter(r=>r.h>0).sort((x,y)=>y.h-x.h).slice(0,40);
  }
  window.discoverBody=function(list){
    if(ui.dmode==='hobby'){
      if(!(S.me.a.hobbies||[]).length)return `<div class="empty"><b style="color:var(--ink)">${L2('Hobbilaringizni qo‘shing','Add your hobbies')}</b><p style="margin-top:6px">${L2('Sport zali, yugurish, pazandachilik… Bir xil hobbili odamlarni topamiz.','Gym, running, cooking… We will find people who do the same.')}</p><div style="margin-top:16px"><button class="btn pri" data-act="addHobbies">${L2('Hobbilarni tanlash','Pick hobbies')}</button></div></div>`;
      const hl=hobbyList();
      return hl.length?`<div class="list pgrid">${hl.map(studentCard).join('')}</div>`:`<div class="empty"><b style="color:var(--ink)">${L2('Hozircha hech kim yo‘q','Nobody yet')}</b><p style="margin-top:6px">${L2('Do‘stlaringizni taklif qiling — birinchi hobbi do‘stingiz bo‘ladi.','Invite friends — they will be your first hobby buddies.')}</p></div>`;
    }
    if(list.length)return `<div class="list pgrid">${list.map(studentCard).join('')}</div>`;
    if(ui.filter!=='all')return `<div class="empty"><big></big>${t('nomatch')}</div>`;
    return `<div class="empty"><big></big><b style="color:var(--ink)">${t('disc_none')}</b><p style="margin-top:6px">${t('disc_none_d')}</p>${LIVE?`<div style="margin-top:16px"><button class="btn" data-act="tab" data-v="community">${t('findppl')}</button></div>`:''}</div>`};
  const _vd=viewDiscover;
  window.viewDiscover=function(){
    let h=_vd.apply(this,arguments);
    const hob=ui.dmode==='hobby';
    const seg=`<div class="seg2 s1-dseg"><button class="${hob?'':'on'}" data-act="dmode" data-v="study">${L2('O‘qish hamrohi','Study partners')}</button><button class="${hob?'on':''}" data-act="dmode" data-v="hobby">${L2('Hobbi do‘stlar','Hobby buddies')}</button></div>`;
    h=h.replace('<div class="search dsearch">',seg+'<div class="search dsearch">');
    if(hob){h=h.replace('<div class="filters"','<div class="filters" style="display:none"');
      const n=(S.me.a.hobbies||[]).length?hobbyList().length:0;
      h=h.replace(/<p class="mute" id="disc-n">[\s\S]*?<\/p>/,`<p class="mute" id="disc-n">${L2(`${n} ta odam sizning hobbilaringiz bilan`,`${n} people share your hobbies`)}</p>`)}
    return h;
  };
  A.dmode=function(d){ui.dmode=d.v==='hobby'?'hobby':'study';hap();render(true)};

  /* ================= profiles + data ================= */
  const _mp=mapProfile;
  window.mapProfile=function(p){const s=_mp(p),a=p.answers||{};
    s.goals=Array.isArray(a.goals)&&a.goals.length?a.goals:(a.goal?[a.goal]:[]);s.hobbies=Array.isArray(a.hobbies)?a.hobbies:[];
    s.title=p.title||'';s.theme=p.theme||'base';return s};
  S.solo=S.solo||[];
  window.mapSolo=function(c,logs){
    const begin=Date.parse(c.started_at||c.created_at), ended=Date.now()>begin+c.days*864e5;
    const r=c.result&&c.result[BE.uid]||null;
    return {id:c.id,title:c.title||'',emoji:c.emoji||'',unit:c.unit||'',days:c.days,metric:c.metric||'count',goal:+c.goal_value,lower:!!c.lower_better,tag:c.tag,
      status:c.status==='active'&&ended?'ending':c.status,created:begin,progress:c.a_progress,need:Math.max(1,Math.ceil(.8*c.days)),settled:!!c.settled,res:r,
      logs:(logs||[]).map(l=>({id:l.id,value:l.value==null?null:+l.value,ok:l.amount>0,note:l.note||'',photo:l.photo_url||null,day:l.day||tkDay(Date.parse(l.created_at)),ts:Date.parse(l.created_at),xp:l.xp||0})).sort((x,y)=>x.ts-y.ts)};
  };
  G.lg=G.lg||{}; G.cards=G.cards||{}; G.medals=G.medals||{};
  let lgAt={}, styleAt=0, roomsAt=0;
  async function loadLeague(scope,force){
    scope=scope||'week'; if(!LIVE)return null;
    if(!force&&lgAt[scope]&&Date.now()-lgAt[scope]<45000)return G.lg[scope];
    lgAt[scope]=Date.now();
    try{const r=await BE.rpc('league',{p_scope:scope});G.lg[scope]=r;if(r&&r.medals)G.medals=r.medals;return r}catch(e){lgAt[scope]=0;return null}
  }
  async function loadStyle(force){
    if(!LIVE)return null; if(!force&&styleAt&&Date.now()-styleAt<60000)return G.style;
    styleAt=Date.now(); try{G.style=await BE.rpc('my_style');if(G.style){S.me.title=G.style.title||'';S.me.theme=G.style.theme||'base'}return G.style}catch(e){styleAt=0;return null}
  }
  async function loadCard(id,force){
    if(!LIVE)return null; const c=G.cards[id];
    if(!force&&c&&Date.now()-c.at<120000)return c.d;
    try{const d=await BE.rpc('profile_card',{p_user:id});G.cards[id]={at:Date.now(),d};return d}catch(e){return null}
  }
  async function loadRooms(force){
    if(!LIVE)return; if(!force&&roomsAt&&Date.now()-roomsAt<30000)return; roomsAt=Date.now();
    try{const r=await BE.rpc('room_previews');G.hrooms=r||{};Object.keys(G.hrooms).forEach(k=>{const x=G.hrooms[k];G.roomLast[k]={id:x.id,uid:x.uid,text:x.text}})}catch(e){roomsAt=0}
  }
  window.GT_loadLeague=loadLeague;
  const _sync=syncAll;
  window.syncAll=async function(){
    const r=await _sync.apply(this,arguments);
    normA(S.me.a);
    if(LIVE){
      const was=JSON.stringify([G.medals,(G.lg.week||{}).me]);
      Promise.all([loadLeague('week'),loadStyle(),loadRooms()]).then(()=>{
        if(JSON.stringify([G.medals,(G.lg.week||{}).me])!==was&&canRender())render(true)}).catch(()=>{});
    }
    return r;
  };

  /* ================= upload ================= */
  function shrink(file,max=1080){
    return new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();
      im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height)),cv=document.createElement('canvas');cv.width=Math.round(im.width*k);cv.height=Math.round(im.height*k);
        cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);URL.revokeObjectURL(u);cv.toBlob(b=>b?res(b):rej(new Error('img')),'image/jpeg',.78)};
      im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('img'))};im.src=u});
  }
  function pickImage(){return new Promise(res=>{const i=document.createElement('input');i.type='file';i.accept='image/*';i.onchange=()=>res(i.files&&i.files[0]||null);i.click()})}
  async function upload(blob){
    await BE.ensure();
    const path=`${BE.uid}/${Date.now()}-${Math.random().toString(36).slice(2,8)}.jpg`;
    const r=await fetch(`${CFG.SUPABASE_URL}/storage/v1/object/photos/${path}`,{method:'POST',headers:{apikey:CFG.SUPABASE_KEY,Authorization:'Bearer '+BE.token,'Content-Type':'image/jpeg'},body:blob});
    if(!r.ok)throw new Error('bad_photo');
    return `${CFG.SUPABASE_URL}/storage/v1/object/public/photos/${path}`;
  }
  window.GT_s1={L2,tkDay,hm,toMin,I,stageOf,TITLES,THEMES,titleName,themeName,hobName,avAura,loadLeague,loadStyle,loadCard,loadRooms,shrink,pickImage,upload,normA,goalsOf,medalOf};
})();

/* ===================== challenges: proof logs + partner check ===================== */
(function(){
  const {L2,tkDay,I,upload,shrink,pickImage}=GT_s1;
  const q=(x,r=document)=>r.querySelector(x);
  const today=()=>tkDay(Date.now());
  const dayMax=c=>Math.max(1,Math.ceil(2*c.target/Math.max(1,c.days)));
  const dayNo=c=>Math.min(c.days,Math.max(1,Math.floor((Date.now()-c.created)/864e5)+1));
  const myDays=c=>new Set((c.logs||[]).filter(l=>l.who==='me'&&l.verdict!=='doubt').map(l=>l.day||tkDay(l.ts))).size;
  const loggedToday=c=>(c.logs||[]).find(l=>l.who==='me'&&(l.day||tkDay(l.ts))===today());
  const toCheck=c=>(c.logs||[]).filter(l=>l.who==='them'&&l.verdict==='pending');
  window.GT_ch={dayMax,dayNo,myDays,loggedToday,toCheck};
  const fresh=()=>({mode:'add',val:'',note:'',photo:null,purl:'',busy:false});

  window.resultNote=function(c){
    if(c.status!=='done')return '';
    const r=c.res;
    if(r){
      const x=r.xp||0, d=r.days||0, need=r.need||c.need;
      const half=r.half?L2(' (shu hamroh bilan ko‘p musobaqa: XP yarmi)',' (lots of challenges with this partner: half XP)'):'';
      if(c.result==='won')return `<div class="done-note">${L2(`G‘alaba! ${d} kun yozdingiz · +${x} XP`,`You won! ${d} days logged · +${x} XP`)}${half}</div>`;
      if(c.result==='lost')return `<div class="done-note ${r.ok?'':'lost'}">${r.ok?L2(`Hamrohingiz g‘olib, lekin siz ham bonus oldingiz: +${x} XP`,`Your partner won, but you still got the bonus: +${x} XP`):L2(`${d}/${need} kun — bonus uchun yetmadi`,`${d}/${need} days — not enough for the bonus`)}${half}</div>`;
      if(c.result==='team')return `<div class="done-note">${L2(`Bajarildi! ${d} kun · +${x} XP`,`Done! ${d} days · +${x} XP`)}${half}</div>`;
      return `<div class="done-note lost">${L2(`${d}/${need} kun yozildi — bonus uchun kamida ${need} kun va maqsadning 80% kerak edi`,`${d}/${need} days logged — the bonus needs ${need} days and 80% of the goal`)}</div>`;
    }
    if(c.result==='cancelled')return `<div class="done-note lost">${t('cancelled')}</div>`;
    return `<div class="done-note lost">${t('expired')}</div>`;
  };

  window.chCard=function(c){
    const s=byId(c.pid), active=c.status==='active';
    const pm=clamp(c.mine/c.target*100,0,100), pt=clamp(c.theirs/c.target*100,0,100);
    let note='';
    if(c.status==='pending'){note=c.invitee?`<div class="quick"><button class="btn sm pri" data-act="chAccept" data-id="${c.id}">${t('accept')}</button><button class="btn sm" data-act="chDecline" data-id="${c.id}">${t('decline')}</button></div>`:`<p class="mute small" style="margin-top:12px">${t('chwait',{n:esc(s.n)})}</p>`}
    if(c.status==='done')note=resultNote(c);
    const sub=chSub(c), lt=active&&loggedToday(c), chk=active?toCheck(c).length:0;
    const prog=active?`<div class="s1-days"><span>${L2(`${dayNo(c)}-kun / ${c.days}`,`Day ${dayNo(c)} of ${c.days}`)}</span><span>${L2(`Siz yozgan kunlar: ${myDays(c)}/${c.need}`,`Your days: ${myDays(c)}/${c.need}`)}</span></div>`:'';
    return `<div class="card ch fade" data-act="chOpen" data-id="${c.id}" style="cursor:pointer">
     <div class="row"><div class="grow"><h3>${esc(chTitle(c))}</h3>
      <p class="mute small">${sub?esc(sub)+' · ':''}${avatarInline(s)} ${esc(s.n)} · ${c.mode==='race'?t('mr'):t('mt')} · ${active?t('left',{n:daysLeft(c)}):(c.status==='pending'?t('chpending'):t('ends'))}</p></div>
      ${chk?`<span class="s1-chk">${chk} ${L2('tekshirish','to check')}</span>`:''}</div>
     <div class="prow"><span>${t('you')}</span><div class="bar you"><i style="width:${pm}%"></i></div><span>${c.mine}/${c.target}</span></div>
     <div class="prow"><span>${esc(s.n.slice(0,8))}</span><div class="bar"><i style="width:${pt}%"></i></div><span>${c.theirs}/${c.target}</span></div>
     ${prog}${vsLine(c)}${active?`<div class="quick">${lt?`<button class="btn sm s1-done" data-act="chOpen" data-id="${c.id}">${I.ok} ${L2('Bugun yozildi','Logged today')}</button>`:`<button class="btn sm pri" data-act="chOpen" data-id="${c.id}">${I.cam} ${L2('Bugungi natija','Log today')}</button>`}</div>`:note}
    </div>`};

  /* ---------- the proof form (1-on-1 and group) ---------- */
  function proofForm(o){
    const L=ui.lg||(ui.lg=fresh()), max=o.max, unit=esc(o.unit||'');
    if(o.done){
      const l=o.done;
      return `<div class="s1-today">${I.ok}<div class="grow"><b>${L2('Bugun yozildi','Logged today')}: +${l.amount} ${unit}</b>
        <div class="mute small">“${esc(l.note||'')}”${o.kind==='ch'?` · ${vLabel(l)}`:''}</div>
        <div class="mute small" style="margin-top:4px">${L2('Ertaga yana yozing. Kunlar yig‘ilsa — bonus.','Come back tomorrow. Enough days = the bonus.')}</div></div>
        ${o.undo?`<button class="btn sm ghost" data-act="lgUndo">${t('lg_undo')}</button>`:''}</div>`;
    }
    const chips=(max<=6?Array.from({length:max},(_,i)=>i+1):[1,Math.round(max/2),max]).filter((x,i,a)=>x>=1&&a.indexOf(x)===i);
    const nlen=(L.note||'').trim().length;
    return `<div class="s1-form">
      <div class="s1-lbl">${L2('Bugun qancha?','How much today?')} <span class="mute">· ${L2(`maks. ${max}`,`max ${max}`)} ${unit}</span></div>
      <div class="seg">${chips.map(n=>`<button class="chip ${+L.val===n?'on':''}" data-act="lgQuick" data-n="${n}">${n}</button>`).join('')}
        <input class="num" id="lg-val" inputmode="numeric" maxlength="5" placeholder="${L2('son','#')}" value="${esc(L.val)}" style="width:76px"></div>
      <div class="s1-lbl" style="margin-top:12px">${L2('Isbot: nima qildingiz?','Proof: what did you do?')}</div>
      <textarea class="inp" id="lg-note" rows="2" maxlength="200" placeholder="${esc(o.ph||L2('Masalan: Ko‘krak kuni — bench 4×8, 3×12 flyes','e.g. Chest day — bench 4×8, flies 3×12'))}">${esc(L.note)}</textarea>
      <div class="s1-cnt ${nlen>=10?'ok':''}" id="lg-cnt">${nlen>=10?'✓':`${nlen}/10`}</div>
      ${o.photo?`<div class="s1-ph">${L.purl?`<img class="mph" src="${esc(L.purl)}" alt=""><button class="btn sm ghost" data-act="lgPhotoX">${I.x}</button>`:`<button class="btn sm" data-act="lgPhoto">${I.cam} ${L2('Rasm qo‘shish (+1 XP)','Add a photo (+1 XP)')}</button>`}<span class="mute small">${L2('Ixtiyoriy','Optional')}</span></div>`:''}
      <button class="btn pri block" style="margin-top:12px" data-act="lgSave" ${L.busy?'disabled':''}>${L.busy?L2('Yuborilmoqda…','Saving…'):L2('Saqlash','Save')}</button>
      <p class="mute small" style="margin-top:8px">${o.kind==='ch'?L2('Kuniga bir marta. Hamrohingiz ✓ yoki ⚑ qo‘yadi. Soxta yozuv hisoblanmaydi.','Once a day. Your partner marks it ✓ or ⚑. Fake logs do not count.'):L2('Kuniga bir marta.','Once a day.')}</p>
    </div>`;
  }
  const vLabel=l=>l.verdict==='ok'?`<span class="s1-v ok">✓ ${L2('tasdiqlandi','verified')}</span>`:l.verdict==='doubt'?`<span class="s1-v no">⚑ ${L2('shubha','doubted')}</span>`:l.verdict==='auto'?`<span class="s1-v ok">✓ ${L2('avto','auto')}</span>`:l.verdict==='pending'?`<span class="s1-v wt">${L2('tekshiruvda','waiting')}</span>`:'';
  window.logFormHtml=function(a,b,c3,d,e){
    if(a&&typeof a==='object'&&a.id){
      const c=a, lt=loggedToday(c);
      return proofForm({kind:'ch',max:dayMax(c),unit:chUnitOf(c),photo:true,done:lt,undo:lt&&lt.verdict==='pending'});
    }
    const g=gById(ui.gView); if(!g)return '';
    const mine=(G.gl[g.id]||[]), lt=mine.find(l=>tkDay(l.ts)===today());
    return proofForm({kind:'g',max:dayMax(g),unit:g.unit,photo:false,done:lt,undo:!!lt});
  };

  window.sheetChDetail=function(){
    const c=S.ch.find(x=>x.id===ui.chView); if(!c)return '';
    const s=byId(c.pid), active=c.status==='active';
    const pm=clamp(c.mine/c.target*100,0,100), pt=clamp(c.theirs/c.target*100,0,100);
    let foot='';
    if(c.status==='pending'&&!c.invitee)foot=`<button class="btn block ghost" style="margin-top:14px" data-act="chEnd" data-id="${c.id}">${ui.endArm===c.id?t('lg_end2'):t('lg_cancel')}</button>`;
    if(active)foot=`<button class="btn block ghost" style="margin-top:12px;color:var(--danger)" data-act="chEnd" data-id="${c.id}">${ui.endArm===c.id?t('lg_end2'):t('lg_end')}</button>`;
    if(c.status==='done')foot=`${resultNote(c)}<button class="btn pri block" style="margin-top:14px" data-act="chRematch" data-id="${c.id}">${t('lg_rematch')}</button>`;
    const chk=active?toCheck(c):[];
    const checkBox=chk.length?`<div class="sec">${L2(`${esc(s.n)} yozuvlarini tekshiring`,`Check ${esc(s.n)}’s logs`)}</div>${chk.map(l=>`<div class="s1-vl">
        ${l.photo?`<img class="mph" src="${esc(l.photo)}" alt="">`:`<div class="s1-noph">${L2('Rasm yo‘q','No photo')}</div>`}
        <div class="grow"><b>+${l.amount} ${esc(chUnitOf(c))}</b><div class="small">“${esc(l.note)}”</div><div class="mute small">${dShort(l.ts)}</div>
        <div class="s1-vb"><button class="btn sm pri" data-act="vOk" data-id="${l.id}">✓ ${L2('Haqiqiy','Looks real')}</button><button class="btn sm" data-act="vNo" data-id="${l.id}">${ui.vArm===l.id?L2('Aniqmi? Yana bosing','Sure? Tap again'):'⚑ '+L2('Shubha','Doubt')}</button></div></div></div>`).join('')}
        <p class="mute small">${L2('48 soat ichida belgilamasangiz — avtomatik tasdiqlanadi.','Not marked in 48 hours = counted automatically.')}</p>`:'';
    const hist=(c.logs||[]).filter(l=>l.verdict!=='old'||c.status!=='active').slice(0,30).map(l=>`<div class="hrow s1-h"><b class="pos">+${l.amount}</b><span class="n">${l.who==='me'?t('you'):esc(s.n)} ${vLabel(l)}${l.note?' · '+esc(l.note):''}</span>${l.photo?`<img class="mph s1-thumb" src="${esc(l.photo)}" alt="">`:''}<time>${dShort(l.ts)}</time></div>`).join('');
    const rule=active?`<div class="s1-rule">${L2(`${dayNo(c)}-kun / ${c.days}. Bonus uchun: kamida <b>${c.need} kun</b> yozing va maqsadning 80% ini bajaring → <b>+${c.days} XP</b>${c.mode==='race'?', g‘olibga yana +5':', ikkalangiz 100% qilsangiz yana +5'}. Har bir yozuv +3 XP (rasm bilan +4).`,`Day ${dayNo(c)} of ${c.days}. For the bonus: log at least <b>${c.need} days</b> and reach 80% of the goal → <b>+${c.days} XP</b>${c.mode==='race'?', +5 more to the winner':', +5 more each if you both hit 100%'}. Each log +3 XP (+4 with a photo).`)}<div class="s1-days" style="margin-top:8px"><span>${L2('Siz','You')}: ${myDays(c)}/${c.need} ${L2('kun','days')}</span><span>${L2('Bugungi maks.','Max today')}: ${dayMax(c)} ${esc(chUnitOf(c))}</span></div></div>`:'';
    return `<div class="layer" data-act="closeLayer"><div class="sheet" data-stop="1"><i class="gz"></i><div class="grab"></div>
     <div class="row"><div class="grow"><h2 style="font-size:20px;font-weight:850">${esc(chTitle(c))}</h2>
      <p class="mute small">${chSub(c)?esc(chSub(c))+' · ':''}${esc(s.n)} · ${c.mode==='race'?t('mr'):t('mt')} · ${active?t('left',{n:daysLeft(c)}):t('ends')}</p></div></div>
     <div class="prow"><span>${t('you')}</span><div class="bar you"><i style="width:${pm}%"></i></div><span>${c.mine}/${c.target}</span></div>
     <div class="prow"><span>${esc(s.n.slice(0,8))}</span><div class="bar"><i style="width:${pt}%"></i></div><span>${c.theirs}/${c.target}</span></div>
     ${rule}
     ${active?logFormHtml(c):''}
     ${checkBox}
     <div class="sec">${t('lg_hist')}</div>${hist||`<p class="mute small">${t('lg_none')}</p>`}
     ${foot}</div></div>`};

  /* ---------- saving ---------- */
  window.liveLog=async function(id,n,note,photo){
    if(ui.lgBusy)return; ui.lgBusy=true;
    const before=S.xp;
    try{const args={p_id:id,p_amount:n,p_note:note||''};if(photo)args.p_photo=photo;
      await BE.rpc('log_progress',args); ui.lg=fresh(); await syncAll();
      const gain=S.xp-before; hapOk(); confetti(null,null,18);
      toast(gain>0?L2(`Yozildi! +${gain} XP`,`Logged! +${gain} XP`):L2('Yozildi! (bugungi XP limiti to‘ldi)','Logged! (today’s XP limit reached)'));
      render(true)}
    catch(e){toast(errText(e));syncAll().then(()=>render(true)).catch(()=>{})}
    finally{ui.lgBusy=false;if(ui.lg)ui.lg.busy=false;renderLayer()}
  };
  const _logP=logProgress;
  window.logProgress=function(id,n,note,photo){
    if(LIVE)return liveLog(id,n,note,photo);
    return _logP.apply(this,arguments);
  };
  function readForm(){syncLgInputs();const L=ui.lg;return {n:parseInt(L.val,10),note:(L.note||'').trim()}}
  Object.assign(A,{
    chOpen(d){ui.chView=d.id;ui.lg=fresh();ui.endArm=null;ui.vArm=null;renderLayer();syncBack()},
    log(d){A.chOpen(d)},
    lgQuick(d){syncLgInputs();ui.lg.val=String(d.n);renderLayer()},
    async lgPhoto(){syncLgInputs();const f=await pickImage();if(!f)return;
      try{const b=await shrink(f);ui.lg.photo=b;ui.lg.purl=URL.createObjectURL(b);renderLayer()}catch(e){toast(t('e_bad_photo'))}},
    lgPhotoX(){syncLgInputs();ui.lg.photo=null;ui.lg.purl='';renderLayer()},
    async lgSave(){
      const {n,note}=readForm();
      if(ui.chView){
        const c=S.ch.find(x=>x.id===ui.chView); if(!c)return;
        if(!(n>=1)){toast(t('e_bad_amount'));return}
        if(n>dayMax(c)){toast(t('e_too_much'));return}
        if(note.length<10){toast(t('e_note_short'));q('#lg-note')&&q('#lg-note').focus();return}
        if(!LIVE){_logP(c.id,n,note);return}
        ui.lg.busy=true;renderLayer();
        let url=null;
        if(ui.lg.photo){try{url=await upload(ui.lg.photo)}catch(e){ui.lg.busy=false;renderLayer();toast(t('e_bad_photo'));return}}
        await liveLog(c.id,n,note,url);
      }else if(ui.gView){
        const g=gById(ui.gView); if(!g)return;
        if(!(n>=1)){toast(t('e_bad_amount'));return}
        if(n>dayMax(g)){toast(t('e_too_much'));return}
        if(note.length<10){toast(t('e_note_short'));return}
        gLogDo(g.id,n,note);
      }
    },
    async vOk(d){try{await BE.rpc('verify_log',{p_log:+d.id,p_ok:true});hapOk();toast(L2('Tasdiqlandi ✓','Verified ✓'));await syncAll();renderLayer();render(true)}catch(e){toast(errText(e))}},
    async vNo(d){
      if(ui.vArm!==+d.id){ui.vArm=+d.id;renderLayer();setTimeout(()=>{if(ui.vArm===+d.id){ui.vArm=null;renderLayer()}},3500);return}
      ui.vArm=null;
      try{await BE.rpc('verify_log',{p_log:+d.id,p_ok:false});hap();toast(L2('Belgilandi. Bu kun hisoblanmaydi.','Marked. That day does not count.'));await syncAll();renderLayer();render(true)}catch(e){toast(errText(e))}}
  });
  // live counter for the proof note (no re-render, keyboard stays open)
  document.addEventListener('input',e=>{if(e.target.id!=='lg-note')return;const n=e.target.value.trim().length,el=document.getElementById('lg-cnt');if(el){el.textContent=n>=10?'✓':`${n}/10`;el.classList.toggle('ok',n>=10)}});
  // the group log form uses the same proof rules
  window.gLogSave=function(id){A.lgSave()};

  /* ---------- new challenge: hobby presets, tag, 3+ days ---------- */
  const HCH={gym:['Sport zali','Gym sessions','mashg‘ulot','sessions',12,30,'🏋️'],run:['Yugurish','Running','km','km',30,14,'🏃'],football:['Futbol','Football','o‘yin','games',6,14,'🎯'],
    swim:['Suzish','Swimming','mashg‘ulot','sessions',6,14,'🎯'],cook:['Yangi taomlar','New recipes','taom','dishes',5,14,'🥗'],read:['Kitob o‘qish','Reading','bet','pages',150,14,'📖'],
    chess:['Shaxmat','Chess games','o‘yin','games',30,14,'🎯'],draw:['Rasm chizish','Drawing','rasm','drawings',10,14,'🎨'],music:['Musiqa mashqi','Music practice','daqiqa','minutes',300,14,'🎸'],
    photo:['Foto','Photos','surat','photos',30,14,'🎯'],code:['Dasturlash','Coding','soat','hours',20,14,'💻']};
  if(!CHCATS.includes('hobby'))CHCATS.splice(CHCATS.indexOf('custom'),0,'hobby');
  window.sheetChallenge=function(){
    const n=ui.newCh, ps=Object.keys(S.req).filter(id=>S.req[id]==='partner');
    const hob=n.cat==='hobby', cust=n.cat==='custom'||hob, k=CH[n.type]||CH.custom;
    const tgtField=cust?`<div class="field"><label>${t('ctarget')}</label><input class="num" id="nc-target" inputmode="numeric" maxlength="5" value="${n.target||''}" style="width:130px"></div>`
     :`<div class="field"><label>${t('ctarget')} (${chUnit(n.type)})</label><div class="seg">${k.presets.map(x=>`<button class="chip ${n.target===x?'on':''}" data-act="chTarget" data-v="${x}">${x}</button>`).join('')}</div>
        <div class="mini"><span class="mute small">${t('cown')}</span><input class="num" id="nc-target" inputmode="numeric" maxlength="4" value="${k.presets.includes(n.target)?'':n.target||''}" placeholder="${t('ctargetin')}"></div></div>`;
    const hobBox=hob?`<div class="field"><label>${L2('Hobbi','Hobby')}</label><div class="seg">${Object.keys(HCH).map(h=>`<button class="chip ${n.tag===h?'on':''}" data-act="chHobby" data-k="${h}">${esc(L2(HCH[h][0],HCH[h][1]))}</button>`).join('')}</div></div>`:'';
    const customBox=cust?`${hob?hobBox:`<div class="field"><label>${t('cpick')}</label><div class="seg">${ideaChips('chIdea')}</div></div>`}
     <div class="field"><label>${t('cname')}</label><input class="inp" id="nc-title" maxlength="40" placeholder="${esc(t('cnameph'))}" value="${esc(n.title)}"></div>
     <div class="field"><label>${t('cunit')}</label><input class="inp" id="nc-unit" maxlength="20" placeholder="${esc(t('cunitph'))}" value="${esc(n.unit)}"></div>
     <div class="field">${emojiRow(n.emoji,'chEmoji')}</div>`:'';
    const typeBox=cust?'':`<div class="seg" style="margin-top:8px">${Object.keys(CH).filter(x=>CH[x].c===n.cat).map(x=>`<button class="chip ${n.type===x?'on':''}" data-act="chType" data-v="${x}">${CH[x].i} ${chName(x)}</button>`).join('')}</div>`;
    const dm=(n.target>=1&&n.days>=3)?Math.max(1,Math.ceil(2*n.target/n.days)):null, nd=dm?Math.max(1,Math.min(Math.ceil(.8*n.days),Math.ceil(.8*n.target))):0;
    return `<div class="layer" data-act="closeLayer"><div class="sheet" data-stop="1"><i class="gz"></i><div class="grab"></div>
     <h2 style="font-size:22px;font-weight:850">${t('chnew')}</h2>
     <div class="field"><label>${t('cwith')}</label><select class="inp" id="ch-p" data-act="chPartner">${ps.map(id=>`<option value="${id}" ${id===n.pid?'selected':''}>${esc(byId(id).n)}${byId(id).nick?' @'+esc(byId(id).nick):''}</option>`).join('')}</select></div>
     <div class="field"><label>${t('ctype')}</label>
      <div class="cats">${CHCATS.map(c=>`<button class="chip ${n.cat===c?'on':''}" data-act="chCat" data-v="${c}">${t('cat_'+c)}</button>`).join('')}</div>${typeBox}</div>
     ${customBox}${tgtField}
     <div class="field"><label>${t('cdays')}</label><div class="seg">${[3,7,14,30].map(x=>`<button class="chip ${n.days===x?'on':''}" data-act="chDays" data-v="${x}">${x}</button>`).join('')}</div>
      <div class="mini"><span class="mute small">${t('cown')}</span><input class="num" id="nc-days" inputmode="numeric" maxlength="2" value="${[3,7,14,30].includes(n.days)?'':n.days||''}" placeholder="${t('cdaysin')}"></div></div>
     <div class="s1-rule">${dm?L2(`Har kuni isbot bilan yoziladi · kuniga ko‘pi bilan ${dm} · bonus: kamida ${nd} kun yozish → +${n.days} XP`,`Logged daily with proof · max ${dm} a day · bonus: log at least ${nd} days → +${n.days} XP`):L2('Musobaqa 3–60 kun.','A challenge lasts 3–60 days.')}</div>
     <div class="field"><label>${t('cmode')}</label>
      <button class="mode ${n.mode==='race'?'on':''}" data-act="chMode" data-v="race">${t('race')}</button>
      <button class="mode ${n.mode==='team'?'on':''}" data-act="chMode" data-v="team" style="margin-top:8px">${t('team')}</button></div>
     <button class="btn pri block" style="margin-top:20px" data-act="chCreate">${t('send')} →</button></div></div>`};
  const _chCat=A.chCat;
  Object.assign(A,{
    chCat(d){const n=ui.newCh;if(d.v==='hobby'){n.cat='hobby';n.type='custom';if(!n.tag)A.chHobby({k:((S.me.a.hobbies||[]).find(h=>HCH[h]))||'gym'},true);renderLayer();return}
      n.tag=null;return _chCat.apply(this,arguments)},
    chHobby(d,quiet){const h=HCH[d.k],n=ui.newCh;if(!h||!n)return;n.tag=d.k;n.type='custom';n.cat='hobby';n.title=L2(h[0],h[1]);n.unit=L2(h[2],h[3]);n.target=h[4];n.days=h[5];n.emoji=h[6];if(!quiet)renderLayer()},
    chIdea(d){const i=CHIDEAS.find(x=>x[0]===d.k),n=ui.newCh;n.title=t('id_'+i[0]);n.unit=t('u_'+i[0]);n.emoji=i[1]||'🎯';n.target=i[2];n.days=i[3];n.tag=i[0]==='gym'?'gym':i[0]==='book'?'read':i[0]==='run'?'run':null;renderLayer()}
  });
  const _createCh=createCh;
  window.createCh=function(){
    const n=ui.newCh;
    if(n.type==='custom'){
      if((n.title||'').trim().length<3){toast(t('e_bad_title'));return}
      if(!(n.target>=1&&n.target<=10000)){toast(t('e_bad_target'));return}
    }
    if(!(n.days>=3&&n.days<=60)){toast(t('e_bad_days'));return}
    if(LIVE){liveCreateCh();return}
    return _createCh.apply(this,arguments);
  };
  window.liveCreateCh=async function(){
    const n=ui.newCh, args={p_partner:n.pid,p_type:n.type,p_target:n.target,p_days:n.days,p_mode:n.mode};
    if(n.type==='custom'){args.p_title=n.title.trim();args.p_unit=(n.unit||'').trim();args.p_emoji=n.emoji}
    const tag=n.tag||({read:'read',pages:'read',words:'words'})[n.type]||null; if(tag)args.p_tag=tag;
    try{await BE.rpc('create_challenge',args);
      toast(t('chst',{n:byId(n.pid).n}));hapOk();
      const cu=n.type==='custom', txt=t('sys',{t:cu?n.title.trim()+' · '+n.target:n.target,u:cu?(n.unit||'').trim():chUnit(n.type),d:n.days,m:n.mode==='race'?t('mr'):t('mt')});
      await BE.rpc('send_message',{p_to:n.pid,p_text:txt.slice(0,500)}).catch(()=>{});
      const pid=n.pid; ui.newCh=null; renderLayer();
      await syncAll(); ui.tab='partners'; render(); openChat(pid)}catch(e){toast(errText(e))}
  };
  const _rem=A.chRematch;
  A.chRematch=function(d){const c=S.ch.find(x=>x.id===d.id);_rem.apply(this,arguments);if(c&&ui.newCh){ui.newCh.tag=c.tag||null;if(c.tag&&HCH[c.tag])ui.newCh.cat='hobby';if(ui.newCh.days<3)ui.newCh.days=7;renderLayer()}};
})();

/* ===================== solo challenges + line chart ===================== */
(function(){
  const {L2,tkDay,hm,toMin,I,upload,shrink,pickImage}=GT_s1;
  const q=(x,r=document)=>r.querySelector(x);
  const today=()=>tkDay(Date.now());
  const norm=(c,v)=>(c.metric==='time'&&c.lower&&c.goal>=1080&&v!=null&&v<720)?v+1440:v;
  const fmt=(c,v)=>v==null?'—':c.metric==='time'?hm(v):String(Math.round(v*100)/100);
  const goalTxt=c=>c.metric==='time'?(c.lower?L2(`${hm(c.goal)} gacha`,`by ${hm(c.goal)}`):L2(`${hm(c.goal)} dan keyin`,`after ${hm(c.goal)}`))
    :(c.lower?L2(`ko‘pi bilan ${c.goal} ${c.unit}`,`at most ${c.goal} ${c.unit}`):L2(`kamida ${c.goal} ${c.unit}`,`at least ${c.goal} ${c.unit}`));
  const dayNo=c=>Math.min(c.days,Math.max(1,Math.floor((Date.now()-c.created)/864e5)+1));
  const lt=c=>c.logs.find(l=>l.day===today());
  const succ=c=>c.logs.filter(l=>l.ok).length;
  const streak=c=>{let n=0;const set=new Map(c.logs.map(l=>[l.day,l.ok]));let d=Date.now();if(!set.has(tkDay(d)))d-=864e5;for(;;){const k=tkDay(d);if(set.get(k)){n++;d-=864e5}else break}return n};
  function trend(c){
    const pts=c.logs.filter(l=>l.value!=null).map(l=>[Math.round((Date.parse(l.day+'T00:00:00Z')-Date.parse(tkDay(c.created)+'T00:00:00Z'))/864e5),norm(c,l.value)]);
    if(pts.length<3)return 0;
    const n=pts.length,mx=pts.reduce((a,p)=>a+p[0],0)/n,my=pts.reduce((a,p)=>a+p[1],0)/n;
    const num=pts.reduce((a,p)=>a+(p[0]-mx)*(p[1]-my),0),den=pts.reduce((a,p)=>a+(p[0]-mx)**2,0)||1;
    const slope=num/den, scale=Math.max(1,Math.abs(my)*.01);
    if(Math.abs(slope)<scale*.3)return 0;
    return (c.lower?slope<0:slope>0)?1:-1;
  }
  window.GT_soloTrend=trend;
  function chart(c,W=330,H=170,mini){
    const pad=mini?{l:4,r:4,t:6,b:6}:{l:42,r:12,t:12,b:24};
    const start=Date.parse(tkDay(c.created)+'T00:00:00Z');
    const pts=c.logs.filter(l=>l.value!=null).map(l=>({x:Math.round((Date.parse(l.day+'T00:00:00Z')-start)/864e5),y:norm(c,l.value),ok:l.ok}));
    const g=norm(c,c.goal), ys=pts.map(p=>p.y).concat([g]);
    let lo=Math.min(...ys),hi=Math.max(...ys); if(hi-lo<1){hi+=5;lo-=5} const sp=(hi-lo)*.15; lo-=sp; hi+=sp;
    const X=d=>pad.l+(W-pad.l-pad.r)*(c.days<=1?0:d/(c.days-1)), Y=v=>pad.t+(H-pad.t-pad.b)*(1-(v-lo)/(hi-lo));
    const line=pts.map((p,i)=>`${i?'L':'M'}${X(p.x).toFixed(1)},${Y(p.y).toFixed(1)}`).join(' ');
    const tr=trend(c), col=tr>0?'#3F8A4A':tr<0?'#B4442F':'#4E5A23';
    const area=pts.length>1?`${line} L${X(pts[pts.length-1].x).toFixed(1)},${H-pad.b} L${X(pts[0].x).toFixed(1)},${H-pad.b} Z`:'';
    const ylab=v=>c.metric==='time'?hm(v):Math.round(v);
    const grid=mini?'':[hi-sp,(hi+lo)/2,lo+sp].map(v=>`<line x1="${pad.l}" x2="${W-pad.r}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="rgba(43,46,26,.08)"/><text x="${pad.l-6}" y="${(Y(v)+4).toFixed(1)}" text-anchor="end" font-size="10" fill="#8A8870">${ylab(v)}</text>`).join('')
      +`<text x="${pad.l}" y="${H-6}" font-size="10" fill="#8A8870">${L2('1-kun','Day 1')}</text><text x="${W-pad.r}" y="${H-6}" font-size="10" text-anchor="end" fill="#8A8870">${c.days}</text>`;
    return `<svg class="s1-chart" viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="${esc(c.title)}">
      ${grid}
      <line x1="${pad.l}" x2="${W-pad.r}" y1="${Y(g).toFixed(1)}" y2="${Y(g).toFixed(1)}" stroke="#A8642A" stroke-dasharray="4 4" stroke-width="1.5"/>
      ${mini?'':`<text x="${W-pad.r}" y="${(Y(g)-5).toFixed(1)}" text-anchor="end" font-size="10" fill="#A8642A">${L2('maqsad','goal')} ${ylab(g)}</text>`}
      ${area?`<path d="${area}" fill="${col}" opacity=".10"/>`:''}
      ${pts.length>1?`<path d="${line}" fill="none" stroke="${col}" stroke-width="${mini?2:2.5}" stroke-linejoin="round" stroke-linecap="round"/>`:''}
      ${pts.map(p=>`<circle cx="${X(p.x).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="${mini?2.5:4}" fill="${p.ok?'#3F8A4A':'#B4442F'}" stroke="#FFFDF6" stroke-width="1.5"/>`).join('')}
    </svg>`;
  }
  window.GT_soloChart=chart;
  const trendTxt=c=>{const tr=trend(c);return tr>0?`<span class="s1-tr up">${I.up} ${L2('Yaxshilanyapti','Improving')}</span>`:tr<0?`<span class="s1-tr dn">${I.down} ${L2('Pasaymoqda','Slipping')}</span>`:(c.logs.length>=3?`<span class="s1-tr">${L2('Barqaror','Steady')}</span>`:`<span class="s1-tr">${L2('3 kundan keyin chiziq chiqadi','Trend shows after 3 days')}</span>`)};
  function soloCard(c){
    const active=c.status==='active', done=active&&lt(c);
    return `<div class="card ch fade s1-solo" data-act="soloOpen" data-id="${c.id}" style="cursor:pointer">
      <div class="row"><span class="s1-emo">${esc(c.emoji||'')}</span><div class="grow"><h3>${esc(c.title)}</h3>
        <p class="mute small">${esc(goalTxt(c))} · ${active?L2(`${dayNo(c)}-kun / ${c.days}`,`day ${dayNo(c)} of ${c.days}`):c.status==='ending'?L2('yakunlanmoqda','wrapping up'):c.status==='cancelled'?t('cancelled'):L2('tugadi','finished')}</p></div>
        ${trendTxt(c)}</div>
      <div class="s1-mini">${chart(c,300,54,true)}</div>
      <div class="s1-days"><span>${L2('Muvaffaqiyatli kunlar','Good days')}: ${succ(c)}/${c.need}</span><span>${L2('Seriya','Streak')}: ${streak(c)}</span></div>
      ${active?`<div class="quick">${done?`<button class="btn sm s1-done" data-act="soloOpen" data-id="${c.id}">${I.ok} ${L2('Bugun','Today')}: ${esc(fmt(c,done.value))}</button>`:`<button class="btn sm pri" data-act="soloOpen" data-id="${c.id}">${L2('Bugungi natija','Log today')}</button>`}</div>`
        :(c.res?`<div class="done-note ${c.res.ok?'':'lost'}">${c.res.ok?L2(`Bajarildi! +${c.res.xp} XP`,`Done! +${c.res.xp} XP`):L2(`${succ(c)}/${c.need} yaxshi kun — bonus uchun yetmadi`,`${succ(c)}/${c.need} good days — not enough for the bonus`)}</div>`:'')}
    </div>`;
  }
  window.GT_viewSolo=function(){
    const all=(S.solo||[]), act=all.filter(c=>c.status==='active'||c.status==='ending').sort((a,b)=>b.created-a.created), fin=all.filter(c=>c.status==='done'||c.status==='cancelled').sort((a,b)=>b.created-a.created);
    return `<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:14px">
       <div><h1 class="m-h1">${L2('Shaxsiy','Solo')}</h1><p class="m-sub">${L2('O‘zingiz uchun maqsad — har kuni raqam yozing va grafikni kuzating.','A goal just for you — log a number every day and watch your line.')}</p></div>
       ${LIVE?`<button class="btn sm pri" data-act="soloNew">＋ ${L2('Yangi','New')}</button>`:''}</div>
     ${act.length?`<div class="list m-cards">${act.map(soloCard).join('')}</div>`:`<div class="m-empty">${L2('Hali shaxsiy musobaqa yo‘q.<br>Masalan: «Erta qush» — har kuni 06:30 gacha turish.','No solo challenge yet.<br>Try “Early bird” — wake up by 06:30 every day.')}${LIVE?`<div style="margin-top:14px"><button class="btn pri" data-act="soloNew">＋ ${L2('Boshlash','Start one')}</button></div>`:''}</div>`}
     ${fin.length?`<div class="sec">${t('chdone')}</div><div class="list m-cards">${fin.map(soloCard).join('')}</div>`:''}`;
  };

  /* ---------- sheets (shown through ui.modal so back/close work everywhere) ---------- */
  const PRE=[
    ['early','🐦','Erta qush','Early bird','time',390,true,'',30],
    ['sleep','😴','Vaqtida uxlash','Sleep on time','time',1380,true,'',21],
    ['read','📖','Kitob o‘qish','Read every day','count',20,false,'pages',30],
    ['study','✍️','Har kuni o‘qish','Study hours','count',2,false,'hours',30],
    ['move','🏃','Harakat','Workout','count',30,false,'minutes',21],
    ['water','💧','Suv ichish','Water','count',8,false,'glasses',14],
    ['screen','📵','Kam telefon','Less screen time','count',120,true,'minutes',14]];
  const UNIT_UZ={pages:'bet',hours:'soat',minutes:'daqiqa',glasses:'stakan'};
  const freshSolo=()=>{const p=PRE[0];return {pre:p[0],emoji:p[1],title:L2(p[2],p[3]),metric:p[4],goal:p[5],lower:p[6],unit:'',days:p[8]}};
  function sheetNew(){
    const n=ui.newSolo||(ui.newSolo=freshSolo()), time=n.metric==='time';
    return `<h2 style="font-size:22px;font-weight:850">${L2('Shaxsiy musobaqa','Solo challenge')}</h2>
      <p class="mute small" style="margin-top:4px">${L2('Faqat siz uchun. Har kuni bitta raqam — grafikda o‘sishingizni ko‘rasiz.','Just for you. One number a day — your chart shows how you are doing.')}</p>
      <div class="field"><label>${L2('Tayyor g‘oyalar','Quick start')}</label><div class="seg">${PRE.map(p=>`<button class="chip ${n.pre===p[0]?'on':''}" data-act="soloPre" data-k="${p[0]}">${p[1]} ${esc(L2(p[2],p[3]))}</button>`).join('')}</div></div>
      <div class="field"><label>${t('cname')}</label><input class="inp" id="ns-title" maxlength="40" value="${esc(n.title)}"></div>
      <div class="field">${emojiRow(n.emoji,'soloEmoji')}</div>
      <div class="field"><label>${L2('Nimani o‘lchaymiz?','What do you track?')}</label><div class="seg2"><button class="${time?'':'on'}" data-act="soloMetric" data-v="count">${L2('Son','A number')}</button><button class="${time?'on':''}" data-act="soloMetric" data-v="time">${L2('Vaqt','A time')}</button></div></div>
      <div class="field"><label>${L2('Kunlik maqsad','Daily goal')}</label>
        <div class="mini" style="margin-top:0">
         <select class="inp" id="ns-dir" style="width:auto">${time?`<option value="1" ${n.lower?'selected':''}>${L2('… gacha (ertaroq yaxshi)','by … (earlier is better)')}</option><option value="0" ${n.lower?'':'selected'}>${L2('… dan keyin','after …')}</option>`
           :`<option value="0" ${n.lower?'':'selected'}>${L2('kamida','at least')}</option><option value="1" ${n.lower?'selected':''}>${L2('ko‘pi bilan','at most')}</option>`}</select>
         ${time?`<input class="inp" type="time" id="ns-goal" value="${hm(n.goal)}" style="width:120px">`:`<input class="num" id="ns-goal" inputmode="decimal" maxlength="6" value="${n.goal}" style="width:90px"><input class="inp" id="ns-unit" maxlength="20" placeholder="${esc(t('cunitph'))}" value="${esc(n.unit)}" style="width:120px">`}
        </div></div>
      <div class="field"><label>${t('cdays')}</label><div class="seg">${[7,14,21,30].map(x=>`<button class="chip ${n.days===x?'on':''}" data-act="soloDays" data-v="${x}">${x}</button>`).join('')}</div></div>
      <div class="s1-rule">${L2(`Har yozuv +2 XP. ${Math.ceil(.8*n.days)} ta yaxshi kun bo‘lsa — yana +${Math.ceil(n.days/2)} XP.`,`Each log +2 XP. ${Math.ceil(.8*n.days)} good days = +${Math.ceil(n.days/2)} XP more.`)}</div>
      <button class="btn pri block" style="margin-top:18px" data-act="soloCreate">${L2('Boshlash','Start')} →</button>`;
  }
  function readNew(){
    const n=ui.newSolo; if(!n)return;
    const ti=q('#ns-title'),g=q('#ns-goal'),u=q('#ns-unit'),d=q('#ns-dir');
    if(ti)n.title=ti.value; if(u)n.unit=u.value; if(d)n.lower=d.value==='1';
    if(g){if(n.metric==='time'){const m=toMin(g.value);if(m!=null)n.goal=m}else{const v=parseFloat(String(g.value).replace(',','.'));if(v>0)n.goal=v}}
  }
  function sheetSolo(id){
    const c=(S.solo||[]).find(x=>x.id===id); if(!c)return `<p class="mute">—</p>`;
    const active=c.status==='active', done=active&&lt(c), F=ui.sf||(ui.sf={val:'',note:'',photo:null,purl:'',busy:false});
    const vals=c.logs.filter(l=>l.value!=null).map(l=>norm(c,l.value));
    const best=vals.length?(c.lower?Math.min(...vals):Math.max(...vals)):null, avg=vals.length?vals.reduce((a,b)=>a+b,0)/vals.length:null;
    const form=!active?'':done?`<div class="s1-today">${I.ok}<div class="grow"><b>${L2('Bugun','Today')}: ${esc(fmt(c,done.value))} ${done.ok?'✓':''}</b><div class="mute small">“${esc(done.note)}”</div></div><button class="btn sm ghost" data-act="soloUndo" data-id="${c.id}">${t('lg_undo')}</button></div>`
      :`<div class="s1-form">
        <div class="s1-lbl">${c.metric==='time'?L2('Bugun soat nechada?','What time today?'):L2(`Bugun qancha? (${esc(c.unit)})`,`How much today? (${esc(c.unit)})`)}</div>
        ${c.metric==='time'?`<input class="inp" type="time" id="sf-val" value="${esc(F.val)}" style="width:140px">`:`<input class="num" id="sf-val" inputmode="decimal" maxlength="7" value="${esc(F.val)}" style="width:110px">`}
        <div class="s1-lbl" style="margin-top:12px">${L2('Qisqa izoh','Short note')}</div>
        <textarea class="inp" id="sf-note" rows="2" maxlength="200" placeholder="${esc(c.metric==='time'?L2('Masalan: budilnikdan keyin darhol turdim','e.g. got up right after the alarm'):L2('Masalan: «Atom odatlar», 3-bob','e.g. “Atomic Habits”, chapter 3'))}">${esc(F.note)}</textarea>
        <div class="s1-cnt ${(F.note||'').trim().length>=10?'ok':''}" id="sf-cnt">${(F.note||'').trim().length>=10?'✓':`${(F.note||'').trim().length}/10`}</div>
        <div class="s1-ph">${F.purl?`<img class="mph" src="${esc(F.purl)}" alt=""><button class="btn sm ghost" data-act="sfPhotoX">${I.x}</button>`:`<button class="btn sm" data-act="sfPhoto">${I.cam} ${L2('Rasm yoki skrinshot','Photo or screenshot')}</button>`}<span class="mute small">${L2('Ixtiyoriy','Optional')}</span></div>
        <button class="btn pri block" style="margin-top:12px" data-act="soloSave" data-id="${c.id}" ${F.busy?'disabled':''}>${F.busy?L2('Yuborilmoqda…','Saving…'):L2('Saqlash · +2 XP','Save · +2 XP')}</button></div>`;
    const hist=c.logs.slice().reverse().map(l=>`<div class="hrow s1-h"><b class="${l.ok?'pos':'neg'}">${esc(fmt(c,l.value))}</b><span class="n">${esc(l.note)}</span>${l.photo?`<img class="mph s1-thumb" src="${esc(l.photo)}" alt="">`:''}<time>${dShort(l.ts)}</time></div>`).join('');
    return `<div class="row"><span class="s1-emo lg">${esc(c.emoji||'')}</span><div class="grow"><h2 style="font-size:21px;font-weight:850">${esc(c.title)}</h2>
        <p class="mute small">${esc(goalTxt(c))} · ${active?L2(`${dayNo(c)}-kun / ${c.days}`,`day ${dayNo(c)} of ${c.days}`):L2('tugadi','finished')}</p></div>${trendTxt(c)}</div>
      <div class="s1-chartbox">${chart(c)}</div>
      <div class="s1-stats"><div><span>${L2('Yaxshi kunlar','Good days')}</span><b>${succ(c)}/${c.need}</b></div><div><span>${L2('Seriya','Streak')}</span><b>${streak(c)}</b></div>
        <div><span>${L2('Eng yaxshi','Best')}</span><b>${best==null?'—':esc(fmt(c,best))}</b></div><div><span>${L2('O‘rtacha','Average')}</span><b>${avg==null?'—':esc(fmt(c,avg))}</b></div></div>
      ${form}
      ${c.res?`<div class="done-note ${c.res.ok?'':'lost'}" style="margin-top:12px">${c.res.ok?L2(`Bajarildi! +${c.res.xp} XP`,`Done! +${c.res.xp} XP`):L2('Bonus uchun yetmadi — qayta urinib ko‘ring!','Not enough for the bonus — try again!')}</div>`:''}
      <div class="sec">${t('lg_hist')}</div>${hist||`<p class="mute small">${t('lg_none')}</p>`}
      ${active?`<button class="btn block ghost" style="margin-top:12px;color:var(--danger)" data-act="soloEnd" data-id="${c.id}">${ui.endArm===c.id?t('lg_end2'):t('lg_end')}</button>`:`<button class="btn pri block" style="margin-top:12px" data-act="soloAgain" data-id="${c.id}">${L2('Yana boshlash','Start again')}</button>`}`;
  }
  window.GT_sheetSolo=sheetSolo; window.GT_sheetNewSolo=sheetNew;
  const openM=k=>{ui.modal=k;renderLayer();syncBack()};
  const syncSf=()=>{const v=q('#sf-val'),n=q('#sf-note');if(!ui.sf)return;if(v)ui.sf.val=v.value;if(n)ui.sf.note=n.value};
  Object.assign(A,{
    soloOpen(d){ui.sf={val:'',note:'',photo:null,purl:'',busy:false};ui.endArm=null;openM('solo:'+d.id)},
    soloNew(){ui.newSolo=freshSolo();openM('newsolo')},
    soloPre(d){const p=PRE.find(x=>x[0]===d.k);if(!p)return;ui.newSolo={pre:p[0],emoji:p[1],title:L2(p[2],p[3]),metric:p[4],goal:p[5],lower:p[6],unit:p[7]?L2(UNIT_UZ[p[7]]||p[7],p[7]):'',days:p[8]};renderLayer()},
    soloEmoji(d){readNew();ui.newSolo.emoji=d.v;renderLayer()},
    soloMetric(d){readNew();const n=ui.newSolo;if(n.metric===d.v)return;n.metric=d.v;n.pre='';if(d.v==='time'){n.goal=390;n.lower=true;n.unit=''}else{n.goal=10;n.lower=false}renderLayer()},
    soloDays(d){readNew();ui.newSolo.days=+d.v;renderLayer()},
    async soloCreate(){
      readNew();const n=ui.newSolo;
      if((n.title||'').trim().length<3){toast(t('e_bad_title'));return}
      if(n.metric==='time'?!(n.goal>=0&&n.goal<1440):!(n.goal>0)){toast(t('e_bad_target'));return}
      try{const c=await BE.rpc('create_solo',{p_title:n.title.trim(),p_emoji:n.emoji||'🎯',p_unit:(n.unit||'').trim(),p_days:n.days,p_metric:n.metric,p_goal:n.goal,p_lower:!!n.lower,p_tag:n.pre==='read'?'read':null});
        hapOk();toast(L2('Boshlandi! Har kuni yozing.','Started! Log it every day.'));ui.newSolo=null;await syncAll();ui.tab='challenges';ui.mtab='solo';ui.modal=c&&c.id?'solo:'+c.id:null;ui.sf={val:'',note:'',photo:null,purl:'',busy:false};render();renderLayer()}
      catch(e){toast(errText(e))}},
    async sfPhoto(){syncSf();const f=await pickImage();if(!f)return;try{const b=await shrink(f);ui.sf.photo=b;ui.sf.purl=URL.createObjectURL(b);renderLayer()}catch(e){toast(t('e_bad_photo'))}},
    sfPhotoX(){syncSf();ui.sf.photo=null;ui.sf.purl='';renderLayer()},
    async soloSave(d){
      syncSf();const c=(S.solo||[]).find(x=>x.id===d.id); if(!c||!ui.sf)return;
      const F=ui.sf, v=c.metric==='time'?toMin(F.val):parseFloat(String(F.val).replace(',','.'));
      if(v==null||isNaN(v)||v<0){toast(t('e_bad_value'));return}
      if((F.note||'').trim().length<10){toast(t('e_note_short'));return}
      F.busy=true;renderLayer();const before=S.xp;
      try{let url=null;if(F.photo)url=await upload(F.photo);
        await BE.rpc('log_progress',{p_id:c.id,p_note:F.note.trim(),p_value:v,...(url?{p_photo:url}:{})});
        ui.sf={val:'',note:'',photo:null,purl:'',busy:false};await syncAll();const gain=S.xp-before;
        const c2=(S.solo||[]).find(x=>x.id===d.id), l2=c2&&lt(c2);
        hapOk();if(l2&&l2.ok)confetti(null,null,18);
        toast((l2&&l2.ok?L2('Maqsad bajarildi! ','Goal hit! '):L2('Yozildi. ','Logged. '))+(gain>0?`+${gain} XP`:''));
        renderLayer();render(true)}
      catch(e){F.busy=false;renderLayer();toast(errText(e))}},
    async soloUndo(d){try{await BE.rpc('undo_log',{p_challenge:d.id});await syncAll();hap();toast(t('lg_undone'));renderLayer();render(true)}catch(e){toast(errText(e))}},
    soloEnd(d){
      if(ui.endArm!==d.id){ui.endArm=d.id;renderLayer();setTimeout(()=>{if(ui.endArm===d.id){ui.endArm=null;renderLayer()}},3500);return}
      ui.endArm=null;BE.rpc('cancel_challenge',{p_id:d.id}).then(()=>syncAll()).then(()=>{ui.modal=null;renderLayer();toast(t('lg_cancelled'));render(true)}).catch(e=>toast(errText(e)))},
    soloAgain(d){const c=(S.solo||[]).find(x=>x.id===d.id);if(!c)return;ui.newSolo={pre:'',emoji:c.emoji,title:c.title,metric:c.metric,goal:c.goal,lower:c.lower,unit:c.unit,days:c.days};ui.modal='newsolo';renderLayer()}
  });
  document.addEventListener('input',e=>{
    if(e.target.id==='sf-note'){if(ui.sf)ui.sf.note=e.target.value;const n=e.target.value.trim().length,el=document.getElementById('sf-cnt');if(el){el.textContent=n>=10?'✓':`${n}/10`;el.classList.toggle('ok',n>=10)}}
    if(e.target.id==='sf-val'&&ui.sf)ui.sf.val=e.target.value;
  });
})();

/* ===================== league · profile style · XP info · community · CEO ===================== */
(function(){
  const {L2,I,stageOf,TITLES,THEMES,titleName,themeName,hobName,avAura,loadLeague,loadStyle,loadCard,loadRooms,medalOf}=GT_s1;
  const stName=i=>t('stage'+i);

  /* ---------- weekly league (podium like a real leaderboard) ---------- */
  function podCol(r,place){
    if(!r)return `<div class="s1-pc p${place} empty"><div class="s1-pav"><span class="av lg s1-ghost"></span></div><div class="s1-pxp">—</div><div class="s1-bar"><b>${place}</b></div></div>`;
    const me=r.id===BE.uid, sc=ui.lgScope==='all'?r.total:r.week;
    return `<div class="s1-pc p${place} ${me?'me':''}" data-act="lgOpen" data-id="${r.id}">
      ${place===1?`<span class="s1-crown">${I.crown}</span>`:''}
      <div class="s1-pav">${avAura(r.name,hueOf(r.id),'lg',r.photo,r.total,r.id)}</div>
      <div class="s1-pxp">${sc} XP</div>
      <div class="s1-bar"><b>${place}</b><span>${esc((r.name||'').split(' ')[0])}</span></div></div>`;
  }
  window.GT_viewLeague=function(){
    const sc=ui.lgScope==='all'?'all':'week', d=G.lg[sc];
    if(LIVE&&!d){loadLeague(sc).then(()=>{if(canRender()&&ui.tab==='challenges'&&ui.mtab==='league')render(true)});}
    const rows=(d&&d.rows)||[], me=d&&d.me, top=rows.slice(0,3), rest=rows.slice(3);
    const seg=`<div class="seg2" style="max-width:320px"><button class="${sc==='week'?'on':''}" data-act="lgScope" data-v="week">${L2('Shu hafta','This week')}</button><button class="${sc==='all'?'on':''}" data-act="lgScope" data-v="all">${L2('Umumiy','All time')}</button></div>`;
    const end=d&&d.resets_at?Date.parse(d.resets_at):0;
    const head=`<div style="display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;margin-bottom:12px">
      <div><h1 class="m-h1">${L2('Haftalik liga','Weekly league')}</h1><p class="m-sub">${sc==='week'?L2('Dushanbadan beri yig‘ilgan XP. Top-3 bir hafta medal taqib yuradi.','XP earned since Monday. The top 3 wear a medal for a week.'):L2('Mavsum boshidan beri jami XP.','Total XP since the season started.')}</p></div>
      ${sc==='week'&&end?`<div class="s1-cd"><span>${L2('Yangilanishiga','Resets in')}</span><b class="m-cd" data-end="${end}"></b></div>`:''}</div>${seg}`;
    if(!LIVE)return head+`<div class="m-empty">${L2('Liga Telegram ichida ishlaydi.','The league works inside Telegram.')}</div>`;
    if(!d)return head+`<div class="spin" style="margin:40px auto"></div>`;
    if(!rows.filter(r=>(sc==='all'?r.total:r.week)>0).length)return head+`<div class="m-empty">${L2('Bu hafta hali hech kim XP yig‘magan.<br>Birinchi bo‘ling: bugun check-in qiling va natija yozing!','No one has earned XP this week yet.<br>Be first: check in and log today!')}</div>`;
    const podium=`<div class="s1-pod">${podCol(top[1],2)}${podCol(top[0],1)}${podCol(top[2],3)}</div>`;
    const list=rest.map(r=>{const s2=sc==='all'?r.total:r.week;return `<div class="s1-lr ${r.id===BE.uid?'me':''}" data-act="lgOpen" data-id="${r.id}"><span class="rk">${r.rk}</span>${avAura(r.name,hueOf(r.id),'sm',r.photo,r.total,r.id)}
      <div class="grow"><b>${esc(r.name)}</b>${r.title&&TITLES[r.title]?`<div class="s1-ttl sm">${esc(titleName(r.title))}</div>`:`<div class="mute small">${stName(stageOf(r.total))}${sc==='week'?` · ${r.days} ${L2('kun faol',r.days===1?'day active':'days active')}`:''}</div>`}</div><b class="s1-xp">${s2} XP</b></div>`}).join('');
    let mine='';
    if(me){const above=rows.find(r=>r.rk===me.rk-1), ms=sc==='all'?me.total:me.week, as=above?(sc==='all'?above.total:above.week):0;
      mine=`<div class="s1-mine">${avAura(S.me.name,myHue(),'sm',tgUser&&tgUser.photo_url,S.xp,BE.uid)}<div class="grow"><b>${L2('Siz','You')} · #${me.rk}${d.total?` / ${d.total}`:''}</b>
        <div class="small">${me.rk===1&&ms>0?L2('Siz birinchisiz! Yakshanba yarim tungacha ushlab turing.','You are #1! Hold it until Sunday midnight.'):above?L2(`${esc(above.name)} ni quvib o‘tish uchun ${as-ms+1} XP`,`${as-ms+1} XP to pass ${esc(above.name)}`):L2('Bugun XP yig‘ing — ro‘yxatga chiqing!','Earn XP today to get on the board!')}</div></div>
        <div class="s1-mx"><b>${ms}</b><span>XP</span></div></div>`}
    return head+podium+`<div class="s1-list">${list}</div>`+mine+`<p class="mute small" style="margin:14px 2px 0">${L2('XP: check-in 2–5 · isbotli yozuv 3 (rasm bilan 4) · shaxsiy 2 · musobaqa bonusi kun soni (+5 g‘olibga) · kuniga ko‘pi bilan 20.','XP: check-in 2–5 · proof log 3 (photo 4) · solo 2 · challenge bonus = its days (+5 winner) · max 20 a day.')}</p>`;
  };
  Object.assign(A,{
    lgScope(d){ui.lgScope=d.v==='all'?'all':'week';try{hapSel()}catch(e){}render(true);loadLeague(ui.lgScope).then(()=>{if(canRender())render(true)})},
    lgOpen(d){if(d.id===BE.uid){ui.tab='me';render();return}
      if(!byId(d.id)||!byId(d.id).n){ensureProfiles([d.id]).then(()=>{ui.sheet=d.id;renderLayer();syncBack()});return}
      ui.sheet=d.id;renderLayer();syncBack()}
  });

  /* ---------- Me: aura, title, theme, medal, showcase ---------- */
  function showcaseHtml(card,mine){
    const sc=(card&&card.showcase)||[];
    if(!sc.length)return mine?`<p class="mute small">${L2('Musobaqani bonus bilan tugating — u shu yerda ko‘rinadi.','Finish a challenge with the bonus — it shows up here.')}</p>`:'';
    return `<div class="s1-show">${sc.map(x=>`<div class="s1-sc ${x.ok?'ok':''}"><div class="s1-sct"><span>${esc(x.emoji||'')}</span><b>${esc(x.title)}</b></div>
      <div class="mute small">${[x.solo?L2('Shaxsiy','Solo'):'',x.won?L2('G‘olib','Winner'):'',`${x.logged}/${x.days} ${L2('kun','days')}${x.ok?' ✓':''}`].filter(Boolean).join(' · ')}</div>
      ${(x.photos||[]).length?`<div class="s1-scp">${x.photos.slice(0,3).map(u=>`<img class="mph" src="${esc(u)}" alt="" loading="lazy">`).join('')}</div>`:''}</div>`).join('')}</div>`;
  }
  window.meCardHtml=function(){
    const xp=S.xp||0, si=stageOf(xp), nxt=STG[si+1], pct=nxt?clamp((xp-STG[si])/(nxt-STG[si])*100,0,100):100;
    const th=S.me.theme||'base', tt=S.me.title, wk=G.lg.week&&G.lg.week.me, card=LIVE?(G.cards[BE.uid]||{}).d:null;
    if(LIVE&&!card)loadCard(BE.uid).then(d=>{if(d&&canRender()&&ui.tab==='me')render(true)});
    return `<div class="card fade s1-me th-${esc(th)}"><div class="row">${avAura(S.me.name,myHue(),'lg',tgUser&&tgUser.photo_url,xp,BE.uid)}
      <div class="grow"><h2 style="font-size:22px;font-weight:850">${esc(S.me.name)}${S.me.badge&&BADGE[S.me.badge]?`<span class="crown">${BADGE[S.me.badge]}</span>`:''}</h2>
      ${tt&&TITLES[tt]?`<div class="s1-ttl">${esc(titleName(tt))}</div>`:''}
      ${S.me.nick?`<p class="small" style="font-weight:750;color:var(--pri)">@${esc(S.me.nick)}</p>`:''}${(S.me.city||S.me.school)?`<p class="mute small">${S.me.city?esc(S.me.city):''}${S.me.city&&S.me.school?' · ':''}${S.me.school?esc(S.me.school):''}</p>`:''}<p class="mute">${esc(S.me.bio)||''}</p></div></div>
      <div class="stage s1-stage" style="margin-top:16px;cursor:pointer" data-act="xpinfo"><div class="grow"><b>${stName(si)} · ${t('xp',{n:xp})}</b>
       <div class="bar" style="margin:8px 0 4px"><i style="width:${pct}%"></i></div>
       <p class="mute small">${nxt?t('tonext',{n:nxt-xp,s:stName(si+1)}):t('maxed')}</p></div>
       ${wk?`<div class="s1-wk"><b>#${wk.rk}</b><span>${L2('shu hafta','this week')}</span></div>`:''}</div>
      <div class="s1-mebtn"><button class="btn sm" data-act="styleOpen">${I.spark} ${L2('Profil uslubi','Profile style')}</button><button class="btn sm" data-act="mtabGo" data-v="league">${I.crown} ${L2('Liga','League')}</button><button class="btn sm ghost" data-act="xpinfo">ⓘ ${t('xpq')}</button><button class="btn sm" data-act="chanOpen">📢 ${L2('GT kanali','GT channel')}</button></div>
      ${LIVE?`<div class="sec" style="margin-top:16px">${L2('Vitrina','Showcase')}</div>${card?showcaseHtml(card,true):'<div class="spin" style="margin:10px auto"></div>'}`:''}
    </div>`;
  };
  A.mtabGo=function(d){ui.tab='challenges';ui.mtab=d.v;render()};

  function sheetStyle(){
    const st=G.style;
    if(!st){loadStyle(true).then(()=>{if(ui.modal==='style')renderLayer()});return `<h2 style="font-size:22px;font-weight:850">${L2('Profil uslubi','Profile style')}</h2><div class="spin" style="margin:30px auto"></div>`}
    const D=ui.sd||(ui.sd={title:st.title||'',theme:st.theme||'base',showcase:(st.showcase||[]).slice()});
    const earned=new Set(st.titles||[]), unlocked=new Set(st.themes||['base']);
    const titles=Object.keys(TITLES).map(k=>{const on=earned.has(k);return `<button class="s1-tl ${D.title===k?'on':''} ${on?'':'lock'}" data-act="sdTitle" data-k="${k}" ${on?'':'disabled'}><b>${esc(titleName(k))}</b><span>${esc(L2(TITLES[k][2],TITLES[k][3]))}</span></button>`}).join('');
    const themes=THEMES.map(([k,x])=>{const on=unlocked.has(k);return `<button class="s1-th th-${k} ${D.theme===k?'on':''} ${on?'':'lock'}" data-act="sdTheme" data-k="${k}" ${on?'':'disabled'}><i></i><b>${esc(themeName(k))}</b><span>${on?'':stName(stageOf(x))+' · '+x+' XP'}</span></button>`}).join('');
    const fin=(st.finished||[]).filter(f=>f.ok).concat((st.finished||[]).filter(f=>!f.ok));
    const show=fin.length?fin.slice(0,12).map(f=>`<button class="s1-tl ${D.showcase.includes(f.id)?'on':''}" data-act="sdShow" data-id="${f.id}"><b>${esc(f.emoji||'')} ${esc(f.title)}</b><span>${f.days} ${L2('kun','days')}${f.ok?' · ✓':''}</span></button>`).join(''):`<p class="mute small">${L2('Tugagan musobaqalar shu yerda chiqadi.','Finished challenges appear here.')}</p>`;
    return `<h2 style="font-size:22px;font-weight:850">${L2('Profil uslubi','Profile style')}</h2>
      <p class="mute small" style="margin-top:4px">${L2('XP va yutuqlar bilan yangi uslublar ochiladi. Boshqalar profilingizda ko‘radi.','XP and achievements unlock new styles. Others see them on your profile.')}</p>
      <div class="sec">${L2('Aura','Aura')}</div><div class="s1-auras">${[0,1,2,3,4,5].map(i=>`<div class="s1-ar ${stageOf(S.xp)>=i?'':'lock'}">${avatar(S.me.name,myHue(),'sm s1-au'+i,tgUser&&tgUser.photo_url)}<span>${stName(i)}</span></div>`).join('')}</div>
      <p class="mute small">${L2('Aura darajangiz bilan avtomatik o‘sadi.','Your aura grows with your rank automatically.')}</p>
      <div class="sec">${L2('Unvon','Title')}</div><div class="s1-tls"><button class="s1-tl ${!D.title?'on':''}" data-act="sdTitle" data-k=""><b>${L2('Unvonsiz','No title')}</b><span>—</span></button>${titles}</div>
      <div class="sec">${L2('Mavzu','Theme')}</div><div class="s1-ths">${themes}</div>
      <div class="sec">${L2('Vitrina (3 tagacha)','Showcase (up to 3)')}</div><div class="s1-tls">${show}</div>
      <button class="btn pri block" style="margin-top:18px" data-act="sdSave">${L2('Saqlash','Save')}</button>`;
  }
  Object.assign(A,{
    styleOpen(){ui.sd=null;ui.modal='style';renderLayer();syncBack();loadStyle(true).then(()=>{if(ui.modal==='style'){ui.sd=null;renderLayer()}})},
    sdTitle(d){ui.sd.title=d.k||'';renderLayer()},
    sdTheme(d){ui.sd.theme=d.k;renderLayer()},
    sdShow(d){const a=ui.sd.showcase,i=a.indexOf(d.id);if(i>=0)a.splice(i,1);else if(a.length<3)a.push(d.id);else{toast(t('upto',{n:3}));return}renderLayer()},
    async sdSave(){const D=ui.sd;try{G.style=await BE.rpc('set_style',{p_title:D.title||null,p_theme:D.theme,p_showcase:D.showcase});S.me.title=D.title;S.me.theme=D.theme;
      delete G.cards[BE.uid];hapOk();toast(L2('Saqlandi ✓','Saved ✓'));ui.modal=null;ui.sd=null;renderLayer();syncBack();render(true)}catch(e){toast(errText(e))}}
  });

  /* ---------- XP info ---------- */
  function sheetXp(){
    const si=stageOf(S.xp||0);
    const rows=[[L2('Kunlik check-in','Daily check-in'),'2–5'],[L2('Bugungi vazifa','Today’s mission'),'2'],[L2('Isbotli yozuv (hamroh bilan)','Proof log (with a partner)'),'3'],[L2('…rasm bilan','…with a photo'),'4'],
      [L2('Shaxsiy musobaqa yozuvi','Solo log'),'2'],[L2('Musobaqa bonusi (kunlarning 80%)','Challenge bonus (80% of days logged)'),L2('har kun uchun +1','+1 per day')],[L2('G‘olibga qo‘shimcha','Extra for the winner'),'5'],
      [L2('Yangi hamroh','New partner'),'2'],[L2('Do‘stingiz havolangiz orqali qo‘shilsa','A friend joins with your link'),'10']].map(([a,b])=>`<div class="xrow"><span></span><span>${a}</span><b>${/^\d/.test(b)?'+'+b:b}</b></div>`).join('');
    const stg=STG.map((v,i)=>`<div class="stg ${i===si?'on':''}"><span class="s1-dot s1-au${i}"></span><b>${stName(i)}</b><span>${v}</span></div>`).join('');
    const unl=[[200,L2('«Yalpiz» mavzusi','“Mint” theme')],[600,L2('«O‘rmon» mavzusi','“Forest” theme')],[1500,L2('«Oltin» mavzusi','“Gold” theme')],[3000,L2('«Shafaq» mavzusi + jonli aura','“Aurora” theme + animated aura')]];
    return `<h2 style="font-size:23px;font-weight:850">${t('xptitle')}</h2><p class="mute" style="margin-top:4px">${t('xpnow',{n:S.xp})}</p>
      <div style="margin-top:8px">${rows}</div>
      <div class="s1-rule" style="margin-top:12px">${L2('Qoidalar: kuniga bitta yozuv · isbot uchun izoh shart (rasm ixtiyoriy) · hamroh ✓/⚑ qo‘yadi · musobaqa muddatidan oldin tugamaydi · bir hamroh bilan 30 kunda 3 tadan ko‘p musobaqa — XP yarmi · kuniga ko‘pi bilan 20 XP.','Rules: one log a day · a note is required (photo optional) · your partner marks ✓/⚑ · challenges never end early · more than 3 challenges with the same partner in 30 days = half XP · max 20 XP a day.')}</div>
      <div class="sec">${t('xpstages')}</div><div class="stgs s1-stgs">${stg}</div>
      <div class="sec">${L2('Nima ochiladi','What you unlock')}</div>${unl.map(([x,s2])=>`<div class="xrow ${S.xp>=x?'':'mute'}"><span></span><span>${s2}</span><b>${x} XP</b></div>`).join('')}
      <div class="xrow"><span></span><span>${L2('Haftalik liga top-3 — bir haftalik medal','Weekly league top 3 — a medal for a week')}</span><b>🏅</b></div>
      <button class="btn pri block" style="margin-top:20px" data-act="closeModal">${t('gotit')}</button>`;
  }

  /* ---------- sheet router for the new sheets ---------- */
  const wrap=inner=>`<div class="layer" data-act="closeLayer"><div class="sheet" data-stop="1"><i class="gz"></i><div class="grab"></div>${inner}</div></div>`;
  const _sm=sheetModal;
  window.sheetModal=function(){
    const m=ui.modal||'';
    if(m==='xp')return wrap(sheetXp());
    if(m==='style')return wrap(sheetStyle());
    if(m==='newsolo')return wrap(GT_sheetNewSolo());
    if(m.startsWith('solo:'))return wrap(GT_sheetSolo(m.slice(5)));
    return _sm.apply(this,arguments);
  };
  const _closeLayer=A.closeLayer;
  A.closeLayer=function(d,el,e){if(e.target===el){ui.sd=null;ui.sf=null;ui.newSolo=null}return _closeLayer.apply(this,arguments)};

  /* ---------- someone's profile: aura, title, theme, showcase ---------- */
  const _ss=sheetStudent;
  window.sheetStudent=function(s){
    if(!s)return '';
    let h=_ss.apply(this,arguments);
    const card=LIVE?(G.cards[s.id]||{}).d:null;
    if(LIVE&&!card)loadCard(s.id).then(d=>{if(d&&ui.sheet===s.id)renderLayer()});
    const th=(card&&card.theme)||s.theme||'base', tt=(card&&card.title)||s.title, xp=card?card.xp:s.xp, m=medalOf(s.id);
    h=h.replace('<div class="sheet" data-stop="1">',`<div class="sheet s1-sheet th-${esc(th)}" data-stop="1">`);
    h=h.replace(/<div class="av lg([^"]*)"/,`<div class="av lg$1 s1-au${stageOf(xp)}"`);
    const extra=`${tt&&TITLES[tt]?`<div class="s1-ttl" style="margin-top:10px">${esc(titleName(tt))}</div>`:''}
      <div class="s1-pmeta">${stName(stageOf(xp))} · ${xp||0} XP${card&&card.streak?` · ${L2('seriya','streak')} ${card.streak}`:''}${m?` · <span class="s1-md m${m} inl">${m}</span> ${L2('o‘tgan hafta','last week')}`:''}</div>
      ${(s.hobbies||[]).length?`<div class="tags" style="margin-top:8px">${s.hobbies.map(v=>`<span class="tag ${(S.me.a.hobbies||[]).includes(v)?'hit':''}">${esc(hobName(v))}</span>`).join('')}</div>`:''}
      ${card&&(card.showcase||[]).length?`<div class="sec">${L2('Vitrina','Showcase')}</div>${showcaseHtml(card,false)}`:''}`;
    const i=h.indexOf('<div class="sec">');
    return i>0?h.slice(0,i)+extra+h.slice(i):h;
  };

  /* ---------- community: league card + hobby rooms ---------- */
  window.viewCommunity=function(){
    if(LIVE)loadRooms().then(()=>{if(canRender()&&ui.tab==='community'&&!ui._cr){ui._cr=1;render(true);setTimeout(()=>ui._cr=0,800)}});
    const room=(k,ic)=>{const l=G.roomLast[k], p=l?(l.uid===BE.uid?{n:t('you')}:byId(l.uid)):null;
      return `<div class="room" data-act="room" data-k="${k}"><div class="ri ri-${k.startsWith('h:')?'lounge':k}">${svgI(ic)}</div><div class="grow"><h3 style="font-size:16px;font-weight:800">${t('room_'+k)}</h3><div class="last mute small" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${l&&p?esc(p.n||'')+': '+esc(l.text):t('room_'+k+'_d')}</div></div>${roomUnread(k)?'<i class="ud"></i>':''}</div>`};
    const rooms=ROOMS.map(([k,e])=>room(k,e)).join('');
    const mine=(S.me.a.hobbies||[]), H=GT_HOB.map(x=>x[0]);
    const hk=mine.filter(h=>H.includes(h)).concat(H.filter(h=>!mine.includes(h)));
    const showAll=ui.hrAll, list=showAll?hk:hk.slice(0,Math.max(3,mine.length));
    const wk=G.lg.week, me=wk&&wk.me;
    return `<div class="top">${logo()}${langSwitch()}</div>
     <div class="pagehead"><h1>${t('community')}</h1><p class="mute">${t('cm_sub')}</p></div>
     ${!G.v2?`<div class="done-note lost" style="margin-bottom:14px">${t('v2warn')}</div>`:''}
     <div class="room s1-lgcard" data-act="mtabGo" data-v="league"><div class="ri">${I.crown}</div><div class="grow"><h3 style="font-size:16px;font-weight:800">${L2('Haftalik liga','Weekly league')}</h3><div class="mute small">${me&&me.week>0?L2(`Siz #${me.rk} · ${me.week} XP shu hafta`,`You are #${me.rk} · ${me.week} XP this week`):L2('Kim bu hafta №1? Ko‘ring','Who is #1 this week? Take a look')}</div></div><span class="mute" style="font-size:20px">›</span></div>
     <div class="room s1-chcard" data-act="chanOpen"><div class="ri">📢</div><div class="grow"><h3 style="font-size:16px;font-weight:800">${L2('GT rasmiy kanali','GT official channel')}</h3><div class="mute small">${L2('Yangiliklar, qo‘llanmalar, har dushanba liga g‘oliblari','News, guides and league winners every Monday')}</div></div><span class="mute" style="font-size:20px">›</span></div>
     ${rooms}<p class="mute small" style="margin:2px 0 14px">${t('cm_rules')}</p>
     <div class="sec">${L2('Hobbi xonalari','Hobby rooms')}${mine.length?'':` · <button class="m-link" data-act="addHobbies">${L2('hobbilarni tanlash','pick your hobbies')}</button>`}</div>
     ${list.map(k=>room('h:'+k,'chat')).join('')}
     ${hk.length>list.length?`<button class="btn sm ghost block" data-act="hrAll">${L2('Barcha xonalar','All rooms')} (${hk.length})</button>`:''}
     <div class="room" data-act="libOpen" style="margin-top:12px"><div class="ri ri-lib">${svgI('book')}</div><div class="grow"><h3 style="font-size:16px;font-weight:800">${t('lib')}</h3><div class="mute small">${t('lib_card')}</div></div><span class="mute" style="font-size:20px">›</span></div>
     <div class="sec">${t('people')}</div>
     <div class="search"><input class="inp" id="ppl-q" placeholder="${esc(t('peopleph'))}" autocomplete="off" autocapitalize="none" value="${esc(ui.pplQ||'')}"></div>
     <div id="ppl" style="margin-top:12px">${peopleItems(ui.pplQ||'')}</div>`;
  };
  A.hrAll=function(){ui.hrAll=!ui.hrAll;render(true)};
  A.chanOpen=function(){trackEv('chan_open','');openTg('https://t.me/gtminiappchannel')};

  /* ---------- CEO: flagged logs + notification stats ---------- */
  const _al=admLoad;
  window.admLoad=async function(tab,force){
    tab=tab||G.adm.tab;
    if(tab==='flag'||tab==='notif'){G.adm.loading=true;try{G.adm.d[tab]=await BE.rpc(tab==='flag'?'admin_flagged':'admin_notif_stats')}catch(e){toast(errText(e))}G.adm.loading=false;if(ui.tab==='ceo')render(true);return}
    return _al.apply(this,arguments);
  };
  const NK={proof:'📸 Partner logged with a photo',turn:'💪 Partner logged, your turn (18:00)',wake:'⏰ Wake-up check',solo:'📈 Solo not logged (19:00)',lg:'🏆 League position (Sun)',nw:'🏁 New week (Mon)',
    streak:'🔥 Streak dies in 3h (21:00)',pace:'⏳ Behind pace',end1:'⏰ Ends tomorrow',behind:'🏁 Partner leads',ovt:'⚡ Overtook you',tm:'🤝 Team: your turn',idle:'👋 Away 3 days',wk:'💡 Monday plan',
    grank:'📊 Group rank',chend:'🏁 Challenge over',ch:'⚔️ Challenge invite',chacc:'🔥 Challenge accepted',vok:'✅ Log verified',vdoubt:'⚑ Log doubted',vrest:'✅ Log restored',req:'Partner request',acc:'Request accepted',msg:'New message',newmatch:'🆕 New match',joined:'Friend joined',bc:'Broadcast',rr:'Room reply'};
  function admFlag(){
    const d=G.adm.d.flag; if(!d)return `<div class="spin" style="margin:30px auto"></div>`;
    if(!d.length)return `<div class="empty">${L2('Shubhali yozuvlar yo‘q 👍','No doubted logs 👍')}</div>`;
    return `<p class="mute small" style="margin-bottom:10px">${L2('Hamroh ⚑ qo‘ygan yozuvlar. Adolatsiz bo‘lsa — qaytaring (XP va progress qaytadi).','Logs a partner marked ⚑. If it was unfair, restore it (XP and progress come back).')}</p>`+d.map(x=>`<div class="arow"><div class="t"><b>${esc(x.who)}</b>${x.who_nick?` <span class="mute small">@${esc(x.who_nick)}</span>`:''} <span class="mute small">· ${esc(x.what)} · ${esc(x.day)}</span></div>
      <p>+${x.amount} · “${esc(x.note)}”</p>${x.photo_url?`<img class="mph s1-thumb lg" src="${esc(x.photo_url)}" alt="">`:''}
      <p class="mute small">⚑ ${L2('kim','by')}: ${esc(x.by||'?')}${x.by_nick?' @'+esc(x.by_nick):''} · ${L2('jami shubhalari','total doubts')}: ${x.by_total}</p>
      <div class="quick"><button class="btn sm pri" data-act="admFlagOk" data-id="${x.id}">${L2('Qaytarish (haqiqiy)','Restore (real)')}</button><button class="btn sm" data-act="admFlagKeep" data-id="${x.id}">${L2('Shubha to‘g‘ri','Doubt is right')}</button></div></div>`).join('');
  }
  function admNotif(){
    const d=G.adm.d.notif; if(!d)return `<div class="spin" style="margin:30px auto"></div>`;
    const keys=[...new Set([...Object.keys(d.sent||{}),...Object.keys(d.opened||{})])].sort((a,b)=>((d.sent||{})[b]||0)-((d.sent||{})[a]||0));
    if(!keys.length)return `<div class="empty">${L2('Oxirgi 7 kunda bildirishnoma yo‘q.','No notifications in the last 7 days.')}</div>`;
    return `<p class="mute small" style="margin-bottom:10px">${L2('Oxirgi 7 kun: nechta yuborildi va nechtasi GT ni ochtirdi. Past foizlilarni o‘chirib qo‘yish mumkin.','Last 7 days: how many were sent and how many opened GT. Turn off the ones with a low rate.')}</p>
      <div class="xrow" style="font-weight:700"><span></span><span>${L2('Turi','Kind')}</span><b>${L2('yuborildi · ochildi','sent · opened')}</b></div>`+keys.map(k=>{const s2=(d.sent||{})[k]||0,o=(d.opened||{})[k]||0;return `<div class="xrow"><span></span><span>${esc(NK[k]||k)}</span><b>${s2} · ${o}${s2?` <span class="mute small">(${Math.round(o/s2*100)}%)</span>`:''}</b></div>`}).join('');
  }
  const _vc=viewCeo;
  window.viewCeo=function(){
    const tab=G.adm.tab;
    if(!G.admin||(tab!=='flag'&&tab!=='notif'))return _vc.apply(this,arguments);
    const tabs=ADM_TABS.map(k=>`<button class="chip ${tab===k?'on':''}" data-act="admTab" data-v="${k}">${t('ceo_'+k)}</button>`).join('');
    return `<div class="top"><button class="btn sm ghost" data-act="ceoBack">← ${t('me')}</button>${langSwitch()}</div>
     <div class="pagehead row"><h1 class="grow">${t('ceo')}</h1><button class="btn sm" data-act="admRefresh">↻</button></div>
     <div class="atabs">${tabs}</div>${tab==='flag'?admFlag():admNotif()}`;
  };
  Object.assign(A,{
    async admFlagOk(d){try{await BE.rpc('admin_resolve_log',{p_log:+d.id,p_valid:true});toast('✓');admLoad('flag',true)}catch(e){toast(errText(e))}},
    async admFlagKeep(d){try{await BE.rpc('admin_resolve_log',{p_log:+d.id,p_valid:false});toast('✓');admLoad('flag',true)}catch(e){toast(errText(e))}}
  });

  /* ---------- today's mission now gives XP ---------- */
  const _md=A.missionDone;
  A.missionDone=function(){
    const r=_md.apply(this,arguments);
    if(LIVE)BE.rpc('complete_mission').then(x=>{if(x>0){S.xp+=x;toast(L2(`Vazifa bajarildi! +${x} XP`,`Mission done! +${x} XP`));render(true)}}).catch(()=>{});
    return r;
  };
})();

/* ===================== styles ===================== */
(function(){
  const css=document.createElement('style');
  css.textContent=`
  /* aura rings by rank */
  .s1-avw{position:relative;display:inline-flex;flex:none}
  .av.s1-au1{box-shadow:0 0 0 2px #FFFDF6,0 0 0 4px rgba(110,140,60,.55)!important}
  .av.s1-au2{box-shadow:0 0 0 2px #FFFDF6,0 0 0 4px #6E8C3C,0 0 14px rgba(110,140,60,.45)!important}
  .av.s1-au3{box-shadow:0 0 0 2px #FFFDF6,0 0 0 4px #2F7A4D,0 0 0 7px rgba(47,122,77,.25),0 0 20px rgba(47,122,77,.45)!important}
  .av.s1-au4{box-shadow:0 0 0 2px #FFFDF6,0 0 0 4px #C9A227,0 0 0 7px rgba(201,162,39,.28),0 0 24px rgba(201,162,39,.6)!important}
  .av.s1-au5{box-shadow:0 0 0 2px #FFFDF6,0 0 0 4px #C9A227,0 0 26px rgba(160,110,255,.55),0 0 40px rgba(60,200,180,.35)!important;animation:s1glow 3.2s ease-in-out infinite}
  @keyframes s1glow{0%,100%{box-shadow:0 0 0 2px #FFFDF6,0 0 0 4px #C9A227,0 0 24px rgba(160,110,255,.55),0 0 38px rgba(60,200,180,.3)}50%{box-shadow:0 0 0 2px #FFFDF6,0 0 0 4px #E8C25A,0 0 30px rgba(60,200,180,.6),0 0 46px rgba(160,110,255,.4)}}
  .s1-dot{display:inline-block;width:12px;height:12px;border-radius:50%;background:#E6DBBE;margin-right:4px}
  .s1-dot.s1-au1{background:#A9BE7E}.s1-dot.s1-au2{background:#6E8C3C}.s1-dot.s1-au3{background:#2F7A4D}.s1-dot.s1-au4{background:#C9A227}.s1-dot.s1-au5{background:conic-gradient(#C9A227,#A06EFF,#3CC8B4,#C9A227)}
  .s1-md{position:absolute;right:-4px;bottom:-4px;min-width:20px;height:20px;border-radius:50%;display:grid;place-items:center;font-size:11px;font-weight:800;font-style:normal;color:#2B2E1A;border:2px solid #FFFDF6;box-shadow:0 2px 6px rgba(0,0,0,.18)}
  .s1-md.inl{position:static;display:inline-grid;vertical-align:middle;width:20px}
  .s1-md.m1{background:linear-gradient(135deg,#F6D867,#C9A227)}.s1-md.m2{background:linear-gradient(135deg,#E9EAEC,#A8A9AD)}.s1-md.m3{background:linear-gradient(135deg,#E2B07A,#B07A45);color:#fff}
  .s1-ttl{display:inline-block;margin-top:4px;padding:3px 10px;border-radius:999px;background:rgba(78,90,35,.12);color:#3F4A16;font-size:12px;font-weight:700;letter-spacing:.2px}
  .s1-ttl.sm{font-size:11px;padding:2px 8px;margin-top:2px}
  .s1-pmeta{margin-top:8px;color:#55543F;font-size:13px}
  .pc-tag.s1-great{background:#4E5A23;color:#F8F3E6}.pc-tag.s1-good{background:rgba(78,90,35,.12);color:#3F4A16}
  .s1-main{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:999px;background:#4E5A23;color:#F8F3E6!important;font-size:10.5px!important}
  .s1-dseg{margin:-2px 0 12px}
  /* themes */
  .s1-me.th-mint,.s1-sheet.th-mint{background:linear-gradient(160deg,rgba(214,240,224,.85),rgba(255,253,245,.62))}
  .s1-me.th-forest,.s1-sheet.th-forest{background:linear-gradient(160deg,rgba(47,90,60,.22),rgba(255,253,245,.6))}
  .s1-me.th-gold,.s1-sheet.th-gold{background:linear-gradient(160deg,rgba(246,216,103,.38),rgba(255,253,245,.62))}
  .s1-me.th-aurora,.s1-sheet.th-aurora{background:linear-gradient(160deg,rgba(160,110,255,.20),rgba(60,200,180,.18) 55%,rgba(255,253,245,.62))}
  .s1-stage{display:flex;align-items:center;gap:14px}
  .s1-wk{flex:none;text-align:center;padding:8px 12px;border-radius:14px;background:rgba(255,255,250,.7)}.s1-wk b{display:block;font-size:20px;line-height:1}.s1-wk span{font-size:11px;color:#6B6A55}
  .s1-mebtn{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}.s1-mebtn .btn{display:inline-flex;align-items:center;gap:6px}
  /* challenge card + proof form */
  .s1-days{display:flex;justify-content:space-between;gap:10px;margin-top:10px;font-size:12px;color:#55543F}
  .s1-chk{flex:none;padding:4px 10px;border-radius:999px;background:#A8642A;color:#fff;font-size:11.5px;font-weight:700}
  .btn.s1-done{background:rgba(78,90,35,.12);color:#3F4A16;display:inline-flex;align-items:center;gap:6px}
  .quick .btn{display:inline-flex;align-items:center;gap:6px}
  .s1-rule{margin-top:12px;padding:10px 12px;border-radius:14px;background:rgba(78,90,35,.08);color:#3F4A16;font-size:12.5px;line-height:1.5}
  .s1-form{margin-top:14px;padding:14px;border-radius:18px;background:rgba(255,255,250,.62);border:1px solid rgba(255,255,255,.8)}
  .s1-lbl{font-weight:700;font-size:13.5px;margin-bottom:8px}
  .s1-form textarea{width:100%;resize:vertical;min-height:58px}
  .s1-cnt{text-align:right;font-size:11.5px;color:#A8642A;margin-top:2px}.s1-cnt.ok{color:#3F8A4A}
  .s1-ph{display:flex;align-items:center;gap:10px;margin-top:8px}.s1-ph img,.s1-ph img.mph{width:64px!important;height:64px!important;max-width:64px!important;margin:0!important;border-radius:12px;object-fit:cover;display:block}.s1-ph .btn{display:inline-flex;align-items:center;gap:6px}
  .s1-today{display:flex;gap:12px;align-items:flex-start;margin-top:14px;padding:14px;border-radius:18px;background:rgba(63,138,74,.10);color:#2B2E1A}.s1-today>svg{flex:none;color:#3F8A4A;margin-top:2px}
  .s1-v{display:inline-block;margin-left:4px;padding:1px 7px;border-radius:999px;font-size:10.5px;font-weight:700;vertical-align:middle}
  .s1-v.ok{background:rgba(63,138,74,.14);color:#2E6B37}.s1-v.no{background:rgba(180,68,47,.14);color:#9A3622}.s1-v.wt{background:rgba(168,100,42,.12);color:#8A5221}
  .s1-vl{display:flex;gap:12px;align-items:flex-start;padding:12px;border-radius:16px;background:rgba(255,255,250,.7);margin-bottom:8px}
  .s1-vl img,.s1-vl img.mph,.s1-noph{flex:none;width:76px!important;height:76px!important;max-width:76px!important;margin:0!important;border-radius:12px;object-fit:cover;display:block}.s1-noph{display:grid;place-items:center;background:rgba(43,46,26,.06);color:#8A8870;font-size:11px;text-align:center}
  .s1-vb{display:flex;gap:8px;margin-top:8px;flex-wrap:wrap}
  .s1-h{align-items:center}img.s1-thumb,img.mph.s1-thumb{width:34px!important;height:34px!important;max-width:34px!important;margin:0!important;border-radius:8px;object-fit:cover;flex:none;cursor:zoom-in;display:block}img.s1-thumb.lg,img.mph.s1-thumb.lg{width:120px!important;height:120px!important;max-width:120px!important;border-radius:12px;margin:6px 0!important}
  .s1-ph img.mph,.s1-scp img.mph{max-width:none!important;margin:0!important;display:block}
  /* solo */
  .s1-emo{font-size:24px;line-height:1;flex:none}.s1-emo.lg{font-size:32px}
  .s1-mini{margin-top:8px;height:54px}
  .s1-chartbox{margin-top:14px;padding:10px 6px 4px;border-radius:18px;background:rgba(255,255,250,.62)}
  .s1-chart{display:block}
  .s1-tr{flex:none;display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:700;color:#6B6A55}
  .s1-tr.up{color:#3F8A4A}.s1-tr.dn{color:#B4442F}.s1-tr svg{width:15px;height:15px}
  .s1-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:10px}
  .s1-stats div{padding:10px 8px;border-radius:14px;background:rgba(255,255,250,.62);text-align:center}.s1-stats span{display:block;font-size:11px;color:#6B6A55}.s1-stats b{font-size:16px}
  /* league */
  .s1-cd{text-align:right}.s1-cd span{display:block;font-size:12px;color:#6B6A55}.s1-cd .m-cd{font-size:18px}
  .s1-pod{display:grid;grid-template-columns:1fr 1.12fr 1fr;align-items:end;gap:10px;margin:22px 0 8px;padding-top:26px}
  .s1-pc{position:relative;display:flex;flex-direction:column;align-items:center;cursor:pointer}
  .s1-pc .s1-pav{margin-bottom:8px}.s1-pc .av.lg{width:66px;height:66px;font-size:26px}.s1-pc.p1 .av.lg{width:80px;height:80px;font-size:32px}
  .s1-crown{position:absolute;top:-26px;color:#C9A227}.s1-crown svg{width:30px;height:30px;fill:#F6D867}
  .s1-pxp{font-weight:800;font-size:15px;margin-bottom:8px;font-variant-numeric:tabular-nums}
  .s1-bar{width:100%;border-radius:18px 18px 6px 6px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:14px 6px 12px;color:#2B2E1A}
  .s1-bar b{font-size:44px;line-height:1;font-weight:900;letter-spacing:-2px;opacity:.8}.s1-bar span{font-weight:700;font-size:13px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .s1-pc.p1 .s1-bar{height:170px;background:linear-gradient(180deg,#F6D867,#E4B83A)}
  .s1-pc.p2 .s1-bar{height:130px;background:linear-gradient(180deg,#ECEDEF,#BDBEC2)}
  .s1-pc.p3 .s1-bar{height:108px;background:linear-gradient(180deg,#EDB98A,#C98A52)}
  .s1-pc.empty{opacity:.4}.s1-ghost{background:rgba(43,46,26,.1)!important}
  .s1-pc.me .s1-bar{outline:3px solid #4E5A23;outline-offset:2px}
  .s1-list{display:flex;flex-direction:column;gap:8px;margin-top:10px}
  .s1-lr{display:flex;align-items:center;gap:12px;padding:10px 14px;border-radius:16px;background:rgba(255,255,250,.7);border:1px solid rgba(255,255,255,.8);cursor:pointer}
  .s1-lr.me{background:rgba(78,90,35,.12);border-color:rgba(78,90,35,.25)}
  .s1-lr .rk{width:22px;text-align:center;font-weight:800;color:#6B6A55;font-variant-numeric:tabular-nums}
  .s1-lr b{font-size:14.5px}.s1-xp{flex:none;font-variant-numeric:tabular-nums;color:#3F4A16}
  .s1-mine{position:sticky;bottom:calc(var(--nav-h,68px) + var(--safe-b,0px) + 10px);z-index:5;display:flex;align-items:center;gap:12px;margin-top:14px;padding:12px 16px;border-radius:20px;background:#4E5A23;color:#F8F3E6;box-shadow:0 10px 30px rgba(43,46,26,.3)}
  .s1-mine .small{color:rgba(248,243,230,.85)}.s1-mx{flex:none;text-align:right}.s1-mx b{display:block;font-size:22px;line-height:1}.s1-mx span{font-size:11px;opacity:.8}
  /* style sheet */
  .s1-auras{display:grid;grid-template-columns:repeat(6,1fr);gap:8px}.s1-ar{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:10.5px;color:#55543F;padding-top:4px}.s1-ar.lock{opacity:.4}
  .s1-tls{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px}
  .s1-tl{display:flex;flex-direction:column;align-items:flex-start;gap:2px;padding:10px 12px;border-radius:14px;background:rgba(255,255,250,.7);border:1.5px solid rgba(255,255,255,.9)!important;text-align:left}
  .s1-tl b{font-size:13.5px}.s1-tl span{font-size:11.5px;color:#6B6A55}.s1-tl.on{border-color:#4E5A23!important;background:rgba(78,90,35,.1)}.s1-tl.lock{opacity:.45}
  .s1-ths{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}
  .s1-th{display:flex;flex-direction:column;align-items:center;gap:4px;padding:10px 6px;border-radius:14px;border:1.5px solid rgba(255,255,255,.9)!important;background:rgba(255,255,250,.7)}
  .s1-th i{width:44px;height:28px;border-radius:9px;background:#EFE6CF}.s1-th.th-mint i{background:linear-gradient(135deg,#D6F0E0,#FFFDF5)}.s1-th.th-forest i{background:linear-gradient(135deg,#7FA58A,#FFFDF5)}
  .s1-th.th-gold i{background:linear-gradient(135deg,#F6D867,#FFFDF5)}.s1-th.th-aurora i{background:linear-gradient(135deg,#C4A6FF,#7FE0D3)}
  .s1-th b{font-size:12.5px}.s1-th span{font-size:10.5px;color:#6B6A55;text-align:center}.s1-th.on{border-color:#4E5A23!important}.s1-th.lock{opacity:.45}
  .s1-show{display:grid;gap:8px;min-width:0}.s1-sc{padding:12px;border-radius:16px;background:rgba(255,255,250,.7);min-width:0;overflow:hidden}.s1-sc.ok{box-shadow:inset 0 0 0 1.5px rgba(63,138,74,.35)}
  .s1-sct{display:flex;gap:8px;align-items:center}.s1-sct b{font-size:14px}
  .s1-scp{display:flex;gap:6px;margin-top:8px}.s1-scp img,.s1-scp img.mph{width:64px!important;height:64px!important;max-width:64px!important;margin:0!important;border-radius:10px;object-fit:cover;cursor:zoom-in;display:block}
  .s1-chcard .ri{background:#4E5A23;color:#F8F3E6;font-size:20px}
  .s1-lgcard .ri{background:linear-gradient(135deg,#F6D867,#C9A227);color:#2B2E1A}
  .stgs.s1-stgs{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
  .s1-stgs .stg{display:flex;align-items:center;gap:6px;min-width:0}
  img.mph.s1-thumb,.s1-scp img.mph,.s1-ph img.mph,.s1-vl img.mph,.arow img.mph{min-width:0!important;min-height:0!important}
  @media(prefers-reduced-motion:reduce){.av.s1-au5{animation:none}}
  `;
  document.head.appendChild(css);
  if(typeof canRender==='function'&&ui.stage==='main'&&canRender())render(true);
})();
