import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Billboard, Float, Sparkles } from '@react-three/drei'
import { software } from '../../data/software'
import { tierConfig } from '../../lib/device'
import { useMaterials } from '../../lib/materials'
import { stepParallax } from '../../lib/pointer'
import { ReadySignal } from './LazyCanvas'
import GlyphTile from './GlyphTile'
import { GlassBlob, StudioLights } from './Studio'

const { damp } = THREE.MathUtils

const RINGS = [
  { r: 1.6, tilt: [1.15, 0, 0.25], speed: 0.16 },
  { r: 2.4, tilt: [1.0, 0, -0.35], speed: -0.11 },
  { r: 3.15, tilt: [1.25, 0, 0.6], speed: 0.075 },
]

function OrbitTile({ item, angle, radius, hovered, setHovered, reduced }) {
  const g = useRef()
  const k = useRef(1)
  const hot = hovered === item.name
  useFrame((_, dt) => {
    k.current = damp(k.current, hot ? 1.3 : 1, 6, dt)
    g.current?.scale.setScalar(k.current)
  })
  return (
    <group position={[Math.cos(angle) * radius, 0, Math.sin(angle) * radius]}>
      <Billboard follow>
        <Float speed={reduced ? 0 : 1.4} floatIntensity={0.3} rotationIntensity={0}>
          <group
            ref={g}
            onPointerOver={(e) => {
              e.stopPropagation()
              setHovered(item.name)
            }}
            onPointerOut={() => setHovered(null)}
          >
            <GlyphTile item={item} size={0.78} showLabel={hot} active={hot} />
          </group>
        </Float>
      </Billboard>
    </group>
  )
}

function Orbit({ ring, items, reduced, hovered, setHovered }) {
  const spin = useRef()
  useFrame((_, dt) => {
    if (!spin.current || reduced) return
    // pause the ring gently while one of its tiles is being inspected
    const paused = items.some((i) => i.name === hovered)
    spin.current.rotation.y += dt * ring.speed * (paused ? 0.1 : 1)
  })
  return (
    <group rotation={ring.tilt}>
      <mesh rotation-x={Math.PI / 2}>
        <torusGeometry args={[ring.r, 0.008, 8, 160]} />
        <meshBasicMaterial color="#171717" transparent opacity={0.22} />
      </mesh>
      <group ref={spin}>
        {items.map((it, i) => (
          <OrbitTile key={it.name} item={it} radius={ring.r} angle={(i / items.length) * Math.PI * 2} hovered={hovered} setHovered={setHovered} reduced={reduced} />
        ))}
      </group>
    </group>
  )
}

function Core({ mats, cfg }) {
  const g = useRef()
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.y += dt * 0.25
  })
  return (
    <group ref={g}>
      <mesh material={mats.gold} castShadow>
        <sphereGeometry args={[0.5, 48, 32]} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.82, 48, 32]} />
        <GlassBlob cfg={cfg} />
      </mesh>
      <mesh rotation={[Math.PI / 2.2, 0, 0]} material={mats.graphite}>
        <torusGeometry args={[0.98, 0.012, 10, 96]} />
      </mesh>
    </group>
  )
}

function Rig({ reduced }) {
  const camera = useThree((s) => s.camera)
  const par = useMemo(() => ({ x: 0, y: 0 }), [])
  useFrame((state, dt) => {
    const aspect = state.size.width / state.size.height
    const dist = aspect < 1.1 ? 15 : 12.4
    stepParallax(par, state.clock.elapsedTime, dt, 2.4)
    const k = reduced ? 0.25 : 1
    camera.position.set(par.x * 1.1 * k, 1.6 + par.y * 0.6 * k, dist)
    camera.lookAt(0, 0, 0)
  })
  return null
}

export default function SoftwareScene({ tier, reduced, onReady }) {
  const cfg = tierConfig[tier]
  const mats = useMaterials()
  const sceneCfg = useMemo(() => ({ ...cfg, shadows: false }), [cfg])
  const [hovered, setHovered] = useState(null)
  const byRing = useMemo(() => RINGS.map((_, ri) => software.filter((s) => s.ring === ri)), [])
  return (
    <>
      <StudioLights tier={tier} cfg={sceneCfg} bg="#e9e9e5" />
      <Rig reduced={reduced} />
      <Core mats={mats} cfg={cfg} />
      {RINGS.map((ring, i) => (
        <Orbit key={i} ring={ring} items={byRing[i]} reduced={reduced} hovered={hovered} setHovered={setHovered} />
      ))}
      {cfg.sparkles > 0 && !reduced && <Sparkles count={36} size={2} scale={[10, 6, 6]} speed={0.2} opacity={0.35} color="#C5A46D" />}
      <ReadySignal onReady={onReady} />
    </>
  )
}
