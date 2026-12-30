const width=1080,unit=x=>Math.max(0,Math.min(1,x)),mix=(a,b,f)=>a+(b-a)*f,round=Math.round
function smooth(a,b,x){const f=unit((x-a)/(b-a));return f*f*(3-2*f)}
const chapters=[0,2.9,5.4,7.6,9.8,12.6,16.3,19.1,22.5,25]
const lines=source.trim().split('\n')
const headings=lines.flatMap((s,i)=>/^(?:float|vec3|vec2) /.test(s)?[i]:[])
const stride=30,bodyTop=62,bodyEnd=594
const total=lines.length+1
const paperHeight=624,bar=width*4
function codeY(t){
 let ix=chapters.findLastIndex(sec=>sec<=t)
 if(ix===9)ix=0
 const next=headings[ix+1]??total
 const start=headings[ix]
 const u=unit((t-chapters[ix])/(chapters[ix+1]-chapters[ix]))
 const scroll=mix(start,next,smooth(.34,1,u))
 let active=round(mix(start+1,next+1,smooth(.04,.96,u)))
 if(!lines[active%total])active++
 return [round(scroll*stride),active*stride-round(scroll*stride)]
}
function surface(w,h){
 const canvas=document.createElement('canvas')
 canvas.width=w;canvas.height=h
 return canvas.getContext('2d',{willReadFrequently:true})
}
function typeset(){

 const all=lines.concat('',lines.slice(0,20))
 const editor=surface(width,all.length*stride)
 editor.fillStyle='#0a0b10';editor.fillRect(0,0,width,editor.canvas.height)
 editor.font='22px Consolas, monospace'
 const cw=editor.measureText('m').width
 for(const [i,line] of all.entries()){
  const y=i*stride+22
  editor.fillStyle='#4f6575'
  editor.fillText(String(i%total+1).padStart(2,' '),41,y)
  for(const token of line.matchAll(/\/\/.*$|\b(?:float|vec2|vec3|return)\b|[a-zA-Z_]\w*(?=\()|[0-9]+(?:\.\d+)?|\w+|./g)){
   const w=token[0]
   editor.fillStyle=/^(float|vec2|vec3|return)$/.test(w)?'#6de2bc':/^\d/.test(w)?'#f2c8af':line[token.index+w.length]==='('?'#98c7ef':'#bdccd7'
   editor.fillText(w,107+cw*token.index,y)
  }
 }
 const footer=surface(width,paperHeight)
 footer.fillStyle='#0a0b10';footer.fillRect(0,0,width,paperHeight)
 footer.fillStyle='#10222b';footer.fillRect(0,0,width,49)
 footer.fillStyle='#e5dfca';footer.font='21px Consolas, monospace'
 footer.fillText('Aurora.glsl',40,32)
 footer.fillStyle='#85edc1';footer.textAlign='right'
 footer.fillText('Northern Lights',1036,32)
 // Keep the signature clear of the caption and action buttons on a phone.
 const handle='@worldsinwaveforms'
 footer.font='bold 32px Consolas, monospace'
 footer.textAlign='left'
 const x=round((width-footer.measureText(handle).width-58)/2)
 footer.fillStyle='#78e9c3'
 for(const [i,h] of [6,14,26,12,20,10,4].entries())
  footer.fillRect(x+6*i,25-h/2,4,h)
 footer.fillStyle='#d4fff1'
 footer.fillText(handle,x+58,34)
 return {footer:footer.getImageData(0,0,width,paperHeight).data,
  editor:editor.getImageData(0,0,width,editor.canvas.height).data}
}
const panel=new Uint8ClampedArray(width*paperHeight*4)
function writeCode(t,assets){
 const [y,active]=codeY(t)
 panel.set(assets.footer)
 const end=bodyEnd-bodyTop
 panel.set(assets.editor.subarray(y*bar,(y+end)*bar),bodyTop*bar)
 for(let row=0;row<end;row++){
  const highlight=row>=active&&row<active+stride
  const fade=smooth(end-3,end-107,row)*smooth(0,15,row)
  if(fade===1&&!highlight)continue
  const k=highlight?1:0
  for(let p=(row+bodyTop)*bar;p<(row+bodyTop+1)*bar;p+=4){
   panel[p]=10+(panel[p]-10+4*k)*fade
   panel[p+1]=11+(panel[p+1]-11+22*k)*fade
   panel[p+2]=16+(panel[p+2]-16+19*k)*fade
  }
 }
 return panel
}
