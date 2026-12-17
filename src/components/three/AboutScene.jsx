import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { RoundedBox, Sparkles } from '@react-three/drei'
import { tierConfig } from '../../lib/device'
import { useMaterials } from '../../lib/materials'
import { stepParallax } from '../../lib/pointer'
import { ReadySignal } from './LazyCanvas'
import { GlassBlob, StudioLights } from './Studio'

const { damp } = THREE.MathUtils

/* five discipline objects, placed on a pentagon */
const SLOTS = Array.from({ length: 5 }, (_, i) => {
  const a = Math.PI / 2 + (i * Math.PI * 2) / 5
  return new THREE.Vector3(Math.cos(a) * 2.35, Math.sin(a) * 1.85 - 0.05, 0)
})

/* ---- 1. video editing: a clapperboard ---- */
function EditIcon({ mats }) {
  return (
    <group scale={1.05}>
      <RoundedBox args={[1.3, 0.82, 0.14]} radius={0.04} smoothness={3} material={mats.ceramic} position={[0, -0.2, 0]} castShadow />
      <mesh position={[0, -0.18, 0.08]} rotation={[0, 0, -Math.PI / 2]} material={mats.gold}>
        <coneGeometry args={[0.2, 0.3, 3]} />
      </mesh>
      <group position={[-0.65, 0.27, 0.01]} rotation={[0, 0, 0.3]}>
        <group position={[0.65, 0.1, 0]}>
          <RoundedBox args={[1.3, 0.2, 0.16]} radius={0.03} smoothness={3} material={mats.graphite} castShadow />
          {[-0.48, -0.16, 0.16, 0.48].map((x) => (
            <mesh key={x} position={[x, 0, 0.085]} rotation={[0, 0, 0.6]} material={mats.ceramic}>
              <boxGeometry args={[0.12, 0.3, 0.01]} />
            </mesh>
          ))}
        </group>
      </group>
      <mesh position={[-0.65, 0.27, 0.02]} material={mats.gold}>
        <sphereGeometry args={[0.045, 16, 12]} />
      </mesh>
      <RoundedBox args={[1.3, 0.18, 0.16]} radius={0.03} smoothness={3} material={mats.graphite} position={[0, 0.2 - 0.51, 0.005]} />
    </group>
  )
}

/* ---- 2. motion graphics: a flowing knot + orbits ---- */
function MotionIcon({ mats }) {
  return (
    <group>
      <mesh material={mats.gold} castShadow>
        <torusKnotGeometry args={[0.5, 0.075, 160, 16, 2, 3]} />
      </mesh>
      <mesh castShadow>
        <sphereGeometry args={[0.17, 32, 24]} />
        <meshStandardMaterial color="#e8e8e4" metalness={1} roughness={0.06} envMapIntensity={1.6} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={mats.graphite}>
        <torusGeometry args={[0.88, 0.016, 12, 96]} />
      </mesh>
      <mesh rotation={[Math.PI / 3, 0.4, 0]} material={mats.aluminum}>
        <torusGeometry args={[0.72, 0.016, 12, 96]} />
      </mesh>
    </group>
  )
}

/* ---- 3. 3D modelling: wireframe cage around a faceted solid ---- */
function ModelIcon({ mats }) {
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), [])
  const lineMat = useMemo(() => new THREE.LineBasicMaterial({ color: '#C5A46D' }), [])
  useEffect(() => () => { edges.dispose(); lineMat.dispose() }, [edges, lineMat])
  const corners = useMemo(() => {
    const out = []
    for (const x of [-0.5, 0.5]) for (const y of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) out.push([x, y, z])
    return out
  }, [])
  return (
    <group scale={1.1}>
      <mesh material={mats.glass}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <lineSegments geometry={edges} material={lineMat} />
      {corners.map((p, i) => (
        <mesh key={i} position={p} material={mats.gold}>
          <sphereGeometry args={[0.04, 12, 10]} />
        </mesh>
      ))}
      <mesh rotation={[0.6, 0.8, 0]} scale={0.62} castShadow>
        <icosahedronGeometry args={[0.5, 1]} />
        <meshStandardMaterial color="#f2f2ee" flatShading roughness={0.28} metalness={0.1} />
      </mesh>
    </group>
  )
}

/* ---- 4. visual effects: glass core, energy particles ---- */
function VfxIcon({ mats, cfg }) {
  const ring = useRef()
  useFrame((_, dt) => {
    if (ring.current) ring.current.rotation.y += dt * 0.9
  })
  const beads = useMemo(() => Array.from({ length: 14 }, (_, i) => [Math.cos((i / 14) * Math.PI * 2) * 0.92, Math.sin(i * 2.1) * 0.08, Math.sin((i / 14) * Math.PI * 2) * 0.92]), [])
  return (
    <group>
      <mesh castShadow>
        <sphereGeometry args={[0.56, 48, 32]} />
        <GlassBlob cfg={cfg} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.2, 24, 16]} />
        <meshBasicMaterial color="#fff1d0" toneMapped={false} />
      </mesh>
      <group ref={ring} rotation={[0.35, 0, 0.2]}>
        {beads.map((p, i) => (
          <mesh key={i} position={p} material={mats.gold} scale={i % 3 === 0 ? 1.5 : 1}>
            <sphereGeometry args={[0.03, 10, 8]} />
          </mesh>
        ))}
      </group>
      {cfg.sparkles > 0 && <Sparkles count={22} scale={2.2} size={3} speed={0.4} color="#C5A46D" opacity={0.8} />}
    </group>
  )
}

