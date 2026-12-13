import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Color } from 'three'
import type { Points } from 'three'

type StarfieldProps = {
  reducedMotion: boolean
}

const PARTICLE_COUNT = 420

export function Starfield({ reducedMotion }: StarfieldProps) {
  const pointsRef = useRef<Points>(null)

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3)
    const col = new Float32Array(PARTICLE_COUNT * 3)
    const violet = new Color('#b9a4f4')
    const cyan = new Color('#7ecfe8')
    const mixed = new Color()

    for (let i = 0; i < PARTICLE_COUNT; i += 1) {
      const seed = i + 1
      const theta = ((seed * 2.399963) % (Math.PI * 2))
      const u = Math.sin(seed * 12.9898) * 0.88
      const phi = Math.acos(u)
      const radius = 5.4 + ((Math.sin(seed * 78.233) + 1) * 0.5) * 6.4

      const idx = i * 3
      pos[idx] = radius * Math.sin(phi) * Math.cos(theta)
      pos[idx + 1] = radius * Math.cos(phi) * 0.78
      pos[idx + 2] = radius * Math.sin(phi) * Math.sin(theta)

      const t = (Math.sin(seed * 4.1414) + 1) * 0.5
      mixed.copy(violet).lerp(cyan, t * 0.45)
      col[idx] = mixed.r
      col[idx + 1] = mixed.g
      col[idx + 2] = mixed.b
    }

    return { positions: pos, colors: col }
  }, [])

  useFrame((_, delta) => {
    if (!pointsRef.current || reducedMotion) return
    pointsRef.current.rotation.y += delta * 0.018
    pointsRef.current.rotation.x = Math.sin(pointsRef.current.rotation.y * 0.7) * 0.04
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.042}
        vertexColors
        transparent
        opacity={0.72}
        sizeAttenuation
        depthWrite={false}
      />
    </points>
  )
}
