import {pet} from './profile.js'
const rgb=s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255)
const P=Object.fromEntries(Object.entries(pet.palette).map(([k,v])=>[k,v&&rgb(v)]))
const marks=pet.marks.map(m=>({...m,ink:rgb(m.color)}))
const sat=x=>Math.min(1,Math.max(0,x))
function set(c,col,relief=.14){
  if(!col)return
  ;[c.r,c.g,c.b]=col
  c.a=relief
}
function wash(c,col,t){
  c.r+=(col[0]-c.r)*t;c.g+=(col[1]-c.g)*t;c.b+=(col[2]-c.b)*t
}
const line=rgb('#221816'),paper=rgb('#fff1ce')

// x,y,z stay in the original local coordinate system so markings do not
// swim as we move between the eight view drawings. Modify this file in a
// working copy for details that aren't captured by the profile.
export function finish(o,i,p,c,angle,head,x,y,z){
  const g=o.parent.name, k=o.parent.children.indexOf(o)
  const region=head?'head':'body'
  const base=c.r>.94&&c.g>.80&&c.b>.57?'cream':c.r<.84?'shadow':c.g>.602?'light':'coat'
  let markable=true
  if(g==='眼窝与眉弓'){
    const s=o.parent.parent.scale.x<0?-1:1
    const a=pet.eyeSize
    if(k<7){
      p.x=s*.342+(p.x-s*.342)*a
      p.y=.028+(p.y-.028)*a+.011
      p.z+=.03*(a-1)
    }
    if(k===2){
      // The iris is a dome sampled in concentric rings. Keep the pupil
      // registered to its surface even when the socket turns in profile.
      const ring=Math.ceil(i/56),a=(i-1)%56*Math.PI/28
      const radius=Math.sin(ring*Math.PI/28)
      const turn=Math.abs(angle)===44?.216:0
      const d=Math.hypot(radius*Math.cos(a)+.075+s*Math.sign(angle)*turn,radius*Math.sin(a)-.137-turn)
      set(c,line,.025)
      wash(c,P.iris,sat((d-.68)*12)*(.31+.51*sat((.073-y)*6)))
    }else if(k===3){
      set(c,paper,.015)
      wash(c,P.muzzle,.54)
    }else if(k===4)set(c,paper,.015)
    else if(k===5||k===6)set(c,line,.025)
    else if(k<2){
      set(c,k===0?P.shadow:line,.05)
      if(k===0)wash(c,P.coat,.52)
    }
    else{
      set(c,P.brow,.06)
      wash(c,P.coat,.10)
      if(k===7)wash(c,P.coat,.64)
      if(k===10)wash(c,paper,.13)
    }
    markable=false
  }else if(g==='唇线'||g==='肝棕色鼻头'||g==='右侧'&&k===0||g==='左侧'&&k===0){
    const pad=g==='肝棕色鼻头'&&k===0
    set(c,pad?P.nose:line,.12)
    if(pad) {
      // A single tapered glint follows the upper roll of the nose.
      const t=(y+.268)+.85*x*x+.03*x
      wash(c,paper,.27*sat(1.6-Math.abs(t)*77)*sat((z-1.42)*45)*sat((.141-Math.abs(x))*31))
    }
    if(g==='唇线'){
      wash(c,P.nose,.56)
      wash(c,P.brow,.14+.13*sat(Math.abs(x)*5))
    }
    markable=false
  }else if(g==='奶油胡须与下巴'||g==='右侧'||g==='左侧'){
    set(c,P.muzzle,.09)
    const chin=g==='奶油胡须与下巴'&&(k===5||k===7)
    const tips=g!=='奶油胡须与下巴'&&k>=5&&k<=8
    const turn=sat((.91-z)*2.2)*sat((-.32-y)*3)
    wash(c,P.brow,.18*turn+(chin?.19:tips?.11:0))
    if(chin)wash(c,P.shadow,.16*sat((-.67-y)*4))
    if(g==='奶油胡须与下巴'&&k===4)wash(c,P.shadow,.16)
  }else if(g==='眉间三瓣白斑')set(c,P.blaze)
  else if(g==='头顶翘毛'){
    set(c,k>=11&&k<=15?P.crest:k<5||k===9||k===10?P.coat:P.light,.07)
    if(k>=9){
      p.y=.71+(p.y-.71)*pet.crestHeight
      p.z-=.075*(1-pet.crestHeight)
    }
  }else if(g==='鬓角与面颊')set(c,k===4||k===1?P.light:k===3||k===6?P.shadow:P.coat)
  else if(g==='立耳'||g==='波浪垂耳'){
    set(c,g==='立耳'?(k===0?P.ear:k===1?P.earLight:P.light):
      ([7,8,13,14,15].includes(k)?P.earLight:k===10||k===18?P.coat:P.ear),.085)
    const f=pet.earScale-1
    p.y+=(p.y-.43)*f
    p.x+=(p.x-Math.sign(p.x)*.72)*.08*f
  }else if(g==='朱红项圈'){
    set(c,P.collar,.09);markable=false
  }else if(g==='奶白胸毛')set(c,P.bib,.07)
  else if(g.startsWith('颌下')&&(k>=9&&k<=12||k===0))set(c,P.bib,.16)
  else if(g.includes('尾尖')){
    set(c,(k>=7&&k<=10||k===13)?P.tailTip:P[base]||P.coat)
    p.x+=Math.max(0,p.x-.55)*(pet.tailLength-1)
  }else if(g.startsWith('前肢')&&k===0||g.startsWith('后肢')&&k===9)
    set(c,g.endsWith('左')?P.leftSock:P.rightSock)
  else if(g.startsWith('前肢')&&(k===2||k===3)||g.startsWith('后肢')&&k>=10){
    set(c,P.shadow,.05);markable=false
  }else set(c,P[base]||P.coat,.23)

  if(!head && o.userData.tint){
    const [key,amount]=o.userData.tint
    wash(c,P[key],amount)
  }
  if(markable)for(const m of marks){
    if(m.region!==region)continue
    const d=((x-m.center[0])/m.radius[0])**2+((y-m.center[1])/m.radius[1])**2+((z-m.center[2])/m.radius[2])**2
    if(d<1)wash(c,m.ink,sat((1-d)*14))
  }
  if(head){
    if(['奶油胡须与下巴','左侧','右侧','唇线','肝棕色鼻头'].includes(g)){
      p.z+=(pet.muzzleLength-1)*Math.max(0,p.z-.615)
      // A short snout lifts toward the eyes. Keep its bridge below the lower lid.
      const upper=sat((p.y+.31)/.28)
      p.y+=(1-pet.muzzleLength)*.13*(1-upper)-.043*upper
      p.x*=1+.25*(pet.muzzleLength-1)
    }
    p.x*=pet.faceWidth
    p.multiplyScalar(pet.headScale)
  }else if(!g.includes('尾尖')){
    const t=sat((p.y-.29)/.64)*sat((3.1-p.y)/.92)
    p.x*=1+t*(pet.bodyWidth-1)
    if(!P.collar&&g.startsWith('颌下')&&k===0){
      const base=sat((2.95-p.y)/.41)
      p.y-=.22*base
      p.x*=1+.18*base
    }
    if(!P.collar&&g==='奶白胸毛'&&k===0){
      const root=sat((p.y-2.08)/.47)
      p.y+=.21*root
      p.z+=.123*root
    }
    if(g.startsWith('前肢')){
      const h=g.endsWith('左')?pet.leftSockHeight:pet.rightSockHeight
      const at=g.endsWith('左')?.492:.52
      p.y+=at*(h-1)*sat((p.y-.27)/(at-.27))*sat((1.40-p.y)/(1.40-at))
    }
  }
}
