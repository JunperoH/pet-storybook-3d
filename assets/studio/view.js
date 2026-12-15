import * as T from 'three'
import {assemble,compileModel} from './character.js'
import {occlusion} from './light.js'
import {createGPU} from './print.js'
import {createCPU} from './software.js'
import {createDesign} from './v3/design.js'
import {pet} from './profile.js'
const $=id=>document.getElementById(id)
document.querySelector('h1').textContent=pet.name
document.title=pet.name+' · 绘本角色定妆'

const canvas=document.getElementById('model')
const {figure,head}=assemble()
const geo=compileModel(figure)
geo.setAttribute('cavity',new T.BufferAttribute(occlusion(geo),1))
const correction=createDesign(figure,head,geo)
const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,preserveDrawingBuffer:true})
const graphics=gl?createGPU(canvas,gl,geo,null,correction):createCPU(canvas,geo)
canvas.dataset.mode=gl?'webgl2':'canvas'
const camera=new T.OrthographicCamera(-1,1,1,-1,.01,50)
const rad=Math.PI/180, clamp=T.MathUtils.clamp
const stations={front:0,quarter:34,side:90,rear:180}
const margin=.945
let yaw=0, pitch=4.6, zoom=1, style='print', focus='body', angle='front'
let panX=0, panY=0, pending=0
const subscribers=new Set()
const update=()=>subscribers.forEach(fn=>fn({angle,zoom,style,focus,yaw:((yaw+540)%360)-180}))

