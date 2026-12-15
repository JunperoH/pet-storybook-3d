// The three-quarter drawing uses the coordinates of the large pose in the base drawing.
// Each stroke is a centreline with half widths. Reuse the cross sections of
// the original closed meshes, including their thickness along the viewing ray.
const ear = {
  // Stagger the scallops, letting the long one turn out over the collar.
  1: [[667,284,0],[684,355,29],[658,411,32],[636,451,28],[606,488,20],[581,527,10],[577,563,0]],
  2: [[678,400,29],[659,447,38],[631,493,32],[620,538,23],[624,581,17],[638,619,0]],
  3: [[708,410,41],[685,466,54],[676,512,48],[671,562,44],[682,619,40],[704,663,23],[749,683,0]],
  4: [[756,396,39],[741,461,46],[723,517,44],[717,571,41],[741,645,30],[802,667,0]],
  5: [[793,407,36],[788,457,42],[770,512,45],[768,578,39],[784,632,27],[823,643,0]],
  6: [[806,368,25],[819,427,41],[815,482,44],[812,540,37],[833,595,20],[862,598,0]],

  // The narrow copper stem splits below the widest part of the ear.
  7: [[648,212,27],[683,258,21],[716,302,17],[728,345,16],[718,384,14],
      [693,415,13],[654,450,14],[635,477,10],[627,505,6],[630,527,0]],
  8: [[674,434,13],[663,470,12],[667,510,10],[687,541,9],[693,568,7],[685,595,0]],

  // The outer tufts have a double rhythm, a short flick, then a long curl.
  9: [[740,253,17],[793,273,19],[841,285,15],[871,310,9],[882,346,0]],
  10: [[734,237,15],[776,245,19],[817,264,13],[853,278,8],[877,306,0]],
  11: [[801,311,21],[824,348,26],[855,384,22],[895,405,18],[915,434,12],[918,470,0]],
  12: [[804,339,26],[832,387,31],[854,428,23],[881,470,17],[874,518,12],[846,550,0]],
  13: [[713,218,29],[749,239,37],[789,281,32],[808,323,28],[808,371,20],[790,416,10],[781,451,0]],
  14: [[795,290,26],[817,330,21],[824,367,16],[820,404,9],[817,432,0]],
  15: [[799,295,18],[822,339,21],[845,379,12],[865,404,7],[884,418,0]],
}

const cheek = {
  0: [[595,233,19],[615,262,30],[615,298,30],[602,335,21],[604,365,14],[615,394,9],[610,423,0]],
  1: [[624,253,23],[644,281,32],[658,317,25],[668,353,17],[672,388,10],[664,420,0]],
  4: [[639,221,0],[668,238,10],[686,263,10],[694,292,6],[690,322,0]],
}

// The far pinna fans out behind the muzzle. Its three lower locks curl
// back towards the outside of the silhouette. The frame is in hundredths
// of a skull unit, centred on the skull rather than the page crop.
const farFrame=[.6192,.3471,-.7044,.2632,-.9368,-.2303,0,0,100]
const underChin = {
  1: [[-75,-46,0],[-90,-27,16],[-86,-7,17],[-82,11,23],[-76,37,21],[-82,63,12],[-105,84,0]],
  2: [[-80,-29,0],[-98,-4,16],[-103,21,24],[-96,53,23],[-106,82,16],[-132,94,0]],
  3: [[-90,-29,0],[-109,-4,19],[-125,20,18],[-120,38,21],[-116,65,17],[-128,87,10],[-147,83,0]],
  4: [[-88,-34,0],[-109,-6,15],[-128,14,13],[-129,34,15],[-129,63,10],[-146,75,0]],
  5: [[-93,-31,0],[-119,-3,14],[-135,18,12],[-140,36,12],[-139,51,7],[-152,63,0]],
  6: [[-90,-37,0],[-111,-23,14],[-119,1,12],[-139,15,11],[-148,30,8],[-154,48,0]],
  7: [[-55,-65,0],[-76,-62,7],[-87,-52,7],[-94,-37,8],[-105,-28,6],
      [-109,-12,7],[-113,6,7],[-122,19,6],[-124,32,4],[-120,47,0]],
  8: [[-112,2,0],[-111,16,5],[-107,30,5],[-106,44,4],[-111,58,3],[-120,67,0]],
  11:[[-76,-57,0],[-105,-33,12],[-124,-27,10],[-131,-12,9],[-129,2,4],[-132,11,0]],
  12:[[-94,-41,0],[-117,-29,11],[-127,-13,10],[-125,0,8],[-128,11,5],[-137,20,0]],
}
// Centre of each curl along the skull's diagonal axis. The broadest part
// of the original ear is edge-on here. Rotate the ring itself through the
// fold, retaining an oval cross section even at the edge of the silhouette.
const curlDepth={1:-.34,2:-.43,3:-.39,4:-.56,5:-.67,6:-.72,7:-.225,8:-.25,11:-.62,12:-.55}

