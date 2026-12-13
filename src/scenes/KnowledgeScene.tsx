import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Line, OrbitControls, Text } from '@react-three/drei'
import { Vector3 } from 'three'
import type { Group, Mesh } from 'three'
import { knowledgeDomains } from '../data/portfolio'
import type { KnowledgeDomain } from '../data/portfolio'

type KnowledgeSceneProps = {
  selectedDomain: string | null
  onSelect: (id: string) => void
}

const positions: Record<string, [number, number, number]> = {
  security: [-2.7, 1.2, 0],
  'machine-learning': [-1.25, 2.25, -0.5],
  'data-science': [1.15, 2.1, 0.3],
  distributed: [2.65, 0.65, -0.4],
  software: [1.95, -1.65, 0.1],
  hpc: [-1.3, -2.05, -0.3],
}

function KnowledgeNode({ domain, selected, onSelect, reducedMotion }: {
  domain: KnowledgeDomain
  selected: boolean
  onSelect: (id: string) => void
  reducedMotion: boolean
}) {
  const mesh = useRef<Mesh>(null)
  const targetScale = useMemo(() => new Vector3(), [])
  const [hovered, setHovered] = useState(false)

  useFrame(({ clock }) => {
    if (!mesh.current) return
    const pulse = reducedMotion ? 0 : Math.sin(clock.elapsedTime * 1.4 + Number(domain.index)) * 0.035
    const scale = (selected ? 1.22 : hovered ? 1.14 : 1) + pulse
    mesh.current.scale.lerp(targetScale.setScalar(scale), 0.12)
  })

  return (
    <group position={positions[domain.id]}>
      <mesh
        ref={mesh}
        onClick={(event) => { event.stopPropagation(); onSelect(domain.id) }}
        onPointerOver={(event) => { event.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
        onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto' }}
      >
        <sphereGeometry args={[0.16, 24, 24]} />
        <meshStandardMaterial color={domain.color} emissive={domain.color} emissiveIntensity={selected ? 1.9 : hovered ? 1.4 : 0.72} roughness={0.3} />
      </mesh>
      <mesh scale={selected ? 1.7 : 1.35}>
        <sphereGeometry args={[0.16, 16, 16]} />
        <meshBasicMaterial color={domain.color} transparent opacity={selected ? 0.15 : 0.08} />
      </mesh>
      <Text position={[0, -0.36, 0]} fontSize={0.12} color={selected || hovered ? '#f4eaff' : '#b6adca'} anchorX="center" anchorY="top">
        {domain.name}
      </Text>
    </group>
  )
}

function Universe({ selectedDomain, onSelect }: KnowledgeSceneProps) {
  const field = useRef<Group>(null)
  const [reducedMotion, setReducedMotion] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const particles = useMemo(() => {
    const coords = new Float32Array(420)
    for (let i = 0; i < coords.length; i += 3) {
      const seed = i + 1
      coords[i] = Math.sin(seed * 12.9898) * 4.6
      coords[i + 1] = Math.cos(seed * 4.1414) * 3.8
      coords[i + 2] = Math.sin(seed * 78.233) * 2.8
    }
    return coords
  }, [])

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = () => setReducedMotion(mediaQuery.matches)
    mediaQuery.addEventListener('change', updatePreference)
    return () => mediaQuery.removeEventListener('change', updatePreference)
  }, [])

  useFrame(({ clock }) => {
    if (field.current && !reducedMotion) {
      field.current.rotation.y = Math.sin(clock.elapsedTime * 0.14) * 0.035
      field.current.rotation.x = Math.cos(clock.elapsedTime * 0.12) * 0.018
    }
  })

  const connections = [
    ['security', 'machine-learning'], ['machine-learning', 'data-science'],
    ['data-science', 'distributed'], ['distributed', 'software'],
    ['software', 'hpc'], ['hpc', 'security'], ['security', 'data-science'],
    ['machine-learning', 'software'],
  ]

  return (
    <>
      <ambientLight intensity={0.42} />
      <pointLight position={[0, 0, 3]} color="#a17aff" intensity={20} distance={10} />
      <pointLight position={[-3, 2, -2]} color="#5679ff" intensity={9} distance={8} />
      <group ref={field}>
        <points>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[particles, 3]} />
          </bufferGeometry>
          <pointsMaterial color="#b4a2ed" size={0.018} transparent opacity={0.7} sizeAttenuation depthWrite={false} />
        </points>
        {connections.map(([from, to]) => (
          <Line
            key={`${from}-${to}`}
            points={[positions[from], positions[to]]}
            color={selectedDomain && (selectedDomain === from || selectedDomain === to) ? '#c3a6ff' : '#65529a'}
            lineWidth={selectedDomain && (selectedDomain === from || selectedDomain === to) ? 1.25 : 0.55}
            transparent
            opacity={selectedDomain && (selectedDomain === from || selectedDomain === to) ? 0.78 : 0.38}
          />
        ))}
        {knowledgeDomains.map((domain) => (
          <KnowledgeNode
            key={domain.id}
            domain={domain}
            selected={selectedDomain === domain.id}
            onSelect={onSelect}
            reducedMotion={reducedMotion}
          />
        ))}
        <mesh>
          <sphereGeometry args={[0.37, 32, 32]} />
          <meshStandardMaterial color="#e5d7ff" emissive="#a66dff" emissiveIntensity={1.6} metalness={0.22} roughness={0.24} />
        </mesh>
        <mesh scale={1.45}>
          <sphereGeometry args={[0.37, 24, 24]} />
          <meshBasicMaterial color="#9d71e8" transparent opacity={0.1} />
        </mesh>
        <Text position={[0, -0.66, 0]} fontSize={0.11} color="#e4d7f7" letterSpacing={0.12} anchorX="center" anchorY="top">
          JOSÉ GREGÓRIO
        </Text>
      </group>
      <OrbitControls enableDamping dampingFactor={0.065} enablePan={false} minDistance={5} maxDistance={12} rotateSpeed={0.48} />
    </>
  )
}

export default function KnowledgeScene(props: KnowledgeSceneProps) {
  return (
    <Canvas
      camera={{ position: [0, 0, 8.5], fov: 42 }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      fallback={<div className="scene-fallback">3D não está disponível neste dispositivo. Use a lista de áreas para explorar.</div>}
    >
      <Universe {...props} />
    </Canvas>
  )
}
