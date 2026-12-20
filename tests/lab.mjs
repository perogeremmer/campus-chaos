import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {makeRound} from '../src/rules.js'
const browser=await chromium.launch({channel:'chrome',headless:true,chromiumSandbox:true,args:['--enable-gpu','--use-gl=angle','--use-angle=gl']})
try{
const page=await browser.newPage({viewport:{width:1280,height:720},offline:true})
await page.addInitScript(()=>{Math.random=()=>.999;window.clipsPlayed=[]
const original=AudioBufferSourceNode.prototype.start
AudioBufferSourceNode.prototype.start=function(...args){if(this.buffer.duration>.25)clipsPlayed.push(this.buffer.duration);return original.apply(this,args)}})
const errors=[]
page.on('pageerror',e=>{errors.push(e);console.error(e)})
await page.goto(new URL('../Campus-Chaos.html',import.meta.url).href)
const click=name=>page.locator('[data-do="'+name+'"]:visible').first().click()
const state=()=>page.evaluate(()=>campus.state())
const phase=name=>page.waitForFunction(p=>campus.state().phase===p,name,{timeout:8000})
const shot=async name=>{await page.mouse.move(5,5);await page.screenshot({path:name+'.png'})}
await click('party');await click('trio');await phase('roll');await page.waitForTimeout(350);await shot('shuffle');await phase('title');await page.waitForTimeout(240);await shot('title');await phase('attention')
await page.waitForTimeout(320);await shot('attention')
await phase('demo');await page.keyboard.press('a')
await page.waitForTimeout(560);await shot('demo')
await page.waitForTimeout(1390);await shot('alarm')
await phase('intro');assert((await state()).seats.every(p=>p.progress===0&&p.score===0))
await phase('live')
for(const [i,k] of makeRound(0).seq.slice(0,34).entries()){
 await page.keyboard.press('asd'[k]);await page.keyboard.press('j')
 if(i===5)await shot('race')
 await page.waitForTimeout(116)
}
const p=(await state()).seats
assert(p[0].progress===34&&!p[1].clear&&p[1].progress===1)
await phase('outro');await page.waitForTimeout(310);await shot('bonus')
await page.waitForTimeout(650)
console.log('Audio',await page.evaluate(()=>clipsPlayed))
assert((await state()).seats[0].first)
await phase('roll')
await page.keyboard.press('Space');await phase('intro')
await page.keyboard.press('Escape');await click('leave');await click('drill')
for(let id=1;id<10;id++){
 await page.locator('[data-id="'+id+'"]').click();await phase('demo')
 await page.waitForFunction(()=>!!document.querySelector('.key.down'),null,{timeout:3400})
 await shot('demo'+id);await phase('intro')
 const s=await state();assert(s.seats[0].score===0&&s.seats[0].progress===0&&s.t===0)
 await page.keyboard.press('Escape');await click('leave')
 console.log('pass',id)
}
assert.deepEqual(errors,[])
} finally{await browser.close()}
