import { useEffect, useMemo, useRef } from 'react'
import type { ComponentRef, MutableRefObject, RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Vector3 } from 'three'
import type { Group } from 'three'
import type { DomainId } from '../types/portfolio'

export type ZoomCommand = {
  delta: number
  seq: number
}

type CameraRigProps = {
  selectedDomain: DomainId | null
  resetSignal: number
  zoomCommand: ZoomCommand
  reducedMotion: boolean
  nodePositionsRef: MutableRefObject<Record<DomainId, Vector3>>
  universeGroupRef: RefObject<Group | null>
}

const DEFAULT_CAMERA_POS = new Vector3(0, 1.8, 9.4)
const DEFAULT_TARGET = new Vector3(0, 0, 0)
const FOCUS_DISTANCE = 5.4
const MIN_DISTANCE = 4.2
const MAX_DISTANCE = 13.5

export function CameraRig({
  selectedDomain,
  resetSignal,
  zoomCommand,
  reducedMotion,
  nodePositionsRef,
  universeGroupRef,
}: CameraRigProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null)
  const { camera } = useThree()

  const transitioningRef = useRef(false)
  const desiredCameraPosRef = useRef(DEFAULT_CAMERA_POS.clone())
  const desiredTargetRef = useRef(DEFAULT_TARGET.clone())
  const prevResetSignalRef = useRef(resetSignal)
  const prevSelectedRef = useRef<DomainId | null>(selectedDomain)
  const prevZoomSeqRef = useRef(zoomCommand.seq)

  const radialDir = useMemo(() => new Vector3(), [])
  const zoomVec = useMemo(() => new Vector3(), [])

  useEffect(() => {
    const resetChanged = prevResetSignalRef.current !== resetSignal
    const selectionChanged = prevSelectedRef.current !== selectedDomain
    prevResetSignalRef.current = resetSignal
    prevSelectedRef.current = selectedDomain

    if (!resetChanged && !selectionChanged) return

    if (selectedDomain === null || resetChanged) {
      desiredTargetRef.current.copy(DEFAULT_TARGET)
      desiredCameraPosRef.current.copy(DEFAULT_CAMERA_POS)
      transitioningRef.current = true
      return
    }

    const worldNodePos = nodePositionsRef.current[selectedDomain].clone()
    if (universeGroupRef.current) {
      universeGroupRef.current.updateWorldMatrix(true, false)
      worldNodePos.applyMatrix4(universeGroupRef.current.matrixWorld)
    }
    desiredTargetRef.current.copy(worldNodePos)

    radialDir.set(worldNodePos.x, 0, worldNodePos.z)
    if (radialDir.lengthSq() < 0.01) {
      radialDir.set(0, 0, 1)
    } else {
      radialDir.normalize()
    }
    radialDir.y = 0.28
    radialDir.normalize()

    desiredCameraPosRef.current
      .copy(worldNodePos)
      .addScaledVector(radialDir, FOCUS_DISTANCE)

    transitioningRef.current = true
  }, [nodePositionsRef, radialDir, resetSignal, selectedDomain, universeGroupRef])

  useEffect(() => {
    if (prevZoomSeqRef.current === zoomCommand.seq) return
    prevZoomSeqRef.current = zoomCommand.seq

    const controls = controlsRef.current
    const currentTarget = controls ? controls.target : DEFAULT_TARGET

    zoomVec.copy(camera.position).sub(currentTarget)
    const currentDist = zoomVec.length()
    if (currentDist < 0.001) return

    const nextDist = Math.min(
      MAX_DISTANCE,
      Math.max(MIN_DISTANCE, currentDist + zoomCommand.delta),
    )

    zoomVec.normalize().multiplyScalar(nextDist)
    desiredTargetRef.current.copy(currentTarget)
    desiredCameraPosRef.current.copy(currentTarget).add(zoomVec)
    transitioningRef.current = true
  }, [camera, zoomCommand, zoomVec])

  useFrame((_, delta) => {
    const controls = controlsRef.current
    if (!controls || !transitioningRef.current) return

    if (reducedMotion) {
      camera.position.copy(desiredCameraPosRef.current)
      controls.target.copy(desiredTargetRef.current)
      controls.update()
      transitioningRef.current = false
      return
    }

    const alpha = Math.min(1, delta * 3.8)
    camera.position.lerp(desiredCameraPosRef.current, alpha)
    controls.target.lerp(desiredTargetRef.current, alpha)
    controls.update()

    if (
      camera.position.distanceTo(desiredCameraPosRef.current) < 0.03 &&
      controls.target.distanceTo(desiredTargetRef.current) < 0.03
    ) {
      transitioningRef.current = false
    }
  })

  return (
    <OrbitControls
      ref={controlsRef}
      enableDamping
      dampingFactor={0.06}
      enablePan={false}
      enableZoom={false}
      minDistance={MIN_DISTANCE}
      maxDistance={MAX_DISTANCE}
      rotateSpeed={0.5}
      onStart={() => {
        transitioningRef.current = false
      }}
    />
  )
}
