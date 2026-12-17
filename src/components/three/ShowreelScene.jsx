import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, MeshReflectorMaterial, RoundedBox } from '@react-three/drei'
import { setCursorLabel } from '../../lib/cursor'
import { tierConfig } from '../../lib/device'
import { useMaterials } from '../../lib/materials'
import { stepParallax } from '../../lib/pointer'
import { useProjectTexture, useVideoPreview } from '../../lib/textures'
import { ReadySignal } from './LazyCanvas'
import { ScreenFrame } from './ScreenFrame'

const { damp, clamp } = THREE.MathUtils
const W = 9.6
const H = (W * 9) / 16
const Y = 4.5

function Rig({ progressRef, reduced }) {
  const camera = useThree((s) => s.camera)
  const rig = useMemo(() => ({ par: { x: 0, y: 0 }, p: 0 }), [])
  useFrame((state, dt) => {
    const aspect = state.size.width / state.size.height
    const narrow = aspect < 1.1
    const fov = narrow ? 50 : 34
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    rig.p = damp(rig.p, clamp(progressRef.current.p * 1.5, 0, 1), 3, dt)
    const e = rig.p * rig.p * (3 - 2 * rig.p)
    const fit = (W * 1.12) / (2 * Math.tan(THREE.MathUtils.degToRad(fov) / 2) * aspect)
    const near = clamp(fit, 12.2, 26)
    const dist = near + (1 - e) * 8.5
    stepParallax(rig.par, state.clock.elapsedTime, dt, 2.4)
    const k = reduced ? 0.25 : 1
    camera.position.set(rig.par.x * 1.3 * k + (1 - e) * -2.2, 3.2 + rig.par.y * 0.55 * k + (1 - e) * 0.6, dist)
    camera.lookAt(rig.par.x * 0.3 * k, Y + (narrow ? 1.5 : 1.7), 0)
  })
  return null
}

function PlayMark({ shrinkRef }) {
  const g = useRef()
  useFrame((_, dt) => {
    if (g.current) g.current.scale.setScalar(damp(g.current.scale.x, shrinkRef.current ? 0.001 : 1, 7, dt))
  })
  return (
    <group ref={g} position={[0, 0, 0.3]}>
      <mesh>
        <torusGeometry args={[0.8, 0.028, 16, 80]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
      </mesh>
      <mesh>
        <circleGeometry args={[0.77, 48]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.1} toneMapped={false} depthWrite={false} />
      </mesh>
      <mesh position={[0.06, 0, 0.01]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.28, 0.4, 3]} />
        <meshBasicMaterial color="#C5A46D" toneMapped={false} />
      </mesh>
    </group>
  )
}

export default function ShowreelScene({ tier, reduced, progressRef, project, onOpen, onReady }) {
  const cfg = tierConfig[tier]
  const mats = useMaterials()
  const [hovered, setHovered] = useState(false)
  const { texture, real } = useProjectTexture(project, { width: tier === 'low' ? 960 : 1600 })
  const preview = useVideoPreview(project, hovered, { delay: 250 })
  const group = useRef()
  const halo = useRef()
  const hoverState = useRef(false)
  const st = useRef({ h: 0 })
  hoverState.current = !!preview || !real

  useFrame((state, dt) => {
    const g = group.current
    if (!g) return
    st.current.h = damp(st.current.h, hovered ? 1 : 0, 6, dt)
    const t = state.clock.elapsedTime
    g.position.set(0, Y + (reduced ? 0 : Math.sin(t * 0.5) * 0.09), st.current.h * 0.6)
    g.rotation.y = reduced ? 0 : Math.sin(t * 0.22) * 0.035
    if (halo.current) halo.current.opacity = 0.14 + st.current.h * 0.5
  })

  return (
    <>
      <color attach="background" args={['#0d0d0c']} />
      <fog attach="fog" args={['#0d0d0c', 28, 70]} />
      <ambientLight intensity={0.35} />
      <spotLight position={[0, 14, 14]} angle={0.5} penumbra={1} intensity={420} color="#fff1dc" />
      <Environment resolution={256} frames={1}>
        <mesh scale={50}>
          <sphereGeometry args={[1, 24, 12]} />
          <meshBasicMaterial color="#0b0b0a" side={THREE.BackSide} />
        </mesh>
        <Lightformer form="rect" intensity={3.2} position={[0, 12, 4]} rotation-x={Math.PI / 2} scale={[22, 6, 1]} />
        <Lightformer form="rect" intensity={2.4} position={[-13, 4, 2]} rotation-y={Math.PI / 2} scale={[10, 8, 1]} color="#ffe2b4" />
        <Lightformer form="rect" intensity={2.4} position={[13, 4, 2]} rotation-y={-Math.PI / 2} scale={[10, 8, 1]} color="#ffe2b4" />
      </Environment>

      {/* floor */}
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[120, 120]} />
        {cfg.reflector ? (
          <MeshReflectorMaterial color="#111110" blur={[300, 80]} resolution={cfg.reflectorRes} mixBlur={1} mixStrength={1.4} mixContrast={1.1} depthScale={0.6} minDepthThreshold={0.5} maxDepthThreshold={1.2} roughness={0.8} metalness={0.4} mirror={0} />
        ) : (
          <meshStandardMaterial color="#121211" roughness={0.35} metalness={0.5} envMapIntensity={0.8} />
        )}
      </mesh>

      {/* light bars either side — they read as warm reflections in the glossy floor */}
      {[-12.5, 12.5].map((x) => (
        <mesh key={x} position={[x, 4.2, -2.5]}>
          <boxGeometry args={[0.05, 8.4, 0.05]} />
          <meshBasicMaterial color="#e6d2a6" transparent opacity={0.55} toneMapped={false} />
        </mesh>
      ))}

      <Rig progressRef={progressRef} reduced={reduced} />

      <group
        ref={group}
        position={[0, Y, 0]}
        onPointerOver={(e) => {
          e.stopPropagation()
          setHovered(true)
          setCursorLabel('PLAY')
        }}
        onPointerOut={() => {
          setHovered(false)
          setCursorLabel(null)
        }}
        onClick={(e) => {
          e.stopPropagation()
          onOpen(project)
        }}
      >
        {/* gold rim behind the graphite bezel */}
        <RoundedBox args={[W + 0.56, H + 0.56, 0.2]} radius={0.17} smoothness={4} position={[0, 0, -0.07]} material={mats.goldSoft} />
        <ScreenFrame width={W} texture={preview || texture} mats={mats} bezel={0.22} depth={0.3} radius={0.12} haloRef={halo} />
        <PlayMark shrinkRef={hoverState} />
      </group>

      <ReadySignal onReady={onReady} />
    </>
  )
}
