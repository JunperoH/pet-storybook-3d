import {BufferAttribute} from 'three'

// Four strokes on the existing brow rig. Each drawing specifies the start,
// the two cubic controls on each edge and a common tip in the portrait plane.
// Width tapers independently on the two sides, like a loaded brush lifting.
const arch=[
  [307,337, 320,322,344,332, 320,334,335,338, 354,358],
  [314,310, 328,286,371,296, 335,302,366,338, 384,362],
  [314,308, 325,290,341,284, 329,298,339,300, 356,285],
  [326,301, 347,287,399,301, 353,305,377,329, 402,353]
]
const colors=[0xac5417,0xffd288,0xffe6ad,0xffe4ad]
export function accent(o,i,p,c,view){
  const k=o.parent.children.indexOf(o)-7
  if(k<0||k>3)return
  const side=o.parent.parent.scale.x<0?-1:1
  // Let the large ivory brush mark catch the light over the low eye
  // when facing forward. The other arch stays amber in the fringe.
  if(view===0&&k>=2){
    const t=Math.floor(i/14)/15
    const lift=Math.sin(Math.PI*t)
    if(side>0){
      const w=(k===2?.012:.014)*lift*Math.cos(i%14*Math.PI/7)
      p.y+=.043+.019*lift-w*.8
      p.x+=.006+(k===2?.024:.070)*t-w*.60
      p.z+=.046-.029*t
      c.r=1;c.g=.885;c.b=.641;c.a=.06
    }else{
      p.y+=.034+.026*lift
      p.z+=.027
    }
    return
  }
  if(side*view!==44&&side*view!==82)return
  const mix=side*view===44?.99:.27
  const [x,y,ax,ay,bx,by,cx,cy,dx,dy,tx,ty]=arch[k]
  const a=(i%14)*Math.PI/7, r=(1+Math.cos(a))*.5, l=1-r
  const t=Math.floor(i/14)/(o.geometry.attributes.position.count/14-1), u=1-t
  const curve=(start,c1,c2,c3,c4,end)=>
    u*u*u*start+3*u*u*t*(l*c1+r*c3)+3*u*t*t*(l*c2+r*c4)+t*t*t*end
  const X=curve(x,ax,bx,cx,dx,tx), Y=curve(y,ay,by,cy,dy,ty)
  const h=side*p.x
  const right=(X-363)/199.68-(.604297*h+.353931*p.y-.713833*p.z)
  const down=(Y-430)/199.68-(.214475*h-.935110*p.y-.282080*p.z)
  const lift=[.017,.005,.037,.057][k]*(1-.48*t)
  p.x+=side*mix*(.604297*right+.214475*down+.767*lift)
  p.y+=mix*(.353931*right-.935110*down-.017*lift)
  p.z+=mix*(-.713833*right-.282080*down+.641*lift)
  const hex=colors[k]
  c.r+=((hex>>16)/255-c.r)*mix
  c.g+=(((hex>>8)&255)/255-c.g)*mix
  c.b+=((hex&255)/255-c.b)*mix
  c.a=.055
}

// Follow the actual sweep of each curl, including the part around the back.
// The width coordinate is continuous across the last triangle of a ring.
// Volumes without a guide get a softer grain, while eyes and trim stay clear.
export function bindBrush(g,pieces){
  const data=new Float32Array(4*g.attributes.position.count)
  let start=0
  for(const o of pieces){
    const group=o.parent.name,k=o.parent.children.indexOf(o)
    const n=o.geometry.attributes.position.count,first=start
    start+=n
    if(group==='眼窝与眉弓'&&k<7||group==='唇线'||group==='肝棕色鼻头'||
       (group==='左侧'||group==='右侧')&&k===0||
       (group.startsWith('前肢')||group.startsWith('后肢'))&&n===125)continue
    // Body lock, ear fall and guided head sweep have different end caps.
    const body=n===19*16+2,ear=(n-1)%(6*16)===0,head=n%(5*14)===14
    const sides=body||ear?16:head?14:0
    const seed=(first*.618033989)%1
    // w=-1 is fabric, 0 skips trim, 1/2 identify volume/lock, 3/4 add chin shade.
    const kind=group==='朱红项圈'?-1:(sides?2:1)+(group.startsWith('颌下')?2:0)
    for(let j=0;j<n;j++){
      const i=(first+j)*4
      data[i+2]=seed
      data[i+3]=kind
      if(!sides)continue
      const a=2*Math.PI*(j-(body?1:0))/sides
      const pole=(body&&j===0)||((body||ear)&&j===n-1)
      data[i]=pole?0:body?Math.sin(a):Math.cos(a)
      const row=body?Math.ceil(j/sides):Math.floor(j/sides)
      data[i+1]=row/(body?20:ear?(n-1)/sides:n/sides-1)
    }
  }
  g.setAttribute('brush',new BufferAttribute(data,4))
  // The live position is blended between views. Keep grain on the same
  // point of the coat during that blend, even on volumes without a guide.
  g.setAttribute('coatPoint',g.attributes.position.clone())
}

