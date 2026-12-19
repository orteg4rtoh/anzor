// Coordinates are in world space. Keep the normal first/third person view intact.
const gestureCamera=new T.PerspectiveCamera(54,1,.04,65)
const sightRay=new T.Ray(),crossing=new T.Vector3(),axis=new T.Vector3()
const actorSize=new T.Vector3(1.05,2.15,1.05)
function blocksShot(bounds,eye,points){
 if(bounds.containsPoint(eye))return true
 sightRay.origin.copy(eye)
 for(const point of points){
  sightRay.direction.subVectors(point,eye).normalize()
  if(sightRay.intersectBox(bounds,crossing)&&crossing.distanceToSquared(eye)<eye.distanceToSquared(point))return true
 }
 return false
}
function orbitPosition(o,angle,tilt,radius){
 const horizontal=radius*Math.cos(tilt)
 return new T.Vector3(Math.sin(angle)*horizontal,radius*Math.sin(tilt),Math.cos(angle)*horizontal).add(o.focus)
}
function startOrbit(g){
 const focus=pos.clone().lerp(g.start,.5)
 focus.y+=g.target.i===5?1.18:1.04
 const o=g.orbit={focus,angle:0,tilt:.23,radius:2.85,scenery:[],moving:[],points:[],blocked:[]}
 for(const p of [pos,g.start]){
  for(const height of [.49,.93,1.43,1.83])o.points.push(p.clone().add(new T.Vector3(0,height,0)))
 }
 o.points.push(focus)
 const sliders=new Set(doors.map(d=>d.slider))
 for(const zone of s.room===8?[places[8]]:zones){
  zone.updateWorldMatrix(true,true)
  zone.traverse(obj=>{
   if(!obj.isMesh||obj.material===shade||sliders.has(obj.parent))return
   const bounds=new T.Box3().setFromObject(obj)
   if(bounds.max.y<.14||bounds.min.y>4.1||bounds.distanceToPoint(focus)>4.4)return
   o.scenery.push({obj,bounds:bounds.expandByScalar(.085)})
  })
 }
 for(const {slider} of doors)o.moving.push({obj:slider,bounds:new T.Box3()})
 for(const n of [...npcs,visitor])if(n!==g.target)o.moving.push({obj:n.root,body:n.body,bounds:new T.Box3()})
 updateBlockers(o)
 // Seek a clear side view first, then try shorter and higher shots.
 const side=Math.atan2(g.start.z-pos.z,pos.x-g.start.x)
 let best=Infinity
 for(const [tilt,radius] of [[.23,2.85],[.38,2.55],[.66,2.86],[.92,2.78]]){
  for(const turn of [0,Math.PI,.44,-.44,Math.PI+.44,Math.PI-.44,.85,-.85,Math.PI+.85,Math.PI-.85]){
   const angle=side+turn,eye=orbitPosition(o,angle,tilt,radius)
   let score=tilt+Math.abs(Math.sin(turn))*.66+.08*(1-Math.cos(angle-yaw))
   for(const {bounds} of o.obstacles){
    if(score>=best)break
    if(blocksShot(bounds,eye,o.points))score+=bounds.containsPoint(eye)?10:2
   }
   if(score<best){best=score;Object.assign(o,{tilt,angle,radius})}
  }
 }
}
function updateBlockers(o){
 for(const item of o.moving){
  if(item.body){
   item.body.getWorldPosition(crossing);crossing.y+=.99
   item.bounds.setFromCenterAndSize(crossing,actorSize)
  }else item.bounds.setFromObject(item.obj).expandByScalar(.08)
 }
 o.obstacles=o.scenery.concat(o.moving.filter(b=>b.obj.visible&&b.bounds.distanceToPoint(o.focus)<4.4))
}
function rotateOrbit(o,x,y){
 o.angle-=x*.005
 o.tilt=T.MathUtils.clamp(o.tilt+y*.005,-.14,1.13)
}
function aimOrbit(o){
 updateBlockers(o)
 const c=gestureCamera
 c.aspect=camera.aspect
 c.position.copy(orbitPosition(o,o.angle,o.tilt,o.radius))
 c.lookAt(o.focus);c.updateMatrixWorld()
 hero.root.visible=true
}
function renderOrbit(g){
 const o=g.orbit,c=gestureCamera
 const samples=o.points.slice()
 if(sleeve.visible)samples.push(fist.position)
 if(heart.visible)samples.push(heart.position)
 axis.setFromMatrixColumn(c.matrixWorld,0)
 for(const a of [hero,g.target]){
  const head=a.head.getWorldPosition(new T.Vector3())
  samples.push(head,head.clone().addScaledVector(axis,.36),head.clone().addScaledVector(axis,-.36))
 }
 // Fit both actors even at a steep angle on a narrow screen.
 let slope=Math.tan(Math.PI*.15)
 for(const p of o.points){
  const q=crossing.copy(p).applyMatrix4(c.matrixWorldInverse)
  slope=Math.max(slope,(Math.max(Math.abs(q.x)/c.aspect,Math.abs(q.y))+.23)/Math.max(.1,-q.z))
 }
 c.fov=2*Math.atan(slope)*180/Math.PI
 c.updateProjectionMatrix()
 o.blocked.length=0
 // Cut away just the obstructing pieces for this frame; collisions never change.
 try{
  for(const {obj,bounds} of o.obstacles)if(obj.visible&&blocksShot(bounds,c.position,samples)){
   o.blocked.push(obj);obj.visible=false
  }
  renderer.render(scene,c)
 }finally{
  for(const obj of o.blocked)obj.visible=true
 }
}
function releaseGesture(){
 if(!gesture?.pat)return
 gesture.held=false
 if(gesture.repeated)gesture.releasing=true
}
document.addEventListener('mouseup',e=>{if(e.button===2)releaseGesture()})
document.addEventListener('pointerup',e=>{if(e.button===2)releaseGesture()})
document.addEventListener('pointercancel',releaseGesture)
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement!==canvas&&gesture?.pat)clearGesture()
})
canvas.addEventListener('wheel',e=>{
 if(!gesture?.orbit)return
 e.preventDefault()
 const o=gesture.orbit
 o.radius=T.MathUtils.clamp(o.radius+Math.sign(e.deltaY)*.18,1.9,3.8)
},{passive:false})