// In profile the foreground ear opens over the nape. Separate the far
// edge from the side of the neck so the curl still has a return stroke.
const sideEar = {
  3: [[-13,42,14],[-18,62,19],[-17,81,17],[-12,99,13],[-8,116,11],[1,126,6],[13,130,0]],
  4: [[-7,42,11],[-4,63,14],[0,83,13],[7,100,10],[16,115,7],[27,120,0]],
  5: [[12,42,12],[14,63,15],[12,82,12],[18,100,9],[27,109,5],[38,114,0]],
  6: [[30,29,11],[34,49,14],[29,69,12],[32,86,8],[40,97,5],[51,101,0]],
  7: [[-36,-36,8],[-28,-22,9],[-23,-4,8],[-19,14,7],[-24,30,6],
      [-35,42,5],[-43,52,5],[-47,65,4],[-47,75,2],[-44,83,0]],
  8: [[-34,44,4],[-39,58,5],[-35,72,4],[-26,85,4],[-24,95,3],[-26,105,0]],
  9: [[-3,-25,7],[17,-21,10],[38,-11,8],[49,6,4],[53,19,0]],
  10: [[-10,-31,5],[7,-28,9],[24,-18,6],[31,-4,3],[32,7,0]],
  11: [[15,3,10],[26,18,11],[41,29,10],[57,38,8],[65,51,5],[64,67,0]],
  12: [[11,16,8],[24,31,12],[37,47,10],[47,65,8],[47,81,5],[42,94,0]],
  13: [[-23,-30,12],[-9,-19,15],[1,-4,13],[7,15,10],[6,33,8],[-2,50,4],[-3,63,0]],
  14: [[2,3,8],[13,18,8],[16,31,6],[13,42,3],[13,54,0]],
  15: [[6,7,7],[19,25,6],[26,39,4],[34,49,2],[44,56,0]],
}

const crest = {
  9: [[517,226,0],[505,186,21],[479,166,21],[455,161,17],[413,180,12],[384,172,8],[358,174,0]],
  10: [[520,194,14],[521,152,23],[496,123,19],[469,112,12],[440,117,8],[419,128,0]],
  11: [[536,166,12],[550,142,9],[546,117,5],[534,96,0]],
  12: [[530,172,19],[566,150,16],[584,110,15],[573,72,14],[544,54,9],[506,56,0]],
  13: [[560,188,0],[564,169,7],[581,148,14],[607,121,15],[631,103,12],[650,82,7],[660,63,4],[661,46,0]],
  14: [[621,114,5],[654,96,5],[686,81,4],[715,76,2],[740,78,0]],
  15: [[572,161,10],[605,142,15],[644,131,13],[680,126,10],[712,129,5],[732,138,0]],
  16: [[610,175,0],[646,159,12],[680,153,12],[718,164,12],[750,166,9],[772,155,6],[785,137,0]],
  17: [[656,157,7],[693,163,16],[720,180,14],[736,210,9],[754,233,0]],
  18: [[704,171,7],[732,183,11],[755,206,7],[778,217,4],[801,218,0]],
}
const sideCrest = {
  10: [[-51,-72,5],[-50,-87,8],[-54,-97,7],[-63,-102,5],[-72,-103,3],[-81,-99,0]],
  12: [[-47,-78,7],[-44,-93,7],[-51,-108,6],[-62,-116,5],[-74,-119,3],[-85,-116,0]],
  13: [[-56,-66,0],[-53,-71,3],[-47,-82,5],[-39,-91,6],[-32,-98,4],[-29,-105,3],[-28,-112,2],[-30,-119,0]],
  14: [[-38,-90,2],[-29,-96,2],[-20,-101,1.5],[-10,-104,1],[1,-103,0]],
  15: [[-51,-75,4],[-39,-84,6],[-26,-89,6],[-15,-91,4],[-4,-90,2],[7,-85,0]],
  16: [[-47,-66,0],[-37,-71,4],[-26,-73,5],[-13,-70,5],[-3,-67,4],[8,-69,3],[16,-75,0]],
  17: [[-37,-68,3],[-27,-66,6],[-18,-58,5],[-14,-49,3],[-11,-41,0]],
  18: [[-24,-65,3],[-12,-56,4],[-4,-48,3],[4,-43,2],[13,-41,0]],
}

