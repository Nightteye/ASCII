const score=source.split('\n')
const pages=[[0,'answer','separate'],[8,'separate','reflection'],[20,'reflection','drive'],[31,'drive','bends'],[54,'bends','home'],[66,'answer','separate']]
const turns=[-2,13,28,44,59,74,90,105,120,136,151,167,182,198,212,228,243,259,274,293,312,325,338,351,363,380,396,411,427,441,457,472,488,503,519,534,549,565,580,595,611,626,641]
const heights=[14,23,30,39,45,61,69,82,90,96,100,100,96,90,82,69,61,45,39,30,37,29,8,29,37,45,61,69,82,90,96,100,100,96,90,82,69,61,45,39,30,23,14]
function cover(x,t){
 let r=x*639/1080,i=0
 while(i<41&&r>turns[i+1])i++
 let u=(r-turns[i])/(turns[i+1]-turns[i])
 let b=t*85/60
 let motion=.087*sin(tau*b)*cos(x/145)+.037*sin(tau*(b/4+x/1080))
 let impact=.26*bell((abs(x-540)-540*t)/99)*ease(0,.17,t)*(1-ease(.9,1.24,t))
 return 635+1.69*mix(heights[i],heights[i+1],ease(0,1,u))*cos(Math.PI*(i+u))*(1+motion+impact)
}
