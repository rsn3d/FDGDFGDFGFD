import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Environment, Lightformer, MeshReflectorMaterial, MeshTransmissionMaterial, RoundedBox, useGLTF } from '@react-three/drei'
import { asset, checkAsset } from '../../lib/assets'
import { makeKeyboardTexture, makeNLETexture } from '../../lib/textures'
import { ProjectScreen } from './ScreenFrame'

/* ---------- tiny primitives ---------- */
function Box({ size, position, rotation, material, radius = 0, cast = true }) {
  if (radius > 0) {
    return <RoundedBox args={size} radius={radius} smoothness={3} position={position} rotation={rotation} material={material} castShadow={cast} receiveShadow />
  }
  return (
    <mesh position={position} rotation={rotation} material={material} castShadow={cast} receiveShadow>
      <boxGeometry args={size} />
    </mesh>
  )
}
function Cyl({ r = 0.05, rTop, h = 0.1, position, rotation, material, seg = 28, cast = true }) {
  return (
    <mesh position={position} rotation={rotation} material={material} castShadow={cast} receiveShadow>
      <cylinderGeometry args={[rTop ?? r, r, h, seg]} />
    </mesh>
  )
}

function mulberry32(a) {
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/* ---------- lights & environment ---------- */
export function StudioLights({ tier, cfg, bg = '#F4F4F1' }) {
  return (
    <>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 17, 48]} />
      <hemisphereLight args={['#ffffff', '#d6d6d0', 0.9]} />
      <directionalLight
        position={[-7, 11, 8]}
        intensity={2.4}
        color="#fff6ea"
        castShadow={cfg.shadows}
        shadow-mapSize={[cfg.shadowMap, cfg.shadowMap]}
        shadow-camera-left={-11}
        shadow-camera-right={11}
        shadow-camera-top={11}
        shadow-camera-bottom={-11}
        shadow-camera-near={1}
        shadow-camera-far={45}
        shadow-bias={-0.0003}
        shadow-normalBias={0.03}
      />
      <spotLight position={[9, 7, -9]} angle={0.7} penumbra={1} intensity={tier === 'low' ? 60 : 110} color="#ffd9a3" />
      <Environment resolution={256} frames={1}>
        <mesh scale={60}>
          <sphereGeometry args={[1, 32, 16]} />
          <meshBasicMaterial color="#e6e6e1" side={THREE.BackSide} />
        </mesh>
        <Lightformer form="rect" intensity={3.4} position={[0, 9, 2]} rotation-x={Math.PI / 2} scale={[18, 10, 1]} />
        <Lightformer form="rect" intensity={2.2} position={[-10, 3, 2]} rotation-y={Math.PI / 2} scale={[10, 5, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[10, 2, -3]} rotation-y={-Math.PI / 2} scale={[9, 4, 1]} color="#ffe3b8" />
        <Lightformer form="ring" intensity={1.4} position={[0, 3, -13]} scale={7} />
        <Lightformer form="rect" intensity={1.1} position={[0, 1.5, 11]} rotation-y={Math.PI} scale={[16, 3, 1]} />
      </Environment>
    </>
  )
}

export function StudioFloor({ cfg, color = '#dcdcd7', size = 90, receive = true }) {
  return (
    <mesh rotation-x={-Math.PI / 2} receiveShadow={receive}>
      <planeGeometry args={[size, size]} />
      {cfg.reflector ? (
        <MeshReflectorMaterial
          color={color}
          blur={[380, 90]}
          resolution={cfg.reflectorRes}
          mixBlur={1}
          mixStrength={0.55}
          mixContrast={1}
          depthScale={0.8}
          minDepthThreshold={0.6}
          maxDepthThreshold={1.3}
          roughness={0.9}
          metalness={0.1}
          mirror={0}
        />
      ) : (
        <meshStandardMaterial color={color} roughness={0.42} metalness={0.05} envMapIntensity={0.7} />
      )}
    </mesh>
  )
}