// In the seated drawing the two ears have different rhythms. On the
// high side the fan kicks outwards. On the low side it drapes down.
const highEar = {
  2: [[1121,133,12],[1114,160,18],[1111,186,20],[1118,212,17],[1114,239,11],[1097,258,0]],
  3: [[1105,143,14],[1098,161,18],[1096,183,20],[1105,205,20],[1103,225,14],[1091,237,9],[1070,230,0]],
  4: [[1096,130,11],[1091,158,18],[1083,180,18],[1093,202,17],[1096,221,12],[1084,237,0]],
  5: [[1096,131,9],[1085,153,14],[1075,174,14],[1075,191,10],[1081,207,7],[1078,221,0]],
  7: [[1156,82,0],[1122,79,9],[1107,93,7],[1101,109,6],[1101,128,5],
      [1105,144,5],[1100,163,5],[1090,174,4],[1086,184,3],[1087,196,0]],
  8: [[1101,154,5],[1092,168,5],[1080,178,4],[1076,190,3],[1077,198,2],[1082,206,0]],
  9: [[1133,72,6],[1106,79,7],[1084,84,7],[1069,96,5],[1065,116,0]],
  11: [[1097,89,7],[1085,108,9],[1076,127,9],[1067,140,7],[1057,147,4],[1047,149,0]],
  12: [[1099,115,9],[1087,137,12],[1075,159,10],[1068,181,8],[1070,198,6],[1077,212,0]],
}
const lowEar = {
  2: [[1268,176,11],[1263,200,17],[1252,221,17],[1247,244,14],[1254,267,9],[1266,279,0]],
  3: [[1275,184,13],[1266,206,18],[1259,226,19],[1258,248,18],[1266,269,15],[1282,280,9],[1298,275,0]],
  4: [[1286,175,11],[1284,201,18],[1278,224,21],[1276,250,17],[1286,267,10],[1306,265,0]],
  5: [[1294,176,11],[1298,203,15],[1295,223,16],[1291,243,12],[1300,258,8],[1314,254,0]],
  7: [[1235,108,0],[1264,119,9],[1273,133,7],[1276,150,7],[1274,169,6],
      [1267,185,5],[1256,201,5],[1251,213,4],[1249,222,2],[1250,230,0]],
  8: [[1262,193,4],[1258,206,5],[1259,224,4],[1265,237,4],[1266,244,3],[1263,255,0]],
  11: [[1291,134,8],[1303,150,10],[1317,165,9],[1328,181,7],[1332,198,5],[1328,214,0]],
  12: [[1299,148,8],[1308,167,10],[1313,190,9],[1315,213,7],[1305,235,5],[1307,248,0]],
}
const frontCrest = {
  9: [[1207,94,0],[1203,77,9],[1193,67,9],[1179,64,8],[1161,68,6],[1147,64,3],[1135,56,0]],
  10: [[1207,81,6],[1209,67,8],[1204,56,6],[1198,49,5],[1190,46,3],[1181,44,0]],
  12: [[1209,76,7],[1218,61,6],[1216,45,6],[1208,32,5],[1198,26,3],[1184,25,0]],
  13: [[1225,84,0],[1225,77,3],[1228,66,5],[1233,57,4],[1239,51,3],[1244,43,2],[1244,34,1],[1242,26,0]],
  14: [[1233,58,2],[1241,50,2],[1250,46,1.5],[1258,45,1],[1265,46,0]],
  15: [[1215,79,4],[1226,71,5],[1242,67,4],[1254,67,3],[1266,70,2],[1275,75,0]],
}

function stroke(rows, u, axis) {
  const last=rows.length-1, i=Math.min(last-1,Math.floor(u)), t=u-i, s=1-t
  const a=rows[i][axis], b=rows[i+1][axis]
  const before=rows[Math.max(0,i-1)][axis], after=rows[Math.min(last,i+2)][axis]
  return a+(b-a)*t*t*(1+2*s)+.5*s*t*(s*(b-before)+t*(a-after))
}

