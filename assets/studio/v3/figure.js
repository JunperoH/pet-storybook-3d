// Coordinates are in the unposed skeleton's frame. Positive turn shows the
// dog's left flank. The last four controls spread the bib, comb the shoulder
// towards the back, tuck the waist and lift the tail brush respectively.
const drawings = {
  0:    {turn: 0,    fan: 0,    comb: 0,    tuck: .02, brush: 0},
  44:   {turn: .82,  fan: .115, comb: .10,  tuck: .10, brush: .07},
  '-44':{turn: -.74, fan: .086, comb: .085, tuck: .08, brush: .02},
  82:   {turn: 1,    fan: .145, comb: .19,  tuck: .17, brush: .14},
  '-82':{turn: -1,   fan: .128, comb: .16,  tuck: .16, brush: .03},
  135:  {turn: .57,  fan: .066, comb: .092, tuck: .12, brush: .08},
  '-135':{turn: -.6, fan: .062, comb: .070, tuck: .13, brush: .01},
  180:  {turn: 0,    fan: 0,    comb: .012, tuck: .06, brush: .03},
}
function ease(a,b,x) {
  const t=Math.max(0,Math.min(1,(x-a)/(b-a)))
  return t*t*(3-2*t)
}
const bell=(x,center,width)=>Math.exp(-(((x-center)/width)**2))
const lean=y=>.16*ease(1.7,3.56,y)

// body.lock makes 19 rings of 16 vertices between two poles. Tighten a
// lock about its own curved centreline using the diametrically opposite
// sample. This leaves the centre, root and point where the artist put them.
function taper(o,i,p,amount) {
  if(i===0 || i===305)return
  const q=o.geometry.attributes.position
  const j=(i-1)%16<8 ? i+8 : i-8
  p.x+=(q.getX(j)-p.x)*amount*.5
  p.y+=(q.getY(j)-p.y)*amount*.5
  p.z+=(q.getZ(j)-p.z)*amount*.5
}

