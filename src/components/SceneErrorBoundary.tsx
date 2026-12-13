import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

type SceneErrorBoundaryProps = {
  children: ReactNode
}

type SceneErrorBoundaryState = {
  hasError: boolean
}

export class SceneErrorBoundary extends Component<
  SceneErrorBoundaryProps,
  SceneErrorBoundaryState
> {
  state: SceneErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): SceneErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Não foi possível renderizar a cena 3D.', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="scene-fallback">
          O observatório 3D não pôde ser carregado aqui. Utilize a lista de
          áreas ao lado para explorar o mapa de conhecimento.
        </div>
      )
    }

    return this.props.children
  }
}
