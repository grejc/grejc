import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html, Line } from '@react-three/drei'
import { Euler, Vector3 } from 'three'
import type { Group, Mesh } from 'three'
import type { MutableRefObject } from 'react'
import type { DomainId, KnowledgeDomain } from '../types/portfolio'

type DomainNodeProps = {
  domain: KnowledgeDomain
  selected: boolean
  hovered: boolean
  reducedMotion: boolean
  nodePositionsRef: MutableRefObject<Record<DomainId, Vector3>>
  onSelect: (id: DomainId) => void
  onHover: (id: DomainId | null) => void
}

function DomainGlyphMesh({
  domain,
  emissiveIntensity,
  reducedMotion,
}: {
  domain: KnowledgeDomain
  emissiveIntensity: number
  reducedMotion: boolean
}) {
  const accentRef = useRef<Group>(null)

  useFrame((_, delta) => {
    if (!accentRef.current || reducedMotion) return
    accentRef.current.rotation.y += delta * 0.55
    accentRef.current.rotation.x += delta * 0.28
  })

  switch (domain.visualKind) {
    case 'shield-octahedron':
      return (
        <group>
          <mesh>
            <octahedronGeometry args={[0.17, 0]} />
            <meshStandardMaterial
              color={domain.color}
              emissive={domain.color}
              emissiveIntensity={emissiveIntensity}
              roughness={0.25}
              metalness={0.3}
            />
          </mesh>
          <group ref={accentRef}>
            <mesh>
              <octahedronGeometry args={[0.25, 0]} />
              <meshBasicMaterial
                color={domain.glowColor}
                wireframe
                transparent
                opacity={0.45}
              />
            </mesh>
          </group>
        </group>
      )

    case 'neural-icosahedron':
      return (
        <group>
          <mesh>
            <icosahedronGeometry args={[0.17, 0]} />
            <meshStandardMaterial
              color={domain.color}
              emissive={domain.color}
              emissiveIntensity={emissiveIntensity}
              roughness={0.28}
              metalness={0.2}
            />
          </mesh>
          <group ref={accentRef}>
            <mesh rotation={[Math.PI / 3, 0.3, 0]}>
              <torusGeometry args={[0.26, 0.008, 10, 48]} />
              <meshBasicMaterial color={domain.glowColor} transparent opacity={0.62} />
            </mesh>
            <mesh rotation={[-Math.PI / 3, -0.3, 0.5]}>
              <torusGeometry args={[0.26, 0.008, 10, 48]} />
              <meshBasicMaterial color="#78c7e3" transparent opacity={0.46} />
            </mesh>
          </group>
        </group>
      )

    case 'data-dodecahedron':
      return (
        <group>
          <mesh>
            <dodecahedronGeometry args={[0.17, 0]} />
            <meshStandardMaterial
              color={domain.color}
              emissive={domain.color}
              emissiveIntensity={emissiveIntensity}
              roughness={0.28}
              metalness={0.22}
            />
          </mesh>
          <group ref={accentRef}>
            <mesh position={[0.27, 0.06, 0]}>
              <sphereGeometry args={[0.04, 12, 12]} />
              <meshBasicMaterial color={domain.glowColor} />
            </mesh>
            <mesh position={[-0.25, -0.08, 0.08]}>
              <sphereGeometry args={[0.032, 12, 12]} />
              <meshBasicMaterial color="#b99df1" />
            </mesh>
          </group>
        </group>
      )

    case 'distributed-cluster':
      return (
        <group>
          <mesh>
            <sphereGeometry args={[0.13, 20, 20]} />
            <meshStandardMaterial
              color={domain.color}
              emissive={domain.color}
              emissiveIntensity={emissiveIntensity}
              roughness={0.26}
            />
          </mesh>
          <group ref={accentRef}>
            {[0, 1, 2].map((idx) => {
              const angle = (idx * Math.PI * 2) / 3
              return (
                <mesh
                  key={idx}
                  position={[Math.cos(angle) * 0.24, Math.sin(angle) * 0.14, Math.sin(angle) * 0.18]}
                >
                  <sphereGeometry args={[0.052, 14, 14]} />
                  <meshStandardMaterial
                    color={domain.glowColor}
                    emissive={domain.color}
                    emissiveIntensity={emissiveIntensity * 0.9}
                  />
                </mesh>
              )
            })}
          </group>
        </group>
      )

    case 'software-lattice':
      return (
        <group>
          <mesh>
            <octahedronGeometry args={[0.13, 0]} />
            <meshStandardMaterial
              color={domain.color}
              emissive={domain.color}
              emissiveIntensity={emissiveIntensity}
              roughness={0.25}
            />
          </mesh>
          <group ref={accentRef}>
            <mesh>
              <boxGeometry args={[0.28, 0.28, 0.28]} />
              <meshBasicMaterial
                color={domain.glowColor}
                wireframe
                transparent
                opacity={0.55}
              />
            </mesh>
          </group>
        </group>
      )

    case 'hpc-torus':
      return (
        <group>
          <mesh>
            <sphereGeometry args={[0.12, 20, 20]} />
            <meshStandardMaterial
              color={domain.color}
              emissive={domain.color}
              emissiveIntensity={emissiveIntensity}
              roughness={0.22}
            />
          </mesh>
          <group ref={accentRef}>
            <mesh>
              <torusKnotGeometry args={[0.19, 0.025, 48, 8, 2, 3]} />
              <meshStandardMaterial
                color={domain.glowColor}
                emissive={domain.color}
                emissiveIntensity={emissiveIntensity * 0.8}
                roughness={0.3}
              />
            </mesh>
          </group>
        </group>
      )
  }
}