// Seven drawn pairs of cubic edges. Each row is root, the two controls
// of the left edge, the two controls of the right edge, point, its depth
// position, and half the thickness of the lock.
const bib=[
  null,
  [-.12,2.52, -.36,2.36, -.68,2.31, -.14,2.15, -.47,2.35, -.738,2.10, .716,.081],
  [-.13,2.47, -.25,2.22, -.78,2.10, -.08,2.06, -.37,2.07, -.621,1.63, .772,.124],
  [ .13,2.48,  .07,2.10,  .29,2.05,  .21,2.16,  .58,2.18,  .498,1.66, .809,.116],
  [ .14,2.54,  .11,2.27,  .33,2.14,  .28,2.28,  .34,2.24,  .556,2.08, .737,.077],
  [-.12,2.17, -.44,1.93, -.56,1.55, -.02,1.78, -.33,1.53, -.357,1.19, .813,.128],
  [ .04,2.18, -.07,1.77,  .19,1.63,  .32,1.91,  .42,1.54,  .171,1.22, .789,.127],
  [-.05,2.05, -.28,1.68, -.29,1.18,  .25,1.74, -.06,1.31,  .038,.906, .824,.142],
]
// The pale curl at the throat has three distinct beats. The longest crosses
// the upper edge of the collar, the shortest turns up under the ear.
const curls=[
  [.098,2.955, .039,2.794,-.226,2.77, .253,2.51,-.115,2.588,-.201,2.41, .087],
  [-.085,2.954,-.25,2.84,-.209,2.659,.057,2.712,-.184,2.528,-.367,2.667,.067],
  [.301,2.794,.178,2.628,.043,2.723,.295,2.535,.11,2.482,-.139,2.59,.078],
]
function throat(n,i,t,p,v) {
  const [x,y,ax,ay,bx,by,cx,cy,dx,dy,tx,ty,d]=curls[n-10]
  const a=(i-1)*Math.PI/8, r=(1+Math.sin(a))*.5,l=1-r
  const u=1-t, k0=u*u*u,k1=3*t*u*u,k2=3*t*t*u,k3=t*t*t
  const h=k0*x+k1*(r*ax+l*cx)+k2*(r*bx+l*dx)+k3*tx
  const z=(.074+d*Math.cos(a))*4*u*t+.025*k3
    +(n===12?.05:.103*k0)
  const swing=.81*v.turn, reach=Math.abs(v.turn)
  p.x=.074+h*Math.cos(swing)+z*Math.sin(swing)
  p.y=k0*y+k1*(r*ay+l*cy)+k2*(r*by+l*dy)+k3*ty
    + (1-reach)*(n===10?.113*k3:-.043*k0)
  p.z=.948-h*Math.sin(swing)+z*Math.cos(swing)
}
function chest(n,i,t,p,v) {
  if(n===0) {
    // The undercoat stays inside the clefts, especially in the bottom tier.
    const neck=ease(2.04,2.49,p.y)
    p.x=(p.x-lean(p.y))*(.51+.42*neck)-.04+.075*neck
    p.z+=.023-.045*neck
    return
  }
  const [x,y,ax,ay,bx,by,cx,cy,dx,dy,tx,ty,tz,d]=bib[n]
  const a=2*Math.PI*((i-1)%16)/16
  const r=(1+Math.sin(a))*.5, l=1-r
  const u=1-t, k0=u*u*u,k1=3*t*u*u,k2=3*t*t*u,k3=t*t*t
  const side=Math.sign(tx)*v.turn
  const arc=4*t*u
  // The nearer point sweeps back and up. The far point curls forward.
  // A profile reveals distinct notches in Z as the XY edges overlap.
  p.x=k0*x+k1*(r*ax+l*cx)+k2*(r*bx+l*dx)+k3*tx
    + v.turn*(.068*arc+(n===7?.117:.05)*t*t)
  p.y=k0*y+k1*(r*ay+l*cy)+k2*(r*by+l*dy)+k3*ty
    + t*t*(n===7 ? -.058*Math.abs(v.turn) : .103*side)
  p.z=k0*(n<5?.624:.746)+k1*.913+k2*.875+k3*tz+Math.cos(a)*d*arc
    +v.fan*(.57*arc+(n===7?.98:-side)*t*t)
}

// Inside the elbow the leg straightens. At the wrist the fur opens out
// over the sock. Both sides of the shared colour ring get the same warp,
// and the complete pad and toe cuts keep their original contact points.
function foreleg(n,s,t,p,v) {
  const y=p.y
  if(y<=.29)return
  const ankle=ease(.29,.67,y), arm=ankle*(1-ease(1.72,2.36,y))
  const elbow=bell(y,1.11,.51), near=s*v.turn
  const axis=s*(.407+.045*ease(.59,1.8,y))+lean(y)
  p.x-=arm*((p.x-axis)*(.043+.031*elbow)+s*(.029*elbow-.024*near))
    +s*.021*bell(y,.636,.285)*ankle
  p.z+=arm*((.721-.277*y-p.z)*(.115+.072*elbow)+.048*elbow-.025*near)
  if(n>=4) {
    // Stagger the two broad wrist points and one shorter curl between.
    const tip=t*t
    if(n===7 || n===9 || n===10) {
      p.y+=tip*(n===9?-.049:.027*s)
      p.x+=tip*(n===10?-.042:.044)*s
    }
    if(n===4 || n===11)p.x+=tip*s*(.05+.05*near)
  }
}

