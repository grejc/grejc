import { useEffect, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import type { Mesh } from 'three'

type CentralCoreProps = {
  isOverviewActive: boolean
  reducedMotion: boolean
  onResetToCore: () => void
}

export function CentralCore({
  isOverviewActive,
  reducedMotion,
  onResetToCore,
}: CentralCoreProps) {
  const coreRef = useRef<Mesh>(null)
  const ringOneRef = useRef<Mesh>(null)
  const ringTwoRef = useRef<Mesh>(null)
  const [hovered, setHovered] = useState(false)

  useEffect(() => {
    return () => {
      document.body.style.cursor = 'auto'
    }
  }, [])

  useFrame(({ clock }, delta) => {
    if (coreRef.current && !reducedMotion) {
      const pulse = 1 + Math.sin(clock.elapsedTime * 1.5) * 0.03
      coreRef.current.scale.setScalar(hovered ? 1.08 : pulse)
    } else if (coreRef.current) {
      coreRef.current.scale.setScalar(hovered ? 1.06 : 1)
    }

    if (ringOneRef.current && !reducedMotion) {
      ringOneRef.current.rotation.z += delta * 0.24
      ringOneRef.current.rotation.x += delta * 0.08
    }

    if (ringTwoRef.current && !reducedMotion) {
      ringTwoRef.current.rotation.y -= delta * 0.2
      ringTwoRef.current.rotation.z -= delta * 0.1
    }
  })

  return (
    <group>
      <mesh
        ref={coreRef}
        onClick={(event) => {
          event.stopPropagation()
          onResetToCore()
        }}
        onPointerOver={(event) => {
          event.stopPropagation()
          setHovered(true)
          document.body.style.cursor = 'pointer'
        }}
        onPointerOut={() => {
          setHovered(false)
          document.body.style.cursor = 'auto'
        }}
      >
        <sphereGeometry args={[0.38, 32, 32]} />
        <meshStandardMaterial
          color="#eadfff"
          emissive="#a66dff"
          emissiveIntensity={hovered || isOverviewActive ? 1.8 : 1.25}
          metalness={0.25}
          roughness={0.22}
        />
      </mesh>

      <mesh scale={1.48}>
        <sphereGeometry args={[0.38, 24, 24]} />
        <meshBasicMaterial
          color="#9d71e8"
          transparent
          opacity={hovered || isOverviewActive ? 0.16 : 0.09}
        />
      </mesh>

      <mesh ref={ringOneRef} rotation={[Math.PI / 3.2, 0.25, 0]}>
        <torusGeometry args={[0.64, 0.008, 12, 64]} />
        <meshBasicMaterial color="#b99df1" transparent opacity={0.48} />
      </mesh>

      <mesh ref={ringTwoRef} rotation={[-Math.PI / 4, -0.4, 0.3]}>
        <torusGeometry args={[0.8, 0.006, 12, 64]} />
        <meshBasicMaterial color="#78c7e3" transparent opacity={0.32} />
      </mesh>

      <Html
        center
        position={[0, -0.92, 0]}
        zIndexRange={[1, 5]}
        style={{ pointerEvents: 'none' }}
      >
        <div className="scene-core-label">JOSÉ GREGÓRIO</div>
      </Html>
    </group>
  )
}
