import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { RoundedBox, Text } from '@react-three/drei'
import { FONT_BOLD, FONT_DISPLAY } from '../../lib/fonts'
import { useOptionalTexture } from '../../lib/textures'

/** Four-point sparkle used as the glyph for "AI workflows" (no logo needed). */
function makeSparkGeometry(r) {
  const k = r * 0.16
  const s = new THREE.Shape()
  s.moveTo(0, r)
  s.quadraticCurveTo(k, k, r, 0)
  s.quadraticCurveTo(k, -k, 0, -r)
  s.quadraticCurveTo(-k, -k, -r, 0)
  s.quadraticCurveTo(-k, k, 0, r)
  return new THREE.ExtrudeGeometry(s, { depth: r * 0.14, bevelEnabled: true, bevelSize: r * 0.03, bevelThickness: r * 0.03, bevelSegments: 2, curveSegments: 12 })
}

/**
 * Glass-ceramic tile with a monogram (or sparkle, or an optional official logo texture).
 * Shared by the skills scene and the software orbit.
 */
export default function GlyphTile({ item, size = 0.9, active = false, showLabel = true, labelColor = '#171717', accent = '#C5A46D', ...props }) {
  const logo = useOptionalTexture(item.logo)
  const spark = useMemo(() => (item.spark ? makeSparkGeometry(size * 0.3) : null), [item.spark, size])
  useEffect(() => () => spark?.dispose(), [spark])

  const body = useMemo(
    () => new THREE.MeshPhysicalMaterial({ color: '#f6f5f1', roughness: 0.16, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.2 }),
    [],
  )
  const gold = useMemo(() => new THREE.MeshStandardMaterial({ color: accent, roughness: 0.25, metalness: 1 }), [accent])
  useEffect(() => () => { body.dispose(); gold.dispose() }, [body, gold])

  const z = size * 0.095
  return (
    <group {...props}>
      <RoundedBox args={[size, size, size * 0.18]} radius={size * 0.16} smoothness={4} material={body} castShadow />
      <mesh position={[size * 0.33, size * 0.33, z]} material={gold}>
        <circleGeometry args={[size * 0.028, 16]} />
      </mesh>
      {logo ? (
        <mesh position={[0, 0.01, z + 0.002]}>
          <planeGeometry args={[size * 0.62, size * 0.62]} />
          <meshBasicMaterial map={logo} transparent toneMapped={false} />
        </mesh>
      ) : spark ? (
        <mesh geometry={spark} material={gold} position={[0, 0, z]} />
      ) : (
        <Text font={FONT_BOLD} fontSize={size * 0.44} color={active ? '#8a6d3b' : '#171717'} anchorX="center" anchorY="middle" position={[0, 0.01, z + 0.004]} letterSpacing={-0.03}>
          {item.mono}
        </Text>
      )}
      {showLabel && (
        <Text font={FONT_DISPLAY} fontSize={size * 0.125} color={labelColor} anchorX="center" anchorY="top" position={[0, -size * 0.64, 0]} letterSpacing={0.1} maxWidth={size * 2.2} textAlign="center">
          {item.name.toUpperCase()}
        </Text>
      )}
    </group>
  )
}
