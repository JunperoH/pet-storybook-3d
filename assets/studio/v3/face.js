// Draw the whiskers in the plane of the three-quarter portrait. The pairs
// are offsets along the page, in hundredths of a head unit. Each corresponds
// to one control section in makeMuzzle. Keep depth for the overlapping tips.
const nearCurls = [
  null,
  [[0,0],[0,0],[0,2],[1,5]],
  [[0,0],[-4,4],[-7,7],[-8,5]],
  [[0,0],[0,1],[-2,1],[-6,-1]],
  [[0,0],[0,2],[2,4],[4,5]],
  [[0,0],[2,4],[4,4],[2,6],[1,11]],
  [[0,0],[0,4],[1,7],[1,9],[-2,10]],
  [[0,1],[2,3],[3,4],[-2,6],[-3,7],[1,5]],
  [[0,0],[1,2],[1,1],[-1,0],[0,-1],[5,1]],
  [[0,0],[1,0],[1,0],[3,1]],
  [[0,0],[1,0],[2,0],[3,2]]
]
const farCurls = {
  1:[[0,0],[-2,-1],[-5,-3],[-2,-9]],
  7:[[0,0],[0,-1],[0,-3],[-4,-5],[-4,-7],[3,-6]],
  8:[[0,0],[0,0],[0,-2],[3,-3],[10,-2],[12,-2]],
  9:[[0,0],[-3,-5],[-6,-8],[2,-20]],
  10:[[0,0],[0,-4],[4,-14],[17,-20]]
}
const crest = {
  1:[[0,0],[-6,3],[-6,6],[-9,8]],
  2:[[0,0],[-2,1],[-5,0]],
  3:[[0,0],[0,0],[-2,0]]
}
const farArch=[[0,0],[0,0],[-1,1],[-1,6],[-2,14],[-3,19]]
const fold=[[7,0],[8,-2],[8,-3],[8,-4]]

function ease(t,lo,hi) {
  t=Math.min(1,Math.max(0,(t-lo)/(hi-lo)))
  return t*t*(3-2*t)
}
function wash(c,r,g,b,w=1) {
  c.r+=(r/255-c.r)*w
  c.g+=(g/255-c.g)*w
  c.b+=(b/255-c.b)*w
}
function page(p,side,x,y) {
  p.x+=side*(.60*x-.21*y)
  p.y+=.35*x+.94*y
  p.z+=-.71*x+.28*y
}
function comb(p,side,i,keys,amount) {
  if(!keys||!amount)return
  // The swept details have fourteen samples around each of five rings
  // per span. Cubic interpolation keeps the last stroke tangent to its tip.
  const u=Math.floor(i/14)/5, j=Math.min(keys.length-2,Math.floor(u))
  const a=keys[j], b=keys[j+1], l=keys[Math.max(0,j-1)], r=keys[Math.min(keys.length-1,j+2)]
  const t=u-j,s=1-t
  const sample=k=>(s*s*(1+2*t)*a[k]+t*t*(1+2*s)*b[k]+.5*t*s*(s*(b[k]-l[k])+t*(a[k]-r[k])))*amount*.01
  page(p,side,sample(0),sample(1))
}
function farBrow(p,side,i,amount) {
  // At grazing angles the foreshortened eyebrow reads as a dot. Trace a
  // tapered stroke that follows the temple, starting at the inner corner.
  const t=Math.floor(i/14)/20,a=i%14*Math.PI/7
  const radius=.022*Math.sin(t*Math.PI)+.0003,w=radius*Math.cos(a)
  const x=-.522-.021*t-.091*t*t+.69*w
  const y=.555+.23*t-.115*t*t+.72*w
  const depth=.377-.31*t+radius*Math.sin(a)
  p.x+=(side*(.60*x-.21*y+.77*depth)-p.x)*amount
  p.y+=(.35*x+.94*y-.02*depth-p.y)*amount
  p.z+=(-.71*x+.28*y+.64*depth-p.z)*amount
}

