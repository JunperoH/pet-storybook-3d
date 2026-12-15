import * as THREE from 'three'

const V = THREE.Vector3
const TAU = Math.PI * 2
const apricot = 0xe48a32, honey = 0xf4a343, sun = 0xffbf62
const cinnamon = 0xc46325, umber = 0xac4c20, cream = 0xfff0d2
const front = [0, 0, 1]

// Interpolate measured cross sections without overshooting at the elbow,
// the sole of the foot or the closely spaced sections near the collar.
function section(rows, u) {
  const i = Math.min(rows.length - 2, Math.floor(u))
  const a = rows[i], b = rows[i + 1]
  const p = rows[Math.max(0, i - 1)], q = rows[Math.min(rows.length - 1, i + 2)]
  const t = u - i, s = 1 - t
  const slope = (l, r) => l * r <= 0 ? 0 : 2 * l * r / (l + r)
  return a.map((v, j) => {
    const d = b[j] - v
    return v + d*t*t*(1 + 2*s) + t*s*(s*slope(v - p[j], d) - t*slope(d, q[j] - b[j]))
  })
}

export function makeBody() {
  const body = new THREE.Group()
  body.name = '宠物 · 坐姿'
  const palette = new Map()
  function part(name) {
    const group = new THREE.Group()
    group.name = name
    body.add(group)
    return group
  }
  function mesh(parent, geometry, color, flat = false) {
    const key = flat ? -color : color
    if (!palette.has(key)) {
      const material = new THREE.MeshBasicMaterial({color, side: THREE.DoubleSide})
      if (flat) material.userData.flat = true
      palette.set(key, material)
    }
    const object = new THREE.Mesh(geometry, palette.get(key))
    parent.add(object)
    return object
  }

  // Closed skin with shared vertices across the angular seam and a single
  // vertex at each tip. A painted sock can share normals with the leg.
  function skin(parent, color, steps, sides, surface, cut = 0, flat = false) {
    const xyz = [], indices = []
    let last, boundary = 0
    for (let i = 0; i <= steps; i++) {
      const pole = i === 0 || i === steps
      const here = xyz.length / 3
      const sample = surface(i / steps)
      for (let j = 0; j < (pole ? 1 : sides); j++) xyz.push(...sample(TAU * j / sides))
      if (i > 0) {
        for (let j = 0; j < sides; j++) {
          const k = (j + 1) % sides
          if (i === 1) indices.push(last, here + k, here + j)
          else if (pole) indices.push(last + j, last + k, here)
          else indices.push(last + j, last + k, here + j, here + j, last + k, here + k)
        }
      }
      if (i === cut) boundary = indices.length
      last = here
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute('position', new THREE.Float32BufferAttribute(xyz, 3))
    geo.setIndex(indices)
    geo.computeVertexNormals()
    if (boundary) {
      // Keep exactly one common ring on either side of the colour break.
      const shared = indices[boundary]
      const sock = new THREE.BufferGeometry()
      for (const attr of ['position', 'normal']) {
        const values = geo.attributes[attr].array
        sock.setAttribute(attr, new THREE.BufferAttribute(values.slice(0,(shared+sides)*3),3))
        geo.setAttribute(attr, new THREE.BufferAttribute(values.slice(shared*3),3))
      }
      sock.setIndex(indices.slice(0, boundary))
      mesh(parent, sock, cream)
      geo.setIndex(indices.slice(boundary).map(i => i - shared))
    }
    return mesh(parent, geo, color, flat)
  }

  // Stations are [height, x, z, horizontal radius, front-to-back radius].
  function volume(parent, color, rows, sides = 40) {
    skin(parent, color, (rows.length - 1) * 5, sides, t => {
      const [y, x, z, w, d] = section(rows, t * (rows.length - 1))
      return a => [x + w * Math.sin(a), y, z + d * Math.cos(a)]
    })
  }

  // Transport a lenticular section along a cubic spine. The full edge of
  // each lock curls with the spine, including the edge seen from the back.
  function lock(parent, color, width, depth, points, normal = front) {
    const curve = new THREE.CubicBezierCurve3(...points.map(p => new V(...p)))
    const guide = new V(...normal).normalize()
    skin(parent, color, 20, 16, t => {
      const pos = curve.getPoint(t), tangent = curve.getTangent(t)
      const shape = t * (1 - t) * (5.05 - 2.2*t) * (1 - .19*t*t)
      const across = new V().crossVectors(tangent, guide).normalize()
      const out = new V().crossVectors(across, tangent).normalize()
      across.multiplyScalar(width * shape)
      out.multiplyScalar(depth * shape)
      return a => pos.clone().addScaledVector(across, Math.sin(a))
        .addScaledVector(out, Math.cos(a)).toArray()
    })
  }

  const core = part('背线与颈肩')
  volume(core, apricot, [
    [.018, 0,-.91, 0, 0], [.045, 0,-.92,.46,.48],
    [.17, .01,-.94,.66,.66], [.43,.02,-.91,.75,.79],
    [.78,.025,-.70,.79,.98], [1.11,.02,-.45,.82,1.07],
    [1.45,.01,-.21,.84,1.01], [1.76,0,-.055,.84,.91],
    [2.02,0,.045,.78,.81], [2.24,0,.14,.68,.70],
    [2.43,0,.205,.56,.59], [2.57,0,.245,.52,.535],
    [2.76,0,.257,.514,.53], [2.96,0,.275,.58,.582],
    [3.23,0,.30,.564,.54], [3.43,0,.30,.37,.34],
    [3.51,0,.30,0,0]
  ], 60)

  // A rounded, slightly sloping band that dips below the chin.
  const collar = part('朱红项圈')
  const rim = [
    [-.026,-.068],[-.022,-.078],[-.012,-.083],[.012,-.083],
    [.022,-.078],[.026,-.068],[.026,.068],[.022,.078],
    [.012,.083],[-.012,.083],[-.022,.078],[-.026,.068]
  ]
  const band = [], faces = []
  for (let i = 0; i < 80; i++) {
    const a = i * TAU / 80, c = Math.cos(a), s = Math.sin(a)
    rim.forEach(([r, h], j) => {
      band.push((.565 + r - .05*h)*s, 2.706 - .166*c - .045*c*c + h, .25 + (.591 + r + .085*h)*c)
      const k = (j + 1) % rim.length, p = i * rim.length, q = (i+1) % 80 * rim.length
      faces.push(p+j, q+j, p+k, p+k, q+j, q+k)
    })
  }
  const belt = new THREE.BufferGeometry()
  belt.setAttribute('position', new THREE.Float32BufferAttribute(band, 3))
  belt.setIndex(faces)
  belt.computeVertexNormals()
  mesh(collar, belt, 0xe74821)

  // The collar compresses the coat. A few throat hairs break its upper
  // edge while the longer locks at the nape turn towards the shoulders.
  const throat = part('颌下与颈侧绒毛')
  // A quiet plane of reflected honey underneath the chin outlines the muzzle.
  volume(throat, 0xe8a554, [
    [2.522,.037,.796,0,0],[2.566,-.017,.776,.194,.072],
    [2.7,-.029,.762,.26,.117],[2.835,-.054,.763,.349,.187],
    [3.012,-.062,.75,.39,.317],[3.205,-.065,.668,.339,.301],
    [3.366,-.065,.612,0,0]
  ])
  lock(throat,apricot,.218,.151,[[-.091,3.448,.103],[-.052,3.113,-.443],[.101,2.966,-.335],[.356,2.804,-.414]],[0,0,-1])
  lock(throat,honey,.148,.123,[[.016,3.27,-.019],[-.136,3.097,-.406],[-.091,2.981,-.357],[-.318,2.841,-.387]],[0,0,-1])
  for (const s of [-1,1]) {
    const nape = (c,w,d,p,n) => lock(throat,c,w,d,p.map(([x,y,z])=>[s*x,y,z]),n)
    nape(apricot,.156,.126,[[.334,3.426,.265],[.634,3.192,-.01],[.546,2.908,.031],[.731,2.601,.273]],[s,0,0])
    nape(apricot,.194,.123,[[.271,3.424,.022],[.377,3.075,-.25],[.518,2.928,-.188],[.548,2.718,-.411]],[s*.68,0,-1])
    nape(honey,.112,.074,[[.309,3.118,.53],[.43,2.776,.661],[.561,2.745,.547],[.657,2.59,.513]],[s*.27,0,1])
  }

  // The tufts over the collar taper away from the neck, following the head tilt.
  lock(throat,0xe5b16d,.219,.128,[[-.12,3.207,.85],[-.157,3.013,1.072],[-.142,2.812,1.016],[-.296,2.676,.89]])
  // One cream sweep crosses the compressed coat and splits just above the band.
  lock(throat,cream,.112,.083,[[.224,2.907,.915],[.158,2.728,1.051],[-.032,2.714,.976],[-.231,2.56,1.019]])
  lock(throat,cream,.068,.049,[[.033,2.927,.962],[-.088,2.713,1.072],[-.151,2.671,1.052],[-.342,2.737,1.011]])
  lock(throat,cream,.057,.051,[[.356,2.824,.859],[.287,2.689,.937],[.249,2.646,.953],[-.108,2.598,.949]])
  lock(throat,apricot,.126,.091,[[-.411,3.22,.625],[-.392,2.848,.809],[-.543,2.735,.796],[-.686,2.794,.782]])
  lock(throat,0xbe581c,.134,.089,[[-.335,3.344,.53],[-.651,2.959,.673],[-.485,2.848,.687],[-.755,2.784,.744]])
  lock(throat,apricot,.155,.076,[[.311,3.062,.553],[.537,2.79,.651],[.578,2.651,.62],[.811,2.719,.486]])
  const bib = part('奶白胸毛')
  volume(bib, cream, [
    [1.22, .005,.78,0,0], [1.39,-.03,.795,.245,.144],
    [1.68,-.03,.79,.37,.218], [1.91,-.025,.772,.461,.212],
    [2.13,-.026,.728,.416,.213], [2.315,-.012,.665,.326,.185],
    [2.47,0,.605,.321,.182], [2.535,0,.58,.23,.195], [2.56,0,.575,0,0]
  ])
  // The bib falls in three irregular tiers, with a long, off-centre point.
  lock(bib, cream, .14,.088, [[-.183,2.457,.668],[-.237,2.121,.84],[-.615,2.24,.9],[-.806,2.052,.738]])
  lock(bib, cream, .233,.126, [[-.195,2.323,.648],[-.387,2.033,.84],[-.728,1.965,.846],[-.686,1.593,.715]])
  lock(bib, cream, .194,.105, [[.105,2.36,.674],[.341,2.02,.934],[.612,2.023,.857],[.655,1.653,.769]])
  lock(bib, cream, .132,.081, [[.169,2.437,.634],[.367,2.25,.786],[.475,2.058,.777],[.711,1.947,.746]])
  lock(bib, cream, .209,.116, [[-.06,2.054,.712],[-.33,1.784,.882],[-.467,1.55,.896],[-.392,1.212,.783]])
  lock(bib, cream, .205,.134, [[.022,2.11,.747],[.167,1.72,.921],[.42,1.69,.86],[.182,1.179,.776]])
  lock(bib, cream, .232,.136, [[-.035,1.873,.788],[-.04,1.54,.922],[-.17,1.249,.88],[.058,.925,.81]])

  // A darker central fold separates the weight-bearing forelegs.
  volume(core, 0xc2611f, [
    [.037,0,-.49,0,0],[.125,.001,-.394,.214,.281],
    [.359,.002,-.049,.249,.372],[.654,0,.178,.215,.461],
    [.9,-.009,.357,.242,.401],[1.167,-.011,.483,.228,.377],
    [1.391,0,.542,.194,.264],[1.641,0,.512,0,0]
  ], 28)
  // The dog's weight rests on the haunches. The knees project forwards,
  // the hocks fold under the thighs, and the rear paws turn outwards.
  for (const s of [-1, 1]) {
    const hind = part(s < 0 ? '后肢 · 右' : '后肢 · 左')
    volume(hind, cinnamon, [
      [.012,.731*s,-.874,0,0],[.04,.76*s,-.872,.249,.403],
      [.161,.803*s,-.803,.362,.632],[.425,.812*s,-.737,.421,.818],
      [.734,.79*s,-.652,.46,.844],[.987,.745*s,-.602,.453,.781],
      [1.192,.702*s,-.644,.388,.622],[1.377,.631*s,-.75,.308,.482],
      [1.585,.532*s,-.676,.18,.277],[1.714,.443*s,-.602,0,0]
    ])
    volume(hind, cinnamon, [
      [.014,.955*s,-.394,0,0],[.038,.963*s,-.414,.166,.404],
      [.114,.97*s,-.421,.229,.57],[.27,.94*s,-.438,.248,.566],
      [.465,.83*s,-.535,.205,.45],[.59,.775*s,-.631,0,0]
    ], 32)
    const flank = [s,0,.42]
    const tufts = (c,w,d,p,n) => lock(hind,c,w,d,p.map(([x,y,z]) => [s*x,y,z]),n)
    tufts(apricot,.23,.123, [[.582,1.407,-.39],[1.041,1.195,-.26],[1.267,1.027,-.17],[1.315,.501,-.449]], flank)
    tufts(apricot,.134,.092, [[.743,1.194,-.398],[.87,1.328,-.558],[1.231,1.14,-.647],[1.438,.855,-.632]])
    tufts(cinnamon,.16,.115, [[.772,1.308,-.625],[1.008,1.072,-.925],[1.329,1.044,-.951],[1.263,.489,-1.144]],flank)
    tufts(umber,.172,.07, [[.508,1.12,-.088],[.949,.989,.182],[1.168,.717,.128],[.942,.385,.131]])
    tufts(apricot,.141,.111, [[.624,1.52,-.81],[.925,1.331,-1.198],[1.139,1.078,-1.273],[1.153,.81,-1.484]],[s*.6,0,-1])
    tufts(apricot,.087,.053,[[.739,1.223,-.419],[1.229,1.143,-.178],[1.363,1.045,-.37],[1.456,.714,-.486]])
    tufts(honey,.061,.018,[[.782,1.109,.013],[.959,1.008,.159],[1.109,.847,.135],[1.043,.615,.124]])
    makePaw(hind,s,false)
  }

  for (const s of [-1, 1]) {
    const shoulder = part(s < 0 ? '肩毛 · 右' : '肩毛 · 左')
    const sweep = (c,w,d,p,n=front) => lock(shoulder,c,w,d,p.map(([x,y,z])=>[s*x,y,z]),n)
    const side = [s,0,.35], behind = [s*.65,0,-1]
    const offset = s < 0 ? .07 : 0
    sweep(apricot,.202,.125,[[.358,2.938,.091],[.584,2.657,.194],[.565,2.322,.318],[.971,2.39+offset,.171]])
    if (s < 0) {
      sweep(0xffe2b1,.069,.025,[[.381,2.64,.378],[.536,2.378,.595],[.826,2.299,.435],[1.042,2.592,.284]])
      sweep(apricot,.093,.046,[[.553,2.387,.269],[.699,2.265,.508],[.927,2.344,.417],[1.06,2.112,.353]])
    } else {
      sweep(honey,.089,.041,[[.296,2.497,.49],[.49,2.128,.7],[.799,2.345,.494],[1.038,2.047,.384]])
      sweep(cinnamon,.121,.055,[[.278,2.574,.593],[.457,2.121,.76],[.729,2.083,.653],[.932,2.128,.61]])
      sweep(apricot,.071,.036,[[.626,2.419,.311],[.698,2.317,.433],[.85,2.331,.489],[.998,2.51,.416]])
    }
    sweep(honey,.177,.116,[[.405,2.473,.185],[.472,2.198,.325],[.888,2.269,.297],[1.034,1.962+offset,.256]])
    sweep(apricot,.196,.084,[[.415,2.43,.253],[.606,2.064,.631],[.991,2.125,.454],[.922,1.478+offset,.423]])
    sweep(apricot,.092,.057,[[.634,2.153,.336],[.859,1.973,.4],[.925,1.604,.434],[1.14,1.554+offset,.256]])
    sweep(apricot,.083,.037,[[.54,2.339,.348],[.727,2.067,.407],[1.105,2.101,.333],[1.185,1.762+offset,.288]])
    sweep(apricot,.186,.161,[[.42,2.562,-.048],[.628,2.147,-.245],[.942,2.417,-.281],[.993,2.066,-.606]],side)
    sweep(0xd57523,.144,.083,[[.481,2.221,-.119],[.882,1.905,.014],[.963,1.826,-.162],[1.044,1.364,-.328]],side)
    sweep(0xd57523,.17,.123,[[.446,1.931,-.392],[.833,1.649,-.344],[.979,1.352,-.516],[.982,1.091,-.578]],side)
    sweep(apricot,.183,.131,[[.606,2.015,-.364],[.916,1.659,-.34],[1.023,1.574,-.587],[1.175,1.215,-.733]],side)
    sweep(honey,.197,.132,[[.242,2.743,-.084],[.45,2.535,-.347],[.558,2.254,-.564],[.825,2.231,-.707]],behind)
    sweep(apricot,.252,.166,[[.264,2.617,-.146],[.433,2.29,-.665],[.681,2.083,-.718],[.957,1.91,-.976]],behind)
    sweep(apricot,.274,.166,[[.267,2.364,-.444],[.496,1.989,-.851],[.737,1.713,-.938],[.756,1.406,-1.307]],behind)
    sweep(apricot,.246,.163,[[.26,1.862,-.719],[.684,1.472,-1.092],[.884,1.235,-1.358],[.814,.823+offset,-1.554]],behind)
    sweep(apricot,.198,.118,[[.242,1.416,-.994],[.576,1.248,-1.239],[.685,.99,-1.606],[.62,.516-offset,-1.633]],behind)
    sweep(honey,.087,.033,[[.447,2.297,.389],[.693,2.033,.571],[.895,2.246,.411],[1.168,2.005-offset,.304]])
    sweep(apricot,.076,.033,[[.691,1.587,.389],[.785,1.475,.571],[.874,1.256,.411],[1.012,1.242-offset,.35]])
    makePaw(part(s < 0 ? '前肢 · 右' : '前肢 · 左'),s,true)
  }
  lock(core,honey,.302,.135, [[-.13,2.763,-.153],[-.187,2.415,-.417],[.057,2.219,-.695],[.313,1.934,-.975]],[0,0,-1])
  lock(core,apricot,.323,.14, [[.03,2.557,-.209],[-.021,2.136,-.841],[-.153,1.949,-.88],[-.331,1.719,-1.137]],[0,0,-1])
  lock(core,apricot,.341,.142, [[.086,2.088,-.465],[.141,1.617,-1.053],[-.253,1.548,-1.146],[-.497,1.194,-1.442]],[0,0,-1])
  lock(core,apricot,.239,.109, [[-.057,1.526,-.91],[.112,1.263,-1.508],[.395,.985,-1.565],[.363,.669,-1.74]],[0,0,-1])

  function makePaw(parent, s, fore) {
    const leftOnScreen = s < 0
    const toeX = fore ? .403 : 1.146
    const toeZ = fore ? (leftOnScreen ? .873 : .831) : (leftOnScreen ? -.102 : -.043)
    const angle = s * (fore ? (leftOnScreen ? .283 : .256) : .362)
    const sock = leftOnScreen ? .52 : .492
    const rows = fore ? [
      [0,toeX,toeZ,0,0], [.008,toeX,toeZ,.19,.265],
      [.036,toeX,toeZ,.275,.378], [.115,toeX,toeZ,.321,.43],
      [.211,toeX,toeZ-.024,.314,.393], [.296,.426,.78,.264,.308],
      [.381,.42,.719,.232,.265], [sock,.413,.679,.24,.24],
      [.755,.42,.603,.254,.251], [1.009,.437,.535,.285,.283],
      [1.287,.458,.448,.302,.325], [1.578,.47,.387,.324,.373],
      [1.829,.46,.31,.32,.364], [2.071,.421,.266,.26,.318],
      [2.264,.397,.206,.163,.204], [2.355,.341,.201,0,0]
    ] : [
      [0,toeX,toeZ,0,0], [.009,toeX,toeZ,.218,.293],
      [.036,toeX,toeZ,.281,.358], [.124,toeX,toeZ,.303,.381],
      [.204,toeX,toeZ,.278,.335], [.285,1.08,toeZ-.045,.235,.273],
      [.34,1.05,toeZ-.093,.176,.189], [.376,1.032,toeZ-.137,0,0]
    ]
    function station(u) {
      const [y,x,z,w,d] = section(rows,u)
      const grooves = Math.exp(-Math.pow((u-3.18)/2.24,2))
      const twist = angle * (1 - THREE.MathUtils.smoothstep(u,4,8))
      const c = Math.cos(twist), sn = Math.sin(twist)
      const cuff = fore && y>.05 ? Math.exp(-Math.pow((y-sock)/.167,2)) : 0
      return (a,raise=0) => {
        const h = w * Math.sin(a)
        const valley = Math.exp(-Math.pow((Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))-.367)/.09,2))
        const k = (d + raise - .024*grooves*valley) * Math.cos(a)
        const wave = .034*Math.sin(3*a+s) - .027*Math.cos(5*a-.6) + .014*Math.sin(2*a)
        return [s*x + c*h + sn*k, y + cuff*wave, z - sn*h + c*k]
      }
    }
    skin(parent, fore ? apricot : cream, (rows.length-1)*5, 80,
      t => station(t*(rows.length-1)), fore ? 35 : 0)

    // Two tapered warm cuts follow the sculpted toe grooves over the paw.
    for (const sign of [-1,1]) {
      const points = [], faces = []
      for (let i=0; i<=24; i++) {
        const t = i/24, sample = station(1.04 + t*(sign*s < 0 ? 3.43 : 3.18))
        const a = sign * (.386 + .083*Math.sin(Math.PI*t) - .123*t)
        const half = .044*Math.pow(Math.sin(Math.PI*t),.61)
        for (let j=-2; j<=2; j++) points.push(...sample(a + half*j/2,.005))
        if (i === 24) continue
        for (let j=0; j<4; j++) {
          const p = i*5+j
          faces.push(p,p+1,p+5,p+5,p+1,p+6)
        }
      }
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3))
      geo.setIndex(faces)
      geo.computeVertexNormals()
      mesh(parent,geo,0xbe6a2e,true)
    }
    if (!fore) return
    const feather = (w,d,p,n=front) => lock(parent,apricot,w,d,p.map(([x,y,z])=>[s*x,y,z]),n)
    feather(.102,.078,[[.559,1.379,.409],[.796,1.137,.5],[.68,1.055,.623],[.811,.877,.645]])
    feather(.12,.085,[[.53,1.464,.306],[.784,1.27,.193],[.682,1.04,.148],[.807,.921,.012]],[s,0,0])
    feather(.107,.08,[[.552,1.036,.546],[.711,.815,.628],[.617,.716,.763],[.763,sock+.034,.74]])
    feather(.097,.054,[[.46,1.277,.5],[.653,.778,.743],[.579,sock+.105,.913],[.748,sock-.125,.898]])
    feather(.094,.047,[[.412,1.062,.539],[.224,.742,.738],[.261,sock+.165,.921],[.113,sock-.104,.853]])
    feather(.106,.043,[[.539,1.132,.559],[.406,.759,.927],[.407,sock+.09,1.02],[.562,sock-.151,1.027]])
    feather(.109,.059,[[.375,.992,.555],[.328,.743,.916],[.32,sock+.084,.946],[.285,sock-.084,1.027]])
    feather(.078,.032,[[.613,1.142,.487],[.679,.795,.68],[.692,.78,.628],[.827,.644,.581]])
    feather(.098,.059,[[.481,1.007,.451],[.604,.85,.39],[.632,sock+.067,.494],[.683,sock-.071,.409]],[s,0,-.5])
  }

  const tail = part('翘起的奶油尾尖')
  const up = [0,1,0]
  lock(tail,cinnamon,.249,.225,[[.028,.735,-1.233],[.175,.061,-2.291],[.97,.246,-1.94],[1.643,.303,-.899]],up)
  lock(tail,apricot,.215,.18,[[.112,.563,-1.568],[.466,.035,-2.032],[1.094,.363,-1.851],[1.975,.253,-.699]],up)
  lock(tail,apricot,.144,.106,[[.064,.691,-1.489],[.013,.334,-1.852],[.564,.211,-1.891],[.967,.371,-1.932]],[0,0,-1])
  lock(tail,apricot,.096,.089,[[.101,.477,-1.671],[.286,.152,-2.045],[.596,.216,-1.986],[1.168,.091,-1.753]],[0,0,-1])
  lock(tail,honey,.137,.096,[[.425,.383,-1.712],[.839,.236,-1.811],[1.196,.671,-1.322],[1.743,.308,-.988]],[.71,0,-.71])
  lock(tail,cinnamon,.141,.131,[[.86,.233,-1.565],[1.252,.243,-1.173],[1.479,.075,-1.044],[1.807,.078,-.637]])
  lock(tail,honey,.145,.104,[[1.027,.292,-1.383],[1.392,.398,-.849],[1.872,.48,-.914],[2.067,.121,-.62]])
  lock(tail,cream,.221,.171,[[1.056,.303,-1.325],[1.467,.438,-1.121],[2.036,.802,-.874],[2.315,.239,-.61]])
  lock(tail,cream,.152,.128,[[1.071,.289,-1.272],[1.473,.747,-1.094],[1.818,.515,-.851],[1.995,.992,-.773]])
  lock(tail,cream,.093,.072,[[1.284,.342,-1.01],[1.651,.709,-.762],[1.934,.666,-.763],[2.231,.599,-.829]])
  lock(tail,cream,.082,.083,[[1.292,.331,-1.193],[1.596,.768,-1.116],[1.709,.648,-1.11],[1.765,.862,-1.053]])
  lock(tail,apricot,.115,.047,[[1.124,.247,-1.215],[1.549,.615,-.864],[1.921,.243,-.819],[2.088,.045,-.522]],front)
  lock(tail,apricot,.083,.038,[[1.225,.391,-1.25],[1.661,.713,-.876],[2.037,.379,-.638],[2.192,.174,-.471]],front)
  lock(tail,0xffdda1,.051,.03,[[1.675,.496,-.937],[1.939,.575,-.68],[2.15,.697,-.51],[2.34,.523,-.472]],front)
  return body
}
