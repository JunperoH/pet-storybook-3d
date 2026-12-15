// Static directional visibility for the creases between locks, ears and feet.
// Project into a small orthographic depth buffer. This also works without a GPU.
export function occlusion(g){
  const v=g.attributes.position.array, n=g.attributes.normal.array, f=g.index.array
  const size=256, samples=14, N=v.length/3
  const zbuf=new Float32Array(size*size), vis=new Float32Array(N)
  const x=new Float32Array(N),y=new Float32Array(N),z=new Float32Array(N)
  const sum=new Float32Array(N),r=size/6.45
  for(let angle=0;angle<samples;angle++){
    zbuf.fill(-1e7)
    const phi=angle*2.39996323,Ly=1-2*(angle+.5)/samples
    const A=Math.sqrt(1-Ly*Ly),s=Math.sin(phi),c=Math.cos(phi),Lx=A*s,Lz=A*c
    for(let a=0,j=0;j<N;j++,a+=3){
      const vx=v[a],vy=v[a+1]-2.5,vz=v[a+2]
      x[j]=(vx*c-vz*s)*r+size*.5
      y[j]=(-vx*s*Ly+vy*A-vz*c*Ly)*r+size*.5
      z[j]=vx*Lx+vy*Ly+vz*Lz
    }
    for(let j=0;j<f.length;j+=3){
      const a=f[j],b=f[j+1],d=f[j+2]
      const X=x[a],Y=y[a],Z=z[a],u=x[b]-X,vx=y[b]-Y,w=x[d]-X,h=y[d]-Y
      const den=u*h-w*vx
      if(Math.abs(den)<.00001)continue
      const i0=Math.max(0,Math.ceil(Math.min(X,x[b],x[d]))),i1=Math.min(size-1,Math.floor(Math.max(X,x[b],x[d])))
      const j0=Math.max(0,Math.ceil(Math.min(Y,y[b],y[d]))),j1=Math.min(size-1,Math.floor(Math.max(Y,y[b],y[d])))
      for(let row=j0;row<=j1;row++)for(let col=i0;col<=i1;col++){
        const p=((col-X)*h-(row-Y)*w)/den,q=((row-Y)*u-(col-X)*vx)/den
        if(p>=0&&q>=0&&p+q<=1){
          const slot=row*size+col
          zbuf[slot]=Math.max(zbuf[slot],Z+(z[b]-Z)*p+(z[d]-Z)*q)
        }
      }
    }
    for(let j=0,a=0;j<N;j++,a+=3){
      const cos=Math.abs(n[a]*Lx+n[a+1]*Ly+n[a+2]*Lz)
      const q=zbuf[Math.round(y[j])*size+Math.round(x[j])]-z[j]
      const w=cos+.06
      if(q>.042)vis[j]+=w*Math.min(1,(q-.042)*9)
      sum[j]+=w
    }
  }
  // Double sided meshes and mirror transforms can have either winding.
  // An unoccluded point on a closed volume sees about half the unit sphere.
  for(let j=0;j<N;j++)vis[j]=Math.max(0,Math.min(1,(vis[j]/sum[j]-.48)*1.95))
  return vis
}
