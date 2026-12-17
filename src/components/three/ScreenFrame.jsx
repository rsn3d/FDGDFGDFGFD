import { forwardRef } from 'react'
import { AdditiveBlending } from 'three'
import { RoundedBox } from '@react-three/drei'
import { getSheenTexture, useProjectTexture } from '../../lib/textures'

/**
 * A physical-looking screen: satin graphite bezel, screen plane that ignores tone
 * mapping (so footage keeps its true colours) and a glass sheen on top.
 *
 * `haloRef` / `screenRef` let the parent animate the gold edge glow and dim the screen.
 */
export const ScreenFrame = forwardRef(function ScreenFrame(
  { width = 3.2, texture, mats, bezel = 0.07, depth = 0.08, radius = 0.04, haloRef, screenRef, sheen = true, children, ...props },
  ref,
) {
  const height = (width * 9) / 16
  return (
    <group ref={ref} {...props}>
      <RoundedBox args={[width + bezel * 2, height + bezel * 2, depth]} radius={radius} smoothness={4} material={mats.graphite} castShadow receiveShadow />
      {haloRef && (
        <mesh position={[0, 0, -depth / 2 - 0.004]}>
          <planeGeometry args={[width + bezel * 2 + 0.16, height + bezel * 2 + 0.16]} />
          <meshBasicMaterial ref={haloRef} color="#C5A46D" transparent opacity={0} toneMapped={false} depthWrite={false} />
        </mesh>
      )}
      {texture && (
        <mesh position={[0, 0, depth / 2 + 0.0015]}>
          <planeGeometry args={[width, height]} />
          <meshBasicMaterial ref={screenRef} map={texture} toneMapped={false} />
        </mesh>
      )}
      {sheen && (
        <mesh position={[0, 0, depth / 2 + 0.004]}>
          <planeGeometry args={[width, height]} />
          <meshBasicMaterial map={getSheenTexture()} transparent opacity={0.5} blending={AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      )}
      {children}
    </group>
  )
})

/** ScreenFrame that fetches its own texture (thumbnail or generated placeholder). */
export const ProjectScreen = forwardRef(function ProjectScreen({ project, texWidth = 1024, ...props }, ref) {
  const { texture } = useProjectTexture(project, { width: texWidth })
  return <ScreenFrame ref={ref} texture={texture} {...props} />
})