// Scumble and dry-brush marks are attached to the sculpture, so their
// direction turns with the ear, wrist or tail instead of the viewport.
export const pigment=`
  if(edition>0.5 && clay<0.5 && coat.w>0.5 && stroke.w<-.5){
    float dye=noise(vec2(coat.x+.46*coat.z,coat.y)*86.)-.5;
    outInk=mix(base*.80,base+vec3(.061,.072,.081),smoothstep(.09,.62,tone+dye*.15))+.084*dye;
  }else if(edition>0.5 && clay<0.5 && coat.w>0.5 && stroke.w>0.5){
    vec3 q=coat.xyz;
    float seed=stroke.z;
    float lock=1.-mod(floor(stroke.w+.5),2.);
    vec2 surface=vec2(q.x+.71*q.z,q.y-.17*q.x-.25*q.z);
    vec2 uv=mix(surface,stroke.xy*vec2(.16,1.),lock)+seed*11.;
    float swash=noise(uv*vec2(19.,6.))-.5;
    float grit=noise(surface*97.)-.5;
    float fibre=noise(uv*vec2(78.,10.)+swash*.7+grit*.35)-.5;
    float bristle=noise(uv*vec2(147.,16.)+grit*.57+swash*.48)-.5;
    float drag=fibre+.56*grit+.57*swash+.45*bristle;
    float edge=abs(stroke.x);
    float rim=lock*smoothstep(.54,.88,edge+.45*drag);
    float shade=clamp(.42*ao+.30*rim+.33*(1.-smoothstep(.02,.45,tone+drag*.5))
                 +.46*smoothstep(.19,.46,drag),0.,1.);
    // Lay ochre underneath ivory, then pull a few cream bristles across it.
    float cream=smoothstep(.74,.94,base.r)*smoothstep(.54,.79,base.g)*smoothstep(.42,.59,base.b);
    float umber=shade+step(2.5,stroke.w)*(.25+.36*smoothstep(2.9,3.42,q.y));
    outInk-=cream*vec3(.170,.253,.265)*umber;
    outInk-=cream*vec3(.000,.026,.042);
    outInk+=cream*vec3(.053,.099,.118)*smoothstep(.15,.51,-drag);
    // Dark, low-chroma coats pick up cool, broken glints along the bends.
    float dark=(1.-smoothstep(.34,.58,base.r))*(1.-smoothstep(.1,.22,abs(base.r-base.b)));
    float glint=lock*smoothstep(.33,.73,.53-edge+.86*drag+.32*seed)*
                smoothstep(.17,.73,tone+.43*swash+.25*seed)*(1.-.64*ao);
    float slate=smoothstep(.22,.32,base.r);
    outInk+=dark*(vec3(.063,.086,.102)*glint-vec3(.072,.077,.081)*shade
             +vec3(.036,.021,.008)-slate*vec3(.035,.056,.091)*(1.-.81*glint));
    outInk+=vec3(1.,.83,.62)*(.046*swash+.076*grit+.046*fibre+.083*bristle);
    // Flecks of the underprint show where individual bristles skip.
    outInk+=dark*vec3(.114,.068,.027)*smoothstep(.33,.57,grit-bristle*.45);
  }
`
