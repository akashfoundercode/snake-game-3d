import { useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { LADDERS, SNAKES, COLORS, cellXZ } from '../game/logic.js'
import { CHARACTERS } from '../game/characters.js'
import { snakeCurve, ladderCurve } from './paths.js'
import { useGame } from '../store/game.js'

const texture = (size, draw) => {
  const c = document.createElement('canvas'); c.width = c.height = size; draw(c.getContext('2d'))
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t
}
const Mat = ({ color, ...p }) => <meshStandardMaterial color={color} roughness={.38} {...p} />
const Ball = ({ r, color, ...p }) => <mesh castShadow {...p}><sphereGeometry args={[r, 20, 16]} /><Mat color={color} /></mesh>

function drawStar(g, cx, cy, spikes, outerR, innerR) {
  let rot = Math.PI / 2 * 3, step = Math.PI / spikes
  g.beginPath(); g.moveTo(cx, cy - outerR)
  for (let i = 0; i < spikes; i++) {
    g.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR); rot += step
    g.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR); rot += step
  }
  g.closePath()
}

function VineDecoration() {
  const leftVine = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(-5.25, -0.05, 5.1),
    new THREE.Vector3(-5.55, 0.22, 2.6),
    new THREE.Vector3(-5.18, 0.26, 0.2),
    new THREE.Vector3(-5.52, 0.24, -2.5),
    new THREE.Vector3(-5.15, 0.22, -5.05),
    new THREE.Vector3(-3.6, 0.20, -5.32),
  ]), [])
  const rightVine = useMemo(() => new THREE.CatmullRomCurve3([
    new THREE.Vector3(3.7, 0.20, 5.32),
    new THREE.Vector3(5.25, 0.22, 5.0),
    new THREE.Vector3(5.52, 0.24, 2.2),
    new THREE.Vector3(5.18, 0.25, -0.6),
    new THREE.Vector3(5.55, 0.22, -3.0),
    new THREE.Vector3(5.15, 0.20, -5.1),
  ]), [])

  const leaves = [
    [-5.45, 0.28, 3.6, 0.4], [-5.2, 0.3, 1.2, -0.5], [-5.5, 0.28, -1.3, 0.45], [-5.3, 0.28, -3.9, -0.4],
    [5.4, 0.28, 3.4, -0.45], [5.2, 0.3, 0.8, 0.5], [5.5, 0.28, -1.8, -0.4], [5.25, 0.28, -4.2, 0.45],
    [-4.3, 0.25, -5.3, 0.9], [4.4, 0.25, 5.3, -0.9],
  ]
  const flowers = [
    [-5.55, 0.36, 2.1, '#ffb703'], [-5.4, 0.36, -2.7, '#fb8500'], [-5.05, 0.36, -5.15, '#ffb703'],
    [5.5, 0.36, 1.6, '#ffb703'], [5.35, 0.36, -2.9, '#fb8500'], [4.8, 0.34, 5.25, '#ffb703'],
  ]

  return <group>
    <mesh castShadow><tubeGeometry args={[leftVine, 48, .11, 10]} /><Mat color="#57a639" roughness={.45} /></mesh>
    <mesh castShadow><tubeGeometry args={[rightVine, 48, .11, 10]} /><Mat color="#57a639" roughness={.45} /></mesh>
    {leaves.map(([x, y, z, ry], i) => (
      <mesh key={i} position={[x, y, z]} rotation={[0, ry, 0.25]} scale={[1.35, 0.22, 0.75]} castShadow>
        <sphereGeometry args={[.28, 12, 10]} />
        <Mat color={i % 2 ? '#6cc24a' : '#4e9a34'} roughness={.4} />
      </mesh>
    ))}
    {flowers.map(([x, y, z, c], i) => (
      <group key={i} position={[x, y, z]}>
        {[0, 1, 2, 3, 4].map(k => (
          <mesh key={k} position={[Math.cos(k * 1.256) * .18, 0, Math.sin(k * 1.256) * .18]} scale={[1, .45, 1]} castShadow>
            <sphereGeometry args={[.13, 10, 8]} />
            <Mat color={c} emissive={c} emissiveIntensity={.15} />
          </mesh>
        ))}
        <Ball r={.11} color="#fff3b0" position={[0, .04, 0]} />
      </group>
    ))}
  </group>
}

function Tiles3D() {
  const ref = useRef()
  useLayoutEffect(() => {
    const m = new THREE.Matrix4(), c = new THREE.Color()
    for (let n = 1; n <= 100; n++) {
      const [cx, cz] = cellXZ(n)
      const col = Math.round(cx + 4.5), row = Math.round(cz + 4.5)
      m.makeTranslation(cx, .048, cz)
      ref.current.setMatrixAt(n - 1, m)
      c.set(n === 100 ? '#f59e0b' : (col + row) % 2 === 0 ? '#e6d5b0' : '#3c8cc9')
      ref.current.setColorAt(n - 1, c)
    }
    ref.current.instanceMatrix.needsUpdate = true
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
  }, [])
  return <instancedMesh ref={ref} args={[null, null, 100]} castShadow receiveShadow>
    <boxGeometry args={[.93, .07, .93]} />
    <meshStandardMaterial roughness={.28} metalness={.08} />
  </instancedMesh>
}

