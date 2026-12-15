import {finish} from '../finish.js'
import {Vector3,Quaternion,MathUtils} from 'three'
import {sculptBody} from './figure.js'
import {sculptLocks} from './locks.js'
import {accent,pigment} from './brush.js'
import {sculptFace} from './face.js'

// Each drawing is a complete bind-space shape. Mirrored parts have already
// been transformed into the same frame by compileModel. Do not re-mirror them.
const keys=[-180,-135,-82,-44,0,44,82,135,180]
const locks=new Set(['波浪垂耳','鬓角与面颊','头顶翘毛'])
const smooth=MathUtils.smoothstep
const bearing=v=>Math.atan2(v.x,v.z)*180/Math.PI

function skull(o,i,p,c,angle){
  // Tuck the temples behind the long forelock. Leave a bed for the brows
  // and taper the cheek back to the neck below the short, high cheekbone.
  const edge=smooth(Math.abs(p.x),.43,.78), back=1-smooth(p.z,.25,.73)
  const chin=1-smooth(p.y,-.62,-.05), crown=smooth(p.y,.05,.69)
  const near=smooth(Math.sign(angle)*p.x,.12,.79)
  const turn=Math.sin(Math.abs(angle)*Math.PI/180)
  p.x*=1-(.046+.035*chin+.018*near*turn)*edge*back
  p.z+=.038*crown*back+.042*chin*back
  p.y+=.038*chin*back-.024*crown*back
  c.a=.19
}

// The animator can turn the head independently of the spine. Interpolate
// the two regions separately, in the frame of the joint that carries each.
// Positions and inks are the only channels we write. Props, weights and
// indices stay in the exact same order as the original rig.
export function createDesign(figure,headParts,geo,headBone=null,chestBone=null){
  const parts=[], headSet=new Set()
  headParts.traverse(o=>headSet.add(o))
  let count=0,split=-1
  figure.traverse(o=>{
    if(!o.isMesh||!o.visible)return
    const head=headSet.has(o),name=o.parent.name
    if(head&&split<0)split=count
    if(!head&&split>=0)throw Error('Body and head ranges must be contiguous')
    const sculpt=!head?sculptBody:name==='杏色面颊'?skull:locks.has(name)?sculptLocks:sculptFace
    const n=o.geometry.attributes.position.count
    parts.push({o,head,start:count,n,sculpt});count+=n
  })
  const {position,ink,normal}=geo.attributes
  if(split<=0||count>position.count)throw Error('Invalid character range')
  const base={pos:position.array.slice(0,3*count),ink:ink.array.slice(0,4*count)}
  const edition={value:1}
  const baseNormals=normal.array.slice(),cache=new Map()
  const upright=headParts.matrixWorld.clone().invert()
  function drawing(a){
    if(a===-180)a=180
    if(cache.has(a))return cache.get(a)
    const pos=base.pos.slice(),ink=base.ink.slice()
    const v=new Vector3(),c={r:0,g:0,b:0,a:0}
    for(const {o,head,start,n,sculpt} of parts){
      for(let i=0;i<n;i++){
        const j=3*(start+i),k=4*(start+i)
        v.fromArray(pos,j)
        if(head)v.applyMatrix4(upright)
        c.r=ink[k];c.g=ink[k+1];c.b=ink[k+2];c.a=ink[k+3]
        const x=v.x,y=v.y,z=v.z
        sculpt(o,i,v,c,a)
        if(o.parent.name==='眼窝与眉弓')accent(o,i,v,c,a)
        finish(o,i,v,c,a,head,x,y,z)
        if(head){
          v.applyMatrix4(headParts.matrixWorld)
          // The seated drawing opens vertically at the crown, with a
          // smaller change below the eyes. Keep the whiskers on the jaw.
          if(a===0){
            const height=v.y-headParts.position.y
            v.y+=height*(.079+.034*smooth(height,.08,1.01))+.029*smooth(height,-.32,.36)
          }
        }
        v.toArray(pos,j)
        ink[k]=c.r;ink[k+1]=c.g;ink[k+2]=c.b;ink[k+3]=c.a
      }
    }
    const result={pos,ink}
    cache.set(a,result)
    return result
  }
  function blend(yaw,first,end){
    let i=1
    while(i<keys.length-1&&yaw>keys[i])i++
    const a=keys[i-1],b=keys[i],u=smooth(yaw,a,b)
    const A=drawing(u===1?b:a),B=u===0?A:drawing(b)
    mix(position.array,A.pos,B.pos,u,3*first,3*end)
    mix(ink.array,A.ink,B.ink,u,4*first,4*end)
  }
  function mix(dst,a,b,u,lo,hi){
    if(a===b){dst.set(a.subarray(lo,hi),lo);return}
    for(let i=lo;i<hi;i++)dst[i]=a[i]+u*(b[i]-a[i])
  }
  const direction=new Vector3(),local=new Vector3(),q=new Quaternion()
  function angle(bone){
    if(!bone)return bearing(direction)
    return bearing(local.copy(direction).applyQuaternion(bone.getWorldQuaternion(q).invert()))
  }
  let lastBody=null,lastHead=null,active=false,relit=false
  function apply(camera,enabled=true,clay=false){
    edition.value=enabled?1:0
    direction.setFromMatrixColumn(camera.matrixWorld,2)
    const bodyYaw=angle(chestBone),headYaw=angle(headBone)
    const moved=enabled!==active||enabled&&(lastBody!==bodyYaw||lastHead!==headYaw)
    if(moved){
      if(enabled){
        if(!active||lastBody!==bodyYaw)blend(bodyYaw,0,split)
        if(!active||lastHead!==headYaw)blend(headYaw,split,count)
      }else{
        position.array.set(base.pos);ink.array.set(base.ink)
      }
      position.needsUpdate=ink.needsUpdate=true
      lastBody=bodyYaw;lastHead=headYaw;active=enabled
    }
    // Rebuild clay normals on demand. Print uses the original soft lighting.
    if(enabled&&clay){
      if(moved||!relit)geo.computeVertexNormals()
      relit=true
    }else if(relit){
      normal.array.set(baseNormals);normal.needsUpdate=true;relit=false
    }
  }
  return {apply,edition,pigment,count}
}
