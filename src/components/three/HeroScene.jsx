import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'
import { DepthOfField, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { projects } from '../../data/projects'
import { tierConfig } from '../../lib/device'
import { useMaterials } from '../../lib/materials'
import { stepParallax } from '../../lib/pointer'
import { ReadySignal } from './LazyCanvas'
import { ProjectScreen } from './ScreenFrame'
import { CinemaCamera, GlassBlob, OptionalStudioModel, StudioFloor, StudioLights, Timeline3D, Workstation } from './Studio'

const { damp, smoothstep } = THREE.MathUtils

/* Camera travels from the cinema camera's eye-line, across the floor, and settles on the hero frame. */
const PATH_POS = [
  [-3.4, 1.2, 3.2],
  [-1.6, 1.55, 5.8],
  [0.6, 2.0, 9.8],
  [0.9, 2.7, 15.4],
]
const PATH_LOOK = [
  [0.6, 1.55, -1.2],
  [0.9, 1.75, -1.2],
  [0.2, 1.85, -1.0],
  [-1.8, 2.3, -1.0],
]
const toCurve = (pts) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)), false, 'catmullrom', 0.5)

function CameraRig({ introRef, scrollRef, focusRef, reduced }) {
  const camera = useThree((s) => s.camera)
  const rig = useMemo(
    () => ({
      pos: toCurve(PATH_POS),
      look: toCurve(PATH_LOOK),
      p: new THREE.Vector3(),
      l: new THREE.Vector3(),
      par: { x: 0, y: 0 },
      scroll: 0,
    }),
    [],
  )

  useFrame((state, dt) => {
    const t = THREE.MathUtils.clamp(introRef.current.t, 0, 1)
    rig.pos.getPoint(t, rig.p)
    rig.look.getPoint(t, rig.l)

    const aspect = state.size.width / state.size.height
    const fov = aspect < 1 ? THREE.MathUtils.clamp(34 + (1 - aspect) * 38, 34, 62) : 34
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
    rig.p.z += (aspect < 1 ? (1 - aspect) * 9 : 0) * t

    rig.scroll = damp(rig.scroll, scrollRef.current.p, 4, dt)
    const s = rig.scroll
    rig.p.z -= s * 9.5
    rig.p.y += s * 1.2
    rig.p.x += s * 0.9
    rig.l.y += s * 0.9
    rig.l.z -= s * 6

    const k = reduced ? 0.3 : smoothstep(t, 0.72, 1)
    stepParallax(rig.par, state.clock.elapsedTime, dt, 2.6)
    camera.position.set(rig.p.x + rig.par.x * 0.75 * k, rig.p.y + rig.par.y * 0.35 * k, rig.p.z)
    camera.lookAt(rig.l.x + rig.par.x * 0.3 * k, rig.l.y + rig.par.y * 0.14 * k, rig.l.z)

    focusRef.current = camera.position.distanceTo(rig.l)
  })
  return null
}

function Spin({ speed = [0, 0.2, 0], children, ...props }) {
  const ref = useRef()
  useFrame((_, dt) => {
    if (!ref.current) return
    ref.current.rotation.x += speed[0] * dt
    ref.current.rotation.y += speed[1] * dt
    ref.current.rotation.z += speed[2] * dt
  })
  return (
    <group ref={ref} {...props}>
      {children}
    </group>
  )
}

const SCREENS = [
  { i: 0, pos: [-2.9, 4.7, -3.6], rot: [0, 0.38, 0], w: 3.1, speed: 1.1 },
  { i: 1, pos: [1.1, 5.9, -5.8], rot: [0, 0.04, 0], w: 3.9, speed: 0.9 },
  { i: 2, pos: [4.6, 5.1, -3.2], rot: [0, -0.42, 0], w: 2.7, speed: 1.3 },
  { i: 3, pos: [-7.0, 3.7, -6.6], rot: [0, 0.5, 0], w: 3.4, speed: 1.0 },
  { i: 4, pos: [6.8, 3.9, -7.2], rot: [0, -0.5, 0], w: 3.2, speed: 0.8 },
]

