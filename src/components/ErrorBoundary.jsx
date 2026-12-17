import { Component } from 'react'

/** Last line of defence: if anything throws while rendering, show the message instead of a blank page. */
export default class ErrorBoundary extends Component {
  state = { error: null }
  static getDerivedStateFromError(error) {
    return { error }
  }
  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('[portfolio] render error', error, info?.componentStack)
  }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <div style={{ minHeight: '100vh', padding: 40, background: '#f4f4f1', color: '#171717', font: '14px/1.6 ui-monospace, Menlo, Consolas, monospace' }}>
        <h1 style={{ font: '800 28px system-ui', margin: '0 0 12px' }}>Raushan Chaudhary</h1>
        <p>Something went wrong while drawing the page. Please screenshot this and send it to your developer.</p>
        <pre style={{ whiteSpace: 'pre-wrap', background: '#fff', border: '1px solid #ddd', padding: 16, borderRadius: 8 }}>
          {String(this.state.error?.stack || this.state.error)}
        </pre>
      </div>
    )
  }
}