/* ---------- edit-suite workstation ---------- */
export function Workstation({ mats, featured, ...props }) {
  const nle = useMemo(makeNLETexture, [])
  const keys = useMemo(makeKeyboardTexture, [])
  const head = useRef()
  useEffect(() => () => { nle.dispose(); keys.dispose() }, [nle, keys])
  useFrame(({ clock }) => {
    if (head.current) head.current.position.x = THREE.MathUtils.lerp(-0.82, 0.72, (clock.elapsedTime * 0.05) % 1)
  })

  const dial = [-0.36, -0.2, -0.04, 0.12, 0.28, 0.44]
  return (
    <group {...props}>
      {/* desk */}
      <Box size={[3.7, 0.07, 1.5]} position={[0, 0.95, 0]} material={mats.oak} radius={0.02} />
      <Box size={[3.7, 0.012, 1.5]} position={[0, 0.918, 0]} material={mats.aluminum} cast={false} />
      {[[-1.76, -0.62], [1.76, -0.62], [-1.76, 0.62], [1.76, 0.62]].map(([x, z], i) => (
        <Box key={i} size={[0.06, 0.92, 0.06]} position={[x, 0.46, z]} material={mats.aluminum} />
      ))}
      <Box size={[3.5, 0.05, 0.05]} position={[0, 0.3, -0.62]} material={mats.aluminum} />

      {/* ultrawide */}
      <group position={[0, 0, -0.42]}>
        <Box size={[0.8, 0.02, 0.34]} position={[0, 0.995, 0]} material={mats.graphite} radius={0.008} />
        <Box size={[0.09, 0.4, 0.05]} position={[0, 1.2, -0.02]} material={mats.graphite} />
        <Box size={[2.78, 1.12, 0.06]} position={[0, 1.78, 0]} material={mats.black} radius={0.025} />
        <mesh position={[0, 1.78, 0.032]}>
          <planeGeometry args={[2.7, 1.04]} />
          <meshBasicMaterial map={nle} toneMapped={false} />
        </mesh>
        <mesh ref={head} position={[0, 1.78 - 0.17, 0.036]}>
          <boxGeometry args={[0.012, 0.36, 0.004]} />
          <meshBasicMaterial color="#C5A46D" toneMapped={false} />
        </mesh>
        <mesh position={[0, 1.78, 0.036]}>
          <planeGeometry args={[2.7, 1.04]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.05} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>

      {/* reference monitors with portfolio previews */}
      {featured[0] && <ProjectScreen project={featured[0]} mats={mats} width={1.05} bezel={0.035} depth={0.05} radius={0.02} position={[-2.08, 1.62, -0.05]} rotation={[0, 0.5, 0]} texWidth={640} />}
      {featured[1] && <ProjectScreen project={featured[1]} mats={mats} width={1.05} bezel={0.035} depth={0.05} radius={0.02} position={[2.08, 1.62, -0.05]} rotation={[0, -0.5, 0]} texWidth={640} />}
      <Box size={[0.05, 0.5, 0.04]} position={[-2.08, 1.2, -0.08]} rotation={[0, 0.5, 0]} material={mats.graphite} />
      <Box size={[0.05, 0.5, 0.04]} position={[2.08, 1.2, -0.08]} rotation={[0, -0.5, 0]} material={mats.graphite} />

      {/* keyboard + mouse */}
      <group position={[-1.0, 0.99, 0.42]} rotation={[0, 0.06, 0]}>
        <Box size={[0.86, 0.026, 0.29]} position={[0, 0.013, 0]} material={mats.ceramic} radius={0.01} />
        <mesh position={[0, 0.0275, 0]} rotation-x={-Math.PI / 2}>
          <planeGeometry args={[0.82, 0.25]} />
          <meshBasicMaterial map={keys} />
        </mesh>
      </group>
      <Box size={[0.32, 0.004, 0.27]} position={[1.34, 0.987, 0.44]} material={mats.rubber} radius={0.004} cast={false} />
      <Box size={[0.06, 0.03, 0.105]} position={[1.34, 1.005, 0.44]} material={mats.ceramic} radius={0.02} />

      {/* colour-grading panel */}
      <group position={[0.1, 0.985, 0.36]} rotation={[-0.06, 0, 0]}>
        <Box size={[1.2, 0.05, 0.44]} position={[0, 0.025, 0]} material={mats.graphite} radius={0.015} />
        {[-0.36, 0, 0.36].map((x, i) => (
          <group key={i} position={[x, 0.055, 0.06]}>
            <mesh rotation-x={-Math.PI / 2} material={mats.aluminum} castShadow>
              <torusGeometry args={[0.078, 0.011, 12, 32]} />
            </mesh>
            <mesh position={[0, 0.012, 0]} material={i === 1 ? mats.gold : mats.ceramic} castShadow>
              <sphereGeometry args={[0.056, 24, 16]} />
            </mesh>
          </group>
        ))}
        {dial.map((x, i) => (
          <Cyl key={i} r={0.019} h={0.03} position={[x, 0.065, -0.15]} material={i % 3 === 0 ? mats.gold : mats.ceramic} seg={18} />
        ))}
        {[-0.5, -0.44, -0.38, 0.38, 0.44, 0.5].map((x, i) => (
          <Box key={i} size={[0.04, 0.02, 0.03]} position={[x, 0.06, 0.17]} material={mats.rubber} radius={0.004} cast={false} />
        ))}
      </group>

      {/* speakers */}
      {[-1.6, 1.6].map((x, i) => (
        <group key={i} position={[x, 0.985, -0.38]} rotation={[0, i === 0 ? 0.32 : -0.32, 0]}>
          <Box size={[0.27, 0.44, 0.27]} position={[0, 0.22, 0]} material={mats.ceramic} radius={0.02} />
          <Cyl r={0.085} h={0.02} position={[0, 0.15, 0.136]} rotation={[Math.PI / 2, 0, 0]} material={mats.rubber} />
          <Cyl r={0.032} h={0.02} position={[0, 0.34, 0.136]} rotation={[Math.PI / 2, 0, 0]} material={mats.graphite} />
        </group>
      ))}

      {/* mug + lamp */}
      <Cyl r={0.045} h={0.095} position={[1.6, 1.0, 0.36]} material={mats.ceramic} />
      <mesh position={[1.6, 1.046, 0.36]} rotation-x={-Math.PI / 2}>
        <circleGeometry args={[0.038, 20]} />
        <meshStandardMaterial color="#2a1a10" roughness={0.3} />
      </mesh>
      <group position={[-1.62, 0.985, 0.38]}>
        <Cyl r={0.09} h={0.02} position={[0, 0.01, 0]} material={mats.graphite} />
        <Box size={[0.015, 0.4, 0.015]} position={[0.04, 0.2, 0]} rotation={[0, 0, -0.18]} material={mats.aluminum} />
        <Box size={[0.015, 0.36, 0.015]} position={[0.02, 0.5, 0]} rotation={[0, 0, 0.9]} material={mats.aluminum} />
        <mesh position={[-0.14, 0.62, 0]} rotation={[0, 0, 0.35]} material={mats.graphite} castShadow>
          <coneGeometry args={[0.07, 0.11, 24, 1, true]} />
        </mesh>
        <mesh position={[-0.145, 0.595, 0]} material={mats.glow}>
          <sphereGeometry args={[0.022, 12, 12]} />
        </mesh>
      </group>

      {/* chair */}
      <group position={[0.15, 0, 1.45]} rotation={[0, 0.5, 0]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <group key={i} rotation={[0, (i * Math.PI * 2) / 5, 0]}>
            <Box size={[0.32, 0.025, 0.05]} position={[0.16, 0.09, 0]} material={mats.graphite} />
            <mesh position={[0.31, 0.04, 0]} material={mats.rubber}>
              <sphereGeometry args={[0.035, 10, 8]} />
            </mesh>
          </group>
        ))}
        <Cyl r={0.03} h={0.4} position={[0, 0.3, 0]} material={mats.aluminum} />
        <Box size={[0.62, 0.09, 0.6]} position={[0, 0.52, 0]} material={mats.graphite} radius={0.04} />
        <Box size={[0.58, 0.7, 0.07]} position={[0, 0.92, 0.3]} rotation={[-0.12, 0, 0]} material={mats.graphite} radius={0.035} />
      </group>
    </group>
  )
}

