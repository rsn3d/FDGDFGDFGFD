import { useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { Sparkles, Text } from '@react-three/drei'
import { categoryOf, projects } from '../../data/projects'
import { setCursorLabel } from '../../lib/cursor'
import { tierConfig } from '../../lib/device'
import { FONT_BOLD } from '../../lib/fonts'
import { galleryLayout } from '../../lib/gallery'
import { useMaterials } from '../../lib/materials'
import { pointer, stepParallax } from '../../lib/pointer'
import { useProjectTexture, useVideoPreview } from '../../lib/textures'
import { ReadySignal } from './LazyCanvas'
import { ScreenFrame } from './ScreenFrame'
import { StudioFloor, StudioLights } from './Studio'

const { damp, clamp, smoothstep } = THREE.MathUtils

function GalleryCamera({ layout, progressRef, hoverRef, reduced }) {
  const camera = useThree((s) => s.camera)
  const rig = useMemo(() => ({ f: 0, hx: 0, hy: 0, par: { x: 0, y: 0 } }), [])
  useFrame((state, dt) => {
    const n = layout.length
    const aspect = state.size.width / state.size.height
    const narrow = aspect < 1
    const fov = narrow ? 52 : 34
    if (Math.abs(camera.fov - fov) > 0.01) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }

    rig.f = damp(rig.f, progressRef.current.p * (n - 1), 3.4, dt)
    const i0 = clamp(Math.floor(rig.f), 0, n - 1)
    const i1 = Math.min(i0 + 1, n - 1)
    const t = smoothstep(rig.f - i0, 0, 1)
    const a = layout[i0]
    const b = layout[i1]
    const L = (k) => a[k] + (b[k] - a[k]) * t

    // distance so the screen always fits the frame (portrait phones need to sit further back)
    const w = L('w')
    const dist = clamp((w * 1.5) / (2 * Math.tan(THREE.MathUtils.degToRad(fov) / 2) * aspect), 8.2, 15)

    // hovering a different screen nudges the camera toward it
    const h = hoverRef.current.i
    const hoverLayout = h >= 0 ? layout[h] : null
    rig.hx = damp(rig.hx, hoverLayout && !narrow ? (hoverLayout.x - L('x')) * 0.16 : 0, 3, dt)
    rig.hy = damp(rig.hy, hoverLayout && !narrow ? (hoverLayout.y - L('y')) * 0.1 : 0, 3, dt)

    stepParallax(rig.par, state.clock.elapsedTime, dt, 2.6)
    const k = reduced ? 0.25 : 1
    const camX = narrow ? L('x') : L('x') * 0.62
    const lookX = narrow ? L('x') : L('x') * 0.88 - 0.9
    camera.position.set(camX + rig.hx + rig.par.x * 0.7 * k, L('y') + 0.25 + rig.hy + rig.par.y * 0.35 * k, L('z') + dist)
    camera.lookAt(lookX + rig.hx * 0.6 + rig.par.x * 0.25 * k, L('y') - (narrow ? 0.85 : 0.35) + rig.par.y * 0.12 * k, L('z'))
  })
  return null
}

/** One soft key light that glides to whichever screen is hovered / in focus. */
function FocusLight({ layout, progressRef, hoverRef, intensity }) {
  const ref = useRef()
  useFrame((_, dt) => {
    const light = ref.current
    if (!light) return
    const idx = hoverRef.current.i >= 0 ? hoverRef.current.i : Math.round(progressRef.current.p * (layout.length - 1))
    const s = layout[idx]
    light.position.x = damp(light.position.x, s.x, 4, dt)
    light.position.y = damp(light.position.y, s.y + 0.8, 4, dt)
    light.position.z = damp(light.position.z, s.z + 3.6, 4, dt)
    light.intensity = damp(light.intensity, hoverRef.current.i >= 0 ? intensity * 1.7 : intensity, 4, dt)
  })
  return <pointLight ref={ref} color="#fff1d6" distance={15} decay={1.6} intensity={intensity} position={[0, 3, 3]} />
}