function Board() {
  const { boardMap, boardBump } = useMemo(() => {
    const map = texture(2048, g => {
      g.clearRect(0, 0, 2048, 2048)
      const cell = 2048 / 10
      for (let n = 1; n <= 100; n++) {
        const [cx, cz] = cellXZ(n)
        const col = Math.round(cx + 4.5), row = Math.round(cz + 4.5)
        const px = col * cell, py = row * cell
        const x = px + 9, y = py + 9, w = cell - 18, h = cell - 18
        const light = (col + row) % 2 === 0

        // Crisp commercial board tile colors (Ivory Cream vs Sky Blue, Gold for 100)
        const grad = g.createLinearGradient(x, y, x, y + h)
        if (n === 100) {
          grad.addColorStop(0, '#fff4b8'); grad.addColorStop(.5, '#ffd147'); grad.addColorStop(1, '#f59e0b')
        } else if (light) {
          grad.addColorStop(0, '#fffdf5'); grad.addColorStop(1, '#f3e5c3')
        } else {
          grad.addColorStop(0, '#7ec8f7'); grad.addColorStop(1, '#459ee0')
        }
        g.fillStyle = grad
        g.beginPath(); g.roundRect(x, y, w, h, 22); g.fill()

        // Glossy top-half highlight
        g.save()
        g.beginPath(); g.roundRect(x + 4, y + 4, w - 8, h * 0.45, 16); g.clip()
        const gloss = g.createLinearGradient(x, y, x, y + h * 0.45)
        gloss.addColorStop(0, 'rgba(255,255,255,0.55)'); gloss.addColorStop(1, 'rgba(255,255,255,0.05)')
        g.fillStyle = gloss; g.fillRect(x, y, w, h * 0.45)
        g.restore()

        // Crisp 3D inner border
        g.lineWidth = 4; g.strokeStyle = n === 100 ? '#b45309' : light ? '#d4be8e' : '#2e7ab8'
        g.beginPath(); g.roundRect(x + 3, y + 3, w - 6, h - 6, 20); g.stroke()

        // Star emblem behind 100
        if (n === 100) {
          g.save()
          g.fillStyle = 'rgba(180,83,9,0.28)'
          drawStar(g, px + cell / 2, py + cell / 2, 8, cell * 0.4, cell * 0.22)
          g.fill()
          g.restore()
        }

        // Ultra-crisp, high-contrast numbers
        const txt = String(n)
        g.font = `900 ${n === 100 ? 68 : 78}px "Trebuchet MS",system-ui,sans-serif`
        g.textAlign = 'center'; g.textBaseline = 'middle'
        const tx = px + cell / 2, ty = py + cell / 2 + 2
        g.lineJoin = 'round'
        if (light || n === 100) {
          // Clean dark espresso text with subtle warm white halo
          g.lineWidth = 8; g.strokeStyle = 'rgba(255,255,255,0.75)'; g.strokeText(txt, tx, ty)
          g.fillStyle = n === 100 ? '#78350f' : '#1f2937'; g.fillText(txt, tx, ty)
        } else {
          // Crisp pure white numbers with deep navy outline on blue tiles
          g.lineWidth = 10; g.strokeStyle = '#133a63'; g.strokeText(txt, tx, ty)
          g.fillStyle = '#ffffff'; g.fillText(txt, tx, ty)
        }
      }
    })

    const bump = texture(1024, g => {
      g.fillStyle = '#101010'; g.fillRect(0, 0, 1024, 1024)
      const cell = 1024 / 10
      for (let r = 0; r < 10; r++) for (let c = 0; c < 10; c++) {
        const x = c * cell + 5, y = r * cell + 5, w = cell - 10, h = cell - 10
        const bg = g.createRadialGradient(x + w / 2, y + h / 2, w * .1, x + w / 2, y + h / 2, w * .65)
        bg.addColorStop(0, '#ffffff'); bg.addColorStop(.75, '#e2e2e2'); bg.addColorStop(1, '#888888')
        g.fillStyle = bg; g.beginPath(); g.roundRect(x, y, w, h, 10); g.fill()
      }
    })
    return { boardMap: map, boardBump: bump }
  }, [])

  const woodMap = useMemo(() => texture(512, g => {
    const wg = g.createLinearGradient(0, 0, 512, 512)
    wg.addColorStop(0, '#8c4d20'); wg.addColorStop(.5, '#a05c29'); wg.addColorStop(1, '#7d4219')
    g.fillStyle = wg; g.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 48; i++) {
      g.strokeStyle = i % 2 ? 'rgba(58,25,6,0.32)' : 'rgba(228,162,92,0.2)'
      g.lineWidth = 3 + Math.random() * 5
      g.beginPath(); const y = i * 11; g.moveTo(0, y)
      g.bezierCurveTo(170, y + (Math.random() - .5) * 16, 340, y + (Math.random() - .5) * 16, 512, y)
      g.stroke()
    }
  }), [])

  const corners = [[-5.36, -5.36], [5.36, -5.36], [-5.36, 5.36], [5.36, 5.36]]

  return <group>
    {/* Stepped dark walnut outer plinth */}
    <mesh position={[0, -.34, 0]} receiveShadow castShadow>
      <boxGeometry args={[11.48, .48, 11.48]} />
      <Mat color="#4a240b" roughness={.5} />
    </mesh>
    {/* Satin mahogany main table slab */}
    <mesh position={[0, -.14, 0]} receiveShadow castShadow>
      <boxGeometry args={[11.2, .24, 11.2]} />
      <meshStandardMaterial map={woodMap} roughness={.38} metalness={.05} />
    </mesh>
    {/* 4 raised beveled wooden frame rails */}
    {[
      [0, .14, -5.32, 11.24, .36, .6],
      [0, .14, 5.32, 11.24, .36, .6],
      [-5.32, .14, 0, .6, .36, 10.04],
      [5.32, .14, 0, .6, .36, 10.04],
    ].map(([x, y, z, w, h, d], i) => (
      <mesh key={i} position={[x, y, z]} castShadow receiveShadow>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial map={woodMap} roughness={.35} metalness={.06} />
      </mesh>
    ))}
    {/* Brushed brass corner brackets with rivets */}
    {corners.map(([cx, cz], i) => (
      <group key={i} position={[cx, .16, cz]}>
        <mesh castShadow><boxGeometry args={[.66, .38, .66]} /><Mat color="#d4a146" roughness={.26} metalness={.78} /></mesh>
        <mesh position={[0, .2, 0]}><cylinderGeometry args={[.07, .07, .04, 12]} /><Mat color="#f6d57a" roughness={.2} metalness={.85} /></mesh>
      </group>
    ))}
    {/* Recessed brass/gold inner inlay trim */}
    <mesh position={[0, .005, 0]} receiveShadow>
      <boxGeometry args={[10.16, .04, 10.16]} />
      <Mat color="#c89238" roughness={.3} metalness={.68} />
    </mesh>
    {/* Dark walnut bed under the 3D tiles */}
    <mesh position={[0, .012, 0]} receiveShadow>
      <boxGeometry args={[10.02, .02, 10.02]} />
      <Mat color="#3d1d09" roughness={.65} />
    </mesh>
    {/* 100 real 3D raised tile blocks */}
    <Tiles3D />
    {/* 10x10 beveled playfield faces on top of 3D blocks */}
    <mesh position={[0, .084, 0]} rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[10, 10]} />
      <meshStandardMaterial map={boardMap} bumpMap={boardBump} bumpScale={.045} alphaTest={.5} roughness={.32} metalness={.05} />
    </mesh>
    <VineDecoration />
  </group>
}

function Ladder({ from, to }) {
  const c = ladderCurve(from, to), d = c.v2.clone().sub(c.v1), len = d.length()
  const rungs = Math.max(3, Math.floor(len / .42))
  return <group position={c.getPoint(.5).setY(.41)} rotation-y={Math.atan2(d.x, d.z)}>
    {[-.22, .22].map(x => (
      <mesh key={x} position={[x, 0, 0]} castShadow>
        <boxGeometry args={[.09, .1, len]} />
        <Mat color="#85451b" roughness={.5} />
      </mesh>
    ))}
    {Array.from({ length: rungs }, (_, i) => (
      <mesh key={i} position={[0, 0, -len / 2 + .26 + i * ((len - .52) / Math.max(1, rungs - 1))]} castShadow>
        <boxGeometry args={[.44, .065, .09]} />
        <Mat color="#a85c28" roughness={.45} />
      </mesh>
    ))}
  </group>
}

const SLIDE_COLORS = ['#f97316', '#0ea5e9', '#65a30d', '#ec4899', '#9333ea', '#ef4444', '#14b8a6', '#eab308']

