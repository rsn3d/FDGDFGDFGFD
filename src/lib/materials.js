import { useEffect, useMemo } from 'react'
import * as THREE from 'three'

/** Shared PBR materials for the studio. Created once per scene and disposed on unmount. */
export function createMaterials() {
  const std = (o) => new THREE.MeshStandardMaterial(o)
  return {
    ceramic: new THREE.MeshPhysicalMaterial({ color: '#f3f2ee', roughness: 0.34, clearcoat: 0.6, clearcoatRoughness: 0.25 }),
    oak: std({ color: '#cdb89a', roughness: 0.55 }),
    graphite: std({ color: '#1d1d1f', roughness: 0.36, metalness: 0.8 }),
    black: std({ color: '#0e0e10', roughness: 0.55, metalness: 0.15 }),
    rubber: std({ color: '#161617', roughness: 0.92 }),
    aluminum: std({ color: '#d2d2cd', roughness: 0.28, metalness: 1 }),
    gold: std({ color: '#C5A46D', roughness: 0.2, metalness: 1 }),
    goldSoft: std({ color: '#C5A46D', roughness: 0.45, metalness: 0.9 }),
    glass: new THREE.MeshPhysicalMaterial({
      color: '#ffffff',
      roughness: 0.04,
      transparent: true,
      opacity: 0.3,
      clearcoat: 1,
      envMapIntensity: 1.6,
      depthWrite: false,
    }),
    lensGlass: new THREE.MeshPhysicalMaterial({ color: '#06080c', roughness: 0.02, metalness: 0.3, clearcoat: 1, envMapIntensity: 2 }),
    glow: new THREE.MeshBasicMaterial({ color: '#fff3dc', toneMapped: false }),
    tally: new THREE.MeshBasicMaterial({ color: '#ff3b30', toneMapped: false }),
  }
}

export function useMaterials() {
  const mats = useMemo(createMaterials, [])
  useEffect(() => () => Object.values(mats).forEach((m) => m.dispose()), [mats])
  return mats
}
