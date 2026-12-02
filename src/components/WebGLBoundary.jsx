import { Component } from 'react'

// Falls back to a static gradient if WebGL is unavailable or the scene throws.
export default class WebGLBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
