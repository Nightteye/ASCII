const chapters=[.78,2.45,4.1,5.55,7.05,8.48,9.95,11.5,13.05,14.65,16.34,18.06,19.76,21.2]
const lines=source.trim().split('\n')
const headings=lines.flatMap((s,i)=>s.startsWith('function ')?[i]:[])
const stride=30,bodyTop=62,bodyEnd=594
const total=lines.length+1
const paperHeight=624,bar=width*4
function codeY(t){
 const ix=min(headings.length-1,max(0,chapters.findLastIndex(sec=>sec<=t)))
 const next=headings[ix+1]??total
 const start=headings[ix]
 const u=clamp((t-chapters[ix])/(chapters[ix+1]-chapters[ix]))
 const span=next-start-1
 const pos=span*u
 const active=start+min(span-1,floor(pos))
 const count=round(ease(.0,.92,pos-(active-start))*lines[active].length)
 const scroll=mix(max(0,start-13),max(0,next-13),u*u*(3-2*u))
 const y=round(scroll*stride)
 return [y,active*stride-y,107+round(count*cw)]
}
let cw=12.09375
function surface(w,h){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 return canvas.getContext('2d',{willReadFrequently:true})
}
function typeset(){
 const letters=surface(box*ramp.length,line)
 letters.font='bold 9.65px Consolas, monospace';letters.textAlign='center'
 letters.fillStyle='#fff'
 const masks=new Uint8Array(box*line*ramp.length)
 for(let j=0;j<ramp.length;j++){
  const m=letters.measureText(ramp[j])
  letters.fillText(ramp[j],j*box+3,4.2+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)*.5)
  const bitmap=letters.getImageData(j*box,0,box,line).data
  for(let i=0;i<box*line;i++)masks[j*box*line+i]=round(min(255,bitmap[i*4+3]*1.16))
 }
 const all=lines.concat('',lines.slice(0,20))
 const editor=surface(width,all.length*stride)
 editor.fillStyle='#050a10';editor.fillRect(0,0,width,editor.canvas.height)
 editor.font='22px Consolas, monospace'
 cw=editor.measureText('m').width
 for(const [i,line] of all.entries()){
  const y=i*stride+22
  editor.fillStyle='#4f6575'
  editor.fillText(String(i%total+1).padStart(2,' '),41,y)
  for(const token of line.matchAll(/\/\/.*$|\b(?:function|const|return)\b|[a-zA-Z_]\w*(?=\()|[0-9]+(?:\.\d+)?|\w+|./g)){
   const w=token[0]
   editor.fillStyle=/^(function|const|return)$/.test(w)?'#e9b579':/^\d/.test(w)?'#edcd9c':line[token.index+w.length]==='('?'#a2d4e1':'#bdccd7'
   editor.fillText(w,107+cw*token.index,y)
  }
 }
 const footer=surface(width,paperHeight)
 footer.fillStyle='#050a10';footer.fillRect(0,0,width,paperHeight)
 footer.fillStyle='#0d1822';footer.fillRect(0,0,width,49)
 footer.fillStyle='#e5dfca';footer.font='21px Consolas, monospace'
 footer.fillText('night.js',40,32)
 footer.fillStyle='#94afc4';footer.textAlign='right'
 footer.fillText('The Starry Night   /   Vincent van Gogh',1036,32)
 footer.fillStyle='#7892a3';footer.font='19px Consolas, monospace'
 footer.fillText('@worldsinwaveforms',1037,604)
 return {masks,glyphs:makeGlyphs(),letters:makeLetters(),footer:footer.getImageData(0,0,width,paperHeight).data,
  editor:editor.getImageData(0,0,width,editor.canvas.height).data}
}
const panel=new Uint8ClampedArray(width*paperHeight*4)
const pixels=new Uint32Array(panel.buffer)
function writeCode(t,assets){
 if(t<=.61||t>=21.38){pixels.fill(0xff000000);return panel}
 const [y,active,pen]=codeY(t)
 panel.set(assets.footer)
 const end=bodyEnd-bodyTop
 const stop=min(active+stride,end)
 panel.set(assets.editor.subarray(y*bar,(y+stop)*bar),bodyTop*bar)
 for(let row=0;row<stop;row++){
  const highlight=row>=active
  const fade=ease(0,14,row)
  if(fade===1&&!highlight)continue
  const k=highlight?1:0
  if(highlight){
   const i=(row+bodyTop)*width
   pixels.fill(0xff100a05,i+pen,i+width)
   if(row-active>3&&row-active<26&&t<21.2)pixels.fill(0xff90d3eb,i+pen,i+pen+2)
  }
  for(let p=(row+bodyTop)*bar;p<(row+bodyTop+1)*bar;p+=4){
   panel[p]=5+(panel[p]-5+12*k)*fade
   panel[p+1]=10+(panel[p+1]-10+20*k)*fade
   panel[p+2]=16+(panel[p+2]-16+24*k)*fade
  }
 }
 const alpha=ease(.61,1.24,t)*ease(21.38,20.22,t)
 if(alpha<1){
  for(let i=0;i<panel.length;i+=4){
   panel[i]*=alpha;panel[i+1]*=alpha;panel[i+2]*=alpha
  }
 }
 return panel
}
