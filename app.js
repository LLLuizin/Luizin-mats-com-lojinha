const TIME_LIMIT=30;
const COINS_BY_LEVEL={1:100,2:200,3:350,4:500,5:750,6:1000,7:1300,8:1650,9:2100,10:2500};
const PETS=[
  {id:'robson',name:'ROBSON',animal:'🦝',rarity:'COMUM',price:40000,eliminate:1,cooldown:180,color:'silver',desc:'Elimina 1 alternativa errada.'},
  {id:'zuki',name:'ZUKI',animal:'🦊',rarity:'INCOMUM',price:90000,eliminate:2,cooldown:120,color:'green',desc:'Elimina 2 alternativas erradas.'},
  {id:'pico',name:'PICO',animal:'🐧',rarity:'RARO',price:180000,eliminate:3,cooldown:90,color:'blue',desc:'Elimina 3 alternativas erradas.'},
  {id:'bambu',name:'BAMBU',animal:'🐼',rarity:'ÉPICO',price:450000,eliminate:2,cooldown:60,color:'purple',desc:'Elimina 2 alternativas erradas.'},
  {id:'amy',name:'AMY',animal:'🐉',rarity:'LENDÁRIO',price:1000000,eliminate:3,cooldown:30,color:'gold',desc:'Elimina todas as alternativas erradas.'}
];
const XP_PER_CORRECT=100;
const supaConfigured=!SUPABASE_URL.includes("SEU-PROJETO")&&!SUPABASE_ANON_KEY.includes("SUA_CHAVE");
const sb=supaConfigured?window.supabase.createClient(SUPABASE_URL,SUPABASE_ANON_KEY):null;
let user=null;
let profile={best_streak:0,total_correct:0,luizin_coins:0,xp:0,account_level:1};
let ownedPets=[],activePetId=null;
let mode=null,level=1,streak=0,question=null,timer=null,timeLeft=TIME_LIMIT,locked=false;
let petCooldownUntil=0;
const $=id=>document.getElementById(id);
const screens=["auth","menu","shop","game","result"];
function show(id){screens.forEach(x=>$(x).classList.toggle("hidden",x!==id)); if(id==="shop")renderShop();}
function modeName(x){return({addition:"SOMA",subtraction:"SUBTRAÇÃO",multiplication:"MULTIPLICAÇÃO",division:"DIVISÃO",mixed:"MISTO"})[x]}
function rand(a,b){return Math.floor(Math.random()*(b-a+1))+a}
function formatNumber(n){return Number(n||0).toLocaleString('pt-BR')}
function petById(id){return PETS.find(p=>p.id===id)||null}
function getLevelFromXP(xp){let lvl=1,spent=0;while(lvl<99){const need=500+(lvl-1)*250;if(xp-spent<need)break;spent+=need;lvl++;}return {level:lvl,current:Math.max(0,xp-spent),need:500+(lvl-1)*250};}
function renderAccount(){
  const info=getLevelFromXP(Number(profile.xp||0)); profile.account_level=info.level;
  const percent=Math.min(100,info.current/info.need*100);
  [$("coinBalance"),$("shopCoinBalance")].forEach(el=>{if(el)el.textContent=formatNumber(profile.luizin_coins)});
  if($("topLevel"))$("topLevel").textContent=info.level;
  if($("xpText"))$("xpText").textContent=`${formatNumber(info.current)} / ${formatNumber(info.need)} XP`;
  if($("xpFill"))$("xpFill").style.width=`${percent}%`;
  if($("menuLevel"))$("menuLevel").textContent=info.level;
  if($("menuXpText"))$("menuXpText").textContent=`${formatNumber(info.current)} / ${formatNumber(info.need)} XP`;
  if($("menuXpFill"))$("menuXpFill").style.width=`${percent}%`;
  if($("rLevel"))$("rLevel").textContent=info.level;
}
function difficulty(l,op){
  if(op==="multiplication")return {a:Math.min(99,4+l*3),b:Math.min(20,3+Math.floor(l*.8))};
  if(op==="division")return {d:Math.min(20,3+Math.floor(l*.7)),q:Math.min(99,5+l*3)};
  return {n:Math.min(999,12+l*12)};
}
function makeQuestion(){
  let op=mode==="mixed"?["addition","subtraction","multiplication","division"][rand(0,3)]:mode;
  let a,b,ans,text,d=difficulty(level,op);
  if(op==="addition"){a=rand(Math.max(2,Math.floor(d.n*.2)),d.n);b=rand(Math.max(2,Math.floor(d.n*.2)),d.n);ans=a+b;text=`${a} + ${b}`;}
  if(op==="subtraction"){a=rand(Math.max(8,Math.floor(d.n*.4)),d.n);b=rand(2,Math.max(2,a-1));ans=a-b;text=`${a} − ${b}`;}
  if(op==="multiplication"){a=rand(2,d.a);b=rand(2,d.b);ans=a*b;text=`${a} × ${b}`;}
  if(op==="division"){b=rand(2,d.d);let q=rand(2,d.q);a=b*q;ans=q;text=`${a} ÷ ${b}`;}
  return {text,ans,options:makeOptions(ans)};
}
function makeOptions(correct){
  const s=new Set([correct]);const spread=Math.max(3,Math.floor(Math.abs(correct)*.18)+5);let tries=0;
  while(s.size<4&&tries++<100){let fake=correct+rand(-spread,spread);if(fake>=0&&fake!==correct)s.add(fake)}
  let n=1;while(s.size<4){if(!s.has(correct+n))s.add(correct+n);n++}
  return [...s].sort(()=>Math.random()-.5);
}
function renderQuestion(){
  locked=false;question=makeQuestion();$("questionText").textContent=`${question.text} = ?`;$("levelText").textContent=level;$("streakText").textContent=streak;$("recordText").textContent=profile.best_streak;
  $("feedback").textContent="";$("feedback").className="";$("options").innerHTML="";
  question.options.forEach(v=>{const b=document.createElement("button");b.className="option";b.textContent=v;b.onclick=()=>answer(v,b,false);$("options").appendChild(b)});
  updatePetButton();startTimer();
}
function startTimer(){clearInterval(timer);timeLeft=TIME_LIMIT;updateTimer();timer=setInterval(()=>{timeLeft=Math.max(0,timeLeft-.1);updateTimer();if(timeLeft<=0){clearInterval(timer);answer(null,null,true)}},100)}
function updateTimer(){$("seconds").textContent=Math.ceil(timeLeft);$("bar").style.width=`${timeLeft/TIME_LIMIT*100}%`}
function updatePetButton(){
  const pet=petById(activePetId);if(!pet){$("gamePetInfo").textContent="🐾 Nenhum pet equipado";$("petPower").disabled=true;$("petCooldown").textContent="";return}
  $("gamePetInfo").innerHTML=`${pet.animal} <b>${pet.name}</b> · ${pet.desc}`;
  const remaining=Math.max(0,Math.ceil((petCooldownUntil-Date.now())/1000));
  $("petPower").disabled=remaining>0||locked;
  $("petCooldown").textContent=remaining>0?`(${remaining}s)`:"";
}
async function usePet(){
  const pet=petById(activePetId);if(!pet||locked||Date.now()<petCooldownUntil)return;
  const wrong=[...document.querySelectorAll('.option')].filter(b=>Number(b.textContent)!==question.ans&&!b.disabled);
  if(!wrong.length)return;
  const count=pet.id==='amy'?wrong.length:Math.min(pet.eliminate,wrong.length);
  wrong.sort(()=>Math.random()-.5).slice(0,count).forEach(b=>{b.disabled=true;b.classList.add('eliminated');});
  petCooldownUntil=Date.now()+pet.cooldown*1000;updatePetButton();
  $("feedback").textContent=`${pet.name} eliminou ${count} alternativa${count>1?'s':''}!`;$("feedback").className="good";
}
async function answer(value,clicked,timeout){
  if(locked)return;locked=true;clearInterval(timer);const correct=!timeout&&value===question.ans;
  document.querySelectorAll('.option').forEach(b=>b.disabled=true);if(clicked)clicked.classList.add(correct?'correct':'wrong');
  if(!correct){
    const right=[...document.querySelectorAll('.option')].find(b=>Number(b.textContent)===question.ans);if(right)right.classList.add('correct');
    $("feedback").textContent=timeout?'Tempo esgotado!':`Era ${question.ans}.`;$("feedback").className='bad';
    const lostStreak=streak,lostLevel=level;streak=0;level=1;
    await saveProgress();
    const earned=calculateGameCoins(lostStreak);
    await awardCoins(lostStreak);
    setTimeout(()=>{ $("rStreak").textContent=lostStreak;$("rRecord").textContent=profile.best_streak;$("rCoins").textContent=formatNumber(earned);$("resultTitle").textContent=lostStreak>0?'Boa sequência!':'Tente novamente!';$("resultText").textContent=`Você chegou ao nível ${lostLevel} e conquistou sua recompensa.`;renderAccount();show('result');},700);
    return;
  }
  streak++;level++;if(streak>profile.best_streak)profile.best_streak=streak;profile.total_correct=Number(profile.total_correct||0)+1;profile.xp=Number(profile.xp||0)+XP_PER_CORRECT;
  await saveProgress();$("feedback").textContent='ACERTOU! Próxima conta ↑';$("feedback").className='good';renderAccount();setTimeout(renderQuestion,280);
}
function calculateGameCoins(count){let total=0;for(let i=0;i<count;i++)total+=COINS_BY_LEVEL[Math.min(10,i+1)]||2500;return total;}
async function saveProgress(){
  if(!sb||!user)return false;const {data:{session}}=await sb.auth.getSession();if(!session?.user)return false;user=session.user;
  const payload={id:user.id,email:user.email||'',best_streak:Number(profile.best_streak||0),total_correct:Number(profile.total_correct||0),current_level:1,xp:Number(profile.xp||0),updated_at:new Date().toISOString()};
  const {data,error}=await sb.from('profiles').upsert(payload,{onConflict:'id'}).select().single();if(error){console.error('ERRO AO SALVAR PROGRESSO:',error);return false}
  profile.best_streak=Number(data.best_streak||0);profile.total_correct=Number(data.total_correct||0);profile.xp=Number(data.xp||0);renderAccount();$("recordText").textContent=profile.best_streak;$("menuRecord").textContent=profile.best_streak;return true;
}
async function awardCoins(correctCount){
  if(!sb||!user||correctCount<=0)return false;
  const {data,error}=await sb.rpc('finish_game',{p_correct_count:Math.floor(correctCount)});
  if(error){console.error('ERRO AO SALVAR LUIZIN COINS:',error);return false}
  if(data){profile.luizin_coins=Number(data.luizin_coins||profile.luizin_coins)}
  renderAccount();return true;
}
async function loadProfile(){
  if(!sb||!user)return;
  const {data,error}=await sb.from('profiles').select('id,email,best_streak,total_correct,luizin_coins,xp').eq('id',user.id).maybeSingle();
  if(error){console.error('ERRO AO CARREGAR PERFIL:',error);return}
  if(data){profile={best_streak:Number(data.best_streak||0),total_correct:Number(data.total_correct||0),luizin_coins:Number(data.luizin_coins||0),xp:Number(data.xp||0),account_level:1};}
  else{
    const {data:created,error:createError}=await sb.from('profiles').insert({id:user.id,email:user.email||'',best_streak:0,total_correct:0,current_level:1,luizin_coins:0,xp:0,updated_at:new Date().toISOString()}).select().single();
    if(createError){console.error('ERRO AO CRIAR PERFIL:',createError);return}profile={best_streak:0,total_correct:0,luizin_coins:0,xp:0,account_level:1};
  }
  await loadPets();renderAccount();$("menuRecord").textContent=profile.best_streak;
}
async function loadPets(){
  if(!sb||!user)return;const {data,error}=await sb.from('user_pets').select('pet_id,active').eq('user_id',user.id);if(error){console.error('ERRO AO CARREGAR PETS:',error);ownedPets=[];activePetId=null;return}
  ownedPets=(data||[]).map(x=>x.pet_id);const active=(data||[]).find(x=>x.active);activePetId=active?.pet_id||null;
}
async function buyPet(id){
  const pet=petById(id);if(!pet||ownedPets.includes(id))return;
  const {data,error}=await sb.rpc('purchase_pet',{p_pet_id:id});
  if(error){alert(error.message.includes('INSUFFICIENT')?'Você não tem Luizin Coins suficientes.':error.message);return}
  profile.luizin_coins=Number(data?.luizin_coins??profile.luizin_coins-pet.price);ownedPets.push(id);activePetId=id;renderAccount();await loadPets();renderShop();
}
async function activatePet(id){
  if(!ownedPets.includes(id))return;const {error}=await sb.rpc('activate_pet',{p_pet_id:id});if(error){alert(error.message);return}activePetId=id;await loadPets();renderShop();}
