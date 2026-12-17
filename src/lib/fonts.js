// Static .woff files used by the 3D text (troika can't read .woff2). Bundled locally — no CDN.
import display800 from '@fontsource/archivo/files/archivo-latin-800-normal.woff?url'
import display700 from '@fontsource/archivo/files/archivo-latin-700-normal.woff?url'
import mono500 from '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff?url'

export const FONT_BOLD = display800
export const FONT_DISPLAY = display700
export const FONT_MONO = mono500

export const CSS_DISPLAY = '"Archivo Variable", "Archivo", system-ui, sans-serif'
export const CSS_MONO = '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace'
export const CSS_SERIF = '"Instrument Serif", Georgia, "Times New Roman", serif'

let ready = null
/** Resolves once the fonts used in generated textures are loaded (or after a short timeout). */
export function fontsReady() {
  if (ready) return ready
  const load = Promise.all([
    document.fonts.load('800 64px "Archivo Variable"'),
    document.fonts.load('500 20px "JetBrains Mono"'),
    document.fonts.load('italic 400 40px "Instrument Serif"'),
  ]).catch(() => {})
  ready = Promise.race([load, new Promise((r) => setTimeout(r, 2500))])
  return ready
}
