import { useRef, useState } from 'react'
import type { RefObject } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { MathUtils, Vector3 } from 'three'
import type { Group } from 'three'
import { domainConnections, knowledgeDomains } from '../data/portfolio'
import { useReducedMotion } from '../hooks/useReducedMotion'
import type { DomainId } from '../types/portfolio'
import { AnimatedConnections } from './AnimatedConnections'
import { CameraRig } from './CameraRig'
import type { ZoomCommand } from './CameraRig'
import { CentralCore } from './CentralCore'
import { DomainNode } from './DomainNode'
import { Starfield } from './Starfield'

type KnowledgeSceneProps = {
  selectedDomain: DomainId | null
  resetSignal: number
  zoomCommand: ZoomCommand
  scrollProgressRef: RefObject<number>
  onSelect: (id: DomainId | null) => void
  onReset: () => void
}

function createInitialPositions(): Record<DomainId, Vector3> {
  return {
    security: new Vector3(),
    'machine-learning': new Vector3(),
    'data-science': new Vector3(),
    distributed: new Vector3(),
    software: new Vector3(),
    hpc: new Vector3(),
  }
}

function Universe({
  selectedDomain,
  resetSignal,
  zoomCommand,
  scrollProgressRef,
  onSelect,
  onReset,
}: KnowledgeSceneProps) {
  const reducedMotion = useReducedMotion()
  const [hoveredDomain, setHoveredDomain] = useState<DomainId | null>(null)
  const universeGroupRef = useRef<Group>(null)
  const nodePositionsRef = useRef<Record<DomainId, Vector3>>(
    createInitialPositions(),
  )

  useFrame((_, delta) => {
    if (!universeGroupRef.current || reducedMotion) return
    const progress = scrollProgressRef.current ?? 0.5
    const targetRotY = (progress - 0.5) * 0.65
    const targetRotX = (progress - 0.5) * 0.16
    const factor = Math.min(1, delta * 4.5)

    universeGroupRef.current.rotation.y = MathUtils.lerp(
      universeGroupRef.current.rotation.y,
      targetRotY,
      factor,
    )
    universeGroupRef.current.rotation.x = MathUtils.lerp(
      universeGroupRef.current.rotation.x,
      targetRotX,
      factor,
    )
  })

  return (
    <>
      <color attach="background" args={['#090711']} />
      <fog attach="fog" args={['#090711', 10, 22]} />

      <ambientLight intensity={0.44} />
      <pointLight position={[0, 0, 2.5]} color="#a780ff" intensity={22} distance={12} />
      <pointLight position={[-4, 2.5, -2]} color="#5ea2ff" intensity={10} distance={10} />
      <pointLight position={[3.5, -2, 2]} color="#78c7e3" intensity={7} distance={9} />

      <group ref={universeGroupRef}>
        <Starfield reducedMotion={reducedMotion} />

        <AnimatedConnections
          domains={knowledgeDomains}
          connections={domainConnections}
          selectedDomain={selectedDomain}
          hoveredDomain={hoveredDomain}
          reducedMotion={reducedMotion}
          nodePositionsRef={nodePositionsRef}
        />

        <CentralCore
          isOverviewActive={selectedDomain === null}
          reducedMotion={reducedMotion}
          onResetToCore={onReset}
        />

        {knowledgeDomains.map((domain) => (
          <DomainNode
            key={domain.id}
            domain={domain}
            selected={selectedDomain === domain.id}
            hovered={hoveredDomain === domain.id}
            reducedMotion={reducedMotion}
            nodePositionsRef={nodePositionsRef}
            onSelect={(id) => onSelect(id)}
            onHover={setHoveredDomain}
          />
        ))}
      </group>

      <CameraRig
        selectedDomain={selectedDomain}
        resetSignal={resetSignal}
        zoomCommand={zoomCommand}
        reducedMotion={reducedMotion}
        nodePositionsRef={nodePositionsRef}
        universeGroupRef={universeGroupRef}
      />
    </>
  )
}

export default function KnowledgeScene(props: KnowledgeSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 1.8, 9.4], fov: 42 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, powerPreference: 'low-power' }}
      onPointerMissed={() => props.onSelect(null)}
      fallback={
        <div className="scene-fallback">
          O observatório 3D não está disponível neste dispositivo. Use a lista de
          áreas ao lado para explorar.
        </div>
      }
    >
      <Universe {...props} />
    </Canvas>
  )
}
