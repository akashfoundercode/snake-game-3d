import * as THREE from 'three'
import {cellXZ,SNAKES} from '../game/logic.js'
const v=(n,y)=>{const [x,z]=cellXZ(n);return new THREE.Vector3(x,y,z)}
// Snakes/slides and the sliding tokens share these curves (anchored at cell corners so numbers stay visible).
export const snakeCurve=head=>{
  const a0=v(head,.34), b0=v(SNAKES[head],.11), d0=b0.clone().sub(a0)
  const sx=d0.x>=0?.27:-.27, sz=d0.z>=0?.27:-.27
  const a=a0.clone().add(new THREE.Vector3(sx,0,sz))
  const b=b0.clone().add(new THREE.Vector3(-sx,0,-sz))
  const d=b.clone().sub(a)
  const side=new THREE.Vector3(-d.z,0,d.x).normalize()
  const p1=a.clone().addScaledVector(d,.3).addScaledVector(side,.52); p1.y=.27
  const p2=a.clone().addScaledVector(d,.68).addScaledVector(side,-.38); p2.y=.16
  return new THREE.CatmullRomCurve3([a,p1,p2,b])
}
export const ladderCurve=(from,to)=>new THREE.LineCurve3(v(from,.44),v(to,.44))
export const cellPoint=n=>v(n,.1)