import * as THREE from 'three'

export function makeGaze(parent,sign,{mesh,oval,sweep,part,front,gold,sun,ink}) {
  // x points toward the temple on both sides. The far eye turns a little
  // farther inward on the skull so its dome stays visible past the bridge.
  const near = sign > 0
  const eye = part(parent,'眼窝与眉弓')
  eye.position.set(.342, near ? .017 : .032, .696)
  eye.rotation.set(.075, near ? .355 : .266, near ? -.066 : -.025, 'YXZ')

  sweep(eye,0xc36826,[
    [-.155,.047,-.002,0,0],[-.109,.134,.002,.039,.037],
    [-.015,.157,-.005,.044,.041],[.092,.101,-.009,.046,.036],
    [.173,-.012,-.025,.033,.026],[.232,-.128,-.054,0,0]
  ],front,true)
  sweep(eye,0xa94e20,[
    [-.126,.058,.014,0,0],[-.065,.126,.022,.031,.024],
    [.042,.123,.024,.043,.022],[.122,.063,.011,.039,.024],
    [.168,-.024,.004,.029,.021],[.201,-.092,-.021,0,0]
  ],front,true)

  // One convex surface with a shared iris/sclera boundary. The lower lid
  // exposes more ivory than the upper lid, especially toward the outer corner.
  const cx = near ? -.022 : -.002, cy = near ? .016 : .010
  const rx = near ? .113 : .112, ry = near ? .108 : .103
  const depth = near ? .059 : .067
  function iris(r,c,s) {
    const u = r*c, v = r*s
    // Round the medial edge back into the socket before it meets the nose.
    const inner = Math.min(0,u)
    return [cx + rx*u*(1-.055*v) + (near ? .016 : -.006)*v,
            cy + ry*v - .005*u,
            .042 + depth*Math.sqrt(Math.max(0,1-r*r)) - .006*u - .049*inner*inner]
  }
  const columns = 56
  function surface(color,rows,point,cap=false) {
    const positions = [], indices = []
    for (let i=0; i<=rows; i++) {
      if (cap && i===0) {
        positions.push(...point(0,1,0))
        for (let j=0; j<columns; j++) indices.push(0,j+1,(j+1)%columns+1)
        continue
      }
      const start = positions.length/3
      for (let j=0; j<columns; j++) {
        const a = 2*Math.PI*j/columns
        positions.push(...point(i/rows, Math.cos(a), Math.sin(a)))
        if (i===rows) continue
        const p=start+j, q=start+(j+1)%columns
        indices.push(p,p+columns,q, q,p+columns,q+columns)
      }
    }
    const shape = new THREE.BufferGeometry()
    shape.setAttribute('position',new THREE.Float32BufferAttribute(positions,3))
    shape.setIndex(indices)
    shape.computeVertexNormals()
    return mesh(eye,shape,color,true)
  }
  const pupil=surface(ink,14,(t,c,s)=>iris(Math.sin(t*Math.PI/2),c,s),true)
  const white=surface(0xffebc5,10,(t,c,s)=>{
    const [x,y,z]=iris(1,c,s)
    const outer = Math.max(c,0)**3
    const lower = Math.max(-s,0)*Math.max(0,1+1.4*c)
    const rim = Math.sin(t*Math.PI)
    const width = (near ? .066 : .050)*outer + .015*lower - .014*Math.max(-c,0)*Math.max(s,0)
    const height = (near ? .023 : .019)*lower + .026*outer - .016*Math.max(s,0)
    const inset = .069*THREE.MathUtils.smoothstep(t,.4,1)
    return [x+c*(width*rim-inset), y+s*(height*rim-inset)-.011*outer*rim, z-.115*t*t]
  })
  pupil.name='深褐色虹膜'
  white.name='月牙形眼白'
  // Keep the common edge smooth in the unpainted clay view, too.
  const a=pupil.geometry.attributes.normal, b=white.geometry.attributes.normal
  const normal=new THREE.Vector3()
  for (let j=0;j<columns;j++) {
    const i=a.count-columns+j
    normal.fromBufferAttribute(a,i).add(new THREE.Vector3().fromBufferAttribute(b,j)).normalize()
    a.setXYZ(i,normal.x,normal.y,normal.z)
    b.setXYZ(j,normal.x,normal.y,normal.z)
  }

  // Both catchlights face the same light, even though the eye frames mirror.
  const horizontal = near ? .335 : -.475, vertical = near ? .465 : .355
  const radius = Math.hypot(horizontal,vertical)
  const [x,y,z]=iris(radius,horizontal/radius,vertical/radius)
  oval(eye,0xfff4d8,[x,y,z],[.0165,.0165,.010],true)
    .rotation.set(-.15,sign*.22,0)

  // A single rising flick branches off the continuous, drooping upper lid.
  const lid = near ? .002 : .013
  sweep(eye,ink,[
    [-.129,.045,.012,0,0],[-.096,.096-lid,.040,.011,.012],
    [-.033,.121-lid,.051,.019,.016],[.043,.108-lid,.052,.021,.017],
    [.105,.057-lid,.048,.019,.016],[.143,-.004-lid,.037,.014,.012],
    [.191,-.054,.014,0,0]
  ],front,true)
  sweep(eye,ink,[
    [-.010,.115-lid,.053,.009,.009],[-.053,.133-lid,.058,.017,.013],
    [-.080,.156-lid,.055,.011,.009],[-.085,near ? .19 : .163,.050,0,0]
  ],front,true)

  // Follow the curve of the forehead, thinning each brow at both ends.
  function brow(color,rows) {
    const curved=rows.map(([x,y,z,w,d])=>[
      x,y,z-1.48*(y-.18)**2-(near ? .022 : .104)*x,w,d
    ])
    sweep(eye,color,curved,[0,.34,1],true)
  }
  const lift = near ? .015 : -.012
  brow(0xab501e,[
    [-.105,.269+lift,.003,0,0],[-.020,.301+lift,.012,.023,.016],
    [.061,.289+lift,.010,.028,.021],[.145,.247,near ? -.002 : -.015,.018,.015],
    [.208,.201,near ? -.018 : -.050,0,0]
  ])
  brow(gold,[
    [-.177,.312+lift,-.020,0,0],[-.046,.393+lift,.012,.052,.038],
    [.059,.388+lift,-.005,.065,.048],[.158,.337,-.029,.043,.031],
    [.223,.222,-.056,0,0]
  ])
  brow(near ? 0xffdb91 : sun,[
    [-.153,.348+lift,.009,0,0],[-.048,.407+lift,.038,.030,.021],
    [.027,.438+lift,.032,.021,.020],[.110,.459,.021,0,0]
  ])
  brow(near ? 0xffd383 : 0xffbe5d,[
    [-.042,.388+lift,.011,0,0],[.068,.421+lift,.031,.023,.022],
    [.162,.377,.035,.019,.018],[.239,.317,-.017,0,0]
  ])
}
