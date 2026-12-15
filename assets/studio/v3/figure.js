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

// Drawn pairs of cubic edges. Each row is root, the two controls
// of the left edge, the two controls of the right edge, point, its depth
// position, and half the thickness of the lock.
const bib=[
  null,
  [-.12,2.52, -.32,2.39, -.25,2.28, -.20,2.19, -.33,2.28, -.426,2.24, .728,.080],
  [-.13,2.47, -.24,2.04, -.59,2.09, -.04,2.11, -.39,2.03, -.513,1.66, .797,.133],
  [ .13,2.48,  .07,2.10,  .29,2.05,  .23,2.02,  .58,2.15,  .462,1.58, .809,.123],
  [ .14,2.54,  .11,2.27,  .33,2.14,  .28,2.28,  .34,2.24,  .429,2.13, .737,.077],
  [-.12,2.17, -.43,1.93, -.40,1.55, -.02,1.78, -.32,1.53, -.248,1.38, .833,.128],
  [ .04,2.18, -.07,1.77,  .19,1.63,  .32,1.91,  .44,1.54,  .214,1.29, .834,.127],
  [-.05,2.05, -.26,1.68, -.16,1.25,  .25,1.74,  .107,1.33, -.016,1.083, .828,.157],
  [-.07,1.91, -.25,1.65, -.10,1.36,  .12,1.65, -.11,1.34, -.177,1.21, .863,.098],
  [ .02,2.03,  .01,1.65,  .03,1.34,  .34,1.69,  .10,1.35,  .154,1.15, .848,.105],
  [-.18,2.20, -.38,2.02, -.51,2.07, -.26,2.07, -.49,1.98, -.553,1.81, .846,.052],
  [ .10,2.20,  .22,1.94,  .44,2.04,  .28,1.96,  .52,2.09,  .516,1.76, .837,.053],
  [-.16,2.06, -.38,1.94, -.48,1.81, -.31,1.97, -.42,1.77, -.429,1.61, .859,.06],
  [ .17,2.03,  .24,1.93,  .40,1.83,  .38,1.94,  .45,1.87,  .408,1.57, .857,.061],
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
  const z=(.062+d*Math.cos(a))*4*u*t+.039*k3
  const swing=.81*v.turn, reach=Math.abs(v.turn)
  p.x=.096+h*Math.cos(swing)+z*Math.sin(swing)+reach*(.061+.174*k3)*(n===10?1:.12)
  p.y=k0*y+k1*(r*ay+l*cy)+k2*(r*by+l*dy)+k3*ty
    + (1-reach)*(n===10?.132*k3:.03*k0)
  p.z=.838+.09*reach-h*Math.sin(swing)+z*Math.cos(swing)
}
function chest(n,i,t,p,v) {
  if(n>=bib.length) {
    p.x-=lean(p.y)
    p.z+=v.fan*(.18+.55*t)
    return
  }
  if(n===0) {
    // The undercoat stays inside the clefts, especially in the bottom tier.
    const neck=ease(2.04,2.49,p.y)
    p.x=(p.x-lean(p.y))*(.51+.32*neck)-.007+.03*neck
    p.z+=.023+.017*neck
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
  p.z=k0*(n<5?.602:.746)+k1*.881+k2*.875+k3*tz+Math.cos(a)*d*arc
    +v.fan*(.57*arc+(n===7?.98:-side)*t*t)
}

// Inside the elbow the leg straightens. At the wrist the fur opens out
// over the sock. Both sides of the shared colour ring get the same warp,
// and the complete pad and toe cuts keep their original contact points.
function foreleg(n,s,t,p,v) {
  const y=p.y
  if(y<=.29)return
  const ankle=ease(.29,.67,y), arm=ankle*(1-ease(1.72,2.36,y))
  // Comb the cuffs a little higher, keeping the pad and toe cuts fixed.
  p.y+=.043*ease(.29,.466,y)*(1-ease(.616,.94,y))
  const elbow=bell(y,1.11,.51), near=s*v.turn
  const axis=s*(.245+.17*ease(.4,1.6,y))+lean(y)
  p.x-=arm*((p.x-axis)*(.043+.031*elbow)+s*(.029*elbow-.024*near))
    +s*.021*bell(y,.636,.285)*ankle
  p.z+=arm*((.721-.277*y-p.z)*(.115+.072*elbow)+.048*elbow-.025*near)
  if(n>=4) {
    // Stagger the two broad wrist points and one shorter curl between.
    const tip=t*t
    if(n===7 || n===9 || n===10) {
      p.y+=tip*(n===9?.043:.011*s)
      p.x+=tip*(n===10?-.017:.018)*s
    }
    if(n===4 || n===11)p.x+=tip*s*(.05+.05*near)
  }
}

// Lengthen the torso below the compressed collar. Ease the deformation
// out above the throat so the head can still turn on the original joint.
export function sculptBody(o,i,p,c,view) {
  shape(o,i,p,c,view)
  const name=o.parent.name
  if(name.includes('尾尖') || name.startsWith('后肢') || name.startsWith('臀毛'))return
  const turn=drawings[view].turn
  const lift=(.49-.277*Math.abs(turn))*ease(.54,1.47,p.y)*(1-ease(2.59,3.58,p.y))
  p.x-=lift*.151*ease(1.85,2.6,p.y)
  p.y+=lift
}
function shape(o,i,p,c,view) {
  const v=drawings[view], name=o.parent.name
  const n=o.parent.children.indexOf(o), s=name.endsWith('左') ? 1 : -1
  const lock=o.geometry.attributes.position.count===306
  const t=lock?Math.ceil(i/16)/20:0
  if(name==='奶白胸毛') {
    chest(n,i,t,p,v)
    // Seat the roots of the two high curls just beneath the curved band.
    if((n===1||n===4)&&Math.abs(view)===44)p.y-=.09*(1-ease(0,.58,t))
    c.g=.919; c.b=.766; c.a=.08
    return
  }
  if(name.startsWith('前肢')) {
    if(o.userData.wool) {
      foreleg(0,s,t,p,v)
      return
    }
    if(lock)taper(o,i,p,.015+.065*t)
    foreleg(n,s,t,p,v)
    return
  }
  if(name.startsWith('后肢')) {
    if(n>=9)return
    if(lock)taper(o,i,p,.038+.055*t)
    const top=ease(.17,1.48,p.y)
    p.x*=.823+.041*top
    p.y*=1.16
    p.z+=(.07+v.tuck*.63)*top-(p.z+.57)*.089*ease(.1,.73,p.y)
    p.z-=.25*(1-ease(.22,.572,p.y))
    if(!lock) p.x*=.924+.076*ease(.25,.75,p.y)
    if(lock) {
      p.y+=t*t*(n===3?.104:n===7?-.046:.018)*s
      p.x+=s*(t*t*(.041+.055*v.turn*s)+.058*4*t*(1-t))
    }
    return
  }
  if(name.startsWith('臀毛')) {
    p.y+=s*t*t*(n===0?.045:n===1?-.078:.025)
    p.z+=v.tuck*ease(.24,1.52,p.y)
    return
  }
  if(name.startsWith('袜毛')) return
  if(name.includes('尾尖')) {
    const brush=ease(.89,2.27,p.x)
    p.y+=brush*v.brush*.37*ease(.06,.39,p.y)
    p.z+=brush*.07*Math.abs(v.turn)
    return
  }
  if(lock)taper(o,i,p,.09+.25*t)
  const {x,y,z}=p, sway=lean(y), tip=t*t
  const neck=.916+.084*ease(2.74,3.28,y)-.112*bell(y,2.58,.54)
  if(name==='朱红项圈' || name.startsWith('颌下')) {
    p.x=sway+(x-sway)*neck
    p.z=.25+(z-.25)*(.948+.052*ease(2.7,3.22,y))
    if(name==='朱红项圈') {
      p.y+=.057*(x-sway)*v.turn
      p.z+=.053*(z-.25)
      // Keep the dip under the chin legible from the low portrait camera.
      if(Math.abs(view)===44){
        const across=.83*(p.x-sway)-Math.sign(view)*.56*(p.z-.25)
        p.y+=.10*ease(.04,.48,Math.abs(across))-.068
      }
      c.g=.253;c.b=.087
    } else if(n>=10 && n<=12) {
      throat(n,i,t,p,v)
      // Seen straight on, tuck the throat tuft under the chin and leave the
      // red band readable. It sweeps over the collar on the broadside view.
      if(view===0) p.z-=.127+.088*t
    } else if(n===0) {
      const turn=Math.abs(v.turn)*ease(2.535,2.765,y)
      p.x+=turn*(.061*v.turn+.025*(x-sway))
      p.z-=turn*.085
    } else if(n===9) {
      p.y+=.078*tip
      p.z-=.101*(1-Math.abs(v.turn))
    } else if(n>=16) {
      const swing=Math.abs(v.turn)
      p.x+=.068*v.turn-.061*(1-swing)*Math.sign(x)
      // Tuck the outer two waves inside the near ear's contour.
      if(n===22 || n===23)p.x-=.091*4*t*(1-t)
      p.z+=.027*swing-.081*(1-swing)-.078*ease(2.93,3.26,y)*swing
      p.y+=(1-swing)*(.11*tip+.017)
    } else if(n===5 || n===8 || n>=13 && n<=15) {
      // The dark nape lies under the pale throat, including on the turn.
      p.z-=.184
      p.x*=.89
    }
    return
  }
  // The back is a long pushing curve. Pull its centre forward while the
  // forelegs stay planted, then flare the shoulder above a narrow waist.
  const waist=bell(y,1.27,.57), rib=bell(y,1.83,.59)
  const flank=ease(.24,-.82,z), rise=ease(.13,1.03,y)*(1-ease(1.94,2.75,y))
  const width=neck-.104*waist-.019*rise+.022*rib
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
      p.x+=s*(.032*arc+(-.067+.003*s+.041*near)*tip)
      p.y-=.088*tip
    }
    if(stroke===8||stroke===9||stroke===11) {
      p.x-=s*(.043*arc+.06*tip)
    }
    if(stroke===12 || stroke===13) {
      // Keep the back sweep close enough to overlap the shoulder in profile.
      const tuck=Math.max(0,near)
      p.x+=s*(tip*(.052-.085*tuck)+(.082-.036*tuck)*arc)
      p.z-=(stroke===12?.093:.04)*arc*Math.abs(v.turn)+tip*(.028-.14*tuck)
      p.y+=arc*(stroke===12?.049:.017)-tuck*(.079*tip+.05*arc)
    }
  }
}