// Measure the corrected silhouette in camera space, including the plume and
// the tilted crown. Keep the reference framing until a tip would be clipped.
// Panning and zooming happen afterwards so the user can inspect a detail.
function fit(close,ratio){
  const pos=geo.attributes.position.array,m=camera.matrixWorldInverse.elements
  let left=Infinity,right=-Infinity,low=Infinity,high=-Infinity
  for(let i=close?3*correction.headStart:0;i<pos.length;i+=3){
    const x=pos[i],y=pos[i+1],z=pos[i+2]
    const u=m[0]*x+m[4]*y+m[8]*z+m[12],v=m[1]*x+m[5]*y+m[9]*z+m[13]
    left=Math.min(left,u);right=Math.max(right,u)
    low=Math.min(low,v);high=Math.max(high,v)
  }
  const wide=pet.faceWidth*pet.headScale*(.65+.35*pet.earScale)
  const frame=close?Math.max(2.88*pet.headScale,2.98*wide/ratio):Math.max(5.54,4.16/ratio)
  const height=Math.max(frame,high-low,(right-left)/ratio)
  const half=height*.5
  const dx=clamp(0,right-half*ratio,left+half*ratio)
  const dy=clamp(0,high-half,low+half)
  const axis=new T.Vector3()
  camera.position.addScaledVector(axis.setFromMatrixColumn(camera.matrixWorld,0),dx+panX)
  camera.position.addScaledVector(axis.setFromMatrixColumn(camera.matrixWorld,1),dy+panY)
  const H=height/(zoom*margin)
  camera.top=H/2;camera.bottom=-H/2;camera.left=-H*ratio/2;camera.right=H*ratio/2
  camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
}
function picture(w,h){
  if(!w||!h)return
  const close=focus==='face'
  const y=yaw*rad,p=pitch*rad
  const origin=close?new T.Vector3(.095,3.78,.5):new T.Vector3(.68,2.36,.06)
  const direction=new T.Vector3(Math.sin(y)*Math.cos(p),Math.sin(p),Math.cos(y)*Math.cos(p))
  camera.position.copy(origin).addScaledVector(direction,12)
  camera.lookAt(origin)
  if(close)camera.rotateZ(rad*3.5)
  camera.updateMatrixWorld(true)
  correction.apply(camera,true,style==='clay')
  fit(close,w/h)
  graphics.draw(camera,w,h,style)
}
function redraw(){
  pending=0
  const {width:w,height:h}=canvas.getBoundingClientRect()
  if(w<2||h<2)return
  const dpr=Math.min(2.3,Math.max(1.5,window.devicePixelRatio),2048/Math.max(w,h))
  picture(Math.round(w*dpr),Math.round(h*dpr))
}
function invalidate(){if(!pending)pending=requestAnimationFrame(redraw)}
function sync(){update();invalidate()}
function position(name){
  if(!(name in stations))return
  angle=name;yaw=stations[name];pitch=focus==='body'?4.6:1
  if(focus==='face'&&name==='quarter')pitch=-9
  panX=panY=0;sync()
}
function setZoom(x){if(Number.isFinite(x)){zoom=clamp(x,.65,2.6);sync()}}
function setFocus(f){
  focus=f==='face'?'face':'body';zoom=1;panX=panY=0
  position(focus==='face'?'quarter':'front')
}
function orbit(deg,elev){
  yaw=((yaw+deg)%360+360)%360; pitch=clamp(pitch+elev,-32,74)
  angle='free';sync()
}
function pan(dx,dy){
  const k=(camera.top-camera.bottom)/canvas.clientHeight
  panX=clamp(panX-dx*k,-3,3);panY=clamp(panY+dy*k,-3,3);sync()
}
function reset(){setFocus('body')}
function save(){
  const aspect=canvas.clientWidth/canvas.clientHeight
  try{
    picture(Math.round(2400*Math.min(1,aspect)),Math.round(2400*Math.min(1,1/aspect)))
    canvas.toBlob(blob=>{
      if(!blob)return
      const a=document.createElement('a')
      a.download=pet.name+'-'+(style==='print'?'版画':'素模')+'-'+Math.round(yaw)+'°.png'
      a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)
    },'image/png')
  }finally{redraw()}
}
const touches=new Map()
canvas.style.touchAction='none'
canvas.tabIndex=0
canvas.addEventListener('pointerdown',e=>{
  if(touches.size>1)return
  e.preventDefault();canvas.focus({preventScroll:true})
  canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,[e.clientX,e.clientY])
  canvas.style.cursor='grabbing'
})
canvas.addEventListener('pointermove',e=>{
  const xy=touches.get(e.pointerId)
  if(!xy)return
  const dx=e.clientX-xy[0],dy=e.clientY-xy[1],r=225/Math.min(canvas.clientWidth,canvas.clientHeight)
  if(touches.size===2){
    const other=Array.from(touches.values()).find(a=>a!==xy)
    const old=Math.hypot(xy[0]-other[0],xy[1]-other[1])
    if(old>5)setZoom(zoom*Math.hypot(e.clientX-other[0],e.clientY-other[1])/old)
    pan(dx/2,dy/2)
  }else if(e.shiftKey||e.buttons&6)pan(dx,dy)
  else orbit(-dx*r,dy*r*.73)
  xy[0]=e.clientX;xy[1]=e.clientY
})
for(const e of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(e,ev=>{
  touches.delete(ev.pointerId)
  if(!touches.size)canvas.style.cursor=''
})
canvas.addEventListener('wheel',e=>{
  e.preventDefault()
  setZoom(zoom*Math.exp(-clamp(e.deltaY*(e.deltaMode===1?16:1),-150,150)*.00175))
},{passive:false})
canvas.addEventListener('contextmenu',e=>e.preventDefault())
canvas.addEventListener('dblclick',reset)
canvas.addEventListener('keydown',e=>{
  const keys={ArrowLeft:()=>orbit(-10,0),ArrowRight:()=>orbit(10,0),ArrowUp:()=>orbit(0,5),ArrowDown:()=>orbit(0,-5),
    Home:reset,'0':reset,'+':()=>setZoom(zoom+.1),'=':()=>setZoom(zoom+.1),'-':()=>setZoom(zoom-.1)}
  if(keys[e.key]){e.preventDefault();e.stopPropagation();keys[e.key]()}
})
canvas.addEventListener('webglcontextrestored',invalidate)
new ResizeObserver(invalidate).observe(canvas.parentElement)
const sheet=$('sheet'),art=$('art'),dialog=document.querySelector('dialog')
function compare(){
  if(!sheet.naturalWidth||!art.clientWidth)return
  const [x,y,w,h]=pet.artBoxes[focus],W=sheet.naturalWidth,H=sheet.naturalHeight
  art.width=Math.round(art.clientWidth*1.7);art.height=Math.round(art.clientHeight*1.7)
  const size=Math.min(art.width/(w*W),art.height/(h*H))*margin
  const ctx=art.getContext('2d')
  ctx.drawImage(sheet,x*W,y*H,w*W,h*H,(art.width-size*w*W)/2,(art.height-size*h*H)/2,size*w*W,size*h*H)
}
sheet.onload=compare
sheet.src=sheet.dataset.art
new ResizeObserver(compare).observe(art)
$('expand').onclick=art.onclick=()=>dialog.showModal()
$('close').onclick=()=>dialog.close()
$('save').onclick=save;$('reset').onclick=reset
const set=(id,v)=>$(id).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===v)))
const bind=(id,fn)=>$(id).querySelectorAll('button').forEach(b=>b.onclick=()=>fn(b.dataset.v))
bind('layout',v=>{$('board').hidden=v==='single';set('layout',v)})
bind('angle',v=>position(Object.keys(stations).find(k=>stations[k]===Number(v))))
bind('framing',v=>setFocus(v))
bind('style',v=>{style=v;sync()})
let prev=''
subscribers.add(()=>{
  set('framing',focus);set('style',style);set('angle',String(stations[angle]))
  if(focus!==prev){prev=focus;compare()}
})
set('layout','both')
update();redraw()
canvas.dataset.ready='true'
// Sweep without pointer automation, for offline geometry checks and turntables.
if(location.search.includes('capture'))window.samplePet=(degrees,w=720,h=800,clay=false,close=false)=>{
  yaw=degrees;pitch=close?-9:4.6;zoom=1;panX=panY=0
  style=clay?'clay':'print';focus=close?'face':'body'
  picture(w,h)
  return canvas.toDataURL('image/png')
}
