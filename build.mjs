import {build} from 'esbuild'
import {readFile,writeFile,copyFile,mkdir} from 'node:fs/promises'
const assets='dist/assets/'
await mkdir(assets,{recursive:true})
const html=await readFile('index.html','utf8')
await writeFile('dist/index.html',html)
await copyFile('style.css','dist/style.css')
await build({entryPoints:['src/main.js'],outfile:'dist/main.js',minify:true,bundle:true,format:'iife',target:['es2020'],legalComments:'inline'})
let license='Campus Chaos\n\n'
const fonts=['bangers','lilita-one','nunito']
for(const f of fonts) {
  const dir='node_modules/@fontsource/'+f
  await copyFile(`${dir}/files/${f}-latin-${f==='nunito'?900:400}-normal.woff2`,assets+f+'.woff2')
  license+=await readFile(dir+'/LICENSE','utf8')+'\n\n'
}
license+='OpenGame SDK, Copyright OpenGame, Apache-2.0\n'+await readFile('Apache-2.0.txt','utf8')
await writeFile('dist/credits.txt',license)
const art={}
for(const f of ['cast','props','scenes','title']){
  const image=f+'.webp'
  await copyFile('assets/'+image,assets+image)
  if(process.argv.includes('--standalone'))art[f]='data:image/webp;base64,'+await readFile(assets+image,'base64')
}
if(process.argv.includes('--standalone')){
  let css=await readFile('style.css','utf8')
  for(const font of fonts)css=css.replace('./assets/'+font+'.woff2','data:font/woff2;base64,'+await readFile(assets+font+'.woff2','base64'))
  const js=await readFile('dist/main.js','utf8')
  const body=html.replace(/<link rel="preload".+?>/,'').replace(/<link rel="stylesheet".+?>/,()=>'<style>'+css+'</style>')
    .replace('<script src="./main.js"></script>',()=>'<script>window.ART='+JSON.stringify(art)+';\n'+js.replace(/<\/script/gi,'<\\/script')+'<\/script>')
    .replace('</html>',()=>'<\!--\n'+license.replaceAll('--','- -')+'\n-->\n</html>')
  await writeFile('Campus-Chaos.html',body)
}
