import {clamp,games,keys,teacher,aim,hitWidth,windowSize} from './rules.js'
import {art,stamp,items,people} from './assets.js'

const ink='#09163b',paper='#fff6d9',lemon='#ffde31',red='#ff4457',aqua='#26dbff',good='#4af39b'
const colors=[red,lemon,aqua]
const sin=Math.sin,cos=Math.cos,pi=Math.PI,abs=Math.abs
const bg=document.querySelector('#world').getContext('2d',{alpha:false})
const field=document.querySelector('#action'), gfx=field.getContext('2d')
let c=gfx, N=1, pw=1280, zoom, quiet
const object=(i,x,y,s,a=0)=>stamp(art.props,items[i],c,x,y,s,a)
function face(p,m,x,y,s,a=0) {
  stamp(art.cast,people[p.hero*4+m],c,x,y,s,a)
}
function shape(fill,edge=ink,lw=5) {
  if(fill){c.fillStyle=fill;c.fill()}
  if(edge&&lw){c.lineWidth=lw;c.strokeStyle=edge;c.stroke()}
}
function box(x,y,w,h,r,col,border=ink,line=5){
  c.beginPath();c.roundRect(x,y,w,h,r);shape(col,border,line)
}
function circ(x,y,r,col,edge=ink,lw=4){
  c.beginPath();c.arc(x,y,r,0,pi*2);shape(col,edge,lw)
}
function line(x,y,u,v,w,col){
  c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
}
function tag(str,x,y,sz,col=paper,out=ink,lw=7,font='Lilita',max=590){
  c.font=sz+'px '+font
  if(out){c.lineWidth=lw;c.strokeStyle=out;c.strokeText(str,x,y,max)}
  c.fillStyle=col;c.fillText(str,x,y,max)
}
function shade(col) {c.fillStyle=col;c.fillRect(-pw/2/zoom-2,-200, pw/zoom+4,800)}
function star(x,y,r,n,fill,angle=0,inner=.67) {
  c.beginPath()
  for(let i=0;i<2*n;i++) {
    const a=angle+pi*i/n, size=i%2===0?r:r*inner
    c.lineTo(x+size*cos(a),y+size*sin(a))
  }
  c.closePath();shape(fill,ink,5)
}
function token(x,y,i,letter,s=65,on=false) {
  const r=s*.5
  if(on)circ(x,y,r+7,paper,ink,4)
  box(x-r,y-r+4,s,s,s*.2,ink,ink,4)
  box(x-r,y-r,s,s,s*.2,colors[i],ink,4)
  line(x-r*.6,y-r*.76,x+r*.6,y-r*.76,2,'#ffffff9f')
  tag(letter,x,y+2,s*.6,ink,null)
}
function label(x,y,txt,col=paper,width=240,h=48,sz=27){
  box(x-width*.5,y-h*.5,width,h,13,ink,ink,3)
  tag(txt,x,y+1,sz,col,null,0,'Lilita',width-12)
}
function progress(x,y,f,w=380) {
  box(x-w*.5-4,y-22,w+8,44,21,paper,ink,6)
  box(x-w*.5+2,y-16,w-4,32,16,ink,null)
  if(f>0) {
    const width=Math.max(6,(w-10)*clamp(f))
    box(x-w*.5+5,y-13,width,26,13,f>.75?good:lemon,null)
    if(width>18)line(x-w*.5+14,y-7,x-w*.5+width-3,y-7,4,'#ffffff80')
  }
  for(let j=1;j<5;j++)line(x-w*.5+w*j/5,y-14,x-w*.5+w*j/5,y+14,3,ink)
}
function set(c) {
  c.lineJoin='round';c.lineCap='round';c.textBaseline='middle';c.textAlign='center'
}
function clipPanel(i) {
  c.save()
  c.beginPath();c.rect(pw*i,0,pw,480);c.clip()
  c.translate((i+.5)*pw,258);c.scale(zoom,zoom);c.translate(0,-200)
}
function setScene(d) {
  const id=d.id,scene=games[id][3]
  const w=830,h=464
  const scale=Math.max(pw/w,480/h)
  const sw=pw/scale,sh=480/scale
  const sx=(scene%2)*836+3+(w-sw)*.5,sy=(scene>>1)*471+3+(h-sh)*.5
  c.drawImage(art.scenes,sx,sy,sw,sh,-pw/zoom/2,200-258/zoom,pw/zoom,480/zoom)
  shade(id===3||id===4||id===2||id===9?'#06123c48':'#15205216')
  if(id===6) {
    shade('#75d6ea')
    for(let x=-16;x<=16;x++) line(52*x,-200,52*x,600,3,'#45b7d2')
    for(let i=-5;i<=12;i++)line(-820,52*i,820,52*i,3,'#45b7d2')
    box(-800,295,1600,230,0,'#4781aa',ink,6)
    for(let j=-13;j<=13;j++)line(j*46,300,j*92,545,3,'#3b719a')
    for(let j=0;j<5;j++)line(-840,316+j*j*10,840,316+j*j*10,3,'#3b719a')
    label(0,28,'WC   •   LANTAI 3',paper,250,48)
  }
  if(id===1) {
    box(-246,48,492,151,8,'#a96238')
    box(-237,55,474,135,4,'#135645')
    box(-255,191,510,13,5,'#ffb555')
    line(127,185,163,185,7,paper)
    line(168,185,191,185,7,lemon)
  }
  if(id===2||id===9||id===5) {
    for(let i=-1;i<=1;i++) {
      const x=i*173
      box(x-82,-165,164,485,8,id===9?'#071637d9':'#07163780',null)
      box(x-81,306,162,14,5,id===9?lemon:colors[i+1],ink,3)
    }
    if(id===9){
      for(let i=-1;i<=1;i++)box(i*173-76,274,152,72,9,'#ffe7473c',lemon,4)
    }
  }
  if(id===4) {
    line(0,100,0,-120,25,ink)
    box(-112,-36,224,144,12,paper)
    box(-100,-24,200,120,5,null,red,6)
    box(-48,28,96,64,1,null,red,5)
    for(let j=-3;j<=3;j++) {
      line(j*17,98,j*11+10,164,6,ink)
      line(j*17,98,j*11-10,164,6,ink)
    }
    for(let j=-3;j<=3;j++){
      line(j*17,98,j*11+10,164,3,paper)
      line(j*17,98,j*11-10,164,3,paper)
    }
    box(-65,94,130,14,7,'#fa572b',ink,4)
  }
  if(id===8) {
    box(-250,48,500,282,20,'#7a8ca9')
    box(-232,65,464,244,12,ink,ink,2)
    box(-276,315,552,25,10,'#d6e3ff')
    line(-50,323,50,323,6,'#7a8ca9')
    circ(0,58,4,ink,null)
    tag('23.59',0,112,59,red,null,0,'Bangers')
    tag('Ketik dari kiri',0,278,24,paper,null,0,'Nunito')
  }
}
export function stage(d,count,reduced){
  quiet=reduced
  N=count;pw=1280/N;zoom=Math.min(1.07,pw/560)
  c=bg;set(c)
  for(let i=0;i<N;i++){clipPanel(i);setScene(d);c.restore()}
  for(let j=1;j<N;j++)line(pw*j,0,pw*j,480,9,ink)
  c=gfx;set(c)
}
function awake(d,p,t,b) {
  const v=p.value/d.goal,napping=v<.26&&t-p.lastTap>.22
  if(!napping&&v>.6&&!quiet) {
    for(let j=0;j<16;j++) {
      const a=j*pi/8,x=cos(a),y=sin(a),r=164+sin(j*8+t*16)*8
      line(x*r,156+y*r,x*(r+18),156+y*(r+18),9,ink)
      line(x*r,156+y*r,x*(r+18),156+y*(r+18),4,lemon)
    }
  }
  const recoil=quiet?0:clamp(1-(t-p.lastTap)/.14)
  face(p,napping?1:v>.65?3:0,0,155+b-13*recoil,295,(recoil*.06)*(p.held===1?-1:1))
  if(napping) {
    for(let i=0;i<3;i++)tag('Z',139+i*30,120-38*i+b*2,35+11*i,lemon,ink,7,'Bangers')
  } else if(v>.33) {
    star(155,85,43,8,lemon,.1)
    tag('!',155,84,63,ink,null,0,'Bangers')
  }
  box(-374,293,748,151,8,'#e39b5c')
  box(-374,293,748,28,7,'#ffcd7e')
  object(9,-185,272,107,-.1)
  const next=d.seq[p.value]
  if(next===1)object(14,0,153,165,quiet?0:.13*sin(t*31))
  else object(14,185,266,95,0)
  for(let k=0;k<4&&p.value+k<d.seq.length;k++){
    const key=d.seq[p.value+k]
    token(-108+k*72,29,key,keys[p.index][key],k?50:66,k===0)
  }
  progress(0,342,v,411)
  tag(v>=1?'BONUS +'+(p.value-d.goal)*20+' • TERUS!':next===1?'ALARM! TEKAN TENGAH!':next===0?'KIRI!':'KANAN!',0,382,27,lemon,ink,6,'Bangers')
}
function quiz(d,p,t,b) {
  const q=d.seq[Math.min(p.value,d.goal-1)]
  tag(q.question+' = ?',0,127,83,paper,null,0,'Lilita',425)
  for(let k=0;k<3;k++){
    const x=(k-1)*164,y=268
    box(x-72,y-47,144,105,14,ink)
    box(x-72,y-53,144,103,14,paper)
    box(x-71,y+24,142,24,7,colors[k],ink,4)
    tag(q.choices[k],x,y-10,50,ink,null)
    token(x,y+68,k,keys[p.index][k],48)
  }
}
function lanes(d,p,t,b) {
  const dodge=d.id===5
  const x=(p.lane-1)*173
  const speed=d.hard?.86:1.06
  for(let j=p.next;j<d.seq.length;j++){
    const w=d.seq[j], f=1-(w.at-t)/speed
    if(f<-.25)break
    const y= -25+f*335
    for(let k=0;k<3;k++) {
      const xx=(k-1)*173
      if(dodge) {
        if(k!==w.lane)object(8,xx,y,88+f*22)
        else {
          line(xx-23,y-7,xx,y+13,13,ink);line(xx+23,y-7,xx,y+13,13,ink)
          line(xx-23,y-7,xx,y+13,7,good);line(xx+23,y-7,xx,y+13,7,good)
        }
      } else {
        if(k===w.lane)object(w.item,xx,y,110,b*.045)
        if(k===w.trash)object(7,xx,y,110,-b*.029)
      }
    }
  }
  if(dodge) {
    c.beginPath();c.ellipse(x,393,63,9,0,0,pi*2);shape('#08193799',null)
    for(let i=-1;i<=1;i+=2) {
      const y=381+(quiet?0:sin(t*24)*8*i)
      line(x+i*16,337,x+21*i,y,22,ink)
      box(x+24*i-20,y-7,41,17,8,paper)
    }
    face(p,p.good?0:2,x,310+b,125)
  } else {
    face(p,p.good?0:2,x,362,89)
    box(x-76,305,152,26,10,'#52b5e9',ink,5)
    box(x-82,300,164,13,7,paper,ink,4)
  }
}
function letter(d,p,t,b) {
  const reading=t<d.read,j=Math.floor((t-.2)/d.beat),phase=((t-.2)/d.beat)%1
  const active=reading? (j>=0&&phase<.82?d.seq[j]:-1) : t-p.feedback<.2?d.seq[p.value-1]:-1
  label(0,53,reading?'HAFALKAN!':'KIRIM SEKARANG!',reading?lemon:good,315,55,30)
  for(let k=0;k<3;k++) {
    const x=(k-1)*172,selected=active===k, y=selected?172:198
    if(selected)star(x,y,93,10,lemon,.2,.81)
    stamp(art.cast,people[k*4+(selected?3:0)],c,x,y,129)
    box(x-77,y+49,154,61,7,'#f29746')
    box(x-79,y+38,158,18,7,'#ffd180')
    token(x,y+89,k,keys[p.index][k],48,selected)
    if(selected)object(12,x+45,y-68+b,74,-.18)
  }
  for(let k=0;k<d.goal;k++){
    const x=(k-(d.goal-1)*.5)*58
    if(reading?k===j&&active>=0:k<p.value)object(12,x,366,49)
    else circ(x,366,15,paper)
  }
}
function basket(d,p,t) {
  const h=hitWidth(d.hard),shot=p.shot,age=shot?t-shot.time:10
  const target=d.seq[Math.min(d.goal-1,p.value)]
  let x=0,y=259
  if(age<.69){
    const f=age/.49,miss=shot.hit?0:(shot.x<shot.target?-144:144)
    x=miss*f;y=259-149*f-520*f*(1-f)
    if(!shot.hit&&f>1)y-=110*(f-1)
  }
  object(10,x,y,91,quiet?0:age<.69?10*age:0)
  if(y<=123)box(-65,94,130,14,7,'#fa572b',ink,4)
  box(-238,311,476,60,19,paper)
  box(-228,321,456,40,12,ink,null)
  box(-219+438*(target-h),322,876*h,38,9,good,null)
  const sx=-219+438*aim(t,d.hard)
  box(sx-8,308,16,65,8,lemon,ink,4)
  c.beginPath();c.moveTo(sx-18,286);c.lineTo(sx+18,286);c.lineTo(sx,306);c.closePath();shape(lemon)
}
function toilet(d,p,t) {
  const open=d.seq[Math.min(p.value,d.seq.length-1)]
  for(let i=0;i<3;i++){
    const x=(i-1)*170,ok=i===open
    box(x-76,89,152,224,4,ok?ink:'#137b9e')
    if(ok){
      box(x-58,104,116,204,0,'#75cecd',null)
      box(x-31,168,62,54,9,paper)
      box(x-15,210,30,75,7,paper)
      box(x-38,217,76,38,18,paper)
      c.beginPath();c.ellipse(x,220,42,12,0,0,2*pi);shape('#70def3')
      circ(x+16,180,5,aqua,ink,3)
      box(x-75,88,21,223,3,'#12c1d6')
    } else {
      box(x-62,102,124,192,4,'#21c4d5')
      for(let j=0;j<3;j++)line(x-35,138+j*13,x+35,138+j*13,6,ink)
      circ(x+40,221,10,lemon)
      line(x-30,244,x+30,244,5,'#1991ab')
    }
    box(x-70,69,140,45,9,ok?good:red)
    tag(ok?'KOSONG':'ISI',x,93,25,ink,null)
    token(x,350,i,keys[p.index][i],54,ok)
  }
}
function phone(d,p,t,b) {
  const look=teacher(t),show=p.held!==0
  object(look,-103,179+b,244)
  if(show)object(3,151,199,146,.12)
  else {
    box(99,132,103,137,19,ink,paper,5)
    box(109,143,83,99,8,'#203662',null)
    line(126,188,143,205,11,good);line(143,205,176,167,11,good)
    circ(151,255,6,paper,null)
  }
  label(147,300,show?'DITAHAN':'DISIMPAN',show?lemon:good,178,40,24)
  label(0,37,look===0?(show?'LEPAS!':'TUNGGU...'):look===1?'AMAN • TAHAN!':(show?'AWAS • LEPAS!':'SUDAH LEPAS!'),look===0?red:look===1?good:lemon,329,52,32)
  if(show&&(look===2||look===0)) {
    star(51,131,57,9,look===0?red:lemon,-.1)
    tag(look===0?'!!':'!',51,131,61,ink,null,0,'Bangers')
  }
  progress(0,354,p.value*.01)
}
function type(d,p,t) {
  for(let i=0;i<4&&i+p.value<d.goal;i++) {
    const k=d.seq[i+p.value],x=(i-1.5)*107
    token(x,201,k,keys[p.index][k],i?70:87,!i)
    if(!i)tag('▼',x,144,21,lemon,null,0,'sans-serif')
  }
  progress(0,371,p.value/d.goal)
}
function talk(d,p,t,b) {
  for(let k=0;k<3;k++)token(173*(k-1),310,k,keys[p.index][k],58,(p.held&(1<<k))!==0)
  for(let j=p.next;j<d.seq.length;j++){
    const n=d.seq[j], diff=n.at-t
    if(diff>1.45)break
    const x=(n.lane-1)*173,y=310-diff*249
    circ(x,y,40,colors[n.lane],abs(diff)<=windowSize(d.hard)?paper:ink,6)
    object(13,x,y,65)
  }
  if(N===1){
    face(p,p.good?0:2,-398,285+b,228)
    object(13,-324,330,104,-.8)
    object(0,408,285,224)
    box(-580,372,1160,62,11,'#d88842')
    box(-580,364,1160,23,11,'#ffc057')
  }
}
const painted=[awake,quiz,lanes,letter,basket,lanes,toilet,phone,type,talk]
function callout(p,t,id) {
  const dt=t-p.feedback
  if(!p.word||dt>.45||dt<0)return
  const x=(id===2||id===5||id===9)?0: id===1 ? 0 : id===4 ? 155 : id===6 ? 0 : 102
  const y=(id===1?209:id===6?264:id===3?107:id===7?116:164)-(quiet?0:dt*81)
  c.save()
  c.translate(x,y);c.rotate(-.115)
  const size=quiet?42:42+clamp(1-dt*7)*10
  tag(p.word,0,0,size,p.good?lemon:'#ff777d',ink,10,'Bangers',300)
  c.restore()
}
function speedlines(num) {
  if(quiet)return
  c.strokeStyle='#ffffff70'
  for(let j=0;j<28;j++) {
    const a=j*pi/14,r=166+(j*29+num*33)%85
    c.lineWidth=j%2===0?3:7
    c.beginPath();c.moveTo(cos(a)*r,200+sin(a)*r)
    c.lineTo(cos(a)*960,200+sin(a)*960);c.stroke()
  }
}
function cutaway(p,d,u,results) {
  const success=results&&N>1?p.first||p.tie&&p.clear:p.clear, bounce=quiet?1:Math.min(1,u*8)
  shade('#061134a6');speedlines(u)
  if(success&&!quiet) {
    for(let j=0;j<34;j++){
      const x=sin(j*412)*pw*.47/zoom, y=((u*(190+j*3)+j*123)%740)-151
      line(x,y,x+9*cos(j+u*9),y+13*sin(j+u*9),6,colors[j%3])
    }
  }
  star(0,185,201+15*(1-bounce),17,success?lemon:'#ff6770',-.12,.78)
  face(p,success?3:2,0,157,217+bounce*34)
  c.save();c.translate(0,276);c.rotate(-.083)
  tag(results&&N>1?(p.tie?'SERI!':p.first?'JUARA RONDE!':'BELUM MENANG!'):games[d.id][success?5:6],0,0,58,paper,ink,13,'Bangers',512)
  c.restore()
  if(results&&(p.first||p.tie))label(0,40,p.tie?'SERI!':'WINNER • P'+(p.index+1),lemon,275,48,29)
  if(results)label(0,360,'+'+p.award+' POIN'+(p.streak>=2?'   •   '+p.streak+' KOMBO':''),lemon,325,57,30)
  else tag('TUNTAS!',0,355,38,good,ink,9,'Bangers')
}
export function paint(d,players,phase,time,elapsed) {
  c.clearRect(0,0,1280,480)
  if(phase==='attention'){
    c.fillStyle='#09163be5';c.fillRect(0,0,1280,480)
    c.save();c.translate(640,240);c.rotate(-.055)
    speedlines(elapsed)
    star(0,0,215,16,red,.12,.58)
    const size=quiet?1:Math.min(1,.7+elapsed*2.8)
    c.scale(size,size)
    tag('ATTENTION!',0,-12,155,lemon,ink,21,'Bangers',1000)
    label(0,115,'PERHATIKAN CONTOHNYA!',paper,510,58,35)
    c.restore();return
  }
  const t=phase==='intro'?0:time
  for(let i=0;i<N;i++){
    const p=players[i]
    clipPanel(i)
    if(phase==='outro'||p.clear) cutaway(p,d,phase==='outro'?elapsed:t-p.finish,phase==='outro')
    else {
      const hurt=t-p.feedback
      if(!quiet&&!p.good&&hurt<.19)c.translate(5*sin(hurt*131),3*cos(hurt*110))
      painted[d.id](d,p,t,quiet?0:4*sin(5*t+i))
      if(phase==='intro'){
        shade('#091233a3')
        speedlines(elapsed)
        const introStep=Math.max(1,Math.ceil((1.95-elapsed)/.65))
        star(0,181,139+(quiet?0:sin(elapsed*pi)*5),13,lemon,.19,.72)
        tag(introStep,0,182,163,paper,ink,16,'Bangers')
        object(games[d.id][4],104,243,112,-.2)
        label(0,354,'SIAP?',lemon,186,57,38)
      } else {
        if(!p.good&&hurt<.11&&!quiet)shade('#ff22352a')
        callout(p,t,d.id)
        if(phase==='live'&&t<.33)tag('MULAI!',0,206,89,lemon,ink,13,'Bangers')
      }
    }
    c.restore()
  }
}