/* ---------- cinema camera on a tripod ---------- */
export function CinemaCamera({ mats, ...props }) {
  return (
    <group {...props}>
      {/* tripod */}
      {[0, 1, 2].map((i) => (
        <group key={i} rotation={[0, (i * Math.PI * 2) / 3, 0]}>
          <Cyl r={0.022} h={1.5} position={[0, 0.7, 0.3]} rotation={[0.38, 0, 0]} material={mats.graphite} seg={14} />
          <Cyl r={0.016} h={0.7} position={[0, 0.3, 0.53]} rotation={[0.38, 0, 0]} material={mats.aluminum} seg={14} />
        </group>
      ))}
      <Cyl r={0.14} h={0.08} position={[0, 1.32, 0]} material={mats.graphite} />
      <Cyl r={0.09} h={0.12} position={[0, 1.42, 0]} material={mats.aluminum} />
      <Cyl r={0.012} h={0.6} position={[0.2, 1.22, 0.3]} rotation={[1.1, 0, -0.5]} material={mats.rubber} seg={10} />

      {/* body */}
      <group position={[0, 1.7, 0]}>
        <Box size={[0.36, 0.3, 0.62]} position={[0, 0, 0]} material={mats.graphite} radius={0.03} />
        <Box size={[0.4, 0.04, 0.4]} position={[0, -0.17, 0.02]} material={mats.aluminum} radius={0.01} />
        <Box size={[0.04, 0.12, 0.04]} position={[-0.1, 0.2, -0.15]} material={mats.aluminum} />
        <Box size={[0.04, 0.12, 0.04]} position={[-0.1, 0.2, 0.15]} material={mats.aluminum} />
        <Box size={[0.05, 0.04, 0.4]} position={[-0.1, 0.27, 0]} material={mats.rubber} radius={0.015} />
        {/* side monitor */}
        <Box size={[0.03, 0.2, 0.3]} position={[0.2, 0.08, -0.05]} material={mats.black} radius={0.01} />
        <Box size={[0.012, 0.17, 0.26]} position={[0.218, 0.08, -0.05]} material={mats.lensGlass} cast={false} />
        {/* lens */}
        <Cyl r={0.1} h={0.28} position={[0, 0, 0.45]} rotation={[Math.PI / 2, 0, 0]} material={mats.graphite} seg={40} />
        <Cyl r={0.108} h={0.07} position={[0, 0, 0.5]} rotation={[Math.PI / 2, 0, 0]} material={mats.rubber} seg={40} />
        <Cyl r={0.108} h={0.05} position={[0, 0, 0.61]} rotation={[Math.PI / 2, 0, 0]} material={mats.rubber} seg={40} />
        <mesh position={[0, 0, 0.7]} rotation={[Math.PI / 2, 0, 0]} material={mats.gold}>
          <torusGeometry args={[0.092, 0.006, 12, 40]} />
        </mesh>
        <mesh position={[0, 0, 0.665]} rotation={[0, 0, 0]} material={mats.lensGlass}>
          <circleGeometry args={[0.09, 40]} />
        </mesh>
        {/* matte box */}
        <Box size={[0.34, 0.012, 0.26]} position={[0, 0.16, 0.78]} material={mats.black} cast />
        <Box size={[0.34, 0.012, 0.26]} position={[0, -0.16, 0.78]} material={mats.black} />
        <Box size={[0.012, 0.32, 0.26]} position={[-0.17, 0, 0.78]} material={mats.black} />
        <Box size={[0.012, 0.32, 0.26]} position={[0.17, 0, 0.78]} material={mats.black} />
        {/* rods */}
        <Cyl r={0.008} h={0.62} position={[-0.07, -0.2, 0.36]} rotation={[Math.PI / 2, 0, 0]} material={mats.aluminum} seg={10} />
        <Cyl r={0.008} h={0.62} position={[0.07, -0.2, 0.36]} rotation={[Math.PI / 2, 0, 0]} material={mats.aluminum} seg={10} />
        {/* tally */}
        <mesh position={[0, 0.157, -0.31]} material={mats.tally}>
          <sphereGeometry args={[0.014, 10, 10]} />
        </mesh>
      </group>
    </group>
  )
}

