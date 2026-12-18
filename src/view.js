import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
window.showSolstice=async function(host,active,low){
 let scene=new T.Scene(),camera=new T.PerspectiveCamera(31,1,.1,80),renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=.91
 let gen=new T.PMREMGenerator(renderer),room=new RoomEnvironment(),texture=gen.fromScene(room,.04);scene.environmentIntensity=.72;scene.environment=texture.texture;room.dispose();gen.dispose()
 let data=Uint8Array.from(atob(low?LOW_DATA:GLB_DATA),c=>c.charCodeAt(0))
 let gltf=await new GLTFLoader().parseAsync(data.buffer,'')
 let groups=new Map(),tris=0
 gltf.scene.updateMatrixWorld(true)
 gltf.scene.traverse(o=>{if(!o.isMesh)return;let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
 g.applyMatrix4(o.matrixWorld);for(let name of Object.keys(g.attributes))if(!['position','normal'].includes(name))g.deleteAttribute(name)
 if(!g.attributes.normal)g.computeVertexNormals();tris+=g.attributes.position.count/3
 if(!groups.has(o.material))groups.set(o.material,[]);groups.get(o.material).push(g);o.geometry.dispose()})
 for(let [m,gs] of groups){let g=mergeGeometries(gs);scene.add(new T.Mesh(g,m));gs.forEach(x=>x.dispose())}
 let sun=new T.DirectionalLight(0xffdda8,3);sun.position.set(3,6,4);scene.add(sun)
 let rim=new T.DirectionalLight(0xa0ceff,3);rim.position.set(-4,1,-3);scene.add(rim)
 function render(){renderer.render(scene,camera)}
 camera.position.set(4.2,4.15,10.3);let ctrl=new OrbitControls(camera,renderer.domElement);ctrl.target.set(0,2.65,0);ctrl.minDistance=4;ctrl.maxDistance=19;ctrl.enablePan=false;ctrl.update();ctrl.saveState();ctrl.addEventListener('change',render)
 let ro=new ResizeObserver(()=>{let w=host.clientWidth,h=host.clientHeight;if(!h)return;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();render()})
 function dispose(){ro.disconnect();ctrl.dispose();texture.dispose();scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove()}
 if(!active()){dispose();return}
 host.appendChild(renderer.domElement);ro.observe(host)
 return {tris,wire(x){groups.forEach((v,m)=>m.wireframe=x);render()},reset(){ctrl.reset();render()},dispose}
}