export function DomainNode({
  domain,
  selected,
  hovered,
  reducedMotion,
  nodePositionsRef,
  onSelect,
  onHover,
}: DomainNodeProps) {
  const nodeGroupRef = useRef<Group>(null)
  const scaleGroupRef = useRef<Group>(null)
  const haloRef = useRef<Mesh>(null)
  const angleRef = useRef(domain.initialAngle)
  const [localHovered, setLocalHovered] = useState(false)

  const orbitEuler = useMemo(
    () => new Euler(domain.orbitTilt[0], 0, domain.orbitTilt[1]),
    [domain.orbitTilt],
  )
  const workingVec = useMemo(() => new Vector3(), [])
  const targetScaleVec = useMemo(() => new Vector3(), [])

  const orbitPoints = useMemo(() => {
    const segments = 72
    const pts: [number, number, number][] = []
    for (let i = 0; i <= segments; i += 1) {
      const t = (i / segments) * Math.PI * 2
      pts.push([
        Math.cos(t) * domain.orbitRadius,
        0,
        Math.sin(t) * domain.orbitRadius,
      ])
    }
    return pts
  }, [domain.orbitRadius])

  useEffect(() => {
    const initialVec = new Vector3(
      Math.cos(domain.initialAngle) * domain.orbitRadius,
      0,
      Math.sin(domain.initialAngle) * domain.orbitRadius,
    ).applyEuler(orbitEuler)
    nodePositionsRef.current[domain.id].copy(initialVec)
  }, [domain.id, domain.initialAngle, domain.orbitRadius, nodePositionsRef, orbitEuler])

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto'
    }
  }, [])

  useFrame(({ clock }, delta) => {
    const speedMultiplier = reducedMotion
      ? 0
      : localHovered || hovered
        ? 0
        : selected
          ? 0.25
          : 1

    angleRef.current += delta * domain.orbitSpeed * speedMultiplier

    workingVec
      .set(
        Math.cos(angleRef.current) * domain.orbitRadius,
        0,
        Math.sin(angleRef.current) * domain.orbitRadius,
      )
      .applyEuler(orbitEuler)

    if (nodeGroupRef.current) {
      nodeGroupRef.current.position.copy(workingVec)
    }

    nodePositionsRef.current[domain.id].copy(workingVec)

    if (scaleGroupRef.current) {
      const pulse = reducedMotion
        ? 0
        : Math.sin(clock.elapsedTime * 1.6 + Number(domain.index)) * 0.035
      const baseScale = selected ? 1.24 : hovered || localHovered ? 1.15 : 1
      scaleGroupRef.current.scale.lerp(
        targetScaleVec.setScalar(baseScale + pulse),
        0.14,
      )
    }

    if (haloRef.current) {
      const haloScale = selected ? 1.85 : hovered || localHovered ? 1.6 : 1.38
      haloRef.current.scale.lerp(targetScaleVec.setScalar(haloScale), 0.14)
    }
  })

  const isHighlighted = selected || hovered || localHovered
  const emissiveIntensity = selected ? 1.95 : hovered || localHovered ? 1.5 : 0.85

  return (
    <>
      <group rotation={[domain.orbitTilt[0], 0, domain.orbitTilt[1]]}>
        <Line
          points={orbitPoints}
          color={isHighlighted ? domain.color : '#5a4a84'}
          lineWidth={selected ? 1.1 : 0.55}
          transparent
          opacity={selected ? 0.42 : hovered ? 0.26 : 0.12}
        />
      </group>

      <group
        ref={nodeGroupRef}
        position={[
          Math.cos(domain.initialAngle) * domain.orbitRadius,
          0,
          Math.sin(domain.initialAngle) * domain.orbitRadius,
        ]}
      >
        <group
          ref={scaleGroupRef}
          onClick={(event) => {
            event.stopPropagation()
            onSelect(domain.id)
          }}
          onPointerOver={(event) => {
            event.stopPropagation()
            setLocalHovered(true)
            onHover(domain.id)
            document.body.style.cursor = 'pointer'
          }}
          onPointerOut={() => {
            setLocalHovered(false)
            onHover(null)
            document.body.style.cursor = 'auto'
          }}
        >
          {/* Invisible larger hit target to make orbiting nodes effortless to click */}
          <mesh>
            <sphereGeometry args={[0.32, 12, 12]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>

          <DomainGlyphMesh
            domain={domain}
            emissiveIntensity={emissiveIntensity}
            reducedMotion={reducedMotion}
          />
        </group>

        <mesh ref={haloRef} scale={1.38}>
          <sphereGeometry args={[0.2, 16, 16]} />
          <meshBasicMaterial
            color={domain.color}
            transparent
            opacity={selected ? 0.18 : hovered ? 0.13 : 0.07}
            depthWrite={false}
          />
        </mesh>

        <Html
          center
          position={[0, -0.44, 0]}
          zIndexRange={[1, 5]}
          style={{ pointerEvents: 'none' }}
        >
          <div className={`scene-node-label ${isHighlighted ? 'is-active' : ''}`}>
            {domain.name}
          </div>
        </Html>
      </group>
    </>
  )
}
