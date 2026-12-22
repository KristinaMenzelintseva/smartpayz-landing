import * as THREE from './three.module.min.js';

const PATHS=[
"M258.222 154.659C278.726 154.659 298.385 159.593 315.598 168.185L387.188 25.8125H128.965C57.5218 25.8125 0 83.487 0 154.339C0 204.728 29.0959 248.238 71.4145 269.34L128.936 155.007C173.235 154.339 215.554 154.339 258.222 154.688",
"M315.598 168.156L257.902 282.489C213.603 283.157 171.284 283.157 128.965 282.808C108.461 282.808 88.6273 277.874 71.4436 269.282L0 411.683H258.222C329.637 411.683 387.158 354.009 387.158 283.157C387.158 232.738 358.237 189.258 315.569 168.156"];

function shapeFrom(d){
  const t=d.match(/[MCLHZ]|-?\d*\.?\d+/g),sh=new THREE.Shape();let i=0,c='',x=0,y=0;
  const n=()=>parseFloat(t[i++]);
  while(i<t.length){ if(/[MCLHZ]/.test(t[i]))c=t[i++];
    if(c==='M'){x=n();y=n();sh.moveTo(x,-y);c='L'}
    else if(c==='L'){x=n();y=n();sh.lineTo(x,-y)}
    else if(c==='H'){x=n();sh.lineTo(x,-y)}
    else if(c==='C'){const a=n(),b=n(),e=n(),f=n();x=n();y=n();sh.bezierCurveTo(a,-b,e,-f,x,-y)}
    else i++;
  }
  sh.closePath();return sh;
}

export function mountS(el,{speed=0.32,tilt=-0.18,depth=56}={}){
  let r;
  try{r=new THREE.WebGLRenderer({antialias:true,alpha:true,premultipliedAlpha:true});}catch(e){return false}
  if(!r.getContext())return false;
  r.setClearColor(0x000000,0);
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(24,1,10,5000);
  cam.position.set(0,0,1100);
  const geo=new THREE.ExtrudeGeometry(PATHS.map(shapeFrom),{depth,bevelEnabled:true,bevelThickness:2,bevelSize:1.5,bevelSegments:3,curveSegments:48});
  geo.center();
  const front=new THREE.MeshLambertMaterial({color:0x0060ff}),side=new THREE.MeshLambertMaterial({color:0x0046d6});
  const mesh=new THREE.Mesh(geo,[front,side]),g=new THREE.Group();g.add(mesh);g.rotation.x=tilt;scene.add(g);
  scene.add(new THREE.AmbientLight(0xffffff,1.55));
  const dl=new THREE.DirectionalLight(0xffffff,1.1);dl.position.set(.4,.6,1);scene.add(dl);
  const c=r.domElement;c.style.cssText='position:absolute;left:-30%;top:-30%;width:160%;height:160%;display:block;pointer-events:none';el.appendChild(c);el.classList.add('gl');
  function size(){const b=el.getBoundingClientRect(),w=Math.max(b.width,el.clientWidth)*1.6,h=Math.max(b.height,el.clientHeight)*1.6;
    const dpr=Math.min(2,window.devicePixelRatio||1);r.setPixelRatio(dpr);r.setSize(w,h,false);cam.aspect=w/h;
    const fit=430*1.6/(2*Math.tan(THREE.MathUtils.degToRad(cam.fov/2)));cam.position.z=fit*Math.max(1,1/cam.aspect)+40;cam.updateProjectionMatrix()}
  size();new ResizeObserver(size).observe(el);addEventListener('resize',size);
  let vis=true,last=performance.now(),a=0;
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(vis){last=performance.now();requestAnimationFrame(loop)}}).observe(el);
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function loop(t){if(!vis)return;const dt=Math.min(.05,(t-last)/1000);last=t;if(!still&&!el.s3dHold)a+=dt*speed;g.rotation.y=a;r.render(scene,cam);requestAnimationFrame(loop)}
  el.s3dSet=v=>{a=v;g.rotation.y=a;r.render(scene,cam)};requestAnimationFrame(loop);return true;
}
document.querySelectorAll('[data-s3d]').forEach(el=>mountS(el,JSON.parse(el.dataset.s3d||'{}')));
