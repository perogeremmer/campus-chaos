import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true,args:['--enable-gpu','--use-gl=angle','--use-angle=gl']})
try{
 const p=await browser.newPage({offline:true,viewport:{width:1366,height:768}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e))
 await p.addInitScript(()=>{
   // Speed up the simulation for transitions only. Never use this test for FPS.
   const raf=requestAnimationFrame.bind(window)
   let stamp=0
   window.requestAnimationFrame=fn=>raf(now=>{stamp=stamp?stamp+120:now;fn(stamp)})
   window.rounds=[];window.wins=0;window.whistles=0
   const start=AudioBufferSourceNode.prototype.start
   AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer?.duration>1)wins++;return start.apply(this,args)}
   const ramp=AudioParam.prototype.linearRampToValueAtTime
   AudioParam.prototype.linearRampToValueAtTime=function(...args){if(args[0]===2280)whistles++;return ramp.apply(this,args)}
   const tick=()=>{
     const s=window.campus?.state()
     if(s?.active&&s.phase==='live'){
       if(!rounds.includes(s.round))rounds.push(s.round)
       if(s.round===0&&s.seats[1].progress===0){
         window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyJ'}))
         window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyJ'}))
       }
     }
     raf(tick)
   }
   raf(tick)
 })
 await p.goto(new URL('../Campus-Chaos.html',import.meta.url).href)
 await p.click('[data-do="party"]');await p.click('[data-do="trio"]')
 await p.waitForFunction(()=>campus.state().screen==='results',null,{timeout:60000})
 await p.waitForTimeout(400)
 const result=await p.evaluate(()=>({rounds,wins,whistles,scores:campus.state().seats.map(s=>s.score),title:document.querySelector('#sheet h2').textContent}))
 console.log(result)
 await p.screenshot({path:'winner.png'})
 assert.deepEqual(errors,[]);assert.equal(result.rounds.length,10);assert(result.title.includes('2'));assert(result.wins>=2);assert.equal(result.whistles,20)
}finally{await browser.close()}