/* ---- 5. creative storytelling: a stack of frames ---- */
function StoryIcon({ mats }) {
  return (
    <group rotation={[0, -0.3, 0]} scale={1.02}>
      {[0, 1, 2, 3].map((i) => (
        <group key={i} position={[i * 0.1 - 0.15, i * 0.07 - 0.1, i * 0.2 - 0.3]}>
          <RoundedBox args={[1.12, 0.64, 0.04]} radius={0.02} smoothness={3} material={i === 3 ? mats.graphite : mats.ceramic} castShadow />
          {i === 3 && (
            <>
              <mesh position={[0, 0, 0.022]}>
                <planeGeometry args={[1.02, 0.54]} />
                <meshStandardMaterial color="#e9dcc2" roughness={0.5} />
              </mesh>
              <mesh position={[0.02, 0, 0.03]} rotation={[0, 0, -Math.PI / 2]} material={mats.graphite}>
                <coneGeometry args={[0.1, 0.15, 3]} />
              </mesh>
            </>
          )}
        </group>
      ))}
    </group>
  )
}

const ICONS = [EditIcon, MotionIcon, ModelIcon, VfxIcon, StoryIcon]

function Item({ index, active, onSelect, reduced, children }) {
  const g = useRef()
  const inner = useRef()
  const st = useRef({ k: 1 })
  const [hov, setHov] = useState(false)
  useFrame((state, dt) => {
    const t = state.clock.elapsedTime
    st.current.k = damp(st.current.k, active ? 1.3 : hov ? 1.14 : 1, 5, dt)
    g.current.scale.setScalar(st.current.k)
    g.current.position.y = SLOTS[index].y + (reduced ? 0 : Math.sin(t * 0.8 + index * 1.3) * 0.1)
    inner.current.rotation.y = (reduced ? 0 : Math.sin(t * 0.45 + index) * 0.7) + (active ? 0.25 : 0)
    inner.current.rotation.x = reduced ? 0 : Math.sin(t * 0.35 + index * 2) * 0.18
  })
  return (
    <group
      ref={g}
      position={[SLOTS[index].x, SLOTS[index].y, SLOTS[index].z]}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHov(true)
      }}
      onPointerOut={() => setHov(false)}
      onClick={(e) => {
        e.stopPropagation()
        onSelect(index)
      }}
    >
      <group ref={inner}>{children}</group>
      {/* generous invisible hit-area so small objects are easy to click on touch screens */}
      <mesh visible={false}>
        <sphereGeometry args={[0.95, 8, 8]} />
      </mesh>
    </group>
  )
}

function Rig({ activeRef, scrollRef, groupRef, reduced }) {
  const camera = useThree((s) => s.camera)
  const rig = useMemo(() => ({ par: { x: 0, y: 0 }, look: new THREE.Vector3(), cx: 0, cy: 0 }), [])
  useFrame((state, dt) => {
    const aspect = state.size.width / state.size.height
    const fov = aspect < 0.9 ? 40 : 34
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    const dist = aspect < 0.9 ? 11.8 : 10.2
    const tgt = SLOTS[activeRef.current]
    rig.cx = damp(rig.cx, tgt.x * 0.3, 2.6, dt)
    rig.cy = damp(rig.cy, tgt.y * 0.3, 2.6, dt)
    stepParallax(rig.par, state.clock.elapsedTime, dt, 2.4)
    const k = reduced ? 0.25 : 1
    camera.position.set(rig.cx + rig.par.x * 0.9 * k, rig.cy - 0.25 + rig.par.y * 0.5 * k, dist)
    camera.lookAt(rig.cx * 0.6, rig.cy * 0.6 - 0.55, 0)
    if (groupRef.current) {
      const p = scrollRef.current.p
      groupRef.current.rotation.y = reduced ? 0 : (p - 0.5) * 0.7
      groupRef.current.rotation.z = reduced ? 0 : (p - 0.5) * 0.12
    }
  })
  return null
}

export default function AboutScene({ tier, reduced, active, onSelect, scrollRef, onReady }) {
  const cfg = tierConfig[tier]
  const mats = useMaterials()
  const activeRef = useRef(active)
  const groupRef = useRef()
  activeRef.current = active
  const sceneCfg = useMemo(() => ({ ...cfg, shadows: false }), [cfg])

  return (
    <>
      <StudioLights tier={tier} cfg={sceneCfg} bg="#ecece8" />
      <Rig activeRef={activeRef} scrollRef={scrollRef} groupRef={groupRef} reduced={reduced} />
      <group ref={groupRef}>
        {ICONS.map((Icon, i) => (
          <Item key={i} index={i} active={active === i} onSelect={onSelect} reduced={reduced}>
            <Icon mats={mats} cfg={cfg} />
          </Item>
        ))}
      </group>
      {cfg.sparkles > 0 && !reduced && <Sparkles count={36} size={2} scale={[9, 6, 4]} speed={0.2} opacity={0.35} color="#C5A46D" />}
      <ReadySignal onReady={onReady} />
    </>
  )
}