// Head-local right and down axes and the projected skull origin for each
// reference. Only reflect an ear when reusing the three-quarter drawing.
const portrait=[.604297,.353931,-.713833,.214475,-.935110,-.282080,594,370,246]
const seated=[.949007,.283472,-.137950,.282592,-.958879,-.026339,1198,145,100]
const lateral=[-.161957,.062958,-.984787,.345712,-.931095,-.116381,0,0,100]
function drawSection(p,i,rows,fall,weight,side,frame=portrait,depth=null) {
  const [ux,uy,uz,vx,vy,vz,ox,oy,scale]=frame
  const mirror=frame===seated?1:depth!==null?-side:side
  const n=fall?16:14, u=Math.floor(i/n)/(fall?6:5)
  const l=Math.max(0,u-.03), r=Math.min(rows.length-1,u+.03)
  const dx=stroke(rows,r,0)-stroke(rows,l,0), dy=stroke(rows,r,1)-stroke(rows,l,1)
  const radius=Math.max(0,stroke(rows,u,2))
  const w=mirror*side*(fall?1:-1)*radius*Math.cos(2*Math.PI*(i%n)/n)/Math.hypot(dx,dy)
  const x=mirror*p.x, y=p.y, z=p.z
  const across=(stroke(rows,u,0)+dy*w-ox)/scale-(ux*x+uy*y+uz*z)
  const down=(stroke(rows,u,1)-dx*w-oy)/scale-(vx*x+vy*y+vz*z)
  p.x+=mirror*weight*(ux*across+vx*down)
  p.y+=weight*(uy*across+vy*down)
  p.z+=weight*(uz*across+vz*down)
  if(depth!==null) {
    const center=-.47+(depth+.47)*ramp(u/1.8)
    const thickness=.75*radius*Math.sin(2*Math.PI*(i%n)/n)/scale
    const lift=weight*(center+thickness-(.7398*x+.0428*y+.6714*z))
    p.x+=mirror*.7398*lift
    p.y+=.0428*lift
    p.z+=.6714*lift
  }
}

// Let a point clear the forehead without translating it across the drawing.
function raise(p,side,distance) {
  p.x+=.76735*distance*side
  p.y-=.01736*distance
  p.z+=.64099*distance
}

function ink(c,hex,relief) {
  c.r=(hex>>16)/255
  c.g=((hex>>8)&255)/255
  c.b=(hex&255)/255
  c.a=relief
}

const earInks=[
  0xb95116,0xa94817,0xb44b15,0xb95015,0xb95015,0xc55f1c,0xb95015,
  0xee932f,0xee932f,0xb95015,0xd97822,0xb5511b,0xc3601f,0xe98c2b,
  0xef9633,0xdd7a21,0xb34a15,0xad4818,0xca651f,0xd57426,0xb95015,
]

function ramp(v) {
  const t=Math.max(0,Math.min(1,v))
  return t*t*(3-2*t)
}