export function sculptBody(o,i,p,c,view) {
  const v=drawings[view], name=o.parent.name
  const n=o.parent.children.indexOf(o), s=name.endsWith('左') ? 1 : -1
  const lock=o.geometry.attributes.position.count===306
  const t=lock?Math.ceil(i/16)/20:0
  if(name==='奶白胸毛') {
    chest(n,i,t,p,v)
    c.g=.919; c.b=.766; c.a=.08
    return
  }
  if(name.startsWith('前肢')) {
    if(lock)taper(o,i,p,.10+.23*t)
    foreleg(n,s,t,p,v)
    return
  }
  if(name.startsWith('后肢')) {
    if(n>=9)return
    if(lock)taper(o,i,p,.12+.21*t)
    const top=ease(.17,1.48,p.y)
    p.x*=1-(.043+.07*top)*ease(.08,.54,p.y)
    p.z+=(.07+v.tuck*.63)*top-(p.z+.57)*.089*ease(.1,.73,p.y)
    if(lock) {
      p.y+=t*t*(n===3?.104:n===7?-.046:.018)*s
      p.x+=s*(t*t*(.041+.055*v.turn*s)+.058*4*t*(1-t))
    }
    return
  }
  if(name.includes('尾尖')) {
    taper(o,i,p,.055+.15*t)
    const brush=ease(.89,2.27,p.x)
    p.x+=brush*(.073-.12*Math.abs(v.turn))
    p.y+=brush*(v.brush+(n===8?.048:n===7?-.062:0))*ease(.06,.39,p.y)
    p.z+=brush*(.11-.40*Math.abs(v.turn))+.087*ease(-1.33,-1.97,p.z)
    return
  }
  if(lock)taper(o,i,p,.09+.25*t)
  const {x,y,z}=p, sway=lean(y), tip=t*t
  const neck=.913+.087*ease(2.74,3.28,y)
  if(name==='朱红项圈' || name.startsWith('颌下')) {
    p.x=sway+(x-sway)*neck
    p.z=.25+(z-.25)*(.948+.052*ease(2.7,3.22,y))
    if(name==='朱红项圈') {
      p.y+=.057*(x-sway)*v.turn
      c.g=.253;c.b=.087
    } else if(n>=10 && n<=12) {
      throat(n,i,t,p,v)
      // Seen straight on, tuck the throat tuft under the chin and leave the
      // red band readable. It sweeps over the collar on the broadside view.
      if(view===0){
        p.z-=.385+.106*t
        p.y+=.164+.178*t
        p.x=.085+(p.x-.085)*.62
      }
    }
    return
  }
  // The back is a long pushing curve. Pull its centre forward while the
  // forelegs stay planted, then flare the shoulder above a narrow waist.
  const waist=bell(y,1.27,.57), rib=bell(y,1.83,.59)
  const flank=ease(.24,-.82,z), rise=ease(.13,1.03,y)*(1-ease(1.94,2.75,y))
  const width=neck-.076*waist-.013*rise+.052*rib
  p.x=sway+(x-sway)*width+.032*rise-.043*waist
  p.z=.25+(z-.25)*(.948+.052*ease(2.7,3.22,y))
    +rise*(flank*(.091+v.tuck)-.029)
  if(name.startsWith('肩毛')) {
    // The paired shoulders differ by one extra short stroke on the left.
    const stroke=s>0?n-1:n, near=v.turn*s, arc=4*t*(1-t)
    p.x+=s*(tip*(.038*near-.029)-.02*rise)
    p.z-=v.comb*tip*(.6+.4*near)
    if(stroke===4 || stroke===5 || stroke===6) {
      p.x+=s*(tip*(stroke===5?-.012:.026)+.062*arc)
      p.y+=tip*(stroke===4?-.115:.049*s)
    }
    if(stroke===8 || stroke===17) {
      p.x+=s*(.061*arc+.134*tip)
      p.y-=tip*(stroke===8?.057:.077)
    }
    if(stroke===9)p.x+=s*.103*arc
    if(stroke===10) {
      // Long outward arc on the dog's left. The other side turns back
      // into the waist where the upper arm meets the bent knee.
      p.x+=s*(.081*arc+(.061+.064*s+.041*near)*tip)
      p.y-=.088*tip
    }
    if(stroke===12 || stroke===13) {
      p.x+=s*(tip*(.052+.035*near)+.082*arc)
      p.z-=(stroke===12?.14:.054)*arc*Math.abs(v.turn)+tip*(.028+.04*near)
      p.y+=arc*(stroke===12?.067:.025)
    }
  }
}
