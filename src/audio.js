// Original score: short, pre-rendered voices and two synchronized layers. No downloads.
let ctx, mix, band, lead, noise, next, timer, tick=0, playing=false, frantic=false
let muted=false, bgm=true, resting=true
let pulse=0
const roots=[50,50,55,57,50,59,55,57]
const melody=[74,0,78,81,0,78,76,74, 78,81,0,83,81,0,78,0,
  79,0,83,86,0,83,81,79, 81,0,76,76,73,74,76,0,
  74,78,0,81,86,0,81,78, 83,0,78,81,0,78,76,74,
  79,83,0,86,83,81,79,0, 81,0,85,0,88,85,81,76]
const freq=n=>440*Math.pow(2,(n-69)/12)
function voice(hz,at,duration,amp,type='triangle',out=mix,end=0) {
  const osc=ctx.createOscillator(),gain=ctx.createGain()
  osc.type=type
  osc.frequency.setValueAtTime(hz,at)
  if(end)osc.frequency.exponentialRampToValueAtTime(end,at+duration)
  gain.gain.setValueAtTime(.0001,at)
  gain.gain.linearRampToValueAtTime(amp,at+.006)
  gain.gain.exponentialRampToValueAtTime(.0001,at+duration)
  osc.connect(gain).connect(out)
  osc.start(at);osc.stop(at+duration+.01)
}
function hats(at,amp,snap) {
  const source=ctx.createBufferSource(),gain=ctx.createGain()
  source.buffer=noise
  source.playbackRate.value=snap?.8:1.9
  gain.gain.setValueAtTime(amp,at)
  gain.gain.exponentialRampToValueAtTime(.0001,at+(snap?.15:.04))
  source.connect(gain).connect(band)
  source.start(at)
}
function groove(){
  if(!ctx||!playing||resting||muted||!bgm)return
  const now=ctx.currentTime
  if(next<now)next=now+.015
  while(next<now+.115) {
    const s=tick%8, root=roots[tick>>3], len=pulse||(frantic?.166:.203)
    if(s===0||s===4||s===5)voice(145,next,.17,.28,'sine',band,39)
    hats(next,s%4===2?.084:.035,s%4===2)
    voice(freq(root-12+[0,12,0,7,0,12,7,10][s]),next,len*1.3,s%2?.10:.15,'triangle',band)
    if(s===1||s===5||s===7) {
      voice(freq(root+12),next,.135,.035,'square',band)
      voice(freq(root+19),next,.13,.035,'triangle',band)
    }
    const n=melody[tick]
    if(n)voice(freq(n),next,len*1.22,.074,'square',lead)
    tick=(tick+1)%64
    next+=len
  }
}
function update() {
  if(!ctx)return
  mix.gain.setTargetAtTime(muted||resting ? 0:.52,ctx.currentTime,.009)
  band.gain.setTargetAtTime(playing&&bgm?.5:0,ctx.currentTime,.04)
}
export function wake(){
  if(!window.AudioContext)return
  if(!ctx) {
    ctx=new AudioContext()
    mix=ctx.createGain();band=ctx.createGain();lead=ctx.createGain()
    mix.connect(ctx.destination);band.connect(mix);lead.connect(band)
    lead.gain.value=.7
    noise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.14),ctx.sampleRate)
    const samples=noise.getChannelData(0)
    for(let i=1;i<samples.length;i++)samples[i]=(Math.random()-.5)*1.6
    update()
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
}
export function configure(silence,pause,music){muted=silence;resting=pause;bgm=music;update()}
export function song(run,fast=false) {
  if(run!==playing) {
    if(!run){clearInterval(timer);timer=null}
    else {tick=0;next=0;timer=setInterval(groove,70)}
  }
  pulse=0;playing=run;frantic=fast;update()
  if(playing)groove()
}
// The microphone cues land on the kick, including after a pause.
export function sync(first,spacing) {
  if(!ctx)return
  pulse=spacing/4
  tick=0
  let offset=first
  while(offset>pulse){offset-=pulse;tick=(tick+63)%64}
  while(offset<.01){offset+=pulse;tick=(tick+1)%64}
  next=ctx.currentTime+offset
}
const lines={ok:[76,83],bell:[86,83,79,86],start:[67,71,74,79],win:[74,78,81,86],miss:[47,42],lose:[66,64,59,54],graduate:[62,66,69,74,78,81,86,90],tick:[74],go:[81,88]}
export function fx(what,offset=0) {
  if(!ctx||muted||resting)return
  const now=ctx.currentTime+.003
  if(what==='tap') {
    voice(freq(64+offset*4),now,.075,.21,'triangle',mix,freq(74+offset*3))
    return
  }
  const notes=lines[what]
  if(!notes)return
  const sad=what==='lose'||what==='miss',big=what==='graduate'||what==='win'||what==='bell'
  for(let i=0;i<notes.length;i++){
    const note=freq(notes[i]+offset)
    const at=now+i*(big?.088:.058)
    voice(note,at,big?.35:.185,.16,sad?'sawtooth':'triangle',mix,sad?note*.72:0)
    voice(note*2,at,big?.25:.08,.04,'sine')
  }
}

import clips from './clips.js'
let voices=[],spoken=null,channel=0
export function silenceVoice(){
  channel++
  if(spoken){spoken.stop();spoken=null}
}
export function say(n,delay=0){
  silenceVoice()
  if(!ctx||resting||muted)return
  const id=channel,when=ctx.currentTime+delay
  voices[n]??=ctx.decodeAudioData(Uint8Array.from(atob(clips[n]),x=>x.charCodeAt(0)).buffer)
  voices[n].then(buffer=>{
    if(id!==channel||resting||muted)return
    const src=ctx.createBufferSource()
    src.buffer=buffer;src.connect(mix)
    spoken=src
    src.start(Math.max(when,ctx.currentTime))
  }).catch(()=>{})
}
export function whistle(){
  if(!ctx||resting||muted)return
  for(const [offset,dur] of [[0,.13],[.215,.32]]){
    const at=ctx.currentTime+offset+.003
    for(const hz of [2280,2336,3000]){
      const osc=ctx.createOscillator(),vol=ctx.createGain()
      osc.frequency.setValueAtTime(hz*.8,at)
      osc.frequency.linearRampToValueAtTime(hz,at+.024)
      osc.frequency.linearRampToValueAtTime(hz*.97,at+dur-.03)
      osc.frequency.linearRampToValueAtTime(hz*.82,at+dur)
      vol.gain.setValueAtTime(0,at)
      vol.gain.linearRampToValueAtTime(hz===3000?.027:.058,at+.018)
      vol.gain.setValueAtTime(.049,at+dur-.035)
      vol.gain.linearRampToValueAtTime(0,at+dur)
      osc.connect(vol).connect(mix);osc.start(at);osc.stop(at+dur)
    }
  }
}