/* ---------- 3D editing timeline ---------- */
export function Timeline3D({ tracks = 5, width = 16, ...props }) {
  const clipsRef = useRef()
  const ticksRef = useRef()
  const head = useRef()
  const clips = useMemo(() => {
    const rng = mulberry32(11)
    const out = []
    for (let t = 0; t < tracks; t++) {
      let x = -width / 2 + rng() * 1.5
      while (x < width / 2 - 1) {
        const w = 0.8 + rng() * 2.6
        out.push({ x: x + w / 2, y: t * 0.38, w, gold: rng() > 0.9, dark: t % 2 === 0 && rng() > 0.55 })
        x += w + 0.1 + rng() * 0.25
      }
    }
    return out
  }, [tracks, width])

  useLayoutEffect(() => {
    const o = new THREE.Object3D()
    const c = new THREE.Color()
    clips.forEach((cl, i) => {
      o.position.set(cl.x, cl.y, 0)
      o.scale.set(cl.w, 0.28, 0.16)
      o.updateMatrix()
      clipsRef.current.setMatrixAt(i, o.matrix)
      clipsRef.current.setColorAt(i, c.set(cl.gold ? '#C5A46D' : cl.dark ? '#2c2c2e' : '#cdcdc8'))
    })
    clipsRef.current.instanceMatrix.needsUpdate = true
    clipsRef.current.instanceColor.needsUpdate = true
    const n = 72
    for (let i = 0; i < n; i++) {
      o.position.set(-width / 2 + (i / (n - 1)) * width, tracks * 0.38 + 0.12, 0)
      o.scale.set(0.012, i % 6 === 0 ? 0.22 : 0.1, 0.02)
      o.updateMatrix()
      ticksRef.current.setMatrixAt(i, o.matrix)
    }
    ticksRef.current.instanceMatrix.needsUpdate = true
  }, [clips, tracks, width])

  useFrame(({ clock }) => {
    if (head.current) head.current.position.x = THREE.MathUtils.lerp(-width / 2, width / 2, (clock.elapsedTime * 0.06) % 1)
  })

  return (
    <group {...props}>
      <instancedMesh ref={clipsRef} args={[undefined, undefined, clips.length]} castShadow>
        <boxGeometry />
        <meshStandardMaterial roughness={0.42} metalness={0.15} />
      </instancedMesh>
      <instancedMesh ref={ticksRef} args={[undefined, undefined, 72]}>
        <boxGeometry />
        <meshStandardMaterial color="#8a8a86" roughness={0.6} />
      </instancedMesh>
      <group ref={head}>
        <mesh position={[0, (tracks * 0.38) / 2 - 0.1, 0.05]}>
          <boxGeometry args={[0.035, tracks * 0.38 + 0.9, 0.05]} />
          <meshBasicMaterial color="#C5A46D" toneMapped={false} />
        </mesh>
        <mesh position={[0, tracks * 0.38 + 0.42, 0.05]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.2, 0.2, 0.06]} />
          <meshBasicMaterial color="#C5A46D" toneMapped={false} />
        </mesh>
      </group>
    </group>
  )
}

