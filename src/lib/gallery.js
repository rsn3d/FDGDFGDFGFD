/**
 * Layout of the floating screens in the 3D gallery.
 * Deterministic: project i always sits at the same place, so the camera path is predictable.
 */
const XS = [-2.5, 2.7, -1.0, 3.0, -2.9, 1.5]
const WS = [4.5, 3.7, 4.9, 3.9, 4.3, 4.7]

export function galleryLayout(count) {
  return Array.from({ length: count }, (_, i) => {
    const w = WS[(i * 5) % WS.length]
    const h = (w * 9) / 16
    const x = XS[i % XS.length]
    return {
      w,
      h,
      x,
      y: 1.35 + h / 2 + Math.sin(i * 1.7) * 0.32,
      z: -i * 5.8,
      ry: -x * 0.085 + Math.sin(i * 2.3) * 0.07,
      rz: Math.sin(i * 1.3) * 0.012,
    }
  })
}
