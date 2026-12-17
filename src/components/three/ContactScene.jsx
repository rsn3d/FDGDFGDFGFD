import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'
import { tierConfig } from '../../lib/device'
import { useMaterials } from '../../lib/materials'
import { pointer, stepParallax } from '../../lib/pointer'
import { ReadySignal } from './LazyCanvas'
import { StudioFloor, StudioLights } from './Studio'

const { damp } = THREE.MathUtils

/** A cinema prime lens, facing the visitor: knurled focus ring, gold markings, layered glass elements. */
function Lens({ mats }) {
  const ridges = useRef()
  const rot = useRef()
  const par = useMemo(() => ({ x: 0, y: 0 }), [])
  const N = 84

  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2
      o.position.set(Math.cos(a) * 1.57, Math.sin(a) * 1.57, 0)
      o.rotation.set(0, 0, a)
      o.scale.set(0.09, 0.05, 0.62)
      o.updateMatrix()
      ridges.current.setMatrixAt(i, o.matrix)
    }
    ridges.current.instanceMatrix.needsUpdate = true
  }, [])

  useFrame((state, dt) => {
    stepParallax(par, state.clock.elapsedTime, dt, 2.2)
    if (rot.current) {
      rot.current.rotation.y = damp(rot.current.rotation.y, par.x * 0.42, 4, dt)
      rot.current.rotation.x = damp(rot.current.rotation.x, -par.y * 0.26, 4, dt)
    }
    if (ridges.current) ridges.current.rotation.z += dt * 0.08
  })

  const marks = useMemo(() => Array.from({ length: 24 }, (_, i) => (i / 24) * Math.PI * 2), [])

  return (
    <group ref={rot}>
      {/* barrel (axis = z, facing the camera) */}
      <mesh rotation-x={Math.PI / 2} material={mats.graphite} castShadow>
        <cylinderGeometry args={[1.5, 1.5, 1.9, 96]} />
      </mesh>
      <mesh position={[0, 0, 0.35]} rotation-x={Math.PI / 2} material={mats.black}>
        <cylinderGeometry args={[1.62, 1.62, 0.7, 96]} />
      </mesh>
      <instancedMesh ref={ridges} args={[undefined, undefined, N]} position={[0, 0, 0.35]} castShadow>
        <boxGeometry />
        <primitive object={mats.rubber} attach="material" />
      </instancedMesh>
      {/* front rings */}
      <mesh position={[0, 0, 0.98]} material={mats.aluminum}>
        <torusGeometry args={[1.36, 0.075, 20, 120]} />
      </mesh>
      <mesh position={[0, 0, 1.0]} material={mats.gold}>
        <torusGeometry args={[1.18, 0.028, 16, 120]} />
      </mesh>
      <mesh position={[0, 0, 0.93]} rotation-x={Math.PI / 2} material={mats.rubber}>
        <cylinderGeometry args={[1.28, 1.28, 0.1, 96]} />
      </mesh>
      {/* gold focus marks on the barrel face */}
      {marks.map((a, i) => (
        <mesh key={i} position={[Math.cos(a) * 1.44, Math.sin(a) * 1.44, 0.99]} rotation={[0, 0, a]} material={mats.gold}>
          <boxGeometry args={[i % 3 === 0 ? 0.14 : 0.07, 0.012, 0.006]} />
        </mesh>
      ))}
      {/* glass stack */}
      <mesh position={[0, 0, 0.95]} rotation-x={Math.PI / 2} material={mats.lensGlass}>
        <cylinderGeometry args={[1.12, 1.12, 0.06, 80]} />
      </mesh>
      {[0.9, 0.68, 0.46].map((r, i) => (
        <mesh key={r} position={[0, 0, 0.99 + i * 0.012]} material={i === 1 ? mats.goldSoft : mats.aluminum}>
          <ringGeometry args={[r - 0.012, r, 96]} />
        </mesh>
      ))}
      <mesh position={[0, 0, 0.975]}>
        <circleGeometry args={[0.45, 64]} />
        <meshPhysicalMaterial color="#0b1018" roughness={0.02} metalness={0.2} clearcoat={1} envMapIntensity={2.6} />
      </mesh>
      <mesh position={[-0.18, 0.2, 1.0]}>
        <circleGeometry args={[0.08, 24]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.55} toneMapped={false} depthWrite={false} />
      </mesh>
      {/* rear mount */}
      <mesh position={[0, 0, -1.0]} rotation-x={Math.PI / 2} material={mats.aluminum}>
        <cylinderGeometry args={[1.0, 1.0, 0.2, 64]} />
      </mesh>
    </group>
  )
}

function Rig({ reduced }) {
  const camera = useThree((s) => s.camera)
  useFrame((state) => {
    const aspect = state.size.width / state.size.height
    const dist = aspect < 1 ? 11.5 : 9
    camera.position.set(0, 0.9, dist)
    camera.lookAt(0, 0.1, 0)
  })
  return null
}

export default function ContactScene({ tier, reduced, onReady }) {
  const cfg = tierConfig[tier]
  const mats = useMaterials()
  const sceneCfg = useMemo(() => ({ ...cfg, shadows: false }), [cfg])
  useEffect(() => undefined, [])
  return (
    <>
      <StudioLights tier={tier} cfg={sceneCfg} bg="#ecece8" />
      <group position={[0, -2.35, 0]}>
        <StudioFloor cfg={cfg} color="#dededa" size={60} receive={false} />
      </group>
      <Rig reduced={reduced} />
      <Float speed={reduced ? 0 : 1} floatIntensity={0.6} rotationIntensity={0.05} position={[0, 0.2, 0]}>
        <Lens mats={mats} />
      </Float>
      <Float speed={reduced ? 0 : 1.5} floatIntensity={1.2} position={[-2.9, 1.9, 0.5]}>
        <mesh material={mats.gold}>
          <sphereGeometry args={[0.2, 32, 24]} />
        </mesh>
      </Float>
      <Float speed={reduced ? 0 : 1.2} floatIntensity={1} position={[2.9, -0.7, 0.8]}>
        <mesh rotation={[0.4, 0.3, 0]}>
          <torusGeometry args={[0.32, 0.03, 16, 64]} />
          <meshStandardMaterial color="#e8e8e4" metalness={1} roughness={0.1} />
        </mesh>
      </Float>
      {cfg.sparkles > 0 && !reduced && <Sparkles count={30} size={2} scale={[8, 5, 4]} speed={0.2} opacity={0.4} color="#C5A46D" />}
      <ReadySignal onReady={onReady} />
    </>
  )
}