export function splash(canvas,id,phase,time,round,left,reduced){
 c=canvas.getContext('2d',{alpha:false});set(c)
 c.fillStyle=ink;c.fillRect(0,0,1280,720)
 c.save();c.translate(640,360)
 const rolling=phase==='roll',att=phase==='attention'
 const shift=reduced?0:Math.min(1,time)*.105
 for(let i=0;i<21;i++){
   const a=i*2*pi/21+shift
   c.beginPath();c.moveTo(0,0);c.lineTo(800*cos(a),800*sin(a));c.lineTo(800*cos(a+.144),800*sin(a+.144));shape(att?'#402550':'#103669',null)
 }
 if(att){
   c.rotate(-.05)
   star(0,0,315,17,red,.21,.56)
   tag('ATTENTION!',0,-10,202,lemon,ink,24,'Bangers',1150)
   label(0,149,'PERHATIKAN CONTOHNYA!',paper,586,68,40)
 }else if(rolling){
   tag('UNDI TANTANGAN!',0,-249,88,lemon,ink,11,'Bangers',920)
   for(const k of [-1,0,1]){
     const idx=(rollIndex(time)+k+left.length*10)%left.length
     const j=left[idx]
     const x=k*368,y=k?10:-4
     const size=k?266:350
     box(x-size/2,y-size/2+11,size,size,26,ink,paper,5)
     box(x-size/2,y-size/2,size,size,26,k?aqua:lemon,ink,8)
     object(games[j][4],x,y,k?188:254,k*.11)
     if(k){box(x-size/2,y-size/2,size,size,26,'#07144266',null)}
   }
   tag('▼',0,-180,62,red,ink,8,'sans-serif')
   tag(games[left[rollIndex(time)%left.length]][0],0,258,76,paper,ink,10,'Bangers',960)
 }else {
   star(0,-46,246,16,lemon,.19,.71)
   label(0,-286,round?'RONDE  '+round+' / 10':'LATIHAN',aqua,300,59,36)
   object(games[id][4],0,-72,318,-.12)
   c.rotate(-.04)
   const size=reduced?1:Math.min(1,.65+time*2.8)
   c.scale(size,size)
   tag(games[id][0],6,177,161,red,ink,23,'Bangers',1130)
   tag(games[id][0],0,163,161,paper,ink,20,'Bangers',1130)
 }
 c.restore();c=gfx
}
export function rollIndex(time){
  const f=clamp(time/1.65)
  return Math.floor(14*(2*f-f*f))
}
