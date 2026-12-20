// Pixel bounds of individual drawings (left, top, right, bottom) in the two atlases.
export const people=[
 [25,0,343,352],[383,4,700,353],[737,1,1061,355],[1098,0,1432,353],
 [12,362,340,719],[361,361,697,719],[717,362,1062,722],[1078,362,1442,719],
 [17,726,331,1083],[367,729,688,1083],[720,726,1064,1083],[1086,728,1432,1083]
]
export const items=[
 [15,4,320,320],[319,14,625,317],[646,7,938,319],[972,13,1221,328],
 [0,342,319,629],[316,325,618,633],[634,351,928,619],[946,329,1241,631],
 [14,635,305,945],[310,650,625,935],[636,644,923,931],[945,635,1242,937],
 [13,996,310,1220],[347,957,596,1244],[639,953,922,1243],[937,966,1250,1245]
]
export const art={}
export async function preload() {
  await Promise.all(['title','scenes','cast','props'].map(async name=>{
    const image=new Image()
    image.src=window.ART?.[name]??'./assets/'+name+'.webp'
    await image.decode()
    art[name]=image
  }))
  await Promise.all(['Lilita','Bangers','Nunito'].map(name=>document.fonts.load('30px '+name)))
}
export function stamp(image,rect,c,x,y,size,angle=0){
  const w=rect[2]-rect[0],h=rect[3]-rect[1],s=size/Math.max(w,h)
  if(angle) {
    c.save();c.translate(x,y);c.rotate(angle)
    c.drawImage(image,rect[0],rect[1],w,h,-w*s*.5,-h*s*.5,w*s,h*s)
    c.restore()
  } else c.drawImage(image,rect[0],rect[1],w,h,x-w*s*.5,y-h*s*.5,w*s,h*s)
}
export function stickers(node=document) {
  for(const el of node.querySelectorAll('canvas[data-art]')){
    const [type,i]=el.dataset.art.split('-')
    const s=el.width=el.height=Number(el.dataset.size??140)
    stamp(art[type],(type==='props'?items:people)[+i],el.getContext('2d'),s/2,s/2,s)
  }
}
