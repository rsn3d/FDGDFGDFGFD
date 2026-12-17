import { createContext, useContext } from 'react'

/** { webgl, tier: 'high'|'medium'|'low', reduced } — provided once by <App />. */
export const EnvContext = createContext({ webgl: true, tier: 'high', reduced: false })
export const useEnv = () => useContext(EnvContext)
