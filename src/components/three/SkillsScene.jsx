import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'
import { skillGroups } from '../../data/skills'
import { tierConfig } from '../../lib/device'
import { pointer, stepParallax } from '../../lib/pointer'
import { ReadySignal } from './LazyCanvas'
import GlyphTile from './GlyphTile'
import { StudioFloor, StudioLights } from './Studio'

const { damp } = THREE.MathUtils
const BACK_X = [-2.7, -0.9, 0.9, 2.7]

function tilePositions(n) {
  if (n === 1) return [[0, 0.1, 0]]
  if (n === 2) return [[-1.15, 0.1, 0], [1.15, 0.1, 0]]
  return Array.from({ length: n }, (_, i) => {
    const a = Math.PI / 2 + (i * Math.PI * 2) / n
    return [Math.cos(a) * 1.35, Math.sin(a) * 0.95 + 0.1, i === 0 ? 0.25 : -0.1]
  })
}

function Cluster({ group, gi, isActive, slot, onSelect, reduced, hot, setHot }) {
  const ref = useRef()
  const init = useRef(null)
  if (!init.current) init.current = isActive ? [0, 0.15, 0] : [BACK_X[slot] ?? 0, 2.2, -4.5]
  const k = useRef(isActive ? 1 : 0.5)
  const positions = useMemo(() => tilePositions(group.skills.length), [group])

  useFrame((state, dt) => {
    const g = ref.current
    if (!g) return
    const tx = isActive ? 0 : BACK_X[slot] ?? 0
    const ty = isActive ? 0.15 : 2.2
    const tz = isActive ? 0 : -4.5
    g.position.x = damp(g.position.x, tx, 4, dt)
    g.position.y = damp(g.position.y, ty, 4, dt)
    g.position.z = damp(g.position.z, tz, 4, dt)
    k.current = damp(k.current, isActive ? 1 : hot ? 0.68 : 0.58, 5, dt)
    g.scale.setScalar(k.current)
    const t = state.clock.elapsedTime
    g.rotation.y = (reduced ? 0 : Math.sin(t * 0.4 + gi) * 0.22) + (isActive ? pointer.x * 0.3 : 0)
    g.rotation.x = isActive ? -pointer.y * 0.12 : 0
  })

  return (
    <group
      ref={ref}
      position={init.current}
      onPointerOver={(e) => {
        if (isActive) return
        e.stopPropagation()
        setHot(gi)
      }}
      onPointerOut={() => setHot(-1)}
      onClick={(e) => {
        if (isActive) return
        e.stopPropagation()
        onSelect(gi)
      }}
    >
      {group.skills.map((s, i) => (
        <Float key={s.name} speed={reduced ? 0 : 1.2 + i * 0.2} floatIntensity={isActive ? 0.55 : 0.2} rotationIntensity={0.1} position={positions[i]}>
          <GlyphTile item={s} size={1.15} showLabel={isActive} />
        </Float>
      ))}
    </group>
  )
}

function Rig({ reduced }) {
  const camera = useThree((s) => s.camera)
  const par = useMemo(() => ({ x: 0, y: 0 }), [])
  useFrame((state, dt) => {
    const aspect = state.size.width / state.size.height
    const dist = aspect < 1.1 ? 12 : 9.2
    stepParallax(par, state.clock.elapsedTime, dt, 2.4)
    const k = reduced ? 0.25 : 1
    camera.position.set(par.x * 0.9 * k, 0.5 + par.y * 0.45 * k, dist)
    camera.lookAt(0, 0.45, 0)
  })
  return null
}

export default function SkillsScene({ tier, reduced, active, onSelect, onReady }) {
  const cfg = tierConfig[tier]
  const sceneCfg = useMemo(() => ({ ...cfg, shadows: false }), [cfg])
  const [hot, setHot] = useState(-1)
  const others = skillGroups.map((_, i) => i).filter((i) => i !== active)
  return (
    <>
      <StudioLights tier={tier} cfg={sceneCfg} bg="#ecece8" />
      <group position={[0, -1.9, 0]}>
        <StudioFloor cfg={cfg} color="#dededa" size={60} receive={false} />
      </group>
      <Rig reduced={reduced} />
      {skillGroups.map((g, gi) => (
        <Cluster key={g.id} group={g} gi={gi} isActive={gi === active} slot={Math.max(0, others.indexOf(gi))} onSelect={onSelect} reduced={reduced} hot={hot === gi} setHot={setHot} />
      ))}
      {cfg.sparkles > 0 && !reduced && <Sparkles count={30} size={2} scale={[9, 5, 5]} speed={0.2} opacity={0.35} color="#C5A46D" />}
      <ReadySignal onReady={onReady} />
    </>
  )
}
