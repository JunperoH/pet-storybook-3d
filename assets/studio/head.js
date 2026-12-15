import {pet} from './profile.js'
import {makeMuzzle} from './muzzle.js'
import {makeGaze} from './gaze.js'
import {makeLocks} from './locks.js'
import * as THREE from 'three'

const V = THREE.Vector3
const cream = 0xfff0d2, milk = 0xfff5dc
const amber = 0xe48a32, gold = 0xf4a343, sun = 0xffc369
const russet = 0xac4c20, chestnut = 0x893b1d, brown = 0xc46325
const ink = 0x261c17

// Each row specifies centre (x,y,z) and the two radii of one cross section.
// Hermite interpolation keeps the tip of each lock tangent to the last bend.
function section(rows, u) {
  const i = Math.min(rows.length - 2, Math.floor(u))
  const p = rows[Math.max(0,i-1)], a = rows[i], b = rows[i+1]
  const q = rows[Math.min(rows.length-1,i+2)]
  const t = u-i, s = 1-t
  return a.map((v,j) =>
    v*s*s*(1+2*t) + b[j]*t*t*(1+2*s) +
    0.5*s*t*(s*(b[j]-p[j]) + t*(v-q[j])))
}

function part(parent, name) {
  const group = new THREE.Group()
  group.name = name
  parent.add(group)
  return group
}

export function makeHead() {
  const head = new THREE.Group()
  head.name = '宠物 · 头部'
  const palette = new Map()
  function mesh(parent, geometry, color, flat = false) {
    const key = flat ? -color : color
    if (!palette.has(key)) {
      const mat = new THREE.MeshBasicMaterial({color, side: THREE.DoubleSide})
      if (flat) mat.userData.flat = true
      palette.set(key,mat)
    }
    const object = new THREE.Mesh(geometry,palette.get(key))
    parent.add(object)
    return object
  }

  function oval(parent, color, centre, radii, flat = false) {
    const object = mesh(parent,new THREE.SphereGeometry(1,32,20),color,flat)
    object.position.set(...centre)
    object.scale.set(...radii)
    return object
  }

  // A fixed frame is used for whole volumes. For locks, transport a broad
  // elliptical section along the curve, its width parallel to the skin.
  function sweep(parent,color,rows,normal = null,flat = false) {
    const guide = normal && new V(...normal).normalize()
    const steps = 5*(rows.length-1), sides = guide ? 14 : 48
    const positions = [], indices = []
    const broad = new V(1,0,0), deep = new V(0,0,1)
    for (let i=0; i<=steps; ++i) {
      const u = i/5
      const [x,y,z,w,d] = section(rows,u)
      if (guide) {
        const tangent = new V().fromArray(section(rows,Math.min(steps/5,u+0.015)))
          .sub(new V().fromArray(section(rows,Math.max(0,u-0.015)))).normalize()
        broad.crossVectors(tangent,guide).normalize()
        deep.crossVectors(broad,tangent).normalize()
      }
      for (let j=0; j<sides; ++j) {
        const a = 2*Math.PI*j/sides
        const h = Math.max(0.0003,w)*Math.cos(a)
        const k = Math.max(0.0003,d)*Math.sin(a)
        positions.push(x+h*broad.x+k*deep.x,y+h*broad.y+k*deep.y,z+h*broad.z+k*deep.z)
        if (i===steps) continue
        const m = i*sides+j, n = i*sides+(j+1)%sides
        indices.push(m,m+sides,n,n,m+sides,n+sides)
      }
    }
    for (let j=1; j<sides-1; ++j) {
      const end = steps*sides
      indices.push(0,j,j+1,end,end+j+1,end+j)
    }
    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions,3))
    geometry.setIndex(indices)
    geometry.computeVertexNormals()
    return mesh(parent,geometry,color,flat)
  }

  const front = [0,0,1], diagonal = [0.68,0,0.74], side = [1,0,0], back = [0,0,-1]
  const skull = part(head,'杏色面颊')
  sweep(skull,amber,[
    [0,-.831,.105,0,0],[0,-.786,.080,.339,.369],[0,-.644,.059,.572,.554],
    [0,-.421,.014,.741,.666],[0,-.166,-.012,.821,.738],[0,.026,-.03,.857,.796],
    [0,.305,-.044,.861,.805],[0,.544,-.073,.769,.725],[0,.716,-.104,.599,.596],
    [0,.825,-.121,.372,.410],[0,.877,-.107,.159,.183],[0,.892,-.092,0,0]
  ])

  const kit={mesh,oval,sweep,part,front,diagonal,side,back,cream,milk,amber,gold,sun,russet,chestnut,brown,ink}
  makeMuzzle(head,kit)
  for (const sign of [-1,1]) {
    const half=part(head,sign===1?'左眼':'右眼')
    half.scale.x=sign
    makeGaze(half,sign,kit)
  }
  makeLocks(head,kit)
  // Final sculpt. Give the muzzle a longer bridge and a swept-back lower
  // silhouette. The same falloff on the nose, lip line and pads keeps them joined.
  head.traverse(o=>{
    if(!o.isMesh)return
    if(o.geometry.isBufferGeometry && o.geometry.type==='SphereGeometry'){
      const q=THREE.MathUtils.smoothstep(o.position.z,.78,1.39)
      o.position.y+=.043*q; o.position.z+=.107*q
      return
    }
    const p=o.geometry.attributes.position
    for(let j=0;j<p.count;j++){
      const x=p.getX(j),y=p.getY(j),z=p.getZ(j)
      if(z<.42||y>0)continue
      const nose=THREE.MathUtils.smoothstep(z,.78,1.39)
      const jaw=THREE.MathUtils.smoothstep(-y,.6,.96)*THREE.MathUtils.smoothstep(z,.32,.83)
      const spread=THREE.MathUtils.smoothstep(-y,.26,.49)*THREE.MathUtils.smoothstep(z,.42,.84)
      p.setXYZ(j,x*(1+.041*spread),y+.043*nose+.042*jaw,z+.107*nose)
    }
    o.geometry.computeVertexNormals()
  })
  // Ear choice is anatomical. At yaw zero the pet's left appears at viewer right.
  head.traverse(o=>{
    if(o.isMesh&&o.parent.name==='波浪垂耳'){
      const side=o.parent.parent.scale.x<0?'rightEar':'leftEar'
      if(pet[side]==='prick')o.visible=false
    }
  })
  for(const sign of [-1,1]){
    if(pet[sign>0?'leftEar':'rightEar']!=='prick')continue
    const ear=part(head,'立耳')
    ear.scale.x=sign
    sweep(ear,russet,[
      [.59,.15,-.02,.09,.14],[.632,.42,-.05,.341,.283],
      [.69,.658,-.062,.306,.212],[.764,.901,-.098,.193,.142],
      [.859,1.12,-.11,.072,.056],[.908,1.199,-.122,0,0]
    ],null,true)
    sweep(ear,amber,[
      [.618,.487,.186,0,0],[.676,.609,.163,.168,.038],
      [.748,.792,.094,.139,.037],[.817,.946,.035,.068,.02],
      [.882,1.106,-.045,0,0]
    ],front,true)
    sweep(ear,gold,[
      [.76,.645,.164,0,0],[.776,.747,.13,.055,.021],
      [.777,.894,.078,0,0]
    ],front,true)
  }
  return head
}
