import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { BufferAttribute, Color, Vector3 } from 'three'
import type { BufferGeometry, Mesh } from 'three'
import type { MutableRefObject } from 'react'
import type { DomainConnection, DomainId, KnowledgeDomain } from '../types/portfolio'

type AnimatedConnectionsProps = {
  domains: KnowledgeDomain[]
  connections: DomainConnection[]
  selectedDomain: DomainId | null
  hoveredDomain: DomainId | null
  reducedMotion: boolean
  nodePositionsRef: MutableRefObject<Record<DomainId, Vector3>>
}

export function AnimatedConnections({
  domains,
  connections,
  selectedDomain,
  hoveredDomain,
  reducedMotion,
  nodePositionsRef,
}: AnimatedConnectionsProps) {
  const geometryRef = useRef<BufferGeometry>(null)
  const pulseMeshesRef = useRef<(Mesh | null)[]>([])
  const corePulseRef = useRef<Mesh>(null)
  const tempVec = useMemo(() => new Vector3(), [])

  const totalSegments = domains.length + connections.length
  const { positionsArray, colorsArray } = useMemo(
    () => ({
      positionsArray: new Float32Array(totalSegments * 6),
      colorsArray: new Float32Array(totalSegments * 6),
    }),
    [totalSegments],
  )

  const colorPalette = useMemo(
    () => ({
      radialActive: new Color('#cbb1ff'),
      radialIdle: new Color('#362c52'),
      edgeActive: new Color('#96e0f7'),
      edgeIdle: new Color('#473b6c'),
    }),
    [],
  )

  const focusId = hoveredDomain ?? selectedDomain

  useFrame(({ clock }) => {
    const geometry = geometryRef.current
    if (!geometry) return

    const posAttr = geometry.getAttribute('position') as BufferAttribute | undefined
    const colAttr = geometry.getAttribute('color') as BufferAttribute | undefined
    if (!posAttr || !colAttr) return

    let offset = 0

    // Radial connections from central core (0,0,0) to each domain
    for (let i = 0; i < domains.length; i += 1) {
      const domain = domains[i]
      const target = nodePositionsRef.current[domain.id]
      const active = focusId === domain.id
      const color = active ? colorPalette.radialActive : colorPalette.radialIdle

      positionsArray[offset] = 0
      positionsArray[offset + 1] = 0
      positionsArray[offset + 2] = 0
      positionsArray[offset + 3] = target.x
      positionsArray[offset + 4] = target.y
      positionsArray[offset + 5] = target.z

      colorsArray[offset] = color.r
      colorsArray[offset + 1] = color.g
      colorsArray[offset + 2] = color.b
      colorsArray[offset + 3] = color.r
      colorsArray[offset + 4] = color.g
      colorsArray[offset + 5] = color.b

      offset += 6
    }

    // Domain-to-domain connections
    for (let i = 0; i < connections.length; i += 1) {
      const conn = connections[i]
      const fromPos = nodePositionsRef.current[conn.from]
      const toPos = nodePositionsRef.current[conn.to]
      const active = focusId === conn.from || focusId === conn.to
      const color = active ? colorPalette.edgeActive : colorPalette.edgeIdle

      positionsArray[offset] = fromPos.x
      positionsArray[offset + 1] = fromPos.y
      positionsArray[offset + 2] = fromPos.z
      positionsArray[offset + 3] = toPos.x
      positionsArray[offset + 4] = toPos.y
      positionsArray[offset + 5] = toPos.z

      colorsArray[offset] = color.r
      colorsArray[offset + 1] = color.g
      colorsArray[offset + 2] = color.b
      colorsArray[offset + 3] = color.r
      colorsArray[offset + 4] = color.g
      colorsArray[offset + 5] = color.b

      offset += 6

      const pulseMesh = pulseMeshesRef.current[i]
      if (pulseMesh) {
        const t = reducedMotion
          ? 0.5
          : ((clock.elapsedTime * 0.28 + i * 0.21) % 1)
        tempVec.lerpVectors(fromPos, toPos, t)
        pulseMesh.position.copy(tempVec)
        pulseMesh.scale.setScalar(active ? 1.35 : 0.85)
      }
    }

    posAttr.needsUpdate = true
    colAttr.needsUpdate = true

    if (corePulseRef.current) {
      if (selectedDomain) {
        const target = nodePositionsRef.current[selectedDomain]
        const t = reducedMotion ? 0.5 : ((clock.elapsedTime * 0.55) % 1)
        corePulseRef.current.position.set(
          target.x * t,
          target.y * t,
          target.z * t,
        )
        corePulseRef.current.visible = true
      } else {
        corePulseRef.current.visible = false
      }
    }
  })

  return (
    <group>
      <lineSegments frustumCulled={false}>
        <bufferGeometry ref={geometryRef}>
          <bufferAttribute
            attach="attributes-position"
            args={[positionsArray, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[colorsArray, 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial vertexColors transparent opacity={0.78} />
      </lineSegments>

      {connections.map((conn, idx) => {
        const active = focusId === conn.from || focusId === conn.to
        return (
          <mesh
            key={`${conn.from}-${conn.to}`}
            ref={(el) => {
              pulseMeshesRef.current[idx] = el
            }}
          >
            <sphereGeometry args={[0.036, 10, 10]} />
            <meshBasicMaterial
              color={active ? '#9fe4fa' : '#a78bf2'}
              transparent
              opacity={active ? 0.95 : 0.55}
            />
          </mesh>
        )
      })}

      <mesh ref={corePulseRef} visible={false}>
        <sphereGeometry args={[0.048, 12, 12]} />
        <meshBasicMaterial color="#e5d7ff" />
      </mesh>
    </group>
  )
}