export function sculptLocks(o,i,p,c,view) {
  const group=o.parent, k=group.children.indexOf(o)
  const angle=Math.abs(view), side=group.parent.scale.x<0?-1:1
  const near=view*side>0, front=angle===0, profile=angle===82
  const quarter=near && angle===44
  const drop=ramp((.49-p.y)/1.46), root=1-ramp((.47-p.y)/.52)
  if(group.name==='波浪垂耳') {
    ink(c,earInks[k],.085)
    // Draw the far ear behind the cheek. In profile unfold the tip behind
    // the jaw, leaving more space in front of the scallops for the muzzle.
    const far=!near&&angle===44
    const flow=Math.sin(drop*2*Math.PI)
    const flare=k>=9&&k<=15 ? ramp((Math.abs(p.x)-.89)/.5) : 0
    p.x*=1-.05*root-(front?.061:far?.135:.028)*drop
    p.z-=far?.135*(1-.64*drop):0
    p.x+=side*((front?.056:.024)*flow+flare*(front?.034:.045))
    p.y-=drop*(front?.099:profile?.053:.028)
    if(near&&profile)p.z-=.17*drop+.059*flow
    if(angle>=135) {
      const turn=angle===180?0:near?1:-1
      p.z+=.056*flow-turn*.105*drop
      p.x+=side*((.062+.065*turn)*drop-.045*flow)
    }
    if(quarter&&k===0) {
      p.x+=side*(.095*drop-.025)
      p.z-=.17*drop
      if(side<0)p.y+=.046*root
    }
    const straight=(side<0?highEar:lowEar)[k]
    if(front && straight) {
      drawSection(p,i,straight,k!==9,.83,side,seated)
      if(k>=2&&k<=5) {
        // Round out the undersides of the lower waves while the small
        // lifted ends remain tapered. Keep this extra depth off the face.
        const t=Math.floor(i/16)/(straight.length-1)/6
        p.z+=.052*Math.sin(Math.PI*t)*Math.sin(Math.PI*(i%16)/8)
      }
      if(k===7)p.z+=.102
    } else if(quarter&&ear[k]) {
      // With the head cocked, the high ear shows its crown from above.
      // Let its roots stay bedded in the skull while the ends fan out.
      const high=side<0 && k>=7
      drawSection(p,i,ear[k],k!==9&&k!==10,high?.16:.977,side)
      if(k===1)raise(p,side,.106*ramp((p.y+.025)/.26))
      if(high)p.y-=.017*root
    } else if(profile&&near&&sideEar[k]) {
      drawSection(p,i,sideEar[k],k!==9&&k!==10,.85,side,lateral)
      // Carry the two branches over the pinna when it is edge-on.
      if(k===7||k===8) {
        const t=Math.floor(i/16)/(sideEar[k].length-1)/6
        const lift=k===7?.206*ramp(t*6)*ramp((1-t)*3):.319*(1-t*t)
        p.x+=side*.924258*lift
        p.y+=.359302*lift
        p.z-=.129032*lift
      }
    } else if(far&&underChin[k]) {
      drawSection(p,i,underChin[k],true,side<0?.90:.60,side,farFrame,curlDepth[k])
      p.x-=side*.072*drop
      p.y-=.027*drop
    }
    if(k===16||k===17){
      const t=ramp(i/(o.geometry.attributes.position.count-1))
      p.x+=side*.084*t
      p.y+=.078*t
    }
    if(k>=9&&k<=15){
      const tip=1-ramp(i/(o.geometry.attributes.position.count-1)*4)
      p.x-=side*.082*tip
      p.y-=.033*tip
      p.z-=.037*tip
      if(k===12&&side<0){
        // Keep the flyaway above the curl instead of crossing its tip.
        const end=ramp(i/(o.geometry.attributes.position.count-1))
        p.y+=end*(front?.086:.134)
        p.x-=side*.032*end
      }
    }
    if(front||quarter) {
      // Carry a broad S through the mass of the ear, then turn up the
      // lower locks to expose a second, shorter hook behind the first.
      const length=ramp((.43-p.y)/1.48)
      p.x+=side*(.055*Math.sin(3.7*Math.PI*length)*Math.sin(Math.PI*length))
      if(front)p.x-=side*.093*ramp((Math.abs(p.x)-.66)/.68)
      if(k>=1&&k<=6){
        const t=i/(o.geometry.attributes.position.count-1)
        const curl=ramp((t-.62)/.38)
        p.x+=side*curl*(k<=2?.087:front?.085:.148)
        p.y+=curl*curl*(k<=2?.072:front?.079:.135)
      }
    }
  } else if(group.name==='鬓角与面颊') {
    if(k<6)ink(c,[0xf19b39,0xec8b28,0xe48624,0xde812d,0xf7ac4d,0xe98c2b][k],.085)
    p.x*=k<4?.953:.969
    if(k<4) {
      p.y-=drop*(front?.089:.054)
      p.z+=.044*drop
      if(cheek[k]&&near&&angle<=82){
        drawSection(p,i,cheek[k],true,quarter?.97:.33,side)
        if(quarter)raise(p,side,k===0?.084:.043)
      }
    } else if(k<6) {
      p.y-=.043
      if(quarter&&k===4){
        drawSection(p,i,cheek[k],false,.95,side)
        raise(p,side,.22)
      }
    } else {
      p.z-=drop*(angle>=135?.078:.037)
      p.x+=side*drop*(profile?.021:.068)
    }
  } else if(group.name==='头顶翘毛') {
    if(k<2) {
      p.z-=drop*(angle>=135?.11:.043)
    } else if(k<9) {
      // Sink the undercoat into the skull, exposing only the swept tips.
      p.y=.66+(p.y-.66)*.68
      p.x*=1+.052*ramp(Math.abs(p.x))
      ink(c,k<6?0xec912f:0xf4a344,.07)
    } else {
      ink(c,k<16?0xffe3aa:0xffd992,.065)
      p.x*=front?1.066:1.021
      p.y=.68+(p.y-.68)*(front?.946:profile?.89:.945)
      p.z+=profile?.126*ramp((p.y-.74)/.37):.015
      if(front&&frontCrest[k])drawSection(p,i,frontCrest[k],false,.78,1,seated)
      if(profile&&sideCrest[k]){
        drawSection(p,i,sideCrest[k],false,view>0?.80:.55,Math.sign(view),lateral)
      } else if(view===44){
        drawSection(p,i,crest[k],false,.974,1)
        const t=Math.floor(i/14)/(o.geometry.attributes.position.count/14-1)
        if(k===9||k===13)raise(p,1,(k===9?.23:.16)*ramp(1-3*t))
        if(k===17||k===18)raise(p,1,.15*ramp(t*2))
      }
    }
  }
}
