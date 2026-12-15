import * as T from 'three'
import {pet} from './profile.js'

// Deliberately work in display-space inks: our targets are the printed palette,
// independent of lighting environments, exposure controls or screen orientation.
const textureGLSL=`
uniform float paperScale;
uniform float clay;
float hash(vec2 p) {
  vec3 h=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  h+=dot(h,h.yzx+33.33);
  return fract((h.x+h.y)*h.z);
}
float noise(vec2 p) {
  vec2 ip=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(ip),hash(ip+vec2(1.,0.)),f.x),
             mix(hash(ip+vec2(0.,1.)),hash(ip+1.),f.x),f.y);
}
vec3 paper(vec3 base) {
  vec2 p=gl_FragCoord.xy/paperScale;
  float speck=hash(floor(p));
  float fiber=(noise(p*.63)-.5)*.077+(noise(p*vec2(.108,.17))-.5)*.036
       +(noise(p*.032)-.5)*.019+(hash(gl_FragCoord.xy)-.5)*.047;
  float inkLoss=max(0.,speck-.935)*1.25+max(0.,noise(p*.64)-.78)*.26;
  float tone=1.-clay*.91;
  base=mix(base,vec3(1.,.955,.818),inkLoss*tone*.76);
  return base+vec3(.77,.92,.88)*fiber*tone*.53;
}
`
export function createGPU(canvas,gl,geometry,rig=null,drawing=rig?.correction){
  const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:true,alpha:false,preserveDrawingBuffer:true})
  const scene=new T.Scene(),shared={paperScale:{value:1},clay:{value:0},lift:{value:0}}
  const light=rig?.backdrop
  const back=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    uniforms:{...shared,...light?.uniforms},depthTest:false,depthWrite:false,
    vertexShader:'void main(){gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader:textureGLSL+(light?.fragment||`void main(){
       gl_FragColor=vec4(paper(mix(vec3(.988,.671,.004),vec3(.921,.89,.822),clay)),1.);
    }`)
  }))
  back.renderOrder=-3;back.frustumCulled=false;scene.add(back)
  shared.tailLength={value:pet.tailLength}
  const footprint=new T.Mesh(new T.PlaneGeometry(7,5),new T.ShaderMaterial({
    uniforms:shared,side:T.DoubleSide,depthWrite:false,transparent:true,forceSinglePass:true,
    vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:textureGLSL+`
      varying vec2 v;
      uniform float lift,tailLength;
      float oval(vec2 p,vec2 wh){return length(p/wh);}
      void main(){
        vec2 p=vec2(v.x,-v.y);
        float s=oval(p-vec2(.03,-.23),vec2(1.21,1.34));
        float paws=oval(vec2(abs(p.x)-.25,p.y-.89),vec2(.317,.48))+(p.x>0.?lift:0.);
        float hocks=oval(vec2(abs(p.x)-.76,p.y+.07),vec2(.374,.445));
        // Undo the horizontal plume stretch used by finish.js.
        vec2 q=vec2(p.x-max(0.,p.x-.55)*(1.-1./tailLength),p.y);
        float tail=min(oval(q-vec2(.72,-1.42),vec2(.82,.62)),
          oval(mat2(.682,-.731,.731,.682)*(q-vec2(1.73,-.22)),vec2(1.31,.53)));
        float d=min(min(s,paws),min(hocks,tail));
        float rough=d+.11*(noise(p*vec2(14.,41.))-.5)+.09*(hash(floor(gl_FragCoord.xy/paperScale))-.5);
        float a=.42*(1.-smoothstep(.97,1.04,rough))+.34*(1.-smoothstep(.75,.84,rough));
        a=mix(a,.39*(1.-smoothstep(.26,1.24,d)),clay);
        if(a<.002)discard;
        gl_FragColor=vec4(paper(mix(vec3(.53,.214,.018),vec3(.405,.310,.26),clay)),a);
      }`
  }))
  footprint.rotation.x=-Math.PI/2;footprint.position.y=-.012;scene.add(footprint)
  if(drawing){
    shared.edition=drawing.edition
    shared.dogVertices={value:drawing.count}
  }
  const material=new T.ShaderMaterial({
    uniforms:shared,side:T.DoubleSide,
    vertexShader:`
     ${drawing?'attribute vec4 brush; attribute vec3 coatPoint; varying vec4 stroke; varying vec4 coat; uniform int dogVertices;':''}
     #include <skinning_pars_vertex>
     attribute vec4 ink; attribute float cavity;
     varying vec4 paint; varying vec3 N; varying float ao;
     void main(){
       ${drawing?'stroke=brush;coat=vec4(coatPoint,gl_VertexID<dogVertices?1.:0.);':''}
       vec3 transformed=position, objectNormal=normal;
       #include <skinbase_vertex>
       #include <skinnormal_vertex>
       #include <skinning_vertex>
       paint=ink;N=normalMatrix*objectNormal;ao=cavity;
       gl_Position=projectionMatrix*modelViewMatrix*vec4(transformed,1.);
     }`,
    fragmentShader:textureGLSL+`
     varying vec4 paint; varying vec3 N; varying float ao;
     ${drawing?'varying vec4 stroke; varying vec4 coat; uniform float edition;':''}
     void main(){
       vec3 n=normalize(N); if(n.z<0.)n=-n;
       float l=dot(n,vec3(-.40,.66,.635));
       float tone=l-ao*.14;
       vec3 base=paint.rgb;
       float milk=smoothstep(.56,.82,base.b);
       float sh=1.-smoothstep(.075,.101,tone);
       float low=1.-smoothstep(-.414,-.353,tone);
       float hi=smoothstep(.812,.845,tone);
       vec3 shadow=mix(vec3(.147,.127,.065),vec3(.045,.114,.165),milk);
       float orange=smoothstep(.6,.86,base.r)*(1.-milk)*smoothstep(.24,.42,base.g);
       vec3 lightBase=base+orange*vec3(.021,.021,.002);
       vec3 lit=lightBase-(1.-.43*milk)*shadow*(sh*.44+low*.42+ao*.34)+vec3(.018,.025,.008)*hi*(1.-milk);
       vec3 outInk=mix(base,lit,paint.a);
       ${drawing?.pigment||''}
       float lambert=.67+.30*l-.19*ao;
       vec3 porcelain=vec3(1.,.937,.855)*lambert+
         .072*pow(max(0.,dot(n,normalize(vec3(-.43,.53,.90)))),18.);
       vec2 sheet=gl_FragCoord.xy/paperScale;
       float fleck=max(0.,hash(floor(sheet*.86+19.51))-.917);
       float stain=noise(sheet*.14)-.5;
       outInk+=vec3(1.,.9,.6)*(stain*.012+fleck*fleck*14.)*smoothstep(.12,.35,outInk.r);
       gl_FragColor=vec4(paper(mix(outInk,porcelain,clay)),1.);
     }`
  })
  const model=rig?.mesh||new T.Mesh(geometry,material)
  model.material=material
  scene.add(model)
  return {draw(camera,w,h,style){
    if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false)
    shared.paperScale.value=Math.max(.72,Math.min(w,h)/875)
    shared.clay.value=style==='clay'?1:0
    if(light)light.update(camera,w,h)
    if(rig)shared.lift.value=T.MathUtils.smoothstep(rig.limbs.tip.matrixWorld.elements[13],.02,.45)
    footprint.visible=camera.position.y>=.25
    renderer.render(scene,camera)
  }}
}
