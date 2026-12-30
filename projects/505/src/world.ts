import * as T from 'three'
import {approach, ease, ripple, surface, braid, echo, orbit, release, returnPath} from '../songs/505/score'
const score=__TAKE__

// The glyphs live on the geometry. Use the footprint of an unwrapped cell
// to filter the atlas, so neighbouring characters never bleed across a seam.
function glyphAtlas(weight:number) {
  const canvas=document.createElement('canvas')
  const chars=".:;!|/+x=5S0%#@M"
  canvas.width=32*chars.length;canvas.height=48
  const g=canvas.getContext('2d')!
  g.font='bold 39px Consolas, monospace'
  g.textAlign='center';g.textBaseline='middle'
  g.fillStyle=g.strokeStyle='white';g.lineWidth=weight*.62
  for(let i=0;i<chars.length;i++){
    g.fillText(chars[i],i*32+16,24);g.strokeText(chars[i],i*32+16,24)
  }
  const texture=new T.CanvasTexture(canvas)
  texture.anisotropy=4
  return texture
}
const lettering=`
  uniform sampler2D atlas;
  float glyph(vec2 cell,float id){
    vec2 uv=(fract(cell)+vec2(id,0.))/vec2(16.,1.);
    vec2 dx=dFdx(cell),dy=dFdy(cell);
    float span=max(length(dx),length(dy));
    float mark=textureGrad(atlas,uv,dx/vec2(16.,1.),dy/vec2(16.,1.)).a;
    return mark*(1.-smoothstep(.105,.24,span));
  }
  // A line of constant apparent width even as the strip turns edge-on.
  float rule(float u,float radius){
    float stepSize=max(.000001,length(vec2(dFdx(u),dFdy(u))));
    float d=abs(fract(u+.5)-.5)/stepSize;
    return (1.-smoothstep(radius-.58,radius+.58,d))*(1.-smoothstep(.12,.32,stepSize));
  }
`

// A continuous contour for each numeral. Each echo occupies a different
// depth plane so the orbit sees the sides of the lettering.
function numerals(){
  const group=new T.Group()
  const zero=new T.Path()
  zero.absellipse(0,0,40,74,0,Math.PI*2,false,0)
  const five=new T.Path()
  five.moveTo(38,70); five.lineTo(-32,70);five.lineTo(-39,4)
  five.bezierCurveTo(-14,31,42,26,42,-23)
  five.bezierCurveTo(42,-82,-21,-87,-43,-51)
  const paths=[five,zero,five].map((path,i)=>new T.CatmullRomCurve3(
    path.getPoints(44).map(p=>new T.Vector3((i-1)*126+p.x,p.y,0)),i===1))
  for(let j=0;j<6;j++){
    const mat=new T.MeshBasicMaterial({color:j===0?0xfff4d8:score.colors[[0,1,2,4,5][j-1]]})
    for(const [i,path] of paths.entries()){
      const tube=new T.Mesh(new T.TubeGeometry(path,200,j===0?2.45:.87,8,i===1),mat)
      tube.position.z=-j*11.5
      group.add(tube)
    }
  }
  group.position.set(130,-128,-1860)
  return group
}