function eye(o,i,p,c,k,side,quarter,profile) {
  const sign=Math.sign(p.x),near=sign===side
  const u=Math.abs(p.x)-.342,v=p.y-.035
  const lead=near?quarter:0,far=near?0:quarter,turn=near?profile:0
  // Carry the common iris / ivory rim and both eye glints with the socket.
  // Turn the visible eye outward in profile so its silhouette stays legible.
  p.x+=sign*(u*(.025+.04*lead-.09*far)+.33*turn*(p.z-.72))
  p.z+=.007+.011*lead+.018*turn-.23*turn*u
  p.y+=.011+.014*lead+.008*turn+.065*v-.064*u
  if(k===2)wash(c,63,41,25,.57*ease(-v,-.04,.09))
  if(k===4) {
    wash(c,255,244,216)
    page(p,side,-.013*quarter,.012*quarter)
  }
  if(k===3){
    // Reveal a crescent at the inner corner of the far eye. Keep both
    // edges of the sclera in place where they meet iris and socket.
    const rim=Math.sin(Math.floor(i/56)*Math.PI/10)
    const inner=Math.max(0,-Math.cos((i%56)*Math.PI/28))
    const lower=1-ease(Math.sin((i%56)*Math.PI/28),.03,.59)
    page(p,side,.062*far*inner*rim*lower,-.022*far*rim*lower)
  }
  if(k<2) {
    // Broad amber upper lid and a darker, tapering line underneath.
    const t=Math.floor(i/14)/25
    const arc=Math.sin(t*Math.PI)
    p.y+=.006*arc-.006*ease(t,.58,1)
    p.x+=sign*.024*ease(t,.55,1)
    p.z+=.015*arc
    if(k===0) {
      page(p,side,-.034*far*ease(t,.12,.82),.032*far*arc)
      comb(p,side,i,farArch,.38*far)
      page(p,side,.024*lead*ease(t,.58,1),.043*lead*ease(t,.58,1))
      wash(c,187,91,18,.66)
    } else {
      page(p,side,.036*lead*ease(t,.61,1),.029*lead*ease(t,.65,1))
    }
  } else if(k===5) {
    const t=Math.floor(i/14)/30
    p.y+=.018*ease(t,.69,1)-.009*ease(1-t,.5,1)
    p.x+=sign*.021*ease(t,.72,1)
    p.z+=.012
  } else if(k===6) {
    const t=Math.floor(i/14)/15
    p.x-=sign*.018*t*t
    p.y+=.007*t
    p.z+=.012+.126*far*t*t
  } else if(k>=7) {
    const outer=ease(u,-.10,.19)
    p.y+=.038*lead*outer-.014*outer
    p.z+=.013*outer+.011*far-.020*profile
    if(k===7) {
      p.y+=.02*lead*outer
      p.z-=.019*lead*outer
      if(far)farBrow(p,side,i,far)
      wash(c,161,72,22)
    }
  }
}

