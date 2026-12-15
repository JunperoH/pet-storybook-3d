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

// A coarse scumble plus fine broken strokes, anchored to the fur in bind
// space. Lights, paper, hands and the deep eye ink retain their own palette.
export const pigment=`
  if(edition>0.5 && clay<0.5 && coat.w>0.5){
    vec3 q=coat.xyz;
    vec2 fibre=vec2(q.x+.42*q.z,q.y-.27*q.x-.22*q.z);
    vec2 crossGrain=vec2(q.z-.61*q.y,q.x+.36*q.y);
    float body=noise(fibre*vec2(13.,9.))-.5;
    float tooth=noise(crossGrain*vec2(83.,124.)+body*2.)-.5;
    float brush=noise(fibre*vec2(202.,145.)-tooth*1.5)-.5;
    float warmth=smoothstep(.30,.70,base.r)*(1.-milk);
    float density=(.029*body+.047*tooth+.053*brush);
    outInk+=vec3(1.,.89,.77)*density*(.65+.55*warmth);
    outInk+=warmth*vec3(.004,-.004,-.012);
    outInk-=warmth*vec3(.048,.053,.024)*smoothstep(.29,.47,tooth+.2*body);
    outInk-=milk*vec3(.021,.063,.071)*smoothstep(.29,.45,brush-.4*body);
  }
`
