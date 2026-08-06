import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle, RotateCcw } from 'lucide-react'

export default class ErrorBoundary extends Component<{ children: ReactNode }, { error?: Error }> {
  state: { error?: Error } = {}

  static getDerivedStateFromError(error: Error) { return { error } }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('LMNL Studio render failure', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children
    return <main className="fatal-error">
      <AlertTriangle size={32}/>
      <h1>界面发生错误</h1>
      <p>{this.state.error.message || '无法继续渲染当前界面，请重新载入应用。'}</p>
      <button className="button" onClick={() => location.reload()}><RotateCcw size={15}/>重新载入</button>
    </main>
  }
}