function renderShop(){
  $("shopCoinBalance").textContent=formatNumber(profile.luizin_coins);$("ownedCount").textContent=ownedPets.length;
  $("shopGrid").innerHTML=PETS.map(p=>{const owned=ownedPets.includes(p.id);const active=activePetId===p.id;return `<article class="petCard ${p.color} ${active?'active':''}"><div class="rarity">${p.rarity}</div><div class="petArt">${p.animal}</div><h3>${p.name}</h3><p>${p.desc}</p><div class="cooldown">◷ COOLDOWN <b>${p.cooldown}s</b></div><div class="petPrice"><span class="coinIcon">LC</span>${formatNumber(p.price)} <small>LC</small></div><button class="buyPet" data-pet="${p.id}" ${owned?'disabled':''}>${active?'ATIVO':owned?'ADQUIRIDO':'COMPRAR'}</button></article>`}).join('');
  $("shopGrid").querySelectorAll('.buyPet').forEach(b=>{b.onclick=()=>buyPet(b.dataset.pet)});
  $("activePetBox").innerHTML=activePetId?`${petById(activePetId).animal} <b>${petById(activePetId).name}</b><button class="activateTiny" data-active="${activePetId}">EQUIPADO</button>`:'🐾 Nenhum pet ativo';
  $("ownedGrid").innerHTML=ownedPets.length?ownedPets.map(id=>{const p=petById(id);return `<button class="ownedPet ${activePetId===id?'selected':''}" data-owned="${id}"><span>${p.animal}</span><b>${p.name}</b><small>${activePetId===id?'ATIVO':'ATIVAR'}</small></button>`}).join(''):'<div class="emptyPets">Você ainda não possui pets. Junte LC e escolha seu primeiro companheiro!</div>';
  $("ownedGrid").querySelectorAll('[data-owned]').forEach(b=>b.onclick=()=>activatePet(b.dataset.owned));
}
function startGame(m){mode=m;level=1;streak=0;petCooldownUntil=0;$("modeText").textContent=modeName(mode);show('game');renderQuestion()}
async function logout(){clearInterval(timer);if(sb)await sb.auth.signOut();user=null;profile={best_streak:0,total_correct:0,luizin_coins:0,xp:0,account_level:1};ownedPets=[];activePetId=null;show('auth');$("logout").classList.add('hidden');$("topStats").classList.add('hidden');$("userEmail").textContent=''}
let authMode='login';document.querySelectorAll('.tab').forEach(t=>t.onclick=()=>{authMode=t.dataset.auth;document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));t.classList.add('active');$("authBtn").textContent=authMode==='login'?'ENTRAR':'CRIAR CONTA';$("authMsg").textContent=''});
$("authForm").onsubmit=async e=>{e.preventDefault();if(!sb){$("authMsg").textContent='Configure o config.js com a URL e chave do Supabase.';return}const email=$("email").value.trim(),password=$("password").value;$("authBtn").disabled=true;const r=authMode==='login'?await sb.auth.signInWithPassword({email,password}):await sb.auth.signUp({email,password});$("authBtn").disabled=false;if(r.error){$("authMsg").textContent=r.error.message;return}if(authMode==='signup'&&!r.data.session){$("authMsg").textContent='Conta criada! Confirme seu e-mail antes de entrar.';return}user=r.data.user;await afterLogin()};
async function afterLogin(){await loadProfile();$("userEmail").textContent=user.email;$("logout").classList.remove('hidden');$("topStats").classList.remove('hidden');show('menu')}
document.querySelectorAll('.mode').forEach(b=>b.onclick=()=>startGame(b.dataset.mode));$("logout").onclick=logout;$("back").onclick=()=>{clearInterval(timer);show('menu')};$("again").onclick=()=>startGame(mode);$("resultMenu").onclick=()=>show('menu');$("shopButton").onclick=()=>show('shop');$("shopBack").onclick=()=>show('menu');$("resultShop").onclick=()=>show('shop');$("petPower").onclick=usePet;
async function boot(){if(!sb){show('auth');$("authMsg").textContent='Configure o config.js com a URL e chave pública do Supabase.';return}const {data:{session}}=await sb.auth.getSession();if(session?.user){user=session.user;await afterLogin()}else show('auth')}
setInterval(()=>{if(!$('game').classList.contains('hidden'))updatePetButton()},1000);boot();