/* ---------- abstract floating objects ---------- */
export function GlassBlob({ cfg, children, ...props }) {
  return cfg.transmission ? (
    <MeshTransmissionMaterial resolution={256} samples={4} thickness={0.6} roughness={0.04} chromaticAberration={0.05} anisotropicBlur={0.1} ior={1.35} backside={false} color="#f4f4ee" {...props} />
  ) : (
    <meshPhysicalMaterial color="#f2f2ee" roughness={0.05} transparent opacity={0.42} clearcoat={1} envMapIntensity={1.8} depthWrite={false} {...props} />
  )
}

/* ---------- optional drop-in model: public/assets/models/studio.glb ---------- */
function StudioModel({ url }) {
  const { scene } = useGLTF(url)
  const prepared = useMemo(() => {
    const clone = scene.clone(true)
    const box = new THREE.Box3().setFromObject(clone)
    const size = box.getSize(new THREE.Vector3())
    const center = box.getCenter(new THREE.Vector3())
    const k = 6 / Math.max(size.x, size.y, size.z, 0.001)
    clone.position.sub(center).multiplyScalar(1)
    const wrapper = new THREE.Group()
    wrapper.add(clone)
    wrapper.scale.setScalar(k)
    wrapper.position.y = (size.y * k) / 2
    clone.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true
        o.receiveShadow = true
      }
    })
    return wrapper
  }, [scene])
  return <primitive object={prepared} />
}

export function OptionalStudioModel(props) {
  const [url, setUrl] = useState(null)
  useEffect(() => {
    let alive = true
    checkAsset('/assets/models/studio.glb').then((ok) => alive && ok && setUrl(asset('/assets/models/studio.glb')))
    return () => {
      alive = false
    }
  }, [])
  if (!url) return null
  return (
    <group {...props}>
      <Suspense fallback={null}>
        <StudioModel url={url} />
      </Suspense>
    </group>
  )
}
