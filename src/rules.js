// Simulation is in seconds. Every seat gets an identical challenge from the shared deck.
export const keys = [['A','S','D'], ['J','K','L'], ['←','↓','→']]
export const games = [
  ['Jangan Tidur!', 'Kiri, kanan! Alarm = tengah. Lewati target untuk bonus!', 7, 0, 14, 'Bangun, sudah bel!', 'Ketiduran di kelas'],
  ['Ulangan Dadakan', 'Pilih jawaban yang benar sesuai posisi tombol.', 9, 0, 9, 'Nilai seratus!', 'Belajar lagi, yuk!'],
  ['Kantin Rush', 'Pilih lajur nampan. Tangkap makanan, hindari sampah!', 8, 1, 4, 'Kenyang banget!', 'Kantin keburu tutup'],
  ['Surat Rahasia', 'Hafalkan urutan bangku yang menyala, lalu ulangi!', 7, 0, 12, 'Surat sampai!', 'Salah alamat!'],
  ['Basket Sore', 'Tekan tombol apa saja saat penunjuk masuk zona hijau!', 8, 2, 10, 'Masuk, Bos!', 'Latihan lagi, yuk!'],
  ['Telat Ngampus', 'Pilih jalur kosong sebelum kerucut menyentuh garis!', 7.8, 2, 8, 'Absen aman!', 'Pintu sudah dikunci'],
  ['Kebelet!', 'Tekan tombol di bawah pintu toilet yang kosong!', 5.5, 1, 14, 'Lega banget!', 'Antre lagi, deh!'],
  ['Dosen Menoleh', 'Tahan tombol saat AMAN. Lepas saat AWAS!', 8.5, 0, 3, 'Chat terkirim!', 'HP disita!'],
  ['Sistem Kebut Semalam', 'Ikuti urutan tombol dari kiri sebelum tengah malam!', 7, 3, 9, 'Tugas terkirim!', 'Telat satu menit!'],
  ['Sidang Skripsi', 'Tekan sesuai lajur saat mikrofon masuk zona kuning!', 9.5, 0, 13, 'Sah jadi sarjana!', 'Revisi dulu, ya!']
]
export const names = ['Bima','Tari','Nisa']
export const clamp = (x, a=0,b=1) => Math.max(a, Math.min(b,x))
export const teacher = t => {
  const x = t % 3.05
  return x < 1.62 ? 1 : x < 2.16 ? 2 : 0
}
export const aim = (t, h) => 0.5 - 0.5*Math.cos(t*(h ? 4.45 : 3.45))
export const hitWidth = h => h ? .096 : .125
export const windowSize = h => h ? .135 : .18
export function makeRound(id, hard=false, rng=Math.random) {
  const rand = n => Math.floor(rng()*n)
  const d = {id,hard,span:games[id][2],seq:[],goal:[30,4,5,4,3,5,7,100,16,7][id]}
  if(hard) d.goal = [36,5,7,5,4,7,9,100,21,10][id]
  function letters(n) {
    const s = d.seq
    for(let i=0;i<n;i++) {
      let v = rand(3)
      if (v === s[i-1]) v = (v + 1 + rand(2))%3
      s.push(v)
    }
  }
  switch(id) {
    case 0: {
      let side=0
      for(let i=1;i<=140;i++){if(i%(hard?9:10)===0)d.seq.push(1);else {d.seq.push(side);side=2-side}}
      break
    }
    case 1:
      for(let i=0;i<d.goal;i++) {
        let a = 4+rand(hard?24:11), b=1+rand(hard?12:7)
        const op = (i+1)%3 === 0 ? '×' : (i%2 ? '−':'+')
        if(op==='×') { a=2+rand(hard?8:4); b=2+rand(hard?7:4) }
        if(a<b) [a,b]=[b,a]
        const answer = op==='+' ? a+b : op==='−'?a-b:a*b
        const choices = [answer+1+rand(3),answer>3 ? answer-1-rand(3) : answer+4+rand(2)]
        const correct = rand(3)
        choices.splice(correct,0,answer)
        d.seq.push({question:a+' '+op+' '+b, choices, correct})
      }
      break
    case 2: case 5: {
      const n = hard ? 8 : 6
      const delta = (d.span-1.75)/(n-1)
      let last = 1
      for(let i=0;i<n;i++) {
        const lane = (last + 1 + rand(2))%3
        d.seq.push({at:1.34+delta*i,lane,item:4+rand(3),trash:(lane+1+rand(2))%3})
        last=lane
      }
      break
    }
    case 3:
      letters(d.goal)
      d.beat = hard?.56:.67
      d.read = d.goal*d.beat+.4
      break
    case 4:
      for(let i=0;i<d.goal;i++) d.seq.push(.23+rand(55)*.01)
      break
    case 6: case 8: letters(d.goal); break
    case 9: {
      const n = hard?12:9
      letters(n)
      d.seq = d.seq.map((lane,i)=>({lane, at:1.48 + (hard?.66:.925)*i}))
      break
    }
  }
  return d
}
export function makeSeat(index,hero=index) {
  return {index,hero,score:0,streak:0,stars:0,marks:[],bestCombo:0}
}
export function resetSeat(p) {
  Object.assign(p,{value:0,errors:0,next:0,lane:1,held:0,lock:0,feedback:-5,word:'',
    good:true,clear:false,finish:0,shot:null,attempts:0,caught:false,touched:false,lastTap:-5,award:0,first:false,tie:false})
}
function note(p,t,ok,word,delay=0) {
  if(!ok)p.errors++
  p.feedback=t
  p.good=ok
  p.word=word
  p.lock=t+delay
}
function credit(d,p,t,word,delay=0) {
  p.value++
  note(p,t,true,word,delay)
  check(d,p,t)
}
function check(d,p,t) {
  if(p.value>=d.goal) {
    p.value=d.goal
    p.clear=true
    p.finish=t
    p.held=0
  }
}
export function press(d,p,t,k) {
  if(k<0||k>2||p.clear||t>=d.span||t<0||(p.held & (1<<k)))return
  p.held|=1<<k
  if(t<p.lock)return
  p.lastTap=t
  p.touched=true
  switch(d.id) {
    case 0:
      if(k!==d.seq[p.value])note(p,t,false,'Salah!',.24)
      else {
        p.value++
        note(p,t,true,k===1?'Ring!':'',.064)
        if(p.value===d.goal)p.finish=t
      }
      break
    case 1:
      if(k===d.seq[p.value].correct)credit(d,p,t,'Benar!',.18)
      else note(p,t,false,'Coba lagi!',.48)
      break
    case 2: case 5: p.lane=k; break
    case 3:
      if(t<d.read)return
      if(k===d.seq[p.value])credit(d,p,t,'Sip!',.095)
      else {p.value=0;note(p,t,false,'Dari awal!',.4)}
      break
    case 4: {
      const x=aim(t,d.hard),target=d.seq[p.value],hit=Math.abs(x-target)<=hitWidth(d.hard)
      p.attempts++
      p.shot={time:t,x,target,hit}
      p.lock=t+.69
      break
    }
    case 6: case 8:
      if(k===d.seq[p.value])credit(d,p,t,d.id===6?'Lega!':'',d.id===6?.16:.045)
      else note(p,t,false,d.id===6?'Ada orang!':'Typo!',d.id===6?.4:.23)
      break
    case 7: break
    case 9: {
      const n=d.seq[p.next]
      if(!n)return
      const diff=t-n.at
      if(Math.abs(diff)<=windowSize(d.hard)) {
        p.next++
        if(n.lane===k)credit(d,p,t,Math.abs(diff)<.08?'Pas!':'Sip!',.07)
        else note(p,t,false,'Salah!',.18)
      } else note(p,t,false,'Tunggu!',.15)
      break
    }
  }
}
export function release(p,k) {p.held &= ~(1<<k)}
// Swept crossings make a catch, a miss and a hoop independent of the draw rate.
export function advance(d,p,t,dt) {
  if(p.clear)return
  switch(d.id) {
    case 0:
      // Progress is counted in clean hits. A wrong key costs time.
      break
    case 2: case 5: {
      let wave
      while(!p.clear&&(wave=d.seq[p.next])&&t>=wave.at) {
        p.next++
        if(p.lane===wave.lane) credit(d,p,t,d.id===2?'Nyam!':'Wus!')
        else if(d.id===5)note(p,t,false,'Bruk!')
        else if(p.lane===wave.trash){p.value=Math.max(0,p.value-1);note(p,t,false,'Sampah!')}
        else note(p,t,false,'Lewat!')
      }
      break
    }
    case 4:
      if(p.shot&&!p.shot.scored&&(t-p.shot.time>=.49||t>=d.span)) {
        p.shot.scored=true
        if(p.shot.hit)credit(d,p,t,'Masuk!',.2)
        else note(p,t,false,'Meleset!',.2)
      }
      break
    case 7: {
      const view=teacher(t)
      if(view===1)p.caught=false
      if(p.held&&view===0&&t%3.05>=2.26&&!p.caught) {
        p.caught=true
        p.value=Math.max(0,p.value-23)
        note(p,t,false,'−23%')
      }
      if(p.held&&view===1) {
        p.value+=dt*(d.hard?22.5:25.2)
        check(d,p,t)
      }
      break
    }
    case 9: {
      const n=d.seq[p.next]
      if(n&&t>n.at+windowSize(d.hard)) {
        p.next++
        note(p,t,false,'Lewat!')
      }
      break
    }
  }
}
export function leader(seats,key){
 const best=Math.max(...seats.map(p=>p[key]))
 const tops=seats.filter(p=>p[key]===best)
 return tops.length===1?tops[0].index+1:0
}
export function finishRound(d,seats){
  for(const p of seats)settle(d,p)
  const winner=leader(seats,'award')
  for(const p of seats){p.first=seats.length>1&&p.index+1===winner;p.tie=seats.length>1&&!winner&&p.award===Math.max(...seats.map(q=>q.award))}
  return winner
}
export function deck(rng=Math.random){
  const ids=games.map((_,i)=>i)
  for(let i=ids.length-1;i>0;i--){
    const j=Math.floor(rng()*(i+1))
    ;[ids[i],ids[j]]=[ids[j],ids[i]]
  }
  return ids
}
export function settle(d,p) {
  if(d.id===0&&p.value>=d.goal)p.clear=true
  if(p.clear) {
    p.stars++
    p.streak++
    p.bestCombo=Math.max(p.bestCombo,p.streak)
  } else p.streak=0
  const bonus=p.clear ? 500+Math.round(300*clamp(1-p.finish/d.span))+Math.min(5,p.streak-1)*50 : 0
  p.award=!p.touched?0:Math.max(0,Math.round(clamp(p.value/d.goal)*500)+bonus-40*p.errors)
  if(d.id===0&&p.clear)p.award+=Math.max(0,p.value-d.goal)*20
  p.score+=p.award
  p.marks.push(p.clear)
  p.held=0
}