function Abstracts({ mats, cfg, reduced }) {
  const decor = cfg.decor
  return (
    <>
      <Float speed={reduced ? 0 : 1.2} floatIntensity={0.8} rotationIntensity={0.2}>
        <Spin speed={[0, 0.35, 0.05]} position={[7.2, 2.0, -4.6]}>
          <mesh material={mats.gold} castShadow>
            <torusGeometry args={[1.25, 0.045, 24, 128]} />
          </mesh>
          <mesh material={mats.gold} rotation={[Math.PI / 2.4, 0, 0]} scale={0.72}>
            <torusGeometry args={[1.25, 0.03, 20, 96]} />
          </mesh>
        </Spin>
      </Float>

      <Float speed={reduced ? 0 : 1.6} floatIntensity={1} rotationIntensity={0.4}>
        <Spin speed={[0.12, 0.2, 0]} position={[-7.4, 3.0, -2.0]}>
          <mesh castShadow>
            <torusKnotGeometry args={[0.5, 0.16, cfg.transmission ? 220 : 140, 24]} />
            <GlassBlob cfg={cfg} />
          </mesh>
        </Spin>
      </Float>

      <Float speed={reduced ? 0 : 1.4} floatIntensity={1.4}>
        <mesh position={[4.6, 1.5, 5.2]} castShadow>
          <sphereGeometry args={[0.32, 48, 32]} />
          <meshStandardMaterial color="#e8e8e4" metalness={1} roughness={0.06} envMapIntensity={1.6} />
        </mesh>
      </Float>

      <Float speed={reduced ? 0 : 1.1} floatIntensity={1.2} rotationIntensity={0.6}>
        <Spin speed={[0.2, 0.3, 0.1]} position={[2.0, 3.2, 4.4]}>
          <mesh castShadow>
            <icosahedronGeometry args={[0.38, 0]} />
            <GlassBlob cfg={cfg} />
          </mesh>
          <mesh scale={1.001}>
            <icosahedronGeometry args={[0.38, 0]} />
            <meshBasicMaterial color="#C5A46D" wireframe toneMapped={false} />
          </mesh>
        </Spin>
      </Float>

      {decor > 0.5 && (
        <Float speed={reduced ? 0 : 1.8} floatIntensity={1.2}>
          <Spin speed={[0, 0.6, 0]} position={[-7.6, 1.0, 1.0]}>
            <mesh material={mats.gold} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.55, 0.025, 16, 80]} />
            </mesh>
          </Spin>
        </Float>
      )}
    </>
  )
}

function FloatingScreens({ mats, featured, reduced, decor }) {
  return SCREENS.slice(0, decor < 0.5 ? 4 : SCREENS.length).map((s) => {
    const project = featured[s.i % featured.length]
    return (
      <Float key={s.i} speed={reduced ? 0 : s.speed} floatIntensity={0.55} rotationIntensity={0.12} floatingRange={[-0.12, 0.12]} position={s.pos}>
        <ProjectScreen project={project} mats={mats} width={s.w} rotation={s.rot} />
      </Float>
    )
  })
}

function DofRig({ dofRef, focusRef }) {
  useFrame(() => {
    const m = dofRef.current?.circleOfConfusionMaterial
    if (m && focusRef.current) m.worldFocusDistance = focusRef.current
  })
  return null
}

export default function HeroScene({ introRef, scrollRef, tier, reduced, onReady }) {
  const cfg = tierConfig[tier]
  const mats = useMaterials()
  const featured = useMemo(() => projects.filter((p) => p.featured), [])
  const focusRef = useRef(11)
  const dofRef = useRef()

  useEffect(() => {
    // the intro starts from a clean state every time the scene mounts
    introRef.current.t = introRef.current.t || 0
  }, [introRef])

  return (
    <>
      <StudioLights tier={tier} cfg={cfg} />
      <StudioFloor cfg={cfg} />
      <CameraRig introRef={introRef} scrollRef={scrollRef} focusRef={focusRef} reduced={reduced} />

      <Workstation mats={mats} featured={featured} position={[2.6, 0, -1.3]} rotation={[0, -0.33, 0]} />
      <CinemaCamera mats={mats} position={[-5.6, 0, -3.6]} rotation={[0, 0.75, 0]} scale={1.2} />
      <Timeline3D position={[-0.5, 4.8, -12.5]} width={17} />
      <FloatingScreens mats={mats} featured={featured} reduced={reduced} decor={cfg.decor} />
      <Abstracts mats={mats} cfg={cfg} reduced={reduced} />
      <OptionalStudioModel position={[-2.2, 0, 2.2]} />

      {cfg.sparkles > 0 && !reduced && <Sparkles count={cfg.sparkles} size={2.4} scale={[18, 8, 14]} position={[0, 3.2, -1]} speed={0.25} opacity={0.5} color="#C5A46D" noise={0.4} />}

      {cfg.dof && !reduced ? (
        <EffectComposer multisampling={cfg.msaa} disableNormalPass>
          <DepthOfField ref={dofRef} worldFocusDistance={11} worldFocusRange={8} bokehScale={2.6} height={540} />
          <Vignette offset={0.28} darkness={0.3} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      ) : null}
      {cfg.dof && !reduced ? <DofRig dofRef={dofRef} focusRef={focusRef} /> : null}

      <ReadySignal onReady={onReady} frames={6} />
    </>
  )
}
