// CPU fallback for webviews with WebGL disabled. It rasterizes the same three.js
// triangles and the same camera transform; dragging is still fully interactive.
export function createCPU(canvas,g){
  const ctx=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  const {position,normal,ink,cavity}=g.attributes
  const p=position.array,n=normal.array,col=ink.array,ao=cavity.array,f=g.index.array
  const X=new Float32Array(position.count),Y=X.slice(),Z=X.slice(),L=X.slice()
  let depth=new Float32Array(0)
  function draw(camera,w,h,style){
    const clay=style==='clay'
    const m=camera.matrixWorldInverse.elements,u=w/(camera.right-camera.left)
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    ctx.fillStyle=clay?'#ebe3d2':'#fdba03';ctx.fillRect(0,0,w,h)
    if(m[6]>.009){
      ctx.save()
      ctx.setTransform(u*m[0],-u*m[1],u*m[8],-u*m[9],w*.5+u*m[12],h*.5-u*m[13])
      ctx.fillStyle=clay?'#ab988946':'#ad420538'
      for(const [x,z,a,b] of [[.09,-.22,1.36,1.3],[-.43,.85,.36,.49],[.43,.85,.36,.49],[-1.1,-.07,.395,.42],[1.1,-.07,.395,.42],[.67,-1.62,.68,.39],[1.41,-1.18,.7,.40]]){
        ctx.beginPath();ctx.ellipse(x,z,a,b,0,0,2*Math.PI);ctx.fill()
      }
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
    }
    for(let t=0;t<f.length;t+=3){
      const a=f[t],b=f[t+1],c=f[t+2],x=X[a],y=Y[a]
      const ux=X[b]-x,uy=Y[b]-y,vx=X[c]-x,vy=Y[c]-y,den=ux*vy-uy*vx
      if(Math.abs(den)<.00001)continue
      const left=Math.max(0,Math.ceil(Math.min(x,X[b],X[c]))),right=Math.min(w-1,Math.floor(Math.max(x,X[b],X[c])))
      const top=Math.max(0,Math.ceil(Math.min(y,Y[b],Y[c]))),bottom=Math.min(h-1,Math.floor(Math.max(y,Y[b],Y[c])))
      const i=4*a,R=col[i]*255,G=col[i+1]*255,B=col[i+2]*255
      const white=B>172,orange=R>167&&G>82&&!white
      for(let r=top;r<=bottom;r++)for(let k=left;k<=right;k++){
        const j=r*w+k
        const l=((k-x)*vy-(r-y)*vx)/den,v=((r-y)*ux-(k-x)*uy)/den
        if(l<0||v<0||l+v>1)continue
        const z=Z[a]+(Z[b]-Z[a])*l+(Z[c]-Z[a])*v
        if(z<=depth[j])continue
        depth[j]=z
        const loc=j*4,light=L[a]+(L[b]-L[a])*l+(L[c]-L[a])*v
        if(clay){
          const lum=170+light*77
          buf[loc]=lum;buf[loc+1]=lum*.937;buf[loc+2]=lum*.855
        }else{
          const sh=((light<.086?.44:0)+(light<-.384?.42:0)+.34*ao[a])*col[i+3]
          const hi=light>.82&&!white?col[i+3]:0,ad=orange?4*col[i+3]:0
          buf[loc]=R+ad-sh*(white?6.6:37)+hi*6
          buf[loc+1]=G+ad-sh*(white?16:32)+hi*8
          buf[loc+2]=B+ad*.52-sh*(white?24:16)+hi*4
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
