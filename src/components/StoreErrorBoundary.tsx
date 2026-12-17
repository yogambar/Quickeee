import { Component, type ReactNode } from 'react'
import { CircleAlert, RotateCw } from 'lucide-react'
import { EmptyState } from './EmptyState'

export class StoreErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return <div className="site-width page-section">
      <EmptyState icon={CircleAlert} title="This page couldn’t load" description="Refresh the page to try again.">
        <button className="button dark" onClick={() => window.location.reload()}>Reload page <RotateCw size={16} /></button>
      </EmptyState>
    </div>
  }
}
