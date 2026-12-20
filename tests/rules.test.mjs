import test from 'node:test'
import assert from 'node:assert/strict'
import {games,makeRound,makeSeat,resetSeat,press,release,advance,settle,aim,teacher,hitWidth} from '../src/rules.js'

function seeded(n){
  let seed=n
  return ()=>{seed=(seed*16807)%2147483647;return seed/2147483647}
}
function run(d,p,hz,bot) {
  resetSeat(p)
  const dt=1/hz
  let t=0,previous=-2
  while(t<d.span&&!p.clear) {
    const delta=Math.min(dt,d.span-t)
    t+=delta
    advance(d,p,t,delta)
    if(p.clear||!bot||t<p.lock)continue
    if(d.id===7){
      if(teacher(t)===1)press(d,p,t,0)
      else release(p,0)
      continue
    }
    if(t<.3||t-previous<.135)continue
    let key=-1
    switch(d.id){
      case 0: key=d.seq[p.value];break
      case 1:key=d.seq[p.value].correct;break
      case 2:case 5:if(d.seq[p.next]&&d.seq[p.next].at-t<.5)key=d.seq[p.next].lane;break
      case 3:case 6:case 8:if(!d.read||t>=d.read)key=d.seq[p.value];break
      case 4:if(Math.abs(aim(t,d.hard)-d.seq[p.value])<hitWidth(d.hard)*.92)key=1;break
      case 9:if(d.seq[p.next]&&Math.abs(d.seq[p.next].at-t)<.09)key=d.seq[p.next].lane;break
    }
    if(key>=0){press(d,p,t,key);release(p,key);previous=t}
  }
  settle(d,p)
}
for(const hard of [false,true]) {
  for(const id of games.keys())test(games[id][0]+(hard?' — kilat':''),()=>{
    for(const hz of [24,30,60,90,120,144])for(let n=1;n<=30;n++) {
      const d=makeRound(id,hard,seeded(n*17543))
      const active=makeSeat(0),idle=makeSeat(1)
      run(d,active,hz,true);run(d,idle,hz,false)
      assert(active.clear,'success at '+hz+' Hz, seed '+n)
      assert(!idle.clear,'no free win')
      assert.equal(idle.score,0,'no free points')
      assert(active.score>=1000&&active.score<=1300+(id===0?20*(active.value-d.goal):0))
      assert.equal(active.errors,0)
      if(id===1)for(const q of d.seq)assert.equal(new Set(q.choices).size,3)
    }
  })
}
test('No keyboard auto-repeat, input leakage or post-win points',()=>{
 const p=makeSeat(0),d=makeRound(0)
 resetSeat(p)
 for(let t=0;t<5;t+=.01)press(d,p,t,0)
 assert.equal(p.value,1)
 release(p,0)
 press(d,p,d.span,0)
 assert.equal(p.value,1)
 resetSeat(p)
 assert.equal(p.held,0)
 assert.equal(p.value,0)
})
test('Teacher grace, penalty, recovery and isolation for 3 players',()=>{
 const ps=[makeSeat(0),makeSeat(1),makeSeat(2)],d=makeRound(7)
 ps.forEach(resetSeat)
 for(const p of ps){press(d,p,0,2);advance(d,p,1.5,1.5)}
 release(ps[1],2)
 const full=ps[1].value
 for(const p of ps){advance(d,p,2,.5);assert.equal(p.errors,0);advance(d,p,2.3,.3);advance(d,p,2.6,.3)}
 assert(ps[0].value<full)
 assert.equal(ps[1].value,full)
 assert.equal(ps[2].errors,1)
 advance(d,ps[0],3.4,.3)
 assert.equal(ps[0].caught,false)
})
test('Winning streak and no negative score after errors',()=>{
 const p=makeSeat(0)
 for(let id=0;id<10;id++)run(makeRound(id,false,seeded(id+1)),p,60,true)
 assert(p.score>10000&&p.score<=15500)
 assert.equal(p.streak,10)
 resetSeat(p)
 p.touched=true;p.errors=100
 settle(makeRound(2),p)
 assert.equal(p.award,0)
 assert.equal(p.streak,0)
 assert.equal(p.bestCombo,10)
})
test('Random presses cost time, wrong letter order resets the attempt',()=>{
 const d=makeRound(3),p=makeSeat(0)
 resetSeat(p)
 const click=(k,t)=>{press(d,p,t,k);release(p,k)}
 click(d.seq[0],.5);assert.equal(p.value,0)
 click(d.seq[0],3.2);assert.equal(p.value,1)
 click(d.seq[0],3.3);assert.equal(p.value,0)
 click(d.seq[0],3.4);assert.equal(p.value,0)
 assert.equal(p.errors,1)
})
import {finishRound} from '../src/rules.js'
test('A single button never wins, alternating without the middle key stops at nine',()=>{
 const d=makeRound(0)
 for(const [pattern,expected] of [[[0],1],[[1],0],[[2],0],[[0,2],9]]){
   const p=makeSeat(0);resetSeat(p)
   for(let n=0;n<42;n++){const k=pattern[n%pattern.length];press(d,p,n*.16,k);release(p,k)}
   assert.equal(p.value,expected);assert(!p.clear)
 }
})
test('Equal round scores tie even with an idle third seat',()=>{
 const d=makeRound(0)
 const ps=[0,1,2].map(i=>makeSeat(i))
 ps.forEach(resetSeat)
 for(const p of ps.slice(0,2))d.seq.slice(0,d.goal).forEach((k,i)=>{press(d,p,.2+i*.2,k);release(p,k)})
 finishRound(d,ps)
 assert.deepEqual(ps.map(p=>p.tie),[true,true,false])
 assert.equal(ps[0].award,1000+Math.round(300/7))
 assert.equal(ps[2].score,0)
})
import {demo} from '../src/demo.js'
test('Every example shows successful inputs on every seat without spending real points',()=>{
 for(const id of games.keys()){
   const seats=[0,1,2].map(i=>makeSeat(i));seats.forEach(resetSeat)
   const ex=demo(id,seats)
   let count=0
   ex.tick(ex.duration,()=>count++)
   assert(count>0)
   for(const p of ex.seats){assert.equal(p.errors,0,'demo '+id);assert(p.value>0,'demo '+id)}
   assert(seats.every(p=>!p.score&&!p.value&&!p.held))
 }
})
import {leader,deck} from '../src/rules.js'
test('Shuffle without replacement and different orders',()=>{
 const orders=new Set()
 for(let seed=1;seed<=100;seed++){
 const list=deck(seeded(seed*97));assert.equal(new Set(list).size,10)
 orders.add(list.join())
 }
 assert(orders.size>90)
})
test('P2 can overtake an earlier finisher on score while P1 holds series lead',()=>{
 const ps=[makeSeat(0),makeSeat(1)]
 ps.forEach(resetSeat);ps[0].score=5000
 const d=makeRound(0)
 for(const p of ps)d.seq.slice(0,p.index?40:30).forEach((k,i)=>{press(d,p,.3+i*(p.index?.155:.135),k);release(p,k)})
 assert(ps[0].finish<ps[1].finish)
 assert.equal(finishRound(d,ps),2)
 assert.equal(leader(ps,'score'),1)
})
test('Phone released at warning or at first look incurs no delayed penalty',()=>{
 for(const time of [1.65,2.14,2.19,2.23]){
 const p=makeSeat(0),d=makeRound(7);resetSeat(p)
 press(d,p,.1,0)
 for(let j=11;j<=Math.round(time*100);j++)advance(d,p,j/100,.01)
 release(p,0)
 const n=p.value
 for(let j=Math.round(time*100)+1;j<=304;j++)advance(d,p,j/100,.01)
 assert.equal(p.value,n);assert.equal(p.errors,0)
 }
})
