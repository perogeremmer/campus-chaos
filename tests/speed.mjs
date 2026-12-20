// Bare run: no screenshots, no tracing, no injected inputs to the simulation.
import {chromium} from 'playwright'
import {writeFile} from 'node:fs/promises'
import {loadavg,cpus} from 'node:os'
import assert from 'node:assert/strict'
const width=+process.argv[2]||1366, height=+process.argv[3]||768, seats=+process.argv[4]||3
const duration=+process.argv[5]||112,rate=+process.argv[6]||1
const browser=await chromium.launch({headless:true,channel:'chrome',chromiumSandbox:true,args:['--enable-gpu','--use-gl=angle','--use-angle=gl']})
const url=new URL('../Campus-Chaos.html',import.meta.url).href
const errors=[],network=[]
const sum=a=>a.reduce((x,y)=>x+y,0)
function stats(arr) {
 const a=arr.slice().sort((a,b)=>a-b)
 const q=f=>a[Math.ceil(f*a.length)-1]
 const n=Math.ceil(a.length*.01)
 return {n:a.length,mean:sum(a)/a.length,p50:q(.50),p95:q(.95),p99:q(.99),max:a.at(-1),low:1000*n/sum(a.slice(-n)),fps:1000*a.length/sum(a),slow:a.filter(x=>x>16.8).length,over2x:a.filter(x=>x>2*q(.5)).length}
}
function drawCost(values) {
 const {n,mean,p50,p95,p99,max}=stats(values)
 return {n,mean,p50,p95,p99,max}
}
try{
 const controller=await browser.newBrowserCDPSession()
 const {gpu}=await controller.send('SystemInfo.getInfo')
 const machine={cpu:cpus()[0].model,gpu:gpu.auxAttributes.glRenderer,canvas:gpu.featureStatus['2d_canvas'],load:loadavg(),width,height,seats,rate,duration}
 const page=await browser.newPage({offline:true,viewport:{width,height},deviceScaleFactor:1})
 const client=await page.context().newCDPSession(page)
 await client.send('Emulation.setCPUThrottlingRate',{rate})
 page.on('pageerror',err=>errors.push(err.message))
 page.on('request',req=>network.push(req.url()))
 await page.goto(url)
 await page.waitForSelector('#menu:visible')
 const cold=await page.evaluate(()=>({ready:performance.now(),assets:performance.getEntriesByType('resource').map(a=>[a.name.split('/').pop(),a.transferSize])}))
 const initial=network.length
 if(seats>1)await page.locator('[data-do="party"]').click()
 await page.locator('[data-do="'+['','solo','duo','trio'][seats]+'"]').click()
 await page.waitForFunction(()=>campus.state().phase==='live')
 for(let j=0;j<13;j++) {
   await page.keyboard.press(['a','s','d'][j%3])
   if(seats>1)await page.keyboard.press('j')
   if(seats>2)await page.keyboard.press('ArrowLeft')
   await page.waitForTimeout(98)
 }
 const warm=await page.evaluate(()=>campus.state())
 console.log({machine,cold,warm})
 assert(warm.seats.length===seats&&warm.active)
 const run=await page.evaluate(async({duration,first})=>{
   const start=performance.now(),long=[]
   const obs=new PerformanceObserver(list=>{for(const entry of list.getEntries())long.push([entry.startTime,entry.duration])})
   obs.observe({entryTypes:['longtask']})
   const marks=[]
   await new Promise(resolve=>{
     const check=setInterval(()=>{
       const s=campus.state()
       if(!s.active||performance.now()-start>duration*1000){clearInterval(check);resolve()}
       else if(marks.at(-1)?.id!==s.round)marks.push({id:s.round,frame:s.frames-first,ms:performance.now()-start})
     },300)
   })
   obs.disconnect()
   return {...campus.samples(first),marks,long}
 },{duration,first:warm.frames})
 const {intervals,work,state,marks,long}=run
 const report={machine,cold,warm,networkInGame:network.slice(initial),endLoad:loadavg(),errors,state,long,intervals:stats(intervals),work:drawCost(work),rounds:marks.map((m,i)=>[m.id,stats(intervals.slice(m.frame,marks[i+1]?.frame))])}
 console.log(JSON.stringify({stats:report.intervals,work:report.work,long,errors,state,net:report.networkInGame},null,2))
 await writeFile('bench-'+width+'-'+seats+'p-'+rate+'x.json',JSON.stringify(report,null,2))
 assert.equal(errors.length,0)
 assert.equal(report.networkInGame.length,0)
 assert(intervals.length>200)
 if(duration>=210)assert.equal(state.screen,'results')
}finally{await browser.close()}