function GalleryScreen({ project, index, base, mats, hoverRef, progressRef, total, texWidth, onHover, onOpen, reduced }) {
  const group = useRef()
  const halo = useRef()
  const screen = useRef()
  const st = useRef({ h: 0, a: 0 })
  const [hovered, setHovered] = useState(false)
  const { texture } = useProjectTexture(project, { width: texWidth })
  const preview = useVideoPreview(project, hovered, { delay: 280 })
  // only the screens around the camera are interactive — distant ones seen through gaps must not steal hover / clicks
  const reachable = () => Math.abs(progressRef.current.p * (total - 1) - index) < 1.6

  useFrame((state, dt) => {
    const g = group.current
    if (!g) return
    const isHover = hoverRef.current.i === index
    const isActive = Math.round(progressRef.current.p * (total - 1)) === index
    st.current.h = damp(st.current.h, isHover ? 1 : 0, 7, dt)
    st.current.a = damp(st.current.a, isActive ? 1 : 0, 4, dt)
    const { h, a } = st.current
    const t = state.clock.elapsedTime
    g.position.set(base.x, base.y + (reduced ? 0 : Math.sin(t * 0.6 + index * 1.7) * 0.07), base.z + h * 0.85 + a * 0.3)
    g.rotation.set(0, base.ry + h * pointer.x * 0.06, base.rz + h * pointer.y * 0.02)
    g.scale.setScalar(1 + h * 0.035 + a * 0.012)
    if (halo.current) halo.current.opacity = h * 0.6 + a * 0.2
    if (screen.current) screen.current.color.setScalar(0.74 + 0.26 * Math.max(h, a))
  })

  return (
    <group
      ref={group}
      position={[base.x, base.y, base.z]}
      onPointerOver={(e) => {
        if (!reachable()) return
        e.stopPropagation()
        setHovered(true)
        onHover(index)
        setCursorLabel('PLAY')
      }}
      onPointerOut={() => {
        setHovered(false)
        onHover(-1)
        setCursorLabel(null)
      }}
      onClick={(e) => {
        if (!reachable()) return
        e.stopPropagation()
        onOpen(project)
      }}
    >
      <ScreenFrame width={base.w} texture={preview || texture} mats={mats} haloRef={halo} screenRef={screen} bezel={0.09} depth={0.12} radius={0.05} />
      <Text
        font={FONT_BOLD}
        fontSize={base.h * 0.9}
        position={[base.w * (base.x > 0 ? -0.34 : 0.34), -0.2, -1.6]}
        color="#e2e1dc"
        anchorX="center"
        anchorY="middle"
        letterSpacing={-0.04}
        raycast={() => null}
        fillOpacity={0.9}
      >
        {categoryOf(project).index}
      </Text>
    </group>
  )
}

export default function GalleryScene({ tier, reduced, progressRef, hoverRef, onHover, onOpen, onReady }) {
  const cfg = tierConfig[tier]
  const mats = useMaterials()
  const layout = useMemo(() => galleryLayout(projects.length), [])
  const texWidth = tier === 'low' ? 640 : tier === 'medium' ? 896 : 1280
  const last = layout[layout.length - 1]

  return (
    <>
      <StudioLights tier={tier} cfg={cfg} />
      <StudioFloor cfg={cfg} color="#d9d9d4" />
      <GalleryCamera layout={layout} progressRef={progressRef} hoverRef={hoverRef} reduced={reduced} />
      <FocusLight layout={layout} progressRef={progressRef} hoverRef={hoverRef} intensity={tier === 'low' ? 14 : 24} />

      {projects.map((p, i) => (
        <GalleryScreen
          key={p.id}
          project={p}
          index={i}
          base={layout[i]}
          mats={mats}
          hoverRef={hoverRef}
          progressRef={progressRef}
          total={projects.length}
          texWidth={texWidth}
          onHover={onHover}
          onOpen={onOpen}
          reduced={reduced}
        />
      ))}

      {cfg.sparkles > 0 && !reduced && <Sparkles count={cfg.sparkles} size={2.2} scale={[16, 7, Math.abs(last.z) + 20]} position={[0, 3.2, last.z / 2]} speed={0.2} opacity={0.4} color="#C5A46D" />}
      <ReadySignal onReady={onReady} />
    </>
  )
}