export async function world(width:number,_weight:number){
  const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  const height=Math.round(width*1280/1080)
  renderer.setSize(width*1.5,height*1.5)
  renderer.setClearColor(0x000000)
  const atlas=glyphAtlas(_weight)
  const scene=new T.Scene()
  const cam=new T.PerspectiveCamera(2*Math.atan(380/640)*180/Math.PI,1080/1280,.5,8000)
  const cover=await new T.TextureLoader().loadAsync('/session/cover.png')
  const uniforms={atlas:{value:atlas},photo:{value:cover},time:{value:0},opening:{value:0},glow:{value:1},charge:{value:0},twist:{value:0}}
  const wall=new T.PlaneGeometry(640,640,160,160)
  const pos=wall.attributes.position
  for(let i=0;i<pos.count;i++){
    const x=pos.getX(i),y=pos.getY(i)
    const roof=134+x*.373, ground=-210-x*.175
    const z=(x-130)*.4+Math.max(0,ground-y)*1.4-Math.max(0,y-roof)*1.1
    pos.setXYZ(i,x*(1-z/640),y*(1-z/640),z)
  }
  const facade=new T.ShaderMaterial({uniforms,vertexShader:`
    varying vec2 vUv;
    void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
  `,fragmentShader:`
    ${lettering}
    uniform sampler2D photo;
    uniform float opening,glow;
    varying vec2 vUv;
    float luma(vec3 rgb){return dot(rgb,vec3(.2126,.7152,.0722));}
    void main(){
      vec2 p=vUv*640.;
      vec2 d=abs(p-vec2(450.,192.));
      if(d.x<18.*opening && d.y<37.*opening)discard;
      // Smooth sensor noise without thresholding the dark brickwork.
      vec2 dx=vec2(.0013,0.);
      vec3 a=texture2D(photo,vUv+dx).rgb,b=texture2D(photo,vUv-dx).rgb;
      vec3 c=texture2D(photo,vUv+dx.yx).rgb,e=texture2D(photo,vUv-dx.yx).rgb;
      vec3 rgb=texture2D(photo,vUv).rgb*.52+(a+b+c+e)*.12;
      float y=luma(rgb);
      float edge=length(vec2(luma(a-b),luma(c-e)));
      float chroma=max(rgb.r,rgb.b)-min(rgb.g,rgb.b);
      float sky=smoothstep(-2.,2.,p.y-454.-(p.x-320.)*.373);
      float shade=max(0.,y-.066)*(1.54-.94*sky);
      float exposure=clamp((y-.076)*3.5+edge*.9,0.,1.);
      vec2 cell=vUv*vec2(148.,98.);
      vec2 tile=floor(cell);
      float tone=luma(textureLod(photo,(tile+.5)/vec2(148.,98.),1.45).rgb);
      float id=floor(clamp((tone-.075)*36.+mod(tile.x+tile.y*3.,4.),0.,15.));
      float letters=glyph(cell,id);
      float fine=glyph(cell*3.,mod(id+floor(cell.y*3.),12.));
      float detail=mix(letters,fine,smoothstep(20.,38.,1./max(.0001,length(fwidth(cell)))));
      float rim=smoothstep(.035,.32,edge)*.33;
      vec3 stone=vec3(1.,.98,.93)*(shade+rim+detail*exposure*.85);
      float lit=max(smoothstep(.035,.11,chroma),smoothstep(.23,.5,y));
      vec3 ink=mix(stone,rgb*(1.08+detail*.36)*glow,lit);
      float border=min(min(p.x,p.y),min(640.-p.x,640.-p.y));
      gl_FragColor=vec4(ink*smoothstep(0.,12.,border),1.);
    }
  `})
  scene.add(new T.Mesh(wall,facade))
  for(const side of [-1,1])for(const vertical of [true,false]){
    const frame=new T.BoxGeometry(vertical?1.3:37,vertical?75:1.5,18)
    const mesh=new T.Mesh(frame,new T.ShaderMaterial({
      uniforms,
      vertexShader:`
        varying vec3 local;
        void main(){local=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
      `,
      fragmentShader:`
        ${lettering}
        varying vec3 local;
        void main(){
          vec2 st=vec2(local.z,local.x+local.y);
          float rails=rule(st.x/4.5,1.);
          float ticks=rule(st.y/2.,.76)*smoothstep(5.,8.,abs(local.z));
          float type=glyph(st*vec2(1.,.58),mod(floor(st.y*.58)+5.,12.));
          vec3 color=vec3(1.,.84,.56)*(.035+rails*.44+ticks*.3+type*.32);
          gl_FragColor=vec4(color,1.);
        }`
    }))
    mesh.position.set(130+(vertical?side*18:0),-128+(vertical?0:side*37),-19)
    mesh.add(new T.LineSegments(new T.EdgesGeometry(frame),new T.LineBasicMaterial({color:0xffdf98})))
    scene.add(mesh)
  }
  const colors=score.colors.map(c=>new T.Color(c).convertLinearToSRGB())
  const tunnel=new T.Group()
  tunnel.position.set(130,-128,0)
  scene.add(tunnel)
  const sign=numerals()
  scene.add(sign)
  for(let i=0;i<10;i++){
    const mat=new T.ShaderMaterial({
      side:T.DoubleSide,uniforms:{...uniforms,id:{value:i},tint:{value:colors[i%colors.length]}},
      vertexShader:`
      uniform float id,time,charge,twist;
      varying vec2 v; varying float fog;
      void main(){
        float z=uv.y*2700.;
        float chamber=smoothstep(920.,1510.,z);
        float phase=z*.008+time*.65;
        float a=id*.62831853+z*.003+twist+sin(phase+id*.62831853)*.26;
        float r=34.+smoothstep(0.,220.,z)*(79.+sin(id*.62831853+z*.011+time*.79)*25.+charge*32.);
        r+=chamber*(530.+70.*cos(phase+id));
        a+=(uv.x-.5)*(.395+.09*sin(id+z*.016));
        vec3 p=vec3(cos(a)*r+sin(z*.006)*r*.29,sin(a)*r+cos(z*.005)*r*.2,-z-30.);
        vec4 eye=modelViewMatrix*vec4(p,1.);
        fog=smoothstep(0.,55.,-eye.z)*(1.-smoothstep(470.,1470.,-eye.z));
        v=vec2(uv.x,z);
        gl_Position=projectionMatrix*eye;
      }`,fragmentShader:`
      varying vec2 v; varying float fog;
      ${lettering}
      uniform float id,time,glow; uniform vec3 tint;
      void main(){
        // Ruled edge rails, sparse rungs and a separate band of type.
        float edge=rule(v.x,1.7);
        float rails=rule(v.x*4.,.88);
        float ribs=rule(v.y/34.,.65);
        vec2 cell=vec2(v.x*8.,v.y/7.8);
        vec2 tile=floor(cell);
        float symbol=mod(tile.x*3.+tile.y+id*2.,16.);
        float mark=glyph(cell,symbol);
        float pulse=.83+.17*sin(v.y*.025-time*2.5+id);
        float strength=.052+edge*.65+rails*.46+ribs*.17+mark*.90;
        vec3 c=tint*strength*pulse*glow;
        gl_FragColor=vec4(c*fog,1.);
      }`})
    const band=new T.Mesh(new T.PlaneGeometry(1,1,12,960),mat)
    band.frustumCulled=false
    tunnel.add(band)
  }
  // Six strings curve around the digits and relax with the last chord.
  for(let i=0;i<6;i++){
    const material=new T.ShaderMaterial({
      side:T.DoubleSide,transparent:true,depthWrite:false,
      uniforms:{...uniforms,string:{value:i},tint:{value:colors[i]}},
      vertexShader:`
        uniform float time,string,charge;
        varying float fade;
        void main(){
          float x=(uv.x-.5)*1630.;
          float phase=x*.009+string*.19-time*1.7;
          float wave=sin(phase)*(.24+charge)+.3*cos(phase*1.3);
          float a=string-2.5;
          float y=(91.+wave*78.+a*8.)*sin(x*.006+time*.35)+a*4.;
          float z=-2080.+230.*cos(x*.006+time*.55)+a*12.;
          y+=(uv.y-.5)*2.45;
          fade=smoothstep(8.6,11.,time)*(1.-smoothstep(29.,31.8,time));
          float quiet=smoothstep(13.,16.,time)*(1.-smoothstep(24.,28.,time));
          fade*=1.-quiet*.78*(1.-smoothstep(150.,315.,abs(x)));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(x,y,z,1.);
        }`,fragmentShader:`
        uniform vec3 tint;
        varying float fade;
        void main(){gl_FragColor=vec4(tint,.84*fade);}`
    })
    const filament=new T.Mesh(new T.PlaneGeometry(1,1,340,1),material)
    filament.frustumCulled=false
    tunnel.add(filament)
  }
  let seed=score.seed
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const spray=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial(),140)
  const motes=Array.from({length:spray.count},(_,i)=>{
    spray.setColorAt(i,new T.Color(score.colors[i%7]))
    return {angle:rand()*Math.PI*2,reach:rand(),depth:rand(),size:.14+rand()*.58}
  })
  spray.frustumCulled=false
  tunnel.add(spray)
  const matrix=new T.Matrix4()
  return (t:number,bass:number,high:number)=>{
    const {x,depth,u}=approach(t)
    const {glow,open}=surface(t,high)
    const {arc,phase}=ripple(t,bass)
    const {yaw,radius}=orbit(t)
    const {decay}=release(t)
    const room=echo(t,bass)
    sign.visible=room>.001
    sign.scale.setScalar(Math.max(.001,room))
    sign.rotation.z=.09*Math.sin(t*.83)
    const angle=yaw-.07
    const centre=new T.Vector3(130,-128,-1860)
    const eye=centre.clone().add(new T.Vector3(radius*Math.sin(angle),75*Math.sin(.51*t),radius*Math.cos(angle)))
    const turn=ease((t-10.2)/4.5)*(1-ease((t-25.8)/4.4))
    const into=ease((t-6)/2.3)*(1-ease((t-31)/3))
    const back=returnPath(t)
    const z=t<6?depth:t>=34?back.depth:(t<20?-213.333*(t-6):-225.882*(34-t))
    const cx=t<6?x:t<34?130:130*(1-back.travel)
    const cy=t<6?-128*ease(u):-128*(1-back.travel)
    cam.position.set(cx+into*43*Math.sin(t*.94),cy+into*28*Math.cos(phase*.71),z)
    cam.position.lerp(eye,turn)
    const lead=ease(t/3)*(1-ease((t-3)/3))
    const aim=new T.Vector3(cx+into*24*Math.sin(t*.94+.92)+lead*22,cy+into*23*Math.cos(phase*.71+.58)-lead*15,z-190)
    aim.lerp(centre,Math.max(turn,ease((t-9)/2.7)*(1-ease((t-29)/2.7))))
    cam.lookAt(aim)
    cam.rotateZ(lead*.045+into*((1-turn)*.47*Math.sin(phase*.6)+turn*.09*Math.cos(phase*.37)))
    uniforms.time.value=t;uniforms.glow.value=glow;uniforms.opening.value=open
    uniforms.charge.value=arc*(1-decay*.6)
    uniforms.twist.value=braid(t)
    spray.visible=t>5.36&&t<7.8
    if(spray.visible){
      const burst=ease((t-5.36)/1.6)
      motes.forEach(({angle,reach,depth,size},i)=>{
        const r=(.48+reach)*burst
        const a=angle+.6*burst
        const s=size*burst
        matrix.makeRotationZ(a).scale(new T.Vector3(s*3,s,1))
        matrix.setPosition(Math.cos(a)*(13+r*134),Math.sin(a)*(23+r*129),-18-depth*370)
        spray.setMatrixAt(i,matrix)
      })
      spray.instanceMatrix.needsUpdate=true
    }
    tunnel.visible=open>0
    renderer.render(scene,cam)
    return renderer.domElement
  }
}


