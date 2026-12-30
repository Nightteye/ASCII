function panel(b) {
  const c=ctx
  function text(s,x,y,color,weight=false,size=20) {
    c.fillStyle=color;c.font=(weight?'bold ':'')+size+'px Consolas, monospace';c.fillText(s,x,y)
  }
  c.fillStyle='#070b0d';c.fillRect(0,1240,W,680)

  text('CrawlingBack.js',84,1273,'#b4b4c5')
  let y=1301,prev
  const count=b
  
  const [start,...names]=pages.findLast(([n])=>n<=b)
  for(const name of names){
    const first=score.findIndex(line=>line.startsWith('function '+name+'('))
    const last=score.indexOf('}',first)
    const index=floor(b-start)
    if(prev!==undefined){
      if(first>prev+1)text('...',136,y,'#7d7d92')
      y+=27
    }
    prev=last
    for(let j=first;j<=last;j++){
      const active=j===first+1+index%(last-first-1) && name===names[floor((b-start)/3)%2]
      if(active){
        c.fillStyle='#182528';c.fillRect(0,y-20,W,27)
        text('>',59,y,'#f5e7bc')
      }
      text(String(j+1).padStart(3),82,y,'#6c6e83')
      text(score[j],138,y,active?'#fffcef':'#cdd0df',active)
      y+=27
    }
  }
  c.fillStyle='#000';c.fillRect(0,0,W,76)
  text('bar '+(floor(count/4)+1)+'   beat '+(floor(count)%4+1),72,51,'#dadbe5',false,21)
  text('Do I Wanna Know?  /  Arctic Monkeys',596,51,'#dadbe5',false,21)

}



