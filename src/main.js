import {demo} from './demo.js'
let example,reel=[],lastRoll=-1
const og={init:()=>Promise.resolve(),player:{onChange(){}},audio:{onHostMute(){},muted:false},onPause(){},ready(){}}
import {games,keys,names,clamp,makeRound,makeSeat,resetSeat,press,release,advance,finishRound,leader,deck} from './rules.js'
import {art,preload,stickers} from './assets.js'
import {stage,paint,splash,rollIndex} from './draw.js'
import * as sound from './audio.js'

const $=q=>document.querySelector(q)
const page=$('#stage'), menu=$('#menu'), arena=$('#play'), sheet=$('#sheet'), overlay=$('#overlay')
const limit=$('#time div'), clock=$('#clock'), fps=$('#fps')
const images={
  play:'<path d="M5 3Q5 1 7 2L21 11Q22 12 21 13L7 22Q5 23 5 21Z"/>',
  party:'<circle cx="8" cy="8" r="4"/><circle cx="17" cy="8" r="3.4"/><path d="M.5 21V18a7.5 5.5 0 0 1 15 0v3ZM17 21v-3q0-3-2.3-4.6Q23 12 23.5 18v3Z"/>',
  book:'<path d="M1 4Q7 2 11 5V21Q6 18 1 20ZM13 5Q17 2 23 4V20Q18 18 13 21Z"/>',
  volume:'<path d="M2 8H6L12 3V21L6 16H2Z"/><path d="M15 8Q19 12 15 16M18 4Q26 12 18 20" fill="none" stroke="currentColor" stroke-width="2.5"/>',
  silent:'<path d="M2 8H6L12 3V21L6 16H2Z"/><path d="M15 9L21 15M15 15L21 9" fill="none" stroke="currentColor" stroke-width="3"/>',
  gear:'<path fill-rule="evenodd" d="M9 1H15L16 4L19 4L22 9L20 12L22 15L19 20L16 20L15 23H9L8 20L5 20L2 15L4 12L2 9L5 4L8 4ZM12 7.8A4.2 4.2 0 1 0 12 16.2A4.2 4.2 0 1 0 12 7.8"/>',
  pause:'<rect x="4" y="3" width="6" height="18" rx="1.5"/><rect x="14" y="3" width="6" height="18" rx="1.5"/>',
  back:'<path d="M11 2L1 12L11 22V15H23V9H11Z"/>'
}
const icon=k=>`<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${images[k]}</svg>`
const sticker=(i,type='props',size=180)=>`<canvas data-art="${type}-${i}" data-size="${size}" aria-hidden="true"></canvas>`
const keyRow=i=>`<div class="keys">${keys[i].map(s=>'<kbd>'+s+'</kbd>').join('')}</div>`
const back=`<button data-do="home" class="pop back">${icon('back')} Menu</button>`
const saveKey='campus-chaos-lab'
let cfg={best:0,fastBest:0,muted:false,music:true,calm:matchMedia('(prefers-reduced-motion: reduce)').matches,fps:false,hero:0,unlocked:false,fast:false}
try {
  const raw=JSON.parse(localStorage.getItem(saveKey))
  if(raw)for(const k in cfg)if(typeof raw[k]===typeof cfg[k])cfg[k]=raw[k]
  if(!names[cfg.hero])cfg.hero=0
} catch{}
const store=()=>{try{localStorage.setItem(saveKey,JSON.stringify(cfg))}catch{}}
const digits=n=>String(n).padStart(2,'0')
const num=n=>n.toLocaleString('id-ID')
const text=(el,value)=>{if(el.textContent!==value)el.textContent=value}
let user='',hostMute=true,hostRest=false,active=false,modal='',ready=false
let screen='loading',set=[],players=[],level=0,drill=-1,data,phase,elapsed,t,last,frameId=0
let ui=[],pressed=new Map(),focusBefore
const keyboard=[['KeyA','KeyS','KeyD'],['KeyJ','KeyK','KeyL'],['ArrowLeft','ArrowDown','ArrowRight']]
const platform=og.init()
og.player.onChange(p=>{user=p.handle||''})
og.onPause(p=>{
  hostRest=p
  if(!ready)return
  if(p&&active)pause()
  updateAudio()
})
og.audio.onHostMute(m=>{hostMute=m;updateAudio()})
platform.then(()=>{hostMute=og.audio.muted;updateAudio()})
function updateAudio() {
  sound.configure(cfg.muted||hostMute,hostRest||document.hidden||modal==='pause',cfg.music)
}
function apply() {
  document.body.classList.toggle('calm',cfg.calm)
  fps.hidden=!cfg.fps||!active
  const b=$('[data-do="sound"]')
  b.innerHTML=icon(cfg.muted?'silent':'volume')
  b.setAttribute('aria-pressed',String(!cfg.muted))
  $('#speed').hidden=!cfg.unlocked
  text($('#speed'),cfg.fast?'Kelas Kilat  ✓':'Kelas Biasa')
  text($('#best'),(cfg.fast?'Rekor Kilat  ':'Rekor Solo  ')+num(cfg.fast?cfg.fastBest:cfg.best))
  updateAudio()
}
function scale() {
  page.style.setProperty('--fit',Math.min(document.body.clientWidth/1280,document.body.clientHeight/720))
}
window.addEventListener('resize',scale)
scale()
function clearHeld() {
  pressed.clear()
  for(const p of players)p.held=0
  for(const el of page.querySelectorAll('.key.down'))el.classList.remove('down')
}
function show(name) {
  sound.silenceVoice()
  active=name==='play';screen=name
  clearHeld()
  if(frameId)cancelAnimationFrame(frameId)
  frameId=0
  closeModal(false)
  menu.hidden=name!=='menu';arena.hidden=!active
  sheet.hidden=active||name==='menu'
  sheet.replaceChildren()
  document.activeElement?.blur()
  if(!active)sound.song(false)
  apply()
}
function present(section,html) {
  show(section)
  sheet.innerHTML=back+'<div class="board">'+html+'</div>'
  stickers(sheet)
}
function pop(type,title,html) {
  focusBefore=document.activeElement
  modal=type;overlay.hidden=false
  menu.inert=arena.inert=sheet.inert=true
  overlay.setAttribute('aria-label',title)
  overlay.innerHTML=`<div class="dialog"><h2>${title}</h2>${html}
   <button data-do="close" aria-label="Tutup" class="tool close">×</button></div>`
  stickers(overlay);updateAudio()
}
function closeModal(resume=true){
  const wasPaused=modal==='pause'
  overlay.hidden=true;modal=''
  overlay.replaceChildren()
  menu.inert=arena.inert=sheet.inert=false
  if(resume&&wasPaused) {
    if(phase==='live'&&data.id===9)sound.sync(data.seq[0].at-t,data.seq[1].at-data.seq[0].at)
    last=performance.now()
    frameId=requestAnimationFrame(frame)
  } else if(resume&&focusBefore?.isConnected)focusBefore.focus({preventScroll:true})
  updateAudio()
}
function howTo() {
  pop('help','Cara Main',`<p>Selesaikan 10 tantangan dari kelas pagi sampai sidang skripsi. Ikuti contoh atau tekan Spasi untuk melewatinya. Mulai setelah hitung mundur.</p>
    <div class="row">${[0,1,2].map(i=>'<div>P'+(i+1)+keyRow(i)+'</div>').join('')}</div>
    <p>Pakai tiga tombol sesuai posisi atau ketuk panel warna. Jeda dengan Esc. Tujuh kemenangan solo membuka Kelas Kilat.</p>
    <p>Jangan Tidur! memberi 20 poin per ketukan ekstra. Makin cepat dan tepat, makin banyak poin. Menang berturut-turut memberi bonus kombo. Skor tertinggi menang di mode Mabar.</p>
    <button class="pop primary" data-do="close">Siap!</button>`)
}
function settings() {
  const toggles=[['music','Musik'],['calm','Kurangi gerakan'],['fps','Tampilkan FPS']]
  pop('settings','Pengaturan',`<button data-do="hero" class="toggle"><span>Karakter solo</span><b id="hero">${names[cfg.hero]}</b></button>
  ${toggles.map(([k,desc])=>`<button data-do="${k}" class="toggle ${cfg[k]?'on':''}" aria-pressed="${cfg[k]}">${desc}<b>${cfg[k]?'Aktif':'Mati'}</b></button>`).join('')}
  <button data-do="close" class="pop blue">Selesai</button>`)
}
function selectPlayers(){
  present('party',`<h2>Main Bareng</h2><span class="strip">Satu keyboard • Poin terbanyak juara ronde • Skor tertinggi menang</span>
    <div class="cards">${names.map((n,i)=>`<div class="card"><div class="art">${sticker(i*4,'cast')}</div><h3>P${i+1} • ${n}</h3>${keyRow(i)}</div>`).join('')}</div>
    <div class="row"><button data-do="duo" class="pop primary">2 Pemain</button><button data-do="trio" class="pop yellow">3 Pemain</button></div>`)
}
function practice(){
  present('drill',`<h2>Latihan</h2><div class="strip">Pilih tantangan • ${cfg.fast?'Kelas Kilat':'Kelas Biasa'} • Tanpa pengaruh ke rekor</div>
  <div class="library">${games.map(([name,,,,item],i)=>`<button data-do="practice" data-id="${i}" class="card"><div class="art">${sticker(item)}</div><h3>${name}</h3></button>`).join('')}</div>`)
}
function pause(){
  if(!active||modal)return
  if(frameId)cancelAnimationFrame(frameId)
  frameId=0
  clearHeld()
  pop('pause','Istirahat!',`<p>${games[data.id][0]}<br>${games[data.id][1]}</p>
   <div class="row">${players.map((p,i)=>keyRow(i)).join('')}</div>
   <button class="pop primary resume" data-do="close">Lanjut</button>
   <div class="row"><button data-do="pauseSound" class="pop blue">${cfg.muted?'Nyalakan suara':'Matikan suara'}</button>
   <button class="pop" data-do="leave">Keluar</button></div>`)
}
function end() {
  const single=players.length===1,p=players[0],key=cfg.fast?'fastBest':'best',high=p.score>cfg[key]
  const win=Math.max(...players.map(p=>p.score)),tie=players.filter(p=>p.score===win).length>1
  const promote=single&&drill<0&&!cfg.unlocked&&p.stars>=7
  let title=!single?(tie?'Seri!':'Winner! Player '+leader(players,'score')+'!'):p.stars===10?'Cum Laude!':p.stars>=7?'Lulus!':'Semester Pendek!'
  if(drill>=0)title=games[drill][p.stars?5:6]
  if(single&&drill<0){
    if(high)cfg[key]=p.score
    if(promote)cfg.unlocked=true
    store()




  }
  const note=drill>=0 ? 'Latihan • '+games[drill][0] : !single ? 'Hasil akhir antarpemain' :
    promote?'Kelas Kilat terbuka! Ganti kelas di menu utama.':(high?'Rekor baru!  ':'Rekor solo  ')+num(cfg[key])+' poin'
  present('results',`<h2>${title}</h2><span class="strip">${note}</span><div class="cards">
   ${players.map(q=>{
     const top=q.score===win&&!tie&&!single
     const pass=single?q.stars>=(drill>=0?1:7):q.score===win
     return `<div class="card scorecard"><div class="art">${sticker(q.hero*4+(pass?3:2),'cast')}</div>
     ${top?'<span class="ribbon">JUARA!</span>':''}
     <h3 id="result${q.index}">${single?names[q.hero]:'P'+(q.index+1)+' • '+names[q.hero]}</h3>
     <div class="bigpoints">${num(q.score)}</div><div class="marks">${q.marks.map(m=>m?'<i class="pass">✓</i>':'<i>×</i>').join('')}</div>
     <div class="resulttext">${q.stars}/${set.length} tuntas • Kombo ${q.bestCombo}</div></div>`
   }).join('')}</div>
   <div class="row"><button data-do="again" class="pop primary">${icon('play')} Main lagi</button>
   <button data-do="${drill<0?'drill':'nextDrill'}" class="pop yellow">${drill<0?'Latihan':'Berikutnya'}</button>
   <button data-do="${drill<0?'party':'drill'}" class="pop">${drill<0?'Mabar':'Pilih latihan'}</button></div>`)
  if(single&&user)text($('#result0'),user)
  if(single)sound.fx(high||p.stars?'graduate':'lose')
  else sound.say(leader(players,'score')||4)
}
function start(n,one=-1){
  show('play')
  players=Array.from({length:n},(_,i)=>makeSeat(i,n===1?cfg.hero:i))
  drill=one
  set=one<0 ? deck() : [one]
  level=0
  $('#pads').innerHTML=players.map((p,i)=>`<div class="pad">${keys[i].map((k,j)=>`<button class="key" tabindex="-1" data-p="${i}" data-k="${j}" aria-label="P${i+1} tombol ${k}"><i></i>${k}</button>`).join('')}</div>`).join('')
  $('#hud').innerHTML=players.map((p,i)=>`<div class="badges"><span>${sticker(p.hero*4,'cast',72)}<em></em><strong></strong></span><span class="goal"></span></div>`).join('')
  stickers($('#hud'))
  const group=document.querySelectorAll('.badges')
  ui=players.map((p,i)=>{
    const node=group[i]
    node.querySelector('em').textContent=n===1?(user||names[p.hero]):'P'+(i+1)
    return {score:node.querySelector('strong'),goal:node.lastElementChild,keys:document.querySelectorAll('.key[data-p="'+i+'"]'),lastCue:-1}
  })
  begin()
  resetMetrics()
  last=performance.now()
  frameId=requestAnimationFrame(frame)
}
function begin(){
  const id=set[level]
  data=makeRound(id,cfg.fast)
  clearHeld()
  players.forEach(resetSeat)
  phase=drill<0&&level<9?'roll':'title';elapsed=0;t=0
  reel=set.slice(level).sort((a,b)=>a-b)
  while(reel[14%reel.length]!==id)reel.push(reel.shift())
  lastRoll=-1
  example=demo(id,players)
  $('#skip').hidden=false
  text($('#term'),drill>=0?'LATIHAN':data.id<5?'SEKOLAH':'KAMPUS')
  text($('#round'),drill>=0?(cfg.fast?'KILAT':'BEBAS'):digits(level+1)+' / 10')
  text($('#titleGame'),games[id][0])
  text($('#how'),games[id][1])
  stage(data,players.length,cfg.calm)
  sound.song(false);if(phase==='title')sound.fx('bell')
  for(const u of ui){u.lastCue=-1;u.val=-1;u.scoreNum=-1;u.held=-1;u.hint=-1}
  updateUI()
}
function updateUI(){
  const showing=phase==='demo',brief=showing||phase==='attention'
  text($('#term'),brief?(showing?'CONTOH':'SIAP?'):drill>=0?'LATIHAN':data.id<5?'SEKOLAH':'KAMPUS')
  text($('#round'),brief?'▶':drill>=0?(cfg.fast?'KILAT':'BEBAS'):digits(level+1)+' / 10')
  const left=data.span-t
  text(clock,brief?'DEMO':phase==='outro'?(t>=data.span?'HABIS':'FINIS'):left.toFixed(1)+'s')
  const hot=phase==='live'&&left<2.05
  if(clock.classList.contains('urgent')!==hot){
    clock.classList.toggle('urgent',hot);limit.classList.toggle('urgent',hot)
  }
  const progress=phase==='outro'?0:clamp(left/data.span)
  if(limit.f!==progress){limit.style.transform='scaleX('+progress+')';limit.f=progress}
  for(let i=0;i<players.length;i++) {
    const p=showing?example.seats[i]:players[i],u=ui[i],v=Math.floor(p.value)
    if(v!==u.val){
      u.val=v;text(u.goal,brief?'LIHAT':data.id===0&&v>=data.goal?'+'+(v-data.goal)*20:data.goal===100?v+'%':v+' / '+data.goal)
    }
    if(p.score!==u.scoreNum){u.scoreNum=p.score;text(u.score,brief?'DEMO':'★ '+num(p.score))}
    if(p.feedback!==u.lastCue){
      u.lastCue=p.feedback
      if(!brief&&p.feedback>=0) sound.fx(!p.word?'tap':p.good?'ok':'miss',i*2)
    }
    const hint=(showing||phase==='live')&&!p.clear&&!(showing&&p.held)?(data.id===0?(showing?example.d:data).seq[p.value]:(data.id===2||data.id===5)?p.lane:-1):-1
    if(p.held!==u.held||hint!==u.hint) {
      u.held=p.held;u.hint=hint
      for(let k=0;k<3;k++) {
        u.keys[k].classList.toggle('down',!!(p.held&(1<<k)))
        u.keys[k].classList.toggle('hint',k===hint)
      }
    }
  }
}
function countdown(){
  if(!['roll','title','attention','demo'].includes(phase))return
  sound.silenceVoice()
  phase='intro';elapsed=t=0
  $('#skip').hidden=true
  for(const u of ui){u.val=u.scoreNum=u.lastCue=-1}
  clearHeld()
  sound.song(true,cfg.fast||level>=5);sound.fx('tick')
}
function step(dt){
  const prior=elapsed
  elapsed+=dt
  if(phase==='roll'){
    if(elapsed>=1.88){phase='title';elapsed=0;sound.fx('bell')}
  } else if(phase==='title'){
    if(elapsed>=1.14){phase='attention';elapsed=0;sound.say(0)}
  } else if(phase==='attention'){
    if(elapsed>=1.02){phase='demo';elapsed=0;for(const u of ui)u.val=u.scoreNum=-1;sound.fx('start')}
  } else if(phase==='demo'){
    example.tick(elapsed,k=>sound.fx('tap',k))
    if(elapsed>=example.duration)countdown()
  } else if(phase==='intro'){
    if(Math.floor(prior/.65)!==Math.floor(elapsed/.65)&&elapsed<1.95)sound.fx('tick',4)
    if(elapsed>=1.95){
      phase='live';elapsed=0;t=0;sound.fx('go')
      if(data.id===9)sound.sync(data.seq[0].at,data.seq[1].at-data.seq[0].at)
    }
  } else if(phase==='live') {
    const stop=Math.min(data.span,t+dt)
    while(t<stop) {
      const dtSmall=Math.min(1/90,stop-t)
      t+=dtSmall
      for(let i=0;i<players.length;i++)advance(data,players[i],t,dtSmall)
    }
    if(data.id===3){
      const a=Math.floor((t-.2)/data.beat)
      if(a>=0&&a<data.goal&&Math.floor((prior-.2)/data.beat)!==a)sound.fx('tick',data.seq[a]*4)
      if(prior<data.read&&t>=data.read)sound.fx('go')
    }
    if(t>=data.span||players.every(p=>p.clear)) {
      const winner=finishRound(data,players)
      phase='outro';elapsed=0;clearHeld()
      sound.song(false)
      const expired=t>=data.span
      if(expired)sound.whistle()
      if(players.length>1)sound.say(winner||4,expired?.62:.11)
      else if(!expired)sound.fx('win')
    }
  } else if(elapsed>=(players.length>1?2.98:1.53)){
    if(++level===set.length)end()
    else begin()
  }
}
// A bounded sampler, written only after a real draw. Reports work separately from rAF spacing.
const size=10000, intervals=new Float32Array(size), work=new Float32Array(size)
let frames=0,callbacks=0,stamp=0,lastCount=0,lastSample=0,startAt=0
function resetMetrics(){
  frames=callbacks=stamp=lastCount=0;lastSample=startAt=performance.now()
  text(fps,'… FPS')
}
function frame(now){
  callbacks++;frameId=0
  if(!active||modal)return
  const a=performance.now()
  const dt=clamp((now-last)/1000,0,.15);last=now
  step(dt)
  if(!active)return
  const cover=$('#splash')
  const full=['roll','title','attention'].includes(phase)
  if(cover.hidden===full)cover.hidden=!full
  if(full){
    const tick=phase==='roll'?rollIndex(elapsed):phase==='title'?-2:-3
    if(tick!==lastRoll||(!cfg.calm&&phase==='title'&&elapsed<.18)){
      if(tick>=0&&tick!==lastRoll)sound.fx('tap',tick%3)
      if(tick!==lastRoll||phase!=='roll')splash(cover,data.id,phase,elapsed,drill<0?level+1:0,reel,cfg.calm)
      lastRoll=tick
    }
  }else{
  updateUI()
  if(phase==='demo')paint(example.d,example.seats,phase,elapsed,elapsed)
  else paint(data,players,phase,t,elapsed)
  }
  const done=performance.now()
  if(stamp&&now>stamp) {
    intervals[frames%size]=now-stamp
    work[frames%size]=done-a
    frames++
  }
  stamp=now
  if(cfg.fps&&now-lastSample>=660) {
    const f=Math.round((frames-lastCount)*1000/(now-lastSample))
    text(fps,f+' FPS')
    fps.classList.toggle('low',f<59)
    lastCount=frames;lastSample=now
  }
  frameId=requestAnimationFrame(frame)
}
function state() {
  return {screen,modal,active,phase,round:data?.id,elapsed,t,drill,frames,callbacks,ms:performance.now()-startAt,
   quiet:cfg.calm,fast:cfg.fast,muted:cfg.muted,hostMute,hostRest,buffer:'1280x480 + static',renderer:'Canvas 2D',pacing:'rAF',
   seats:players.map(p=>({held:p.held,lane:p.lane,progress:p.value,clear:p.clear,score:p.score,award:p.award,first:p.first,marks:p.marks.slice(),errors:p.errors})),
   best:cfg.best}
}
function samples(start=0) {
  const a=[],b=[]
  for(let j=Math.max(start,frames-size);j<frames;j++){a.push(intervals[j%size]);b.push(work[j%size])}
  return {state:state(),intervals:a,work:b}
}
Object.defineProperty(window,'campus',{value:Object.freeze({state,samples})})
function trigger(el) {
  const k=el.dataset.do
  if(!ready||!k||el.disabled)return
  sound.wake()
  if(k!=='close')sound.fx('tap',1)
  switch(k){
    case 'skip':countdown();break
    case 'home':show('menu');break
    case 'solo':start(1);break
    case 'party':selectPlayers();break
    case 'duo':start(2);break
    case 'trio':start(3);break
    case 'drill':practice();break
    case 'practice':start(1,Number(el.dataset.id));break
    case 'nextDrill':start(1,(drill+1)%games.length);break
    case 'again':start(players.length,drill);break
    case 'help':howTo();break
    case 'settings':settings();break
    case 'pause':pause();break
    case 'leave':if(drill>=0)practice();else show('menu');break
    case 'close':
      if(!hostRest||modal!=='pause'){stamp=0;lastCount=frames;lastSample=performance.now();closeModal();sound.fx('go')}
      break
    case 'sound':case 'pauseSound':
      cfg.muted=!cfg.muted;apply();store()
      if(k==='pauseSound')text(el,cfg.muted?'Nyalakan suara':'Matikan suara')
      break
    case 'hero':cfg.hero=(cfg.hero+1)%3;text($('#hero'),names[cfg.hero]);store();break
    case 'speed':if(cfg.unlocked){cfg.fast=!cfg.fast;store();apply()}break
    case 'music':case 'calm':case 'fps':
      cfg[k]=!cfg[k];el.classList.toggle('on',cfg[k]);el.setAttribute('aria-pressed',String(cfg[k]))
      text(el.lastElementChild,cfg[k]?'Aktif':'Mati');store();apply();break
  }
}
page.addEventListener('click',e=>{
  const el=e.target.closest('button[data-do]')
  if(el)trigger(el)
})
function padDown(i,k,key){
  if(!active||modal||phase!=='live'||players[i]?.clear)return
  const p=players[i]
  if(!p||pressed.has(key))return
  pressed.set(key,[i,k])
  const prior=p.feedback
  press(data,p,t,k)
  if(prior===p.feedback)sound.fx('tap',k)
}
function padUp(source) {
  const entry=pressed.get(source)
  if(!entry)return
  pressed.delete(source)
  for(const held of pressed.values())if(entry[0]===held[0]&&entry[1]===held[1])return
  release(players[entry[0]],entry[1])
}
$('#pads').addEventListener('pointerdown',e=>{
  const el=e.target.closest('.key')
  if(!el||e.button!==0)return
  e.preventDefault()
  el.setPointerCapture(e.pointerId)
  padDown(+el.dataset.p,+el.dataset.k,e.pointerId)
})
for(const type of ['pointerup','pointercancel','lostpointercapture'])window.addEventListener(type,e=>padUp(e.pointerId),true)
window.addEventListener('pointermove',e=>{if(e.buttons===0&&e.pointerType==='mouse')padUp(e.pointerId)},true)
page.addEventListener('contextmenu',e=>e.preventDefault())
function menuKeys(e){
  const parent=modal?overlay:screen==='menu'?menu:sheet
  const all=Array.from(parent.querySelectorAll('button')).filter(v=>!v.disabled&&!v.hidden)
  if(!all.length)return
  const current=all.indexOf(document.activeElement)
  if(['Space','Enter','NumpadEnter'].includes(e.code)) {
    e.preventDefault()
    if(e.repeat)return
    const target=all[current]||parent.querySelector(modal?'[data-do="close"]':screen==='results'?'[data-do="again"]':screen==='party'?'[data-do="duo"]':screen==='drill'?'[data-do="practice"]':'[data-do="solo"]')
    if(target)trigger(target)
  } else if(e.code==='Tab'||e.code.startsWith('Arrow')) {
    e.preventDefault()
    const steps=screen==='drill'&&e.code==='ArrowDown'?5:screen==='drill'&&e.code==='ArrowUp'?-5:
      e.shiftKey||e.code==='ArrowLeft'||e.code==='ArrowUp'?-1:1
    const next=current<0?0:(current+steps+all.length)%all.length
    all[next].focus({preventScroll:true})
  }
}
window.addEventListener('keydown',e=>{
  if(!ready||e.ctrlKey||e.altKey||e.metaKey)return
  if(e.code==='Escape'||e.code==='KeyP'&&active) {
    e.preventDefault()
    if(!e.repeat){
      if(modal)trigger(overlay.querySelector('[data-do="close"]'))
      else if(active)pause()
      else if(screen!=='menu')show('menu')
    }
    return
  }
  if(!active||modal){menuKeys(e);return}
  if(e.code==='Space'&&!e.repeat)countdown()
  if(e.code==='Tab'||e.code==='Space'||e.code.startsWith('Arrow'))e.preventDefault()
  if(e.repeat)return
  for(let i=0;i<players.length;i++){
    const k=keyboard[i].indexOf(e.code)
    if(k>=0){e.preventDefault();padDown(i,k,e.code);return}
  }
})
window.addEventListener('keyup',e=>padUp(e.code),true)
window.addEventListener('blur',()=>{if(active)pause();clearHeld()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&active)pause();updateAudio()})
async function boot(){
  await preload()
  for(const node of menu.parentNode.querySelectorAll('[data-icon]'))node.innerHTML=icon(node.dataset.icon)
  art.title.alt='Campus Chaos';art.title.id='title'
  $('#title').replaceWith(art.title)
  stickers(menu)
  $('#loading').hidden=true
  ready=true;show('menu')
  requestAnimationFrame(()=>platform.then(()=>og.ready()))
}
boot().catch(e=>{text($('#loading'),'Aset belum terbaca. Muat ulang game.');console.error(e)})