function ChuteSlide({ head, color }) {
  const curve = useMemo(() => snakeCurve(head), [head])
  const { troughGeo, slideTex, leftCurve, rightCurve, capStart, capEnd, legL, legR, railColor } = useMemo(() => {
    const segs = 48, hw = 0.215, wt = 0.04, hTop = 0.11, hBot = -0.036, hFloor = 0.004
    const prof = [
      [-hw - wt, hTop], [-hw - wt, hBot], [hw + wt, hBot], [hw + wt, hTop],
      [hw, hTop], [hw, hFloor], [-hw, hFloor], [-hw, hTop],
    ]
    const pos = [], uvs = [], idx = []
    const lPts = [], rPts = []
    for (let i = 0; i <= segs; i++) {
      const u = i / segs
      const p = curve.getPointAt(u)
      const tg = curve.getTangentAt(u)
      const len = Math.hypot(tg.x, tg.z) || 1
      const nx = -tg.z / len, nz = tg.x / len
      for (let k = 0; k < 8; k++) {
        pos.push(p.x + nx * prof[k][0], p.y + prof[k][1], p.z + nz * prof[k][0])
        uvs.push(k / 7, u * 4)
      }
      lPts.push(new THREE.Vector3(p.x - nx * (hw + wt * 0.5), p.y + hTop, p.z - nz * (hw + wt * 0.5)))
      rPts.push(new THREE.Vector3(p.x + nx * (hw + wt * 0.5), p.y + hTop, p.z + nz * (hw + wt * 0.5)))
      if (i < segs) {
        const b0 = i * 8, b1 = (i + 1) * 8
        for (let k = 0; k < 8; k++) {
          const kn = (k + 1) % 8
          idx.push(b0 + k, b0 + kn, b1 + k, b0 + kn, b1 + kn, b1 + k)
        }
      }
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
    g.setIndex(idx)
    g.computeVertexNormals()

    // Glossy slide texture with dark outer walls & bright center racing sheen
    const tex = texture(256, ctx => {
      ctx.fillStyle = color; ctx.fillRect(0, 0, 256, 256)
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(0, 0, 118, 256)
      ctx.fillStyle = 'rgba(255,255,255,0.28)'; ctx.fillRect(192, 0, 32, 256)
      // Subtle chevron speed arrows along the slide floor
      ctx.strokeStyle = 'rgba(255,255,255,0.32)'; ctx.lineWidth = 6
      for (let y = 32; y < 256; y += 64) {
        ctx.beginPath(); ctx.moveTo(182, y - 12); ctx.lineTo(208, y + 8); ctx.lineTo(234, y - 12); ctx.stroke()
      }
    })
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping

    const rc = new THREE.Color(color).multiplyScalar(0.72).getStyle()
    const p0 = curve.getPointAt(0), t0 = curve.getTangentAt(0)
    const p1 = curve.getPointAt(1), t1 = curve.getTangentAt(1)
    const l0 = Math.hypot(t0.x, t0.z) || 1
    const nx0 = -t0.z / l0, nz0 = t0.x / l0
    return {
      troughGeo: g,
      slideTex: tex,
      leftCurve: new THREE.CatmullRomCurve3(lPts),
      rightCurve: new THREE.CatmullRomCurve3(rPts),
      capStart: { p: p0, ry: Math.atan2(t0.x, t0.z) },
      capEnd: { p: p1, ry: Math.atan2(t1.x, t1.z) },
      legL: [p0.x - nx0 * hw, p0.y * 0.5, p0.z - nz0 * hw, p0.y],
      legR: [p0.x + nx0 * hw, p0.y * 0.5, p0.z + nz0 * hw, p0.y],
      railColor: rc,
    }
  }, [curve, color])

  return <group>
    <mesh geometry={troughGeo} castShadow receiveShadow>
      <meshStandardMaterial map={slideTex} roughness={.18} metalness={.1} side={THREE.DoubleSide} />
    </mesh>
    <mesh castShadow><tubeGeometry args={[leftCurve, 48, .04, 10]} /><Mat color={railColor} roughness={.22} /></mesh>
    <mesh castShadow><tubeGeometry args={[rightCurve, 48, .04, 10]} /><Mat color={railColor} roughness={.22} /></mesh>
    {[capStart, capEnd].map((c, i) => (
      <mesh key={i} position={[c.p.x, c.p.y - .005, c.p.z]} rotation={[0, c.ry, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[.036, .036, .5, 12]} />
        <Mat color={railColor} roughness={.22} />
      </mesh>
    ))}
    {/* 3D support posts under the elevated slide entry */}
    {[legL, legR].map(([lx, ly, lz, h], i) => (
      <mesh key={i} position={[lx, ly, lz]} castShadow>
        <cylinderGeometry args={[.03, .035, h, 8]} />
        <Mat color={railColor} roughness={.4} />
      </mesh>
    ))}
  </group>
}

function Snake({ head, theme }) {
  const curve = useMemo(() => snakeCurve(head), [head])
  const h = curve.getPoint(0), t = curve.getTangent(0)
  const eyeLeftRef = useRef(), eyeRightRef = useRef(), tongueRef = useRef()
  const bulgeRef = useRef(), headRef = useRef()

  const geo = useMemo(() => {
    const segs = 64, radSegs = 14
    const g = new THREE.TubeGeometry(curve, segs, .085, radSegs, false)
    const pos = g.attributes.position
    const ringLen = radSegs + 1

    // Taper radius smoothly toward the tail
    for (let i = 0; i <= segs; i++) {
      const u = i / segs
      const c = curve.getPointAt(u)
      const taper = u < 0.55 ? 1 : Math.max(0.06, 1 - 0.94 * Math.pow((u - 0.55) / 0.45, 1.25))
      for (let j = 0; j < ringLen; j++) {
        const idx = i * ringLen + j
        const vx = pos.getX(idx), vy = pos.getY(idx), vz = pos.getZ(idx)
        pos.setXYZ(idx, c.x + (vx - c.x) * taper, c.y + (vy - c.y) * taper, c.z + (vz - c.z) * taper)
      }
    }
    g.computeVertexNormals()
    return g
  }, [curve])

  useFrame(({ clock }) => {
    const time = clock.elapsedTime + head * 0.73
    // Periodic natural eye blink (~every 3.4s)
    const blinkCycle = time % 3.4
    const blink = blinkCycle < 0.16 ? Math.max(0.08, Math.abs(Math.cos((blinkCycle / 0.16) * Math.PI))) : 1
    if (eyeLeftRef.current) eyeLeftRef.current.scale.y = blink
    if (eyeRightRef.current) eyeRightRef.current.scale.y = blink

    // Periodic forked tongue flick (~every 2.8s)
    if (tongueRef.current) {
      const tc = time % 2.8
      const out = tc < 0.55 ? Math.sin((tc / 0.55) * Math.PI) : 0
      tongueRef.current.visible = out > 0.03
      tongueRef.current.scale.z = Math.max(0.01, out)
      tongueRef.current.position.z = 0.17 + out * 0.08
      tongueRef.current.position.y = -0.02 + Math.sin(time * 34) * 0.01 * out
    }

    // Swallowed token belly bulge traveling from head to tail
    const swallow = useGame.getState().swallow
    const eating = swallow && swallow.head === head
    if (bulgeRef.current) {
      bulgeRef.current.visible = !!eating
      if (eating) {
        const bp = curve.getPointAt(Math.min(1, Math.max(0, swallow.t)))
        bulgeRef.current.position.copy(bp)
        const s = 1 + Math.sin(swallow.t * Math.PI) * 0.35
        bulgeRef.current.scale.set(s, s * 0.9, s)
      }
    }
    if (headRef.current) {
      headRef.current.rotation.x = eating && swallow.t < 0.15 ? -0.45 : 0
    }
  })

  const skin = useMemo(() => {
    const tex = texture(512, g => {
      // Base color
      g.fillStyle = theme.base; g.fillRect(0, 0, 512, 512)
      // Colorful rings along tube length (u = x)
      const count = 8, step = 512 / count
      for (let i = 0; i < count; i++) {
        const x = i * step
        g.fillStyle = theme.dark
        g.fillRect(x, 0, step * .42, 512)
        g.fillStyle = i % 2 ? theme.ringA : theme.ringB
        g.fillRect(x + 4, 0, step * .42 - 8, 512)
      }
      // Lighter belly highlight along one side (v = y)
      const belly = g.createLinearGradient(0, 0, 0, 512)
      belly.addColorStop(0, 'rgba(255,255,255,0.22)')
      belly.addColorStop(.25, 'rgba(255,255,255,0)')
      belly.addColorStop(.75, 'rgba(0,0,0,0)')
      belly.addColorStop(1, 'rgba(255,255,255,0.22)')
      g.fillStyle = belly; g.fillRect(0, 0, 512, 512)
    })
    tex.wrapS = THREE.RepeatWrapping; tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(2, 1)
    return tex
  }, [theme])

  return <group>
    <mesh geometry={geo} castShadow>
      <meshStandardMaterial map={skin} roughness={.25} metalness={.05} />
    </mesh>
    {/* Traveling swallowed token bulge inside snake belly */}
    <mesh ref={bulgeRef} visible={false} castShadow>
      <sphereGeometry args={[.14, 16, 12]} />
      <Mat color={theme.base} roughness={.25} />
    </mesh>
    <group ref={headRef} position={[h.x, h.y + .02, h.z]} rotation-y={Math.atan2(-t.x, -t.z)}>
      {/* Compact rounded cartoon head */}
      <Ball r={.16} color={theme.base} scale={[1.05, .72, 1.25]} roughness={.25} />
      {/* Colorful crest stripe on head */}
      <mesh position={[0, .09, -.02]} scale={[.4, .28, .95]}>
        <sphereGeometry args={[.115, 12, 10]} />
        <Mat color={theme.ringA} roughness={.25} />
      </mesh>
      {/* Big bright yellow cartoon eyes (animated blink) */}
      {[-.072, .072].map((x, idx) => (
        <group key={x} ref={idx === 0 ? eyeLeftRef : eyeRightRef} position={[x, .09, .06]}>
          <Ball r={.062} color="#fff066" />
          <Ball r={.03} color="#18181b" position={[0, .022, .04]} />
          <Ball r={.012} color="#ffffff" position={[.01, .032, .058]} />
        </group>
      ))}
      {/* Cute nostrils */}
      {[-.036, .036].map(x => <Ball key={x} r={.014} color="#2b1708" position={[x, .026, .185]} />)}
      {/* Animated forked red tongue */}
      <group ref={tongueRef} position={[0, -.02, .17]} visible={false}>
        <mesh position={[0, 0, .045]}>
          <boxGeometry args={[.022, .01, .1]} />
          <Mat color="#e11d48" roughness={.25} />
        </mesh>
        <mesh position={[-.02, 0, .105]} rotation-y={-.45}>
          <boxGeometry args={[.016, .01, .05]} />
          <Mat color="#fb7185" roughness={.25} />
        </mesh>
        <mesh position={[.02, 0, .105]} rotation-y={.45}>
          <boxGeometry args={[.016, .01, .05]} />
          <Mat color="#fb7185" roughness={.25} />
        </mesh>
      </group>
    </group>
  </group>
}

function Pawn({ i }) {
  const ref = useRef()
  const arrowRef = useRef()
  const haloRef = useRef()

  const bodyGeo = useMemo(() => {
    const pts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(.25, 0),
      new THREE.Vector2(.26, .06),
      new THREE.Vector2(.20, .12),
      new THREE.Vector2(.14, .28),
      new THREE.Vector2(.09, .48),
      new THREE.Vector2(.14, .53),
      new THREE.Vector2(.08, .56),
      new THREE.Vector2(0, .56),
    ]
    return new THREE.LatheGeometry(pts, 24)
  }, [])

  useFrame(({ clock }) => {
    const { players, turn, busy, swallow } = useGame.getState(), p = players[i]; if (!p) return
    const active = turn === i && !busy
    const bob = active ? Math.abs(Math.sin(clock.elapsedTime * 4.5)) * .14 : 0
    const swallowed = swallow && turn === i
    ref.current.position.set(p.at[0] + (swallowed ? 0 : (i % 2 ? .2 : -.2)), p.at[1] + bob, p.at[2] + (swallowed ? 0 : (i > 1 ? .2 : -.08)))
    if (swallowed) {
      const t = swallow.t
      const inside = t > 0.08 && t < 0.92
      ref.current.visible = !inside
      const sc = t <= 0.08 ? Math.max(0.15, 1 - t / 0.08) : t >= 0.92 ? Math.max(0.15, (t - 0.92) / 0.08) : 1
      ref.current.scale.setScalar(sc)
    } else {
      ref.current.visible = true
      ref.current.scale.setScalar(1)
    }
    if (arrowRef.current) {
      arrowRef.current.visible = active
      arrowRef.current.position.y = 1.12 + Math.sin(clock.elapsedTime * 6) * .07
      arrowRef.current.rotation.y = clock.elapsedTime * 2.5
    }
    if (haloRef.current) {
      haloRef.current.visible = active
      haloRef.current.position.y = -bob + 0.02
      const s = 1 + Math.sin(clock.elapsedTime * 5) * .08
      haloRef.current.scale.set(s, 1, s)
    }
  })

  return <group ref={ref}>
    {/* Grounded golden turn halo */}
    <mesh ref={haloRef} rotation-x={-Math.PI / 2} visible={false}>
      <ringGeometry args={[.28, .36, 24]} />
      <meshBasicMaterial color="#ffd60a" transparent opacity={.85} />
    </mesh>
    {/* Brushed gold pedestal rim */}
    <mesh position={[0, .02, 0]} castShadow><cylinderGeometry args={[.27, .28, .045, 24]} /><Mat color="#e5b84b" roughness={.22} metalness={.82} /></mesh>
    {/* Sculpted glossy enamel body */}
    <mesh geometry={bodyGeo} position={[0, .035, 0]} castShadow>
      <Mat color={COLORS[i]} roughness={.14} metalness={.12} />
    </mesh>
    {/* Gold collar ring */}
    <mesh position={[0, .56, 0]} rotation-x={Math.PI / 2} castShadow><torusGeometry args={[.11, .025, 10, 24]} /><Mat color="#f4cf6b" roughness={.2} metalness={.85} /></mesh>
    {/* Glossy head + gold finial crown */}
    <Ball r={.16} color={COLORS[i]} position={[0, .7, 0]} roughness={.12} metalness={.14} />
    <Ball r={.055} color="#f4cf6b" position={[0, .87, 0]} roughness={.2} metalness={.85} />
    {/* Active turn golden indicator */}
    <mesh ref={arrowRef} position={[0, 1.12, 0]} rotation-x={Math.PI} visible={false}>
      <coneGeometry args={[.13, .22, 4]} />
      <Mat color="#ffd60a" emissive="#ffb703" emissiveIntensity={.45} roughness={.2} />
    </mesh>
  </group>
}

const HAIR_COLORS = ['#b45309', '#eab308', '#1e293b', '#7e22ce']
const SKIN_COLORS = ['#f7c59f', '#f1b894', '#e5a87e', '#f5cba7']

function CharacterPawn({ i = 0, previewIdx }) {
  const ref = useRef()
  const arrowRef = useRef()
  const haloRef = useRef()
  const rootRef = useRef()
  const torsoRef = useRef()
  const headRef = useRef()
  const eyeL = useRef(), eyeR = useRef()
  const legL = useRef(), legR = useRef(), kneeL = useRef(), kneeR = useRef()
  const armL = useRef(), armR = useRef(), elbowL = useRef(), elbowR = useRef()
  const lastPos = useRef([0, 0, 0])
  const walkPhase = useRef(0)
  const walkYaw = useRef(0)

  const storeCharIdx = useGame(s => s.players[i]?.charIdx ?? i)
  const charIdx = previewIdx ?? storeCharIdx
  const ch = CHARACTERS[charIdx % CHARACTERS.length]
  const color = previewIdx !== undefined ? ch.color : COLORS[i]
  const hat = ch.hat, skin = ch.skin, hair = ch.hair

  const { shirtTex, shortsGeo, shoeGeo, torsoGeo } = useMemo(() => {
    const st = texture(256, g => {
      g.fillStyle = ch.shirt; g.fillRect(0, 0, 256, 256)
      if (hat === 'boss') {
        g.fillStyle = '#1e293b'; g.fillRect(0, 0, 75, 256); g.fillRect(181, 0, 75, 256)
        g.fillStyle = '#dc2626'
        g.beginPath(); g.moveTo(128, 46); g.lineTo(100, 32); g.lineTo(100, 60); g.closePath(); g.fill()
        g.beginPath(); g.moveTo(128, 46); g.lineTo(156, 32); g.lineTo(156, 60); g.closePath(); g.fill()
        g.fillStyle = '#111827'; g.fillRect(123, 78, 10, 12); g.fillRect(123, 114, 10, 12)
      } else if (hat === 'chef') {
        g.fillStyle = '#ef4444'; g.fillRect(0, 0, 256, 24)
        g.fillStyle = '#475569'
        ;[86, 126, 166].forEach(y => { g.beginPath(); g.arc(102, y, 7, 0, 7); g.arc(154, y, 7, 0, 7); g.fill() })
      } else if (hat === 'pirate') {
        g.fillStyle = '#18181b'; g.fillRect(0, 196, 256, 60)
        g.fillStyle = '#fbbf24'; g.fillRect(0, 190, 256, 10)
        g.fillStyle = '#18181b'; g.beginPath(); g.arc(128, 118, 26, 0, 7); g.fill()
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(118, 114, 5, 0, 7); g.arc(138, 114, 5, 0, 7); g.fill()
      } else if (hat === 'ninja') {
        g.fillStyle = '#dc2626'; g.fillRect(0, 185, 256, 26)
        g.strokeStyle = '#6366f1'; g.lineWidth = 10
        g.beginPath(); g.moveTo(40, 10); g.lineTo(216, 220); g.moveTo(216, 10); g.lineTo(40, 220); g.stroke()
      } else if (hat === 'clown') {
        const dots = ['#ef4444', '#3b82f6', '#22c55e', '#a855f7']
        for (let d = 0; d < 12; d++) {
          g.fillStyle = dots[d % 4]; g.beginPath(); g.arc(36 + (d % 4) * 60, 55 + Math.floor(d / 4) * 68, 14, 0, 7); g.fill()
        }
        g.fillStyle = '#ec4899'
        g.beginPath(); g.moveTo(128, 44); g.lineTo(94, 26); g.lineTo(94, 62); g.closePath(); g.fill()
        g.beginPath(); g.moveTo(128, 44); g.lineTo(162, 26); g.lineTo(162, 62); g.closePath(); g.fill()
      } else if (hat === 'astro') {
        g.fillStyle = '#0284c7'; g.fillRect(0, 0, 256, 20); g.fillRect(0, 224, 256, 32)
        g.fillStyle = '#334155'; g.fillRect(80, 82, 96, 70)
        g.fillStyle = '#22d3ee'; g.fillRect(92, 94, 32, 20)
        g.fillStyle = '#facc15'; g.beginPath(); g.arc(154, 104, 10, 0, 7); g.fill()
        g.fillStyle = '#ef4444'; g.beginPath(); g.arc(154, 132, 10, 0, 7); g.fill()
      } else if (hat === 'crown') {
        g.fillStyle = '#fbbf24'; g.fillRect(0, 0, 256, 22); g.fillRect(0, 218, 256, 38)
        g.fillStyle = '#fde047'; drawStar(g, 128, 124, 5, 36, 16); g.fill()
      } else {
        g.fillStyle = '#e2e8f0'; g.fillRect(0, 0, 256, 14); g.fillRect(0, 242, 256, 14)
        g.fillStyle = color
        g.beginPath()
        g.moveTo(128, 170); g.bezierCurveTo(68, 134, 64, 84, 100, 84)
        g.bezierCurveTo(118, 84, 128, 98, 128, 106); g.bezierCurveTo(128, 98, 138, 84, 156, 84)
        g.bezierCurveTo(192, 84, 188, 134, 128, 170); g.fill()
        g.fillStyle = 'rgba(255,255,255,0.35)'
        g.beginPath(); g.ellipse(154, 104, 10, 6, -.5, 0, Math.PI * 2); g.fill()
      }
    })
    return {
      shirtTex: st,
      shortsGeo: new RoundedBoxGeometry(.27, .14, .23, 3, .04),
      shoeGeo: new RoundedBoxGeometry(.11, .08, .18, 3, .03),
      torsoGeo: new RoundedBoxGeometry(.35, .28, .27, 4, .09),
    }
  }, [ch.shirt, hat, color])

  useFrame(({ clock }, dt) => {
    if (previewIdx !== undefined) {
      const t = clock.elapsedTime
      ref.current.position.set(0, -0.95 + Math.abs(Math.sin(t * 2.8)) * 0.03, 0)
      if (rootRef.current) {
        rootRef.current.rotation.set(0, Math.sin(t * 1.1) * 0.45, 0)
      }
      if (armL.current) armL.current.rotation.x = -0.35 + Math.sin(t * 4) * 0.25
      if (armR.current) armR.current.rotation.x = -0.35 - Math.sin(t * 4) * 0.25
      const blinkCycle = t % 3.2
      const blink = blinkCycle < 0.15 ? Math.max(0.08, Math.abs(Math.cos((blinkCycle / 0.15) * Math.PI))) : 1
      if (eyeL.current) eyeL.current.scale.y = blink
      if (eyeR.current) eyeR.current.scale.y = blink
      return
    }
    const { players, turn, busy, jumpType } = useGame.getState(), p = players[i]; if (!p) return
    const active = turn === i && !busy
    const moving = turn === i && busy
    const climbing = moving && jumpType === 'ladder'
    const sliding = moving && jumpType === 'snake'
    const dx = p.at[0] - lastPos.current[0], dz = p.at[2] - lastPos.current[2]
    const speed = Math.hypot(dx, dz)
    lastPos.current = [p.at[0], p.at[1], p.at[2]]

    const isWaiting = p.pos === 0 && !moving
    const isWalking = climbing || sliding || (turn === i && speed > 0.002)
    if (isWalking) walkPhase.current += dt * (climbing ? 18 : 14)
    const s = isWalking ? Math.sin(walkPhase.current) : 0
    const c = isWalking ? Math.cos(walkPhase.current) : 0

    const tWait = clock.elapsedTime + i * 1.65
    const idleBob = active ? Math.abs(Math.sin(clock.elapsedTime * 4.2)) * .12 : 0
    const banterHop = isWaiting && !active ? Math.max(0, Math.sin(tWait * 3.2)) * Math.max(0, Math.sin(tWait * 0.9)) * 0.12 : 0
    const walkBob = isWalking ? Math.abs(s) * (climbing ? .03 : .05) : 0

    const wx = isWaiting ? p.at[0] : (sliding || climbing || p.pos === 0) ? p.at[0] : p.at[0] + (i % 2 ? .2 : -.2)
    const wz = isWaiting ? p.at[2] : (sliding || climbing || p.pos === 0) ? p.at[2] : p.at[2] + (i > 1 ? .2 : -.08)
    const wy = p.at[1] + idleBob + walkBob + banterHop + (sliding ? .14 : 0)
    ref.current.position.set(wx, wy, wz)

    if (speed > 0.002) walkYaw.current = Math.atan2(dx, dz)

    if (rootRef.current) {
      const chatYaw = isWaiting && !active ? (i < 2 ? 0.65 : -0.65) : 0
      const targetYaw = sliding ? 0 : moving ? walkYaw.current : chatYaw
      let diff = ((targetYaw - rootRef.current.rotation.y + Math.PI) % (Math.PI * 2)) - Math.PI
      if (diff < -Math.PI) diff += Math.PI * 2
      rootRef.current.rotation.y += diff * 0.22
      rootRef.current.rotation.x = climbing ? 0.25 : sliding ? -0.78 : -0.92
      rootRef.current.rotation.z = sliding ? Math.sin(clock.elapsedTime * 14) * 0.22 : climbing ? c * 0.08 : isWalking ? c * 0.07 : isWaiting ? Math.sin(tWait * 5.5) * 0.08 : active ? Math.sin(clock.elapsedTime * 4.5) * 0.05 : 0
    }

    if (climbing) {
      // Climbing ladder: both hands reach up & grip rungs while feet step up
      if (armL.current) { armL.current.rotation.x = -1.75 + s * 0.6; armL.current.rotation.z = .28 }
      if (armR.current) { armR.current.rotation.x = -1.75 - s * 0.6; armR.current.rotation.z = -.28 }
      if (elbowL.current) elbowL.current.rotation.x = -0.85
      if (elbowR.current) elbowR.current.rotation.x = -0.85
      if (legL.current) legL.current.rotation.x = -0.55 - s * 0.55
      if (legR.current) legR.current.rotation.x = -0.55 + s * 0.55
      if (kneeL.current) kneeL.current.rotation.x = 0.75 + c * 0.35
      if (kneeR.current) kneeR.current.rotation.x = 0.75 - c * 0.35
      if (torsoRef.current) torsoRef.current.rotation.y = s * 0.18
    } else if (sliding) {
      // Sliding down a snake: sitting back, legs kicked forward, arms thrown up & swaying
      const w = Math.sin(clock.elapsedTime * 16)
      if (armL.current) { armL.current.rotation.x = -2.1 + w * 0.35; armL.current.rotation.z = 0.75 }
      if (armR.current) { armR.current.rotation.x = -2.1 - w * 0.35; armR.current.rotation.z = -0.75 }
      if (elbowL.current) elbowL.current.rotation.x = -0.25
      if (elbowR.current) elbowR.current.rotation.x = -0.25
      if (legL.current) legL.current.rotation.x = -1.05 + w * 0.15
      if (legR.current) legR.current.rotation.x = -1.05 - w * 0.15
      if (kneeL.current) kneeL.current.rotation.x = 0.25
      if (kneeR.current) kneeR.current.rotation.x = 0.25
      if (torsoRef.current) torsoRef.current.rotation.y = w * 0.15
    } else if (isWaiting) {
      // Playful talking, gesturing, and mock-arguing while waiting on the pad
      const talk = Math.sin(tWait * 6.5)
      const gesture = Math.max(0, Math.sin(tWait * 1.4))
      if (armL.current) { armL.current.rotation.x = -0.55 - talk * 0.65 * gesture; armL.current.rotation.z = .28 }
      if (armR.current) { armR.current.rotation.x = -0.55 + talk * 0.65 * gesture; armR.current.rotation.z = -.28 }
      if (elbowL.current) elbowL.current.rotation.x = -0.6 - Math.abs(talk) * 0.4
      if (elbowR.current) elbowR.current.rotation.x = -0.6 - Math.abs(talk) * 0.4
      if (legL.current) legL.current.rotation.x = 0
      if (legR.current) legR.current.rotation.x = 0
      if (kneeL.current) kneeL.current.rotation.x = 0
      if (kneeR.current) kneeR.current.rotation.x = 0
      if (torsoRef.current) torsoRef.current.rotation.y = Math.sin(tWait * 3.2) * 0.22
    } else {
      if (legL.current) legL.current.rotation.x = s * 0.75
      if (legR.current) legR.current.rotation.x = -s * 0.75
      if (kneeL.current) kneeL.current.rotation.x = Math.max(0, -c * 0.65)
      if (kneeR.current) kneeR.current.rotation.x = Math.max(0, c * 0.65)

      if (armL.current) { armL.current.rotation.x = -s * 0.65; armL.current.rotation.z = .28 }
      if (armR.current) { armR.current.rotation.x = s * 0.65; armR.current.rotation.z = -.28 }
      if (elbowL.current) elbowL.current.rotation.x = -0.35 - Math.max(0, s * 0.35)
      if (elbowR.current) elbowR.current.rotation.x = -0.35 - Math.max(0, -s * 0.35)
      if (torsoRef.current) torsoRef.current.rotation.y = s * 0.12
    }

    const time = clock.elapsedTime + i * 1.17
    const blinkCycle = time % 3.2
    const blink = blinkCycle < 0.15 ? Math.max(0.08, Math.abs(Math.cos((blinkCycle / 0.15) * Math.PI))) : 1
    if (eyeL.current) eyeL.current.scale.y = blink
    if (eyeR.current) eyeR.current.scale.y = blink
    if (headRef.current) headRef.current.rotation.y = active ? Math.sin(clock.elapsedTime * 2.4) * 0.12 : 0

    if (arrowRef.current) {
      arrowRef.current.visible = active
      arrowRef.current.position.y = 1.62 + Math.sin(clock.elapsedTime * 6) * .07
      arrowRef.current.rotation.y = clock.elapsedTime * 2.5
    }
    if (haloRef.current) {
      haloRef.current.visible = active
      haloRef.current.position.y = -(idleBob + walkBob) + 0.02
      const hs = 1 + Math.sin(clock.elapsedTime * 5) * .08
      haloRef.current.scale.set(hs, 1, hs)
    }
  })

  return <group ref={ref}>
    {/* Grounded golden turn halo */}
    <mesh ref={haloRef} rotation-x={-Math.PI / 2} visible={false}>
      <ringGeometry args={[.28, .36, 24]} />
      <meshBasicMaterial color="#ffd60a" transparent opacity={.85} />
    </mesh>
    <group ref={rootRef} scale={1.48}>
      {/* Player-colored ring under shorts so player turn/identity is always clear */}
      <mesh geometry={shortsGeo} position={[0, .25, 0]} castShadow>
        <Mat color={ch.shorts} roughness={.5} />
      </mesh>

      {/* Left & Right Articulated Legs + Knees + Colored Sneakers */}
      {[[-.085, legL, kneeL], [.085, legR, kneeR]].map(([lx, lRef, kRef], idx) => (
        <group key={idx} ref={lRef} position={[lx, .22, 0]}>
          <mesh position={[0, -.05, 0]} castShadow><capsuleGeometry args={[.052, .05, 6, 10]} /><Mat color={ch.shorts} roughness={.5} /></mesh>
          <group ref={kRef} position={[0, -.11, 0]}>
            <mesh position={[0, -.04, 0]} castShadow><capsuleGeometry args={[.04, .04, 6, 10]} /><Mat color={hat === 'ninja' || hat === 'astro' ? ch.shorts : skin} roughness={.45} /></mesh>
            <group position={[0, -.1, .03]}>
              <mesh geometry={shoeGeo} castShadow><Mat color={hat === 'clown' ? '#ef4444' : color} roughness={.35} /></mesh>
              <mesh position={[0, -.034, 0]}><boxGeometry args={[.114, .022, .184]} /><Mat color="#ffffff" roughness={.4} /></mesh>
              <mesh position={[0, .028, .045]}><boxGeometry args={[.07, .014, .028]} /><Mat color="#ffffff" roughness={.4} /></mesh>
            </group>
          </group>
        </group>
      ))}

      {/* Upper Torso + Outfit + Articulated Arms with Fingers + Head */}
      <group ref={torsoRef} position={[0, .32, 0]}>
        <mesh geometry={torsoGeo} position={[0, .13, 0]} castShadow>
          <meshStandardMaterial map={shirtTex} roughness={.45} />
        </mesh>

        {[[-.21, armL, elbowL, .28], [.21, armR, elbowR, -.28]].map(([ax, aRef, eRef, rz], idx) => (
          <group key={idx} ref={aRef} position={[ax, .21, 0]} rotation-z={rz}>
            <mesh position={[0, -.02, 0]} castShadow><capsuleGeometry args={[.06, .04, 6, 10]} /><Mat color={ch.shirt} roughness={.45} /></mesh>
            <group ref={eRef} position={[0, -.08, 0]}>
              <mesh position={[0, -.05, 0]} castShadow><capsuleGeometry args={[.042, .05, 6, 10]} /><Mat color={hat === 'ninja' ? ch.shorts : skin} roughness={.45} /></mesh>
              {/* Hand palm + 4 fingers + inward thumb */}
              <group position={[0, -.105, 0]}>
                <Ball r={.044} color={skin} scale={[1.05, .9, .68]} roughness={.45} />
                {[-.026, -.009, .009, .026].map((fx, fi) => (
                  <mesh key={fi} position={[fx, -.036, .006]} rotation-x={.22} castShadow>
                    <capsuleGeometry args={[.0085, .022, 4, 6]} />
                    <Mat color={skin} roughness={.45} />
                  </mesh>
                ))}
                <mesh position={[idx === 0 ? .042 : -.042, -.005, .01]} rotation-z={idx === 0 ? -.65 : .65} castShadow>
                  <capsuleGeometry args={[.0095, .018, 4, 6]} />
                  <Mat color={skin} roughness={.45} />
                </mesh>
              </group>
            </group>
          </group>
        ))}

        <mesh position={[0, .28, 0]}><cylinderGeometry args={[.06, .07, .06, 12]} /><Mat color={skin} roughness={.45} /></mesh>

        <group ref={headRef} position={[0, .44, 0]} rotation-x={-.18}>
          <Ball r={.2} color={skin} scale={[1.08, .96, 1]} roughness={.45} />
          {[-.205, .205].map(ex => (
            <Ball key={ex} r={.048} color={skin} position={[ex, -.01, 0]} scale={[.6, 1, .8]} roughness={.45} />
          ))}
          {/* Big Expressive Cartoon Eyes */}
          {[[-.068, eyeL], [.068, eyeR]].map(([ex, eRef], idx) => (
            <group key={idx} ref={eRef} position={[ex, .025, .176]}>
              <Ball r={.05} color="#ffffff" roughness={.18} />
              <Ball r={.028} color="#18181b" position={[0, 0, .032]} />
              <Ball r={.011} color="#ffffff" position={[.012, .015, .05]} />
            </group>
          ))}
          {/* Nose (big red bulb for clown) */}
          <Ball r={hat === 'clown' ? .05 : .026} color={hat === 'clown' ? '#ef4444' : '#eda67e'} position={[0, -.018, hat === 'clown' ? .215 : .2]} roughness={hat === 'clown' ? .2 : .45} />
          <mesh position={[0, -.065, .184]} rotation-x={.15}>
            <torusGeometry args={[.038, .009, 8, 16, Math.PI]} />
            <Mat color="#7c2d12" roughness={.45} />
          </mesh>

          {/* Character-specific funny hats, glasses & accessories */}
          {hat === 'bandana' && (
            <group position={[0, .055, -.01]}>
              <mesh castShadow scale={[1.09, .82, 1.06]}><sphereGeometry args={[.198, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.54]} /><Mat color={color} roughness={.42} /></mesh>
              <mesh position={[0, .01, .01]} rotation-x={Math.PI / 2 + 0.1}><torusGeometry args={[.202, .022, 10, 24]} /><Mat color={color} roughness={.42} /></mesh>
              <group position={[-.21, -.04, -.06]} rotation={[0.2, 0.3, 0.4]}>
                <mesh position={[-.06, .02, 0]} rotation-z={1.3} scale={[1, .4, 1]} castShadow><coneGeometry args={[.055, .14, 10]} /><Mat color={color} roughness={.42} /></mesh>
                <mesh position={[-.05, -.04, .02]} rotation-z={2.0} scale={[1, .4, 1]} castShadow><coneGeometry args={[.048, .12, 10]} /><Mat color={color} roughness={.42} /></mesh>
              </group>
            </group>
          )}
          {hat === 'shades' && (
            <>
              <Ball r={.19} color={hair} position={[0, .07, -.03]} scale={[1.08, .78, 1.02]} roughness={.5} />
              {/* Cool Black Sunglasses */}
              {[-.07, .07].map(sx => <mesh key={sx} position={[sx, .03, .195]}><boxGeometry args={[.1, .06, .025]} /><Mat color="#09090b" roughness={.15} metalness={.4} /></mesh>)}
              <mesh position={[0, .04, .195]}><boxGeometry args={[.22, .018, .02]} /><Mat color="#09090b" /></mesh>
            </>
          )}
          {hat === 'chef' && (
            <>
              <Ball r={.185} color={hair} position={[0, .05, -.04]} scale={[1.06, .7, 1]} roughness={.6} />
              {/* Puffy Chef Hat + Funny Mustache */}
              <mesh position={[0, .14, 0]}><cylinderGeometry args={[.17, .18, .12, 16]} /><Mat color="#ffffff" roughness={.45} /></mesh>
              <Ball r={.2} color="#ffffff" position={[0, .25, 0]} scale={[1.1, .75, 1.05]} roughness={.45} />
              {[-.04, .04].map((mx, mi) => <mesh key={mi} position={[mx, -.045, .195]} rotation-z={mi === 0 ? .3 : -.3}><capsuleGeometry args={[.014, .04, 4, 8]} /><Mat color={hair} /></mesh>)}
            </>
          )}
          {hat === 'pirate' && (
            <>
              {/* Pirate Eyepatch + Tricorne Hat */}
              <mesh position={[-.068, .028, .205]} rotation-x={Math.PI / 2}><cylinderGeometry args={[.052, .052, .02, 12]} /><Mat color="#09090b" /></mesh>
              <mesh position={[0, .09, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[.21, .035, 8, 24]} /><Mat color="#18181b" roughness={.5} /></mesh>
              <mesh position={[0, .16, 0]} castShadow><cylinderGeometry args={[.12, .18, .14, 16]} /><Mat color="#18181b" roughness={.5} /></mesh>
              <Ball r={.04} color="#fbbf24" position={[0, .16, .15]} />
            </>
          )}
          {hat === 'ninja' && (
            <>
              {/* Ninja Headband & Lower Face Mask */}
              <Ball r={.192} color="#1e1b4b" position={[0, .065, -.02]} scale={[1.08, .82, 1.04]} roughness={.5} />
              <mesh position={[0, .08, 0]} rotation-x={Math.PI / 2}><torusGeometry args={[.2, .024, 8, 24]} /><Mat color="#dc2626" /></mesh>
              <mesh position={[0, -.06, .04]}><cylinderGeometry args={[.19, .18, .13, 18]} /><Mat color="#1e1b4b" roughness={.5} /></mesh>
            </>
          )}
          {hat === 'clown' && (
            <>
              {/* Fluffy Rainbow/Red Clown Side Tufts & Tiny Top Hat */}
              {[-.2, .2].map(cx => <Ball key={cx} r={.09} color="#ef4444" position={[cx, .08, -.02]} roughness={.5} />)}
              <Ball r={.12} color="#facc15" position={[0, .16, -.02]} roughness={.5} />
              <mesh position={[0, .24, 0]}><cylinderGeometry args={[.08, .09, .12, 14]} /><Mat color="#3b82f6" /></mesh>
            </>
          )}
          {hat === 'astro' && (
            <>
              <Ball r={.185} color={hair} position={[0, .06, -.04]} scale={[1.06, .75, 1]} roughness={.6} />
              {/* Space Antenna + Cyan Visor Band */}
              <mesh position={[0, .25, 0]}><cylinderGeometry args={[.015, .015, .14, 8]} /><Mat color="#94a3b8" metalness={.8} /></mesh>
              <Ball r={.04} color="#22d3ee" position={[0, .33, 0]} emissive="#06b6d4" emissiveIntensity={.6} />
              <mesh position={[0, .03, .16]}><boxGeometry args={[.26, .08, .08]} /><Mat color="#38bdf8" transparent opacity={.45} roughness={.1} /></mesh>
            </>
          )}
          {hat === 'crown' && (
            <>
              <Ball r={.19} color={hair} position={[0, .07, -.03]} scale={[1.08, .78, 1.02]} roughness={.6} />
              {/* Royal Gold Crown */}
              <mesh position={[0, .2, 0]} castShadow><cylinderGeometry args={[.17, .14, .11, 12]} /><Mat color="#ffd60a" metalness={.8} roughness={.2} /></mesh>
              {[0, 1, 2, 3, 4].map(k => (
                <mesh key={k} position={[Math.cos(k * 1.256) * .14, .28, Math.sin(k * 1.256) * .14]}><coneGeometry args={[.035, .08, 6]} /><Mat color="#ffd60a" metalness={.8} roughness={.2} /></mesh>
              ))}
            </>
          )}
        </group>
      </group>
    </group>
    {/* Active turn golden indicator */}
    <mesh ref={arrowRef} position={[0, 1.62, 0]} rotation-x={Math.PI} visible={false}>
      <coneGeometry args={[.13, .22, 4]} />
      <Mat color="#ffd60a" emissive="#ffb703" emissiveIntensity={.45} roughness={.2} />
    </mesh>
  </group>
}

// Fit the board edge-to-edge while leaving room at the bottom for characters on the BG grass.
function Fit() {
  const { camera, size } = useThree()
  const pieceStyle = useGame(s => s.pieceStyle)
  const aspect = size.width / Math.max(1, size.height)
  const k = Math.max(pieceStyle === 'character' ? 1.12 : 1.03, 1.04 / aspect)
  camera.position.set(0, 15.0 * k, 2.4 * k)
  camera.lookAt(0, 0, pieceStyle === 'character' ? 0.25 : 0)
  return null
}

const SNAKE_THEMES = [
  { base: '#42a832', ringA: '#b7f03c', ringB: '#ffd166', dark: '#1b5e20' },
  { base: '#1e96b8', ringA: '#70e4ff', ringB: '#ffe066', dark: '#0d4768' },
  { base: '#e37d1e', ringA: '#ffe055', ringB: '#ff595e', dark: '#8c2f0a' },
  { base: '#d94382', ringA: '#ff9ebb', ringB: '#ffd166', dark: '#7a1641' },
]

export function BoardScene() {
  const n = useGame(s => s.players.length)
  const pieceStyle = useGame(s => s.pieceStyle)
  return <Canvas shadows dpr={[1, 2]} camera={{ fov: 40 }}>
    <Fit />
    <ambientLight intensity={1.25} />
    <directionalLight
      position={[6, 14, 6]}
      intensity={1.9}
      castShadow
      shadow-mapSize-width={1024}
      shadow-mapSize-height={1024}
      shadow-camera-left={-7}
      shadow-camera-right={7}
      shadow-camera-top={7}
      shadow-camera-bottom={-7}
    />
    <Board />
    {Object.entries(LADDERS).map(([a, b]) => <Ladder key={a} from={+a} to={b} />)}
    {Object.keys(SNAKES).map((h, i) => pieceStyle === 'character'
      ? <ChuteSlide key={h} head={+h} color={SLIDE_COLORS[i % SLIDE_COLORS.length]} />
      : <Snake key={h} head={+h} theme={SNAKE_THEMES[i % 4]} />)}
    {Array.from({ length: n }, (_, i) => pieceStyle === 'character' ? <CharacterPawn key={i} i={i} /> : <Pawn key={i} i={i} />)}
  </Canvas>
}

// Material order: +x,-x,+y,-y,+z,-z.
const FACES = [3, 4, 1, 6, 2, 5]
const UP = { 1: [0, 0, 0], 2: [-Math.PI / 2, 0, 0], 3: [0, 0, Math.PI / 2], 4: [0, 0, -Math.PI / 2], 5: [Math.PI / 2, 0, 0], 6: [Math.PI, 0, 0] }
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }

function Die() {
  const ref = useRef()
  const maps = useMemo(() => FACES.map(f => texture(160, g => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 160, 160)
    g.strokeStyle = '#cbd5e1'; g.lineWidth = 10; g.strokeRect(5, 5, 150, 150)
    g.fillStyle = '#1e1b18'
    PIPS[f].forEach(p => {
      g.beginPath()
      g.arc(40 + (p % 3) * 40, 40 + Math.floor(p / 3) * 40, 15, 0, Math.PI * 2)
      g.fill()
    })
  })), [])
  const spin = useRef(0), last = useRef(0)
  useFrame((_, dt) => {
    const { moves, dice } = useGame.getState()
    if (moves !== last.current) { last.current = moves; spin.current = .7 }
    const r = ref.current.rotation
    if (spin.current > 0) { spin.current -= dt; r.x += dt * 14; r.z += dt * 11 }
    else r.set(...UP[dice])
  })
  return <mesh ref={ref}>
    <boxGeometry args={[1.55, 1.55, 1.55]} />
    {maps.map((m, i) => <meshStandardMaterial key={i} attach={`material-${i}`} map={m} roughness={.25} />)}
  </mesh>
}

export const DiceScene = () => (
  <Canvas camera={{ position: [0, 3.6, 1.2], fov: 36 }}>
    <ambientLight intensity={1.7} />
    <directionalLight position={[2, 5, 3]} intensity={1.2} />
    <Die />
  </Canvas>
)

export const CharacterPreviewScene = ({ charIdx }) => (
  <Canvas camera={{ position: [0, 0.2, 3.8], fov: 38 }}>
    <ambientLight intensity={1.45} />
    <directionalLight position={[3, 6, 4]} intensity={1.6} />
    <CharacterPawn previewIdx={charIdx} />
  </Canvas>
)
