// The demonstration gets its own deck, actors and clock.
import {makeRound,makeSeat,resetSeat,advance,press,release} from './rules.js'
export function demo(id,players){
  let seed=888+id
  const d=makeRound(id,false,()=>((seed=seed*16807%2147483647)/2147483647))
  const seats=players.map(p=>makeSeat(p.index,p.hero))
  seats.forEach(resetSeat)
  const cues=[]
  const tap=(at,k,len=.24)=>cues.push({at,k,len})
  let duration=3.55
  switch(id){
    case 0:
      for(const p of seats)p.value=6
      for(let i=0;i<6;i++)tap(.46+i*.48,d.seq[i+6])
      break
    case 1:
      d.seq.slice(0,2).forEach((q,i)=>tap(1.12+1.46*i,q.correct,.38))
      break
    case 2:case 5:
      d.seq.slice(0,2).forEach(w=>tap(w.at-.53,w.lane,.45));break
    case 3:
      d.goal=3;d.seq=[0,2,1];d.beat=.54;d.read=2
      d.seq.forEach((k,i)=>tap(2.22+i*.48,k));duration=3.93;break
    case 4:
      d.seq[0]=d.seq[1]=.5
      tap(Math.PI/3.45*1.5,1);tap(Math.PI/3.45*2.5,1);break
    case 6:case 8:
      d.seq.slice(0,5).forEach((k,i)=>tap(.56+i*.58,k));break
    case 7:tap(.26,1,1.42);tap(3.12,1,.48);duration=3.83;break
    case 9:
      d.seq.slice(0,3).forEach(w=>tap(w.at,w.lane));duration=3.97;break
  }
  let t=0
  function tick(stop,onPress){
    while(t<stop){
      const delta=Math.min(.01,stop-t)
      t+=delta
      for(const p of seats)advance(d,p,t,delta)
      for(const q of cues){
        if(!q.down&&t>=q.at){
          q.down=true
          for(const p of seats)press(d,p,t,q.k)
          onPress(q.k)
        }
        if(q.down&&!q.up&&t>=q.at+q.len){
          q.up=true
          for(const p of seats)release(p,q.k)
        }
      }
    }
  }
  return {d,seats,duration,tick}
}
