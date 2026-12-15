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
  function lock(parent, color, width, depth, points, normal = front, tint) {
    const curve = new THREE.CubicBezierCurve3(...points.map(p => new V(...p)))
    const guide = new V(...normal).normalize()
    const fur = skin(parent, color, 20, 16, t => {
      const pos = curve.getPoint(t), tangent = curve.getTangent(t)
      const shape = t * (1 - t) * (5.05 - 2.2*t) * (1 - .19*t*t)
      const across = new V().crossVectors(tangent, guide).normalize()
      const out = new V().crossVectors(across, tangent).normalize()
      across.multiplyScalar(width * shape)
      out.multiplyScalar(depth * shape)
      return a => pos.clone().addScaledVector(across, Math.sin(a))
        .addScaledVector(out, Math.cos(a)).toArray()
    })
    if (tint) fur.userData.tint = tint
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
      band.push((.565 + r - .05*h)*s, 2.661 - .121*c - .045*c*c + 1.22*h, .25 + (.591 + r + .085*h)*c)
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
    [2.396,.002,.576,0,0],[2.492,-.015,.612,.268,.195],
    [2.595,-.029,.645,.357,.222],[2.72,-.021,.634,.369,.281],
    [2.934,-.007,.658,.343,.325],[3.18,.021,.728,.245,.323],
    [3.403,.002,.749,.223,.323],[3.58,-.043,.557,0,0]
  ])
  throat.children[0].userData.tint = ['shadow',.264]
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
  for (const i of [9,10,11,12]) throat.children[i].userData.tint = ['shadow',i===9?.191:.124]
  lock(throat,apricot,.126,.091,[[-.411,3.22,.625],[-.392,2.848,.809],[-.543,2.735,.796],[-.686,2.794,.782]])
  lock(throat,0xbe581c,.134,.089,[[-.335,3.344,.53],[-.651,2.959,.673],[-.485,2.848,.687],[-.755,2.784,.744]])
  lock(throat,apricot,.155,.076,[[.311,3.062,.553],[.537,2.79,.651],[.578,2.651,.62],[.811,2.719,.486]])
  // Separate the warm reflected light under the jaw from the pale tips
  // rolling over the collar. Each strand follows the neck in depth.
  for (const s of [-1,1]) {
    const sweep=(w,d,value,points)=>lock(throat,apricot,w,d,points.map(([x,y,z])=>[s*x,y,z]),[s*.53,0,1],['bib',value])
    sweep(.18,.118,.79,[[.128,3.425,.997],[.336,3.082,.957],[.405,2.772,.963],[.185,2.511,.814]])
    sweep(.121,.083,.85,[[.146,3.358,.932],[.436,2.954,.885],[.468,2.771,.869],[.312,2.574,.745]])
    sweep(.112,.084,.82,[[.273,3.161,.723],[.342,2.934,.838],[.499,2.684,.901],[.266,2.522,.829]])
    sweep(.122,.101,.86,[[.067,3.403,1.12],[.182,3.11,1.028],[.261,2.786,1.05],[.149,2.571,.889]])
    sweep(.076,.063,.91,[[.146,3.298,1.044],[.298,2.94,1.047],[.279,2.741,.964],[.263,2.495,.883]])
  }
  lock(throat,apricot,.148,.112,[[.01,3.349,1.152],[.016,3.099,1.073],[.083,2.819,1.021],[-.185,2.665,1.056]],front,['bib',.8])
  const bib = part('奶白胸毛')
  volume(bib, cream, [
    [1.22, .005,.78,0,0], [1.39,-.03,.795,.245,.144],
    [1.68,-.03,.79,.37,.218], [1.91,-.025,.772,.461,.212],
    [2.13,-.026,.706,.416,.204], [2.315,-.012,.624,.326,.165],
    [2.435,0,.564,.302,.164], [2.472,0,.557,.23,.145], [2.522,0,.557,0,0]
  ])
  // The bib falls in three irregular tiers, with a long, off-centre point.
  lock(bib, cream, .14,.088, [[-.183,2.457,.668],[-.237,2.121,.84],[-.615,2.24,.9],[-.806,2.052,.738]])
  lock(bib, cream, .233,.126, [[-.195,2.323,.648],[-.387,2.033,.84],[-.728,1.965,.846],[-.686,1.593,.715]])
  lock(bib, cream, .194,.105, [[.105,2.36,.674],[.341,2.02,.934],[.612,2.023,.857],[.655,1.653,.769]])
  lock(bib, cream, .132,.081, [[.169,2.437,.634],[.367,2.25,.786],[.475,2.058,.777],[.711,1.947,.746]])
  lock(bib, cream, .209,.116, [[-.06,2.054,.712],[-.33,1.784,.882],[-.467,1.55,.896],[-.392,1.212,.783]])
  lock(bib, cream, .205,.134, [[.022,2.11,.747],[.167,1.72,.921],[.42,1.69,.86],[.182,1.179,.776]])
  lock(bib, cream, .232,.136, [[-.035,1.873,.788],[-.04,1.54,.922],[-.17,1.249,.88],[.058,.925,.81]])
  // Smaller side points expose the warmer undercoat in the clefts. The
  // corresponding edge controls are held in v3/figure.js.
  lock(bib,cream,.125,.101,[[-.07,1.91,.83],[-.17,1.61,.91],[-.10,1.34,.94],[-.177,1.21,.863]])
  lock(bib,cream,.109,.088,[[.02,2.03,.78],[.13,1.65,.89],[.093,1.35,.96],[.154,1.15,.848]])
  for(const s of [-1,1])lock(bib,cream,.061,.052,[[.14,2.2,.71],[.33,2.02,.85],[.48,2.07,.92],[.54,1.81,.846]].map(([x,y,z])=>[s*x,y,z]))
  for(const s of [-1,1])lock(bib,cream,.054,.06,[[.17,2.06,.71],[.35,1.93,.86],[.42,1.78,.91],[.41,1.58,.86]].map(([x,y,z])=>[s*x,y,z]))
  for(const k of [0,5,6,8,9,10,11]) bib.children[k].userData.tint = ['shadow',k===0?.099:.065]
  // A few pale wisps break up the long centre of the bib.
  lock(bib,cream,.082,.059,[[.00,2.34,.782],[-.06,2.02,.952],[-.15,1.97,1.058],[-.169,1.56,1.04]])
  lock(bib,cream,.097,.06,[[.04,2.21,.835],[.03,1.978,1.021],[.13,1.83,1.078],[.082,1.51,1.039]])
  lock(bib,cream,.046,.039,[[-.051,1.879,.90],[-.074,1.634,1.079],[-.042,1.363,1.034],[-.077,1.131,.933]],front,['shadow',.112])
  lock(bib,cream,.071,.052,[[.075,1.811,.904],[.034,1.482,1.025],[.129,1.297,.976],[.079,1.143,.923]],front,['shadow',.06])
  lock(bib,cream,.051,.042,[[-.097,1.812,.896],[-.028,1.478,.994],[-.103,1.332,.938],[-.147,1.189,.91]])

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
    tufts(apricot,.146,.097, [[.743,1.194,-.398],[.951,1.333,-.418],[1.082,1.443,-.42],[1.305,1.255,-.363]])
    tufts(cinnamon,.16,.115, [[.772,1.308,-.625],[1.008,1.072,-.925],[1.329,1.044,-.951],[1.263,.489,-1.144]],flank)
    tufts(umber,.172,.07, [[.508,1.12,-.088],[.949,.989,.182],[1.168,.717,.128],[.942,.385,.131]])
    tufts(apricot,.141,.111, [[.624,1.52,-.81],[.925,1.331,-1.198],[1.139,1.078,-1.273],[1.153,.81,-1.484]],[s*.6,0,-1])
    tufts(apricot,.11,.076,[[.739,1.223,-.419],[1.111,1.264,-.295],[1.37,1.10,-.316],[1.424,.915,-.368]])
    tufts(honey,.121,.066,[[.765,1.187,-.063],[1.096,1.093,.127],[1.127,.827,.173],[.965,.588,.134]])
    makePaw(hind,s,false)
    // Separate group: toe cuts are the last two pieces of the rear foot.
    const skirt=part(s < 0 ? '臀毛 · 右' : '臀毛 · 左')
    const arch=(col,w,d,p,ink)=>lock(skirt,col,w,d,p.map(([x,y,z])=>[s*x,y,z]),front,ink)
    arch(apricot,.152,.076,[[.681,1.407,-.335],[1.068,1.543,-.405],[1.232,1.22,-.432],[1.301,1.075,-.507]])
    arch(honey,.093,.069,[[.594,1.354,.007],[.997,1.354,.043],[1.135,1.039,.118],[1.048,.796,.102]])
    arch(apricot,.126,.07,[[.748,1.28,-.105],[.953,1.214,.186],[.976,.986,.261],[.822,.665,.236]])
    arch(honey,.083,.059,[[.73,1.021,.117],[.816,.872,.225],[.869,.665,.245],[.701,.502,.187]],['shadow',.49])
    arch(apricot,.118,.082,[[.839,1.34,-.124],[1.339,1.067,-.021],[1.008,.955,-.053],[1.148,.592,-.047]])
    arch(apricot,.085,.087,[[.833,.437,-.22],[1.123,.347,-.145],[1.171,.318,.003],[1.242,.114,.065]])
    arch(cinnamon,.093,.084,[[.846,.46,-.174],[1.145,.329,.13],[1.092,.084,.138],[1.155,.069,.084]])
    arch(cinnamon,.092,.071,[[.602,.695,.076],[.72,.511,.151],[.535,.401,.269],[.497,.191,.267]])
    arch(apricot,.089,.077,[[.899,.665,-.187],[1.101,.412,-.058],[1.018,.305,-.01],[1.114,.126,.072]])
  }

  for (const s of [-1, 1]) {
    const shoulder = part(s < 0 ? '肩毛 · 右' : '肩毛 · 左')
    const sweep = (c,w,d,p,n=front,ink) => lock(shoulder,c,w,d,p.map(([x,y,z])=>[s*x,y,z]),n,ink)
    const side = [s,0,.35], behind = [s*.65,0,-1]
    const offset = s < 0 ? .07 : 0
    sweep(apricot,.202,.125,[[.358,2.938,.091],[.584,2.657,.194],[.565,2.322,.318],[.971,2.39+offset,.171]])
    if (s < 0) {
      sweep(0xffe2b1,.069,.051,[[.381,2.64,.378],[.536,2.378,.595],[.678,2.299,.435],[.823,2.408,.284]])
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
    sweep(honey,.142,.09,[[.287,2.356,.515],[.439,2.047,.788],[.826,2.122,.793],[.629,1.561,.754]],front,['shadow',.15])
    sweep(apricot,.168,.078,[[.332,2.272,.593],[.456,2.018,.812],[.721,2.016,.844],[.636,1.686,.819]])
    sweep(honey,.098,.093,[[.526,1.914,.585],[.674,1.556,.769],[.472,1.212,.722],[.698,1.031,.785]])
    sweep(honey,.093,.076,[[.549,1.571,.582],[.692,1.297,.666],[.464,1.063,.753],[.566,.864,.753]])
    sweep(apricot,.147,.085,[[.499,1.759,.563],[.719,1.512,.76],[.394,1.082,.768],[.548,.902,.829]])
    sweep(apricot,.114,.081,[[.781,1.662,.217],[.817,1.333,.45],[.717,1.201,.445],[1.032,1.163,.268]])
    sweep(apricot,.233,.193,[[.552,1.974,-.134],[.968,1.462,.158],[.767,1.241,.113],[1.03,1.061,-.033]])
    sweep(apricot,.132,.129,[[.556,1.687,-.077],[.924,1.396,.242],[.925,1.168,.204],[.934,.984,.073]])
    sweep(apricot,.101,.094,[[.497,2.161,.371],[.722,1.897,.63],[.815,2.003,.587],[1.069,2.055,.487]])
    makePaw(part(s < 0 ? '前肢 · 右' : '前肢 · 左'),s,true)
  }
  lock(core,honey,.302,.135, [[-.13,2.763,-.153],[-.187,2.415,-.417],[.057,2.219,-.695],[.313,1.934,-.975]],[0,0,-1])
  lock(core,apricot,.323,.14, [[.03,2.557,-.209],[-.021,2.136,-.841],[-.153,1.949,-.88],[-.331,1.719,-1.137]],[0,0,-1])
  lock(core,apricot,.341,.142, [[.086,2.088,-.465],[.141,1.617,-1.053],[-.253,1.548,-1.146],[-.497,1.194,-1.442]],[0,0,-1])
  lock(core,apricot,.239,.109, [[-.057,1.526,-.91],[.112,1.263,-1.508],[.395,.985,-1.565],[.363,.669,-1.74]],[0,0,-1])

  function makePaw(parent, s, fore) {
    const leftOnScreen = s < 0
    const toeX = fore ? .252 : .786
    const toeZ = fore ? (leftOnScreen ? .89 : .875) : (leftOnScreen ? -.07 : -.105)
    const angle = s * (fore ? (leftOnScreen ? .116 : .129) : .18)
    const sock = leftOnScreen ? .52 : .492
    const rows = fore ? [
      [0,toeX,toeZ,0,0], [.008,toeX,toeZ,.142,.245],
      [.036,toeX,toeZ,.21,.333], [.115,toeX,toeZ,.254,.365],
      [.211,toeX,toeZ-.024,.249,.334], [.296,.248,.772,.212,.294],
      [.381,.245,.712,.183,.233], [sock,.248,.688,.183,.229],
      [.755,.272,.664,.201,.258], [1.009,.314,.61,.239,.296],
      [1.287,.364,.536,.269,.339], [1.578,.403,.428,.284,.376],
      [1.829,.416,.344,.296,.352], [2.071,.394,.266,.26,.318],
      [2.264,.397,.206,.163,.204], [2.355,.341,.201,0,0]
    ] : [
      [0,toeX,toeZ,0,0], [.009,toeX,toeZ,.167,.284],
      [.036,toeX,toeZ,.256,.39], [.124,toeX,toeZ,.296,.451],
      [.222,toeX,toeZ,.278,.401], [.294,.77,toeZ-.029,.233,.31],
      [.351,.761,toeZ-.073,.161,.242], [.391,.756,toeZ-.116,0,0]
    ]
    function station(u) {
      const [y,x,z,w,d] = section(rows,u)
      const grooves = Math.exp(-Math.pow((u-3.18)/2.24,2))
      const twist = angle * (1 - THREE.MathUtils.smoothstep(u,4,8))
      const c = Math.cos(twist), sn = Math.sin(twist)
      const cuff = fore && y>.05 ? Math.exp(-Math.pow((y-sock)/.167,2)) : 0
      return (a,raise=0) => {
        const h = w * Math.sin(a)
        const valley = Math.exp(-Math.pow((Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))-.40)/.105,2))
        const k = (d + raise - .047*grooves*valley) * Math.cos(a)
        const wave = .044*Math.sin(3*a+s) - .032*Math.cos(5*a-.6) + .014*Math.sin(2*a)
        return [s*x + c*h + sn*k, y + cuff*wave - .035*grooves*valley*Math.sin(y*10), z - sn*h + c*k]
      }
    }
    skin(parent, fore ? apricot : cream, (rows.length-1)*5, 80,
      t => station(t*(rows.length-1)), fore ? 35 : 0)
    parent.children[fore?0:9].userData.tint = ['shadow',fore?.042:.078]

    // Two tapered warm cuts follow the sculpted toe grooves over the paw.
    for (const sign of [-1,1]) {
      const points = [], faces = []
      for (let i=0; i<=24; i++) {
        const t = i/24, sample = station(1.04 + t*(sign*s < 0 ? 3.43 : 3.18))
        const a = sign * (.42 + .07*Math.sin(Math.PI*t) - .083*t)
        const half = .047*Math.pow(Math.sin(Math.PI*t),.61)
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
      mesh(parent,geo,0xbe6a2e,true).userData.tint=['brow',.364]
    }
    // Do not change the order of the original sock / leg / nail-cut meshes.
    // Extra wool on the white socks has its own set of tapered cross sections.
    const wool=fore?parent:part(s < 0 ? '袜毛 · 右' : '袜毛 · 左')
    const curl=(w,d,p)=>{
      lock(wool,cream,w,d,p.map(([x,y,z])=>[s*x,y,z]),front,[s<0?'rightSock':'leftSock',1])
      wool.children[wool.children.length-1].userData.wool=true
    }
    if (!fore) {
      curl(.065,.043,[[.762,.335,.11],[.961,.353,.182],[1.071,.204,.177],[1.116,.087,.161]])
      curl(.058,.047,[[.646,.287,.135],[.79,.403,.152],[.883,.375,.12],[.974,.328,.102]])
      curl(.075,.047,[[.687,.302,.165],[.857,.406,.114],[1.022,.338,.105],[1.051,.226,.089]])
      return
    }
    curl(.048,.049,[[.414,.553,.691],[.411,.486,.767],[.421,.451,.791],[.502,.417,.824]])
    curl(.041,.045,[[.131,.555,.713],[.077,.465,.795],[.099,.441,.814],[.025,.362,.843]])
    curl(.03,.029,[[.409,.52,.731],[.446,.449,.776],[.421,.411,.797],[.473,.375,.837]])
    curl(.037,.036,[[.108,.543,.728],[.082,.421,.801],[.134,.385,.793],[.052,.31,.849]])
    curl(.054,.04,[[.336,.307,.938],[.459,.31,1.015],[.476,.194,1.054],[.528,.129,1.071]])
    curl(.043,.034,[[.338,.326,.882],[.402,.289,.948],[.418,.274,.964],[.471,.236,.972]])
    const feather = (w,d,p,n=front) => lock(parent,apricot,w,d,p.map(([x,y,z])=>[s*x,y,z]),n)
    feather(.121,.078,[[.485,1.61,.409],[.72,1.137,.5],[.53,1.055,.623],[.631,.927,.645]])
    feather(.112,.085,[[.49,1.464,.306],[.676,1.27,.193],[.527,1.04,.148],[.619,.981,.145]],[s,0,0])
    feather(.123,.08,[[.473,1.16,.546],[.635,.815,.628],[.46,.716,.763],[.54,sock+.055,.74]])
    feather(.103,.076,[[.388,1.24,.575],[.538,.778,.75],[.373,sock+.105,.862],[.506,sock-.033,.854]])
    feather(.084,.065,[[.293,1.062,.539],[.084,.742,.758],[.173,sock+.165,.914],[.057,sock-.046,.88]])
    feather(.106,.073,[[.388,1.132,.584],[.32,.759,.943],[.323,sock+.09,.942],[.36,sock-.11,.949]])
    feather(.097,.071,[[.271,.992,.591],[.192,.743,.911],[.185,sock+.084,.943],[.208,sock-.094,.953]])
    feather(.078,.056,[[.478,1.142,.502],[.611,.795,.68],[.547,.78,.663],[.606,.674,.618]])
    feather(.094,.069,[[.378,1.007,.451],[.536,.85,.39],[.399,sock+.067,.494],[.527,sock-.025,.409]],[s,0,-.5])
    lock(parent,honey,.096,.076,[[.522,1.73,.522],[.64,1.15,.708],[.341,.903,.855],[.492,.685,.897]].map(([x,y,z])=>[s*x,y,z]))
    lock(parent,honey,.07,.067,[[.41,1.55,.63],[.435,1.05,.919],[.453,.923,.81],[.357,.719,.91]].map(([x,y,z])=>[s*x,y,z]))
  }

  // A plume resting around the left haunch. Black guard hairs sweep up
  // over the cream tip, which turns forward and just touches the floor.
  const tail = part('翘起的奶油尾尖')
  const up = [0,1,0], fan = [.42,0,-1]
  lock(tail,cinnamon,.253,.224,[[.023,.738,-1.232],[.166,.07,-2.245],[1.16,.26,-1.885],[1.36,.29,-.658]],up)
  lock(tail,apricot,.285,.233,[[.179,.534,-1.603],[.651,.218,-1.96],[1.161,.366,-1.307],[1.571,.246,-.415]],up)
  lock(tail,apricot,.173,.127,[[.064,.691,-1.489],[.013,.334,-1.852],[.564,.211,-1.891],[.967,.371,-1.932]],[0,0,-1])
  lock(tail,apricot,.114,.098,[[.101,.477,-1.671],[.286,.152,-2.045],[.596,.216,-1.986],[1.168,.091,-1.753]],[0,0,-1])
  lock(tail,honey,.157,.117,[[.425,.383,-1.712],[.839,.236,-1.811],[1.196,.671,-1.322],[1.48,.308,-.968]],fan)
  lock(tail,cinnamon,.175,.17,[[.755,.235,-1.465],[1.153,.338,-1.173],[1.448,.156,-.834],[1.685,.081,-.351]])
  lock(tail,apricot,.361,.301,[[1.03,.251,-1.141],[1.314,.164,-.629],[1.79,.891,-.27],[2.25,.431,.275]])
  // Keep the five pale locks at indices 7–10 and 13 for palette.tailTip.
  lock(tail,cream,.278,.241,[[1.598,.531,-.427],[2.068,.828,-.162],[2.631,.473,.47],[2.409,.004,.733]])
  lock(tail,cream,.154,.131,[[1.638,.592,-.344],[1.97,.88,-.151],[2.661,.719,.283],[2.55,.354,.562]])
  lock(tail,cream,.178,.134,[[1.593,.395,-.473],[2.107,.387,-.066],[2.151,.193,.47],[2.345,.125,.652]],front,['shadow',.176])
  lock(tail,cream,.184,.126,[[1.672,.644,-.386],[2.102,.842,.02],[2.353,.526,.401],[2.344,.115,.57]])
  lock(tail,apricot,.172,.097,[[1.139,.323,-.98],[1.773,.57,-.169],[1.832,.201,.02],[2.136,.119,.457]],front)
  lock(tail,apricot,.182,.124,[[1.22,.402,-.819],[1.735,.361,.088],[1.886,.805,.024],[2.203,.347,.445]],front)
  lock(tail,cream,.099,.076,[[1.733,.525,-.191],[2.066,.713,.392],[2.359,.415,.711],[2.407,.093,.791]],front,['shadow',.076])
  lock(tail,cinnamon,.131,.122,[[.812,.367,-1.048],[1.1,.148,-.607],[1.248,.162,-.253],[1.379,.078,-.073]])
  lock(tail,apricot,.113,.14,[[1.031,.206,-.872],[1.533,.191,-.443],[1.521,.092,-.38],[1.866,.089,-.031]])
  lock(tail,honey,.107,.077,[[1.146,.495,-.796],[1.529,.269,-.158],[1.72,.652,.272],[1.972,.235,.348]],front,['shadow',.34])
  lock(tail,apricot,.124,.109,[[1.02,.342,-.816],[1.401,.36,-.671],[1.412,1.193,-.443],[1.966,1.117,-.278]])
  lock(tail,honey,.176,.169,[[.991,.376,-.91],[1.631,.361,-.644],[1.595,1.247,-.432],[2.231,.968,-.175]])
  lock(tail,apricot,.134,.118,[[1.119,.382,-.77],[1.711,.372,-.482],[1.652,1.192,-.147],[2.344,.793,.123]])
  lock(tail,honey,.078,.067,[[1.055,.412,-.771],[1.681,.271,-.082],[1.793,1.029,.315],[2.175,.499,.543]],front,['shadow',.39])
  lock(tail,apricot,.087,.078,[[.964,.435,-.613],[1.225,.542,-.526],[1.232,.533,-.602],[1.357,.79,-.444]])
  lock(tail,cinnamon,.117,.154,[[.873,.324,-1.435],[1.345,.104,-.906],[1.294,.127,-.283],[1.65,.057,-.037]])
  lock(tail,apricot,.105,.115,[[1.208,.324,-.862],[1.616,.124,-.417],[1.657,.092,-.141],[1.901,.086,.101]])
  lock(tail,apricot,.139,.131,[[1.255,.38,-.577],[1.747,.331,-.062],[1.752,.109,.074],[2.063,.091,.344]])
  lock(tail,honey,.105,.096,[[1.171,.32,-.657],[1.536,.542,-.256],[1.73,.144,.168],[2.009,.17,.285]],front,['shadow',.4])
  lock(tail,cream,.071,.079,[[1.855,.354,.087],[2.123,.322,.243],[2.167,.241,.664],[2.271,.141,.75]],front,['tailTip',1])
  lock(tail,apricot,.079,.063,[[1.299,.504,-.671],[1.448,.564,-.274],[1.785,.771,.135],[2.034,.285,.478]])
  lock(tail,apricot,.049,.053,[[1.387,.547,-.631],[1.53,.564,-.121],[1.811,.821,.302],[2.134,.451,.572]])
  lock(tail,cream,.055,.053,[[2.07,.583,.158],[2.274,.438,.581],[2.408,.275,.679],[2.359,.041,.825]],front,['tailTip',1])
  return body
}