export function sculptFace(o,i,p,c,view) {
  const group=o.parent.name,k=o.parent.children.indexOf(o)
  const side=view<0?-1:1,angle=Math.abs(view)
  const quarter=angle===44?(side===1?1:.47):0,profile=angle===82?1:angle===135?.32:0
  const x=Math.abs(p.x),sign=Math.sign(p.x),near=sign===side
  if(group==='眼窝与眉弓') {
    eye(o,i,p,c,k,side,quarter,profile)
    // Carry eye, lid and brow as one unit along the arc of the skull.
    p.x+=sign*(angle===0?-.031:.022)
    if(angle===0)p.y-=sign*.019
    if(k>=7){
      // Leave a slim dark gap between each copper brow and its lid.
      p.x-=.115*(p.x-sign*.34)
      p.y-=.065+.068*quarter
      p.z+=.037+.026*quarter
    }
    p.z+=angle===0?.019:-.008
    return
  }
  const whisker=group==='左侧'||group==='右侧'
  if(group==='肝棕色鼻头'||(whisker&&k===0)) {
    // Flatten the crown and taper the lower nose. The philtrum is anchored
    // just above the tongue's curling path, including on the profile drawing.
    const crown=ease(p.y,-.43,-.23)
    p.x*=1.113+.115*crown
    p.y+=.009*crown-.009*ease(x,.04,.17)
    p.z-=.011*ease(p.z,1.39,1.53)
    if(whisker) {
      p.z+=.006
      p.y+=.005*ease(x,.08,.14)
    } else if(k===0)wash(c,137,78,49,.59*crown)
    return
  }
  if(group==='眉间三瓣白斑'){
    // Raise the pale flame up the forehead. Bend its tips back onto
    // the skull as it narrows, keeping the dark gap over the bridge.
    const rise=p.y-.20
    p.x*=.66
    p.y+=.026+.46*rise
    p.z+=.008-.111*rise-.873*rise*rise-.032*ease(rise,.21,.27)
    return
  }
  if(o.name==='舌尖')return
  const lips=group==='唇线'
  if(!whisker&&!lips&&group!=='奶油胡须与下巴')return
  const {y,z}=p
  const outer=ease(x,.135,.43),low=ease(-y,.58,.91),back=1-ease(z,.83,1.32)
  // One displacement for both halves of the jaw, its lining and the lips.
  // Leave the front bite point alone. Take fullness out behind it and sweep
  // the beard back from the chin in the side drawing.
  p.x*=1-(.052+.038*(angle===0)) * outer-.04*low
  p.y+=.036*outer*back+.055*low+.03*profile*back
  p.z-=.033*outer+.032*low
  // Fill the recessed corner of the original, asymmetric upper lip. The
  // rolled edge now covers the tucked tongue at rest, including in reverse.
  if(sign<0&&z>1.1&&y<-.49)
    p.z+=.037*ease(-y,.49,.571)*ease(z,1.1,1.24)*ease(x,0,.09)*(1-ease(x,.13,.24))
  if(lips) {
    if(k>0) {
      const curl=ease(x,.035,.24)
      p.y+=.009*curl
      p.x+=sign*curl*(.026+(near?.104*profile:0))
      p.z+=curl*(.003-(near?.072*profile:0))
      if(!near&&quarter)p.z-=.042*curl
      if(near&&quarter) {
        const tip=quarter*ease(x,.045,.246)
        const end=quarter*ease(x,.16,.238)
        page(p,side,.195*tip,-.102*tip+.021*end)
        p.x+=sign*.076*tip
        p.z+=.064*tip
      }
    }
    wash(c,158,79,26,.65)
    return
  }
  if(o.name==='口腔') {
    p.x*=.992
    p.z-=.005
    return
  }
  if(!whisker&&k===4) {
    comb(p,side,i,fold,quarter)
    wash(c,222,153,67,.84)
    return
  }
  wash(c,255,234,199,.86)
  wash(c,246,187,114,.21*back*ease(-y,.43,.82))
  c.a=.06
  if(whisker) {
    const t=Math.floor(i/14)/(o.geometry.attributes.position.count/14-1)
    if(k>=5&&k<=8) {
      // Preserve overlap between neighbouring curls at the jaw hinge.
      const j=i%14<7?i+7:i-7
      const pos=o.geometry.attributes.position
      const spread=(.095+(near&&k===7?.12*quarter:0))*ease(t,.05,.55)
      p.x+=sign*(x-pos.getX(j))*spread
      p.y+=(y-pos.getY(j))*spread
      p.z+=(z-pos.getZ(j))*spread
      // Diverge the ends of the four locks rather than scaling one oval.
      const flick=t*t
      p.x+=sign*[.069,.037,.002,-.026][k-5]*flick
      p.y-=[.062,.051,.034,.017][k-5]*flick
      p.z-=(.017+.042*profile)*flick
      if(k===8||k===7&&!near) {
        // Preserve volume where the long near tuft passes the jaw hinge.
        // On the far side open the fan at the base of the pointed tip.
        if(near)p.x+=sign*.074*quarter*Math.sin(t*Math.PI)
        else {
          const width=(k===8?.27:.26)*quarter*ease(t,.25,.75)
          p.x+=sign*(x-pos.getX(j))*width
          p.y+=(y-pos.getY(j))*width
          p.z+=(z-pos.getZ(j))*width
        }
      }
    }
    comb(p,side,i,near?nearCurls[k]:farCurls[k],quarter)
  } else if(k>=1&&k<=3) {
    comb(p,side,i,crest[k],quarter)
    if(k===1)p.y+=.021*ease(y,-.08,.09)
  } else if(k===5) {
    p.x*=.91
    p.y+=.014*low
    page(p,side,.066*quarter*low,.03*quarter*low)
  }
}
