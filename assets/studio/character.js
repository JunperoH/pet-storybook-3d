import {pet} from './profile.js'
import * as T from 'three'
import {makeBody} from './body.js'
import {makeHead} from './head.js'
import {bindBrush} from './v3/brush.js'

// Bind the pose once. Cameras orbit the same sculpture without moving the facial features.
export function assemble(){
  const figure=new T.Group(), head=makeHead(), body=makeBody()
  figure.name='宠物'
  // The curious tilt starts at the shoulders rather than pivoting at the ears.
  body.traverse(piece=>{
    if(!piece.isMesh)return
    const p=piece.geometry.attributes.position
    for(let j=0;j<p.count;j++){
      const sway=T.MathUtils.smoothstep(p.getY(j),1.7,3.56)
      p.setX(j,p.getX(j)+.16*sway)
    }
    piece.geometry.computeVertexNormals()
  })
  head.position.set(.18,4.04,.43)
  head.rotation.set(-.063,-.060,-pet.tilt*Math.PI/180,'ZXY')
  if(!pet.palette.collar)body.getObjectByName('朱红项圈').traverse(o=>{if(o.isMesh)o.visible=false})
  figure.add(body,head)
  figure.updateMatrixWorld(true)
  return {figure,head,body}
}

// Consolidate adjacent fur tones into a handful of screen-print inks. The
// clay preview uses full geometric normals regardless of this choice.
function printInk(o){
  const c=o.material.color.clone().convertLinearToSRGB(), name=o.parent.name
  const press=(hex,amount)=>c.lerp(new T.Color(hex).convertLinearToSRGB(),amount)
  if(c.b>.745&&c.r>.95&&c.g>.88){
    press(0xffe5b9,.92)
    return [c,.09]
  }
  if(name.includes('垂耳')){
    if(c.r>.55&&c.r<.805&&c.g<.424)press(0xba5011,.68)
    else if(c.r>.8&&c.g>.38)press(0xe78a25,.48)
    return [c,.12]
  }
  if(name.includes('鬓角') && c.r>.84 && c.g>.5 && c.b<.335)press(0xe98a2c,.5)
  if(o.material.userData.flat)return [c,0]
  if(c.r>.948&&c.g>.81&&c.b>.68){
    press(0xffe6b9,.88)
    return [c,.18]
  }
  if(name.includes('鼻')||name.includes('眼')||name.includes('眉'))return [c,.3]
  if(c.r>.806 && c.g>.438 && c.g<.70 && c.b<.344){
    press(0xec912b,.52)
    return [c,.38]
  }
  if(name.includes('翘毛'))return [c,.14]
  if(name.includes('颈侧'))return [c,.33]
  return [c,.47]
}

// Flatten the static parts into a single draw call with per-vertex printing inks.
// Use world-space normals after mirroring. The source objects remain editable.
export function compileModel(root){
  let vertices=0,count=0
  const pieces=[]
  root.traverse(o=>{
    if(!o.isMesh||!o.visible)return
    const g=o.geometry, p=g.attributes.position
    if(!g.attributes.normal)g.computeVertexNormals()
    pieces.push(o); vertices+=p.count; count+=g.index?.count??p.count
  })
  const pos=new Float32Array(vertices*3),norm=new Float32Array(vertices*3)
  const ink=new Float32Array(vertices*4), index=new Uint32Array(count)
  const v=new T.Vector3(),n=new T.Vector3(),m=new T.Matrix3()
  let i=0,k=0
  for(const o of pieces){
    const g=o.geometry,p=g.attributes.position,a=g.attributes.normal
    const [c,relief]=printInk(o)
    m.getNormalMatrix(o.matrixWorld)
    const start=i
    for(let j=0;j<p.count;j++,i++){
      v.fromBufferAttribute(p,j).applyMatrix4(o.matrixWorld).toArray(pos,i*3)
      n.fromBufferAttribute(a,j).applyNormalMatrix(m).toArray(norm,i*3)
      ink[i*4]=c.r;ink[i*4+1]=c.g;ink[i*4+2]=c.b;ink[i*4+3]=relief
    }
    if(g.index)for(let j=0;j<g.index.count;j++)index[k++]=start+g.index.getX(j)
    else for(let j=0;j<p.count;j++)index[k++]=start+j
  }
  const g=new T.BufferGeometry()
  g.setIndex(new T.BufferAttribute(index,1))
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.setAttribute('normal',new T.BufferAttribute(norm,3))
  g.setAttribute('ink',new T.BufferAttribute(ink,4))
  bindBrush(g,pieces)
  g.computeBoundingBox(); g.computeBoundingSphere()
  return g
}
