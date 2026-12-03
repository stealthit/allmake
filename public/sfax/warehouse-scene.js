import * as THREE from './assets/vendor/three/three.module.js';

// Illustrative geometry only. No connection to a live warehouse or equipment.
let current=null;
const steel=new THREE.MeshStandardMaterial({color:0xb9c7d5,metalness:.68,roughness:.32});
const innerSteel=new THREE.MeshStandardMaterial({color:0x344552,metalness:.45,roughness:.5,side:THREE.DoubleSide});
const endSteel=new THREE.MeshStandardMaterial({color:0xc6d0d6,metalness:.55,roughness:.45,side:THREE.DoubleSide});
function box(w,h,d,color,x,y,z,group){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshStandardMaterial({color,roughness:.65,metalness:.25}));
 m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;group.add(m);return m;
}
function floorLine(points,color,group){
 const geometry=new THREE.BufferGeometry().setFromPoints(points.map(p=>new THREE.Vector3(...p)));
 const line=new THREE.Line(geometry,new THREE.LineBasicMaterial({color,transparent:true,opacity:.7}));group.add(line);return line;
}
function makeCoil(item,index){
 const g=new THREE.Group();const x=-6+(index%4)*4,z=index<4?-3:3;
 g.position.set(x,0,z);g.userData.position=item.pos;
 const selected=item.pos===current.selected,match=!current.filter||((item.lot||'')+item.pos+item.type).toUpperCase().includes(current.filter);
 const color=selected?0xff874e:item.lot?0x52687b:0x384956;
 floorLine([[-1.55,.03,-1.25],[1.55,.03,-1.25],[1.55,.03,1.25],[-1.55,.03,1.25],[-1.55,.03,-1.25]],color,g);
 if(item.lot){
  const shell=new THREE.Mesh(new THREE.CylinderGeometry(1.02,1.02,1.35,64,1,true),steel.clone());shell.rotation.x=Math.PI/2;shell.position.y=1.17;shell.castShadow=true;shell.receiveShadow=true;g.add(shell);
  const core=new THREE.Mesh(new THREE.CylinderGeometry(.33,.33,1.37,48,1,true),innerSteel.clone());core.rotation.x=Math.PI/2;core.position.y=1.17;g.add(core);
  for(const side of [-1,1]){
   const face=new THREE.Mesh(new THREE.RingGeometry(.33,1.02,64),endSteel.clone());face.position.set(0,1.17,side*.678);g.add(face);
   for(const r of [.4,.49,.59,.7,.82,.95]){
    const pts=Array.from({length:81},(_,j)=>new THREE.Vector3(Math.cos(j/80*Math.PI*2)*r,1.17+Math.sin(j/80*Math.PI*2)*r,side*.683));
    const line=new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts),new THREE.LineBasicMaterial({color:0x526271,transparent:true,opacity:.27}));g.add(line);
   }
  }
  for(const side of [-1,1])box(.16,.2,1.1,0x5c5046,side*.67,.1,0,g);
  const band=new THREE.Mesh(new THREE.CylinderGeometry(1.029,1.029,.075,64,1,true),new THREE.MeshStandardMaterial({color:0x526777,metalness:.4,roughness:.4}));band.rotation.x=Math.PI/2;band.position.set(0,1.17,.26);g.add(band);
  if(selected){
   const ring=new THREE.Mesh(new THREE.RingGeometry(1.05,1.09,64),new THREE.MeshBasicMaterial({color:0xff975d,side:THREE.DoubleSide}));ring.position.set(0,1.17,.7);g.add(ring);
  }
 }
 if(!match)g.traverse(o=>{if(o.material){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.16;}});
 current.inventory.add(g);current.pickables.push(g);
 const label=document.createElement('button');label.className='scene-label'+(selected?' selected':'')+(!item.lot?' vacant':'')+(!match?' filtered':'');
 label.dataset.rack=item.pos;label.setAttribute('aria-label',item.pos+' '+(item.lot||'빈 위치'));label.setAttribute('aria-pressed',String(selected));
 label.textContent=item.pos;label.style.position='absolute';current.labels.append(label);current.labelPoints.push({el:label,p:new THREE.Vector3(x,.02,z+1.5)});
}
function clearGroup(group){
 for(const o of [...group.children]){group.remove(o);o.traverse(m=>{m.geometry?.dispose();if(Array.isArray(m.material))m.material.forEach(v=>v.dispose());else m.material?.dispose();});}
}
function cameraUpdate(){
 const s=current;if(!s)return;const r=30;
 s.camera.position.set(Math.sin(s.yaw)*Math.sin(s.polar)*r,Math.cos(s.polar)*r,Math.cos(s.yaw)*Math.sin(s.polar)*r);s.camera.lookAt(0,.6,0);s.camera.updateProjectionMatrix();draw();
}
function draw(){
 const s=current;if(!s)return;s.renderer.render(s.scene,s.camera);
 for(const l of s.labelPoints){const p=l.p.clone().project(s.camera);l.el.style.left=((p.x+1)*s.width/2)+'px';l.el.style.top=((-p.y+1)*s.height/2)+'px';}
}
function resize(){
 const s=current;if(!s)return;s.width=s.host.clientWidth;s.height=s.host.clientHeight;
 const ratio=s.width/Math.max(1,s.height),extent=Math.max(19.5,26/ratio)/s.zoom;
 s.camera.left=-extent*ratio/2;s.camera.right=extent*ratio/2;s.camera.top=extent/2;s.camera.bottom=-extent/2;
 s.renderer.setSize(s.width,s.height);cameraUpdate();
}
export function dispose(){
 if(!current)return;current.observer.disconnect();current.scene.traverse(o=>{o.geometry?.dispose();if(Array.isArray(o.material))o.material.forEach(v=>v.dispose());else o.material?.dispose();});current.renderer.dispose();current.renderer.domElement.remove();current.labels.remove();current=null;
}
export function render(host,items,selected,filter=''){
 if(!host)return;
 if(current?.host!==host){
  dispose();
  let renderer;try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});}catch(error){host.classList.add('scene-unavailable');host.querySelector('.scene-fallback').textContent='3D 보기를 사용할 수 없습니다. 아래 위치 목록에서 동일한 재고 정보를 확인하세요.';return;}
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.domElement.setAttribute('aria-label','가상 코일 창고 3D 보기. 위치 버튼이나 아래 목록으로 재고를 선택할 수 있습니다.');renderer.domElement.setAttribute('role','img');host.append(renderer.domElement);host.classList.add('scene-ready');
  const scene=new THREE.Scene(),camera=new THREE.OrthographicCamera(-16,16,10,-10,.1,100),inventory=new THREE.Group(),labels=document.createElement('div');labels.className='scene-labels';host.append(labels);
  current={host,renderer,scene,camera,inventory,labels,labelPoints:[],pickables:[],yaw:.58,polar:.77,zoom:1,width:1,height:1};
  scene.add(inventory);scene.add(new THREE.HemisphereLight(0xdceeff,0x3c444d,3));
  const sun=new THREE.DirectionalLight(0xffffff,4.2);sun.position.set(-8,17,9);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-15;sun.shadow.camera.right=15;sun.shadow.camera.top=15;sun.shadow.camera.bottom=-15;sun.shadow.normalBias=.05;scene.add(sun);
  const fill=new THREE.DirectionalLight(0x9bc5ec,2);fill.position.set(12,8,-10);scene.add(fill);
  const environment=new THREE.Group();scene.add(environment);
  box(22,.12,15,0x233748,0,-.13,0,environment);
  for(let x=-10;x<=10;x+=2)floorLine([[x,.005,-7],[x,.005,7]],0x334a5d,environment);
  for(let z=-6;z<=6;z+=2)floorLine([[-10,.005,z],[10,.005,z]],0x334a5d,environment);
  floorLine([[-9,.025,-1.5],[9,.025,-1.5]],0xbc8d45,environment);floorLine([[-9,.025,1.5],[9,.025,1.5]],0xbc8d45,environment);
  // Slim gantry rails give the inventory a clear physical context.
  for(const x of [-10,10]){for(const z of [-6,6]){box(.22,4.3,.22,0x526a80,x,2.1,z,environment);box(.6,.12,.6,0x3e5364,x,.02,z,environment);}box(.27,.32,12.7,0x728394,x,4.2,0,environment);}
  box(20,.32,.35,0xd1a55a,0,4.45,-4.9,environment);box(1.05,.5,.75,0x4d6272,3,4.3,-4.9,environment);box(.045,1.8,.045,0xa4b4be,3,3.25,-4.9,environment);box(.36,.23,.32,0xe6ac54,3,2.35,-4.9,environment);
  // A compact forklift, parked outside the crane aisle.
  const lift=new THREE.Group();lift.position.set(-8.5,0,5.5);environment.add(lift);box(1,.6,1.6,0xe3a951,0,.5,0,lift);box(.85,.13,.75,0x677c8d,0,1.7,-.2,lift);for(const x of [-.4,.4]){box(.07,1.1,.07,0x71889a,x,1.14,-.3,lift);for(const z of [-.5,.5]){const wheel=new THREE.Mesh(new THREE.CylinderGeometry(.24,.24,.18,20),new THREE.MeshStandardMaterial({color:0x121b25}));wheel.rotation.z=Math.PI/2;wheel.position.set(x,.26,z);lift.add(wheel);}}for(const x of [-.36,.36]){box(.08,1.6,.08,0x768591,x,.8,.92,lift);box(.1,.07,1,0x8c9ca5,x,.12,1.38,lift);}
  const observer=new ResizeObserver(resize);current.observer=observer;observer.observe(host);
  let down=null,moved=false;
  renderer.domElement.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,yaw:current.yaw};moved=false;renderer.domElement.setPointerCapture(e.pointerId);});
  renderer.domElement.addEventListener('pointermove',e=>{if(!down||e.pointerType==='touch')return;if(Math.abs(e.clientX-down.x)>4)moved=true;if(moved){current.yaw=down.yaw+(e.clientX-down.x)*.006;cameraUpdate();}});
  renderer.domElement.addEventListener('pointerup',e=>{if(!down)return;if(!moved){const rect=renderer.domElement.getBoundingClientRect(),mouse=new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),ray=new THREE.Raycaster();ray.setFromCamera(mouse,current.camera);const hit=ray.intersectObjects(current.pickables,true)[0];if(hit){let target=hit.object;while(target&&!target.userData.position)target=target.parent;if(target)document.dispatchEvent(new CustomEvent('warehouse-select',{detail:target.userData.position}));}}down=null;});
  renderer.domElement.addEventListener('pointercancel',()=>{down=null;});
 }
 current.selected=selected;current.filter=filter;clearGroup(current.inventory);current.labels.replaceChildren();current.pickables=[];current.labelPoints=[];
 items.forEach(makeCoil);resize();
}
export function control(action){if(!current)return;if(action==='reset'){current.yaw=.58;current.polar=.77;current.zoom=1;}if(action==='rotate')current.yaw+=Math.PI/6;if(action==='in')current.zoom=Math.min(1.65,current.zoom+.15);if(action==='out')current.zoom=Math.max(.65,current.zoom-.15);resize();}
