// CPU fallback for webviews with WebGL disabled. It rasterizes the same three.js
// triangles and the same camera transform; dragging is still fully interactive.
import {pet} from './profile.js'

export function createCPU(canvas,g){
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  const {position,normal,ink,cavity}=g.attributes
  const p=position.array,n=normal.array,col=ink.array,ao=cavity.array,f=g.index.array
  const X=new Float32Array(position.count),Y=X.slice(),Z=X.slice(),L=X.slice()
  const brush=g.attributes.brush.array,R=X.slice(),G=X.slice(),B=X.slice()
  const clamp=x=>Math.max(0,Math.min(1,x))
  let depth=new Float32Array(0)
  function draw(camera,w,h,style){
    const clay=style==='clay'
    const m=camera.matrixWorldInverse.elements,u=w/(camera.right-camera.left)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    ctx.fillStyle=clay?'#ebe3d2':'#fcab01';ctx.fillRect(0,0,w,h)
    if(m[6]>.009){
      ctx.save()
      ctx.setTransform(u*m[0],-u*m[1],u*m[8],-u*m[9],w*.5+u*m[12],h*.5-u*m[13])
      ctx.fillStyle=clay?'#ab988946':'#8736059a'
      ctx.beginPath()
      for(const [x,z,a,b] of [[.03,-.23,1.21,1.34],[-.25,.89,.317,.48],[.25,.89,.317,.48],[-.76,-.07,.374,.445],[.76,-.07,.374,.445]]){
        ctx.moveTo(x+a,z);ctx.ellipse(x,z,a,b,0,0,2*Math.PI)
      }
      ctx.translate(.55*(1-pet.tailLength),0);ctx.scale(pet.tailLength,1)
      ctx.moveTo(1.54,-1.42);ctx.ellipse(.72,-1.42,.82,.62,0,0,2*Math.PI)
      ctx.translate(1.73,-.22);ctx.rotate(.82)
      ctx.moveTo(1.31,0);ctx.ellipse(0,0,1.31,.53,0,0,2*Math.PI)
      ctx.fill()
      ctx.restore()
    }
    let img=ctx.getImageData(0,0,w,h),buf=img.data
    if(depth.length!==w*h)depth=new Float32Array(w*h)
    depth.fill(-1e6)
    for(let i=0,j=0;i<X.length;i++,j+=3){
      const x=p[j],y=p[j+1],z=p[j+2]
      X[i]=w*.5+u*(m[0]*x+m[4]*y+m[8]*z+m[12])
      Y[i]=h*.5-u*(m[1]*x+m[5]*y+m[9]*z+m[13])
      Z[i]=m[2]*x+m[6]*y+m[10]*z
      const a=n[j],b=n[j+1],c=n[j+2]
      const nx=m[0]*a+m[4]*b+m[8]*c,ny=m[1]*a+m[5]*b+m[9]*c,nz=m[2]*a+m[6]*b+m[10]*c
      L[i]=(nz<0?-1:1)*(-.4*nx+.66*ny+.635*nz)-ao[i]*(clay?.56:.185)
      if(clay)continue
      // Keep the same light/dark separation as the printed shader. Compute
      // it at shared vertices to leave the inner depth loop inexpensive.
      const k=4*i,red=col[k],green=col[k+1],blue=col[k+2],kind=brush[k+3]
      const milk=blue>.67,relief=col[k+3]
      const low=((L[i]<.086?.44:0)+(L[i]<-.384?.42:0)+.34*ao[i])*relief
      const high=L[i]>.82&&!milk?relief:0,warm=red>.65&&green>.32&&!milk?4*relief:0
      R[i]=red*255+warm-low*(milk?6.6:37)+high*6
      G[i]=green*255+warm-low*(milk?16:32)+high*8
      B[i]=blue*255+warm*.52-low*(milk?24:16)+high*4
      if(!kind)continue
      if(kind<0){
        const light=clamp((L[i]-.09)/.53),shade=.80+.20*light
        R[i]=R[i]*shade+16*light;G[i]=G[i]*shade+18*light;B[i]=B[i]*shade+21*light
        continue
      }
      const edge=Math.abs(brush[k]),lock=kind%2===0
      const sh=.42*ao[i]+.3*clamp((edge-.54)*3)+.33*clamp((.45-L[i])*2.3)
      if(red>.84&&green>.68&&blue>.5){
        const ochre=sh+.065+(kind>2?.25+.36*clamp((y-2.9)*2):0)
        R[i]-=43*ochre;G[i]-=64*ochre+6;B[i]-=67*ochre+10
      }else if(red<.40&&Math.abs(red-blue)<.17){
        const glint=lock?clamp((.57-edge)*2.5)*clamp((L[i]-.16)*1.8)*(1-.64*ao[i]):0
        const slate=clamp((red-.22)*10)*(1-.81*glint)
        R[i]+=9+16*glint-18*sh-9*slate
        G[i]+=5+22*glint-20*sh-14*slate
        B[i]+=2+26*glint-21*sh-23*slate
      }
    }
    for(let t=0;t<f.length;t+=3){
      const a=f[t],b=f[t+1],c=f[t+2],x=X[a],y=Y[a]
      const ux=X[b]-x,uy=Y[b]-y,vx=X[c]-x,vy=Y[c]-y,den=ux*vy-uy*vx
      if(Math.abs(den)<.00001)continue
      const left=Math.max(0,Math.ceil(Math.min(x,X[b],X[c]))),right=Math.min(w-1,Math.floor(Math.max(x,X[b],X[c])))
      const top=Math.max(0,Math.ceil(Math.min(y,Y[b],Y[c]))),bottom=Math.min(h-1,Math.floor(Math.max(y,Y[b],Y[c])))
      for(let r=top;r<=bottom;r++)for(let k=left;k<=right;k++){
        const j=r*w+k
        const l=((k-x)*vy-(r-y)*vx)/den,v=((r-y)*ux-(k-x)*uy)/den
        if(l<0||v<0||l+v>1)continue
        const z=Z[a]+(Z[b]-Z[a])*l+(Z[c]-Z[a])*v
        if(z<=depth[j])continue
        depth[j]=z
        const loc=j*4
        if(clay){
          const light=L[a]+(L[b]-L[a])*l+(L[c]-L[a])*v
          const lum=170+light*77
          buf[loc]=lum;buf[loc+1]=lum*.937;buf[loc+2]=lum*.855
        }else{
          buf[loc]=R[a]+(R[b]-R[a])*l+(R[c]-R[a])*v
          buf[loc+1]=G[a]+(G[b]-G[a])*l+(G[c]-G[a])*v
          buf[loc+2]=B[a]+(B[b]-B[a])*l+(B[c]-B[a])*v
        }
      }
    }
    if(!clay){
      let seed=152486
      for(let i=0;i<buf.length;i+=4){
        seed=(Math.imul(1664525,seed)+1013904223)>>>0
        const d=(seed>>>24)*.054-7
        buf[i]+=d;buf[i+1]+=d;buf[i+2]+=d
      }
    }
    ctx.putImageData(img,0,0)
  }
  return {draw}
}
