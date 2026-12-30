// Assign the three layers of type in the lettering to the actual inked
// cells of the folded map. Keep this assignment stable across the flight.
let landing=null
const flightCells=[]
function destination(cell,column,row){
  if(!landing)flightCells.push({cell,x:5*column+2.5,y:7*row+3.5})
}
function bindLetters(){
  const order=script.map(([x,y],j)=>({x,y:y-.121*x,j})).sort((a,b)=>a.x-b.x)
  const sorted=flightCells.slice().sort((a,b)=>a.x-b.x)
  const byY=(a,b)=>a.y-b.y
  landing=Array.from({length:script.length},()=>[])
  // Nearby strokes share a band of paper. Keep their vertical order, so
  // the loops open into pleats without breaking into pixel noise.
  const count=12
  for(let band=0;band<count;band++){
    const section=list=>list.slice(floor(list.length*band/count),floor(list.length*(band+1)/count)).sort(byY)
    const strokes=section(order),paper=section(sorted)
    const n=strokes.length*3
    for(let i=0;i<n;i++){
      const q=paper[floor(i*paper.length/n)]
      const j=strokes[floor(i/3)].j
      const side=q.y<585?-1:1
      const row=(q.y-590)/760,col=(q.x-540)/300
      const delay=.314*(col+.51)+.063*abs(row)+.026*R(q.cell)
      const duration=.515+.039*R(q.cell+1)
      landing[j].push({q,side,row,col,delay,duration})
    }
  }
}
function settle(u){
  if(!landing)bindLetters()
  for(const row of landing)for(const mark of row){
    const p=ease(mark.delay,mark.delay+mark.duration,u)
    mark.p=p
    mark.q.cover=ease(.88,.999,p)
  }
}
// The lettering moves continuously along curled paths. As each character
// seats itself it takes the shape and color of its destination glyph.
function flyHome(j,x,y,w,t,power){
  const layers=landing[j],k=j%2
  for(let l=0;l<3;l++){
    const {q,p,side,row,col}=layers[l]
    if(p>=1)continue
    const bend=sin(PI*p),v=sin(tau*p)
    const fromX=x+(l===1?-w:l===2?w:0),fromY=y+(l===1?4:l===2?-3:0)
    const X=mix(fromX,q.x,p)+bend*(112*sin(5*row+4*p)+42*side)+v*col*80
    const Y=mix(fromY,q.y,p)+bend*(142*cos(4*col+3*p)+92*row)+v*side*32
    const c=l===0?(k?4:0):l===1?(k?5:2):0
    const ch=l===0?'WM#%X'[j%5]:l===1?'+':'*'
    const a=(l===1?.83:l===2?.95:1)*(1-.47*bend)*(1-q.cover)
    dot(X,Y,mix(l?7:7.6+power,5,p),p>.57?(l===1?2:14):c,ch,a)
  }
}
