import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Line, OrbitControls, RoundedBox, Text } from '@react-three/drei'
import gsap from 'gsap'
import { useEffect, useMemo, useRef } from 'react'
import type { ReactNode, RefObject } from 'react'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type { ClientId, FacilityId } from '../simulation/workflowStages'

type Props = {
  stage: number
  running: boolean
  speed: number
  round: number
  selected: FacilityId | null
  guided: boolean
  focusClient: ClientId
  onSelect: (id: FacilityId | null) => void
}

const CLIENT_POSITIONS = {
  hospital: new THREE.Vector3(-10, 0, -7),
  bank: new THREE.Vector3(10, 0, -7),
  factory: new THREE.Vector3(-10, 0, 8),
  cloud: new THREE.Vector3(7, 0, 8),
}
type ClientSite = {
  id: ClientId
  position: THREE.Vector3
  pad: [number, number, number]
  rack: [number, number, number]
  workstation: [number, number, number]
  ckks: [number, number, number]
}
const CLIENTS: ClientSite[] = [
  { id: 'hospital', position: CLIENT_POSITIONS.hospital, pad: [0, 0, 3.5], rack: [-1.25, 0.1, 3.25], workstation: [0, 0.08, 3.35], ckks: [1.25, 0.08, 3.55] },
  { id: 'bank', position: CLIENT_POSITIONS.bank, pad: [0, 0, 3.5], rack: [-1.25, 0.1, 3.25], workstation: [0, 0.08, 3.35], ckks: [1.25, 0.08, 3.55] },
  { id: 'factory', position: CLIENT_POSITIONS.factory, pad: [0, 0, 4.4], rack: [-1.25, 0.1, 4.25], workstation: [0, 0.08, 4.35], ckks: [1.25, 0.08, 4.55] },
]
const folderShape = new THREE.Shape()
folderShape.moveTo(-0.32, -0.18)
folderShape.lineTo(0.32, -0.18)
folderShape.lineTo(0.32, 0.18)
folderShape.lineTo(-0.08, 0.18)
folderShape.lineTo(-0.18, 0.27)
folderShape.lineTo(-0.32, 0.27)
folderShape.closePath()
const FOLDER_GEOMETRY = new THREE.ExtrudeGeometry(folderShape, {
  depth: 0.12,
  bevelEnabled: true,
  bevelSegments: 1,
  bevelSize: 0.015,
  bevelThickness: 0.015,
})
FOLDER_GEOMETRY.center()

function getClientWorldPosition(site: ClientSite, local: [number, number, number], height = 0) {
  return site.position.clone().add(new THREE.Vector3(local[0], local[1] + height, local[2]))
}

function CameraController({
  guided,
  stage,
  selected,
  focusClient,
  controlsRef,
}: {
  guided: boolean
  stage: number
  selected: FacilityId | null
  focusClient: ClientId
  controlsRef: RefObject<OrbitControlsImpl | null>
}) {
  const { camera } = useThree()
  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return

    let position = new THREE.Vector3(0, 27, 42)
    let target = new THREE.Vector3(0, 0.5, 0)
    const clientFocusStages = [1, 2, 3, 5, 6]
    if (selected) {
      target = CLIENT_POSITIONS[selected].clone().add(new THREE.Vector3(0, 1.6, 0))
      position = target.clone().add(new THREE.Vector3(9, 10, 15))
    } else if (guided && clientFocusStages.includes(stage)) {
      const site = CLIENTS.find((candidate) => candidate.id === focusClient) ?? CLIENTS[0]
      let focusPoint = site.pad
      let height = site.id === 'factory' ? 2.4 : 1.55
      if (stage === 2) {
        focusPoint = [
          (site.workstation[0] + site.ckks[0]) / 2,
          (site.workstation[1] + site.ckks[1]) / 2,
          (site.workstation[2] + site.ckks[2]) / 2,
        ]
      } else if (stage === 3) {
        focusPoint = site.ckks
        height = 1.1
      } else if (stage === 5 || stage === 6) {
        focusPoint = site.workstation
      }
      target = getClientWorldPosition(site, focusPoint, height)
      const side = site.pad[2] > 0 ? 1 : -1
      const lateral = site.id === 'factory' ? 0 : site.id === 'bank' ? -7 : 7
      const cameraOffset = site.id === 'factory'
        ? new THREE.Vector3(0, 8, side * 11)
        : new THREE.Vector3(lateral, 6, side * 8)
      position = target.clone().add(cameraOffset)
    } else if (guided) {
      const shots = [
        { position: [0, 31, 42], target: [0, 0.5, 0] },
        { position: [-4, 24, 36], target: [0, 1, 0] },
        { position: [-4, 24, 36], target: [-2, 1, 0] },
        { position: [0, 24, 36], target: [0, 1, 0] },
        { position: [17, 18, 29], target: [4, 1.5, 4] },
        { position: [0, 29, 42], target: [0, 1, 0] },
        { position: [-4, 24, 36], target: [-2, 1, 0] },
        { position: [0, 32, 44], target: [0, 0.5, 0] },
      ]
      const shot = shots[stage]
      position = new THREE.Vector3(...shot.position)
      target = new THREE.Vector3(...shot.target)
    }

    gsap.killTweensOf(camera.position)
    gsap.killTweensOf(controls.target)
    gsap.to(camera.position, {
      x: position.x,
      y: position.y,
      z: position.z,
      duration: selected || (guided && clientFocusStages.includes(stage)) ? 1.4 : 2,
      ease: 'power2.inOut',
    })
    gsap.to(controls.target, {
      x: target.x,
      y: target.y,
      z: target.z,
      duration: selected || (guided && clientFocusStages.includes(stage)) ? 1.4 : 2,
      ease: 'power2.inOut',
      onUpdate: () => controls.update(),
    })
    return () => {
      gsap.killTweensOf(camera.position)
      gsap.killTweensOf(controls.target)
    }
  }, [camera, controlsRef, focusClient, guided, stage, selected])
  return null
}

function Ground() {
  const trees = [
    [-15, -12], [-13, -10], [-16, -3], [-7, -13], [2, -13], [14, -12],
    [16, -5], [15, 1], [-15, 3], [-16, 13], [-3, 14], [3, 13],
  ]
  return (
    <group>
      <mesh receiveShadow position={[0, -0.12, 0]}>
        <boxGeometry args={[34, 0.24, 30]} />
        <meshStandardMaterial color="#d2dccd" roughness={0.92} />
      </mesh>
      <mesh receiveShadow position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[34, 30]} />
        <meshStandardMaterial color="#d0d9ca" roughness={1} />
      </mesh>
      {[-5, 5].map((x) => (
        <mesh key={x} receiveShadow position={[x, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.3, 29]} />
          <meshStandardMaterial color="#b5beb5" roughness={0.9} />
        </mesh>
      ))}
      {[-9, 1, 11].map((z) => (
        <mesh key={z} receiveShadow position={[0, 0.03, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[33, 2]} />
          <meshStandardMaterial color="#b5beb5" roughness={0.9} />
        </mesh>
      ))}
      {[-4, 4].map((x) => [-8, 1, 11].map((z) => (
        <mesh key={`${x}-${z}`} receiveShadow position={[x, 0.05, z]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.32, 0.42, 24]} />
          <meshStandardMaterial color="#f5f1df" />
        </mesh>
      )))}
      {trees.map(([x, z], index) => (
        <Tree key={index} position={[x, 0, z]} scale={0.75 + (index % 3) * 0.12} />
      ))}
    </group>
  )
}

function ActivityRing({ position, radius, color }: { position: THREE.Vector3; radius: number; color: string }) {
  const ringRef = useRef<THREE.Mesh>(null)
  const materialRef = useRef<THREE.MeshBasicMaterial>(null)

  useFrame(({ clock }) => {
    const pulse = (Math.sin(clock.elapsedTime * 3.2) + 1) / 2
    ringRef.current?.scale.setScalar(0.96 + pulse * 0.06)
    if (materialRef.current) materialRef.current.opacity = 0.55 + pulse * 0.3
  })

  return (
    <group position={position}>
      <mesh position={[0, -0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[radius - 0.12, 56]} />
        <meshBasicMaterial color={color} transparent opacity={0.07} depthWrite={false} />
      </mesh>
      <mesh ref={ringRef} position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius - 0.17, radius, 56]} />
        <meshBasicMaterial ref={materialRef} color={color} transparent opacity={0.7} depthWrite={false} />
      </mesh>
    </group>
  )
}

function StageHighlights({ stage }: { stage: number }) {
  const clientStages = [0, 1, 2, 3, 5, 6, 7]
  const highlightClients = clientStages.includes(stage)
  const highlightCloud = stage === 4 || stage === 5 || stage === 7
  const color = stage === 0 || stage === 6 ? '#8ca67b' : stage === 4 ? '#82b3c2' : '#e2a06b'

  return (
    <group>
      {highlightClients && CLIENTS.map((site) => (
        <ActivityRing key={site.id} position={site.position.clone().setY(0.09)} radius={6.7} color={color} />
      ))}
      {highlightCloud && (
        <ActivityRing position={CLIENT_POSITIONS.cloud.clone().setY(0.09)} radius={5.05} color={color} />
      )}
    </group>
  )
}

function Tree({ position, scale = 1 }: { position: [number, number, number] | number[]; scale?: number }) {
  return (
    <group position={position as [number, number, number]} scale={scale}>
      <mesh castShadow position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.09, 0.12, 0.9, 8]} />
        <meshStandardMaterial color="#7b6855" roughness={1} />
      </mesh>
      <mesh castShadow position={[0, 1.05, 0]}>
        <sphereGeometry args={[0.48, 12, 9]} />
        <meshStandardMaterial color="#849b72" roughness={0.95} />
      </mesh>
      <mesh castShadow position={[0.22, 1.22, 0.05]}>
        <sphereGeometry args={[0.32, 12, 9]} />
        <meshStandardMaterial color="#94a984" roughness={0.95} />
      </mesh>
    </group>
  )
}

function Label({ children, position }: { children: string; position: [number, number, number] }) {
  return (
    <Text position={position} fontSize={0.36} color="#59665f" anchorX="center" anchorY="middle">
      {children}
    </Text>
  )
}

function ServerRack({ position, active = false }: { position: [number, number, number]; active?: boolean }) {
  return (
    <group position={position}>
      <mesh castShadow receiveShadow position={[0, 0.72, -0.02]}>
        <boxGeometry args={[1.12, 1.38, 0.78]} />
        <meshStandardMaterial color="#46534f" metalness={0.3} roughness={0.48} />
      </mesh>
      {[-0.52, 0.52].map((x) => (
        <RoundedBox key={x} args={[0.08, 1.35, 0.1]} radius={0.02} position={[x, 0.72, 0.4]} castShadow>
          <meshStandardMaterial color="#84918b" metalness={0.3} roughness={0.48} />
        </RoundedBox>
      ))}
      {[0.25, 0.59, 0.93].map((y, row) => (
        <group key={y}>
          <RoundedBox args={[0.86, 0.26, 0.035]} radius={0.02} position={[0, y, 0.395]} castShadow>
            <meshStandardMaterial color={active && row === 1 ? '#9bbec5' : '#6a7974'} metalness={0.22} roughness={0.5} />
          </RoundedBox>
          {[-0.25, -0.15, -0.05, 0.05, 0.15].map((x) => (
            <mesh key={x} position={[x, y, 0.417]}>
              <boxGeometry args={[0.025, 0.11, 0.008]} />
              <meshBasicMaterial color="#35423e" />
            </mesh>
          ))}
          <mesh position={[0.31, y, 0.425]}>
            <sphereGeometry args={[0.035, 8, 8]} />
            <meshBasicMaterial color={active ? '#e5a56d' : '#88ab95'} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function ClientEquipmentZone({ site, stage, focusClient }: { site: ClientSite; stage: number; focusClient: ClientId }) {
  const isFocused = site.id === focusClient
  const position: [number, number, number] = [site.pad[0], 0.04, site.pad[2]]
  const labelZ = site.pad[2] > 0 ? site.pad[2] + 1.45 : site.pad[2] - 1.45
  const activityLabels = [
    'LOCAL DATA · PRIVATE',
    'LOCAL TRAINING',
    'PARAMETER UPDATE',
    'CKKS · TENSEAL ENCRYPTION',
    'ENCRYPTED UPDATE SENT',
    'GLOBAL MODEL RECEIVED',
    'LOCAL INTRUSION DETECTION',
    'ROUND METRICS',
  ]
  return (
    <group>
      <mesh receiveShadow position={position}>
        <boxGeometry args={[4.8, 0.08, 3.4]} />
        <meshStandardMaterial color="#c2cbc1" roughness={0.82} />
      </mesh>
      <ServerRack position={site.rack} active={stage === 1 || stage === 2 || stage === 5 || stage === 6 || stage === 7} />
      <Workstation position={site.workstation} active={stage === 1 || stage === 2 || stage === 5 || stage === 6 || stage === 7} />
      <NeuralNetwork
        position={[site.workstation[0], 1.9, site.workstation[2] - 0.35]}
        active={stage === 1 || stage === 2 || stage === 5 || stage === 6}
        showLabel={isFocused}
      />
      <EncryptionDevice position={site.ckks} active={stage === 3} showLabel={isFocused && stage === 3} />
      {isFocused && stage !== 3 && (
        <Text position={[site.pad[0], 2.25, labelZ]} fontSize={0.28} color="#59665f" anchorX="center" anchorY="middle">
          {activityLabels[stage]}
        </Text>
      )}
    </group>
  )
}

function Hospital({ stage, selected, onSelect, focusClient, showLabel }: { stage: number; selected: FacilityId | null; onSelect: (id: FacilityId) => void; focusClient: ClientId; showLabel: boolean }) {
  return (
    <group position={CLIENT_POSITIONS.hospital.toArray() as [number, number, number]}>
      <SelectableGroup active={selected === 'hospital'} onClick={() => onSelect('hospital')}>
        <mesh castShadow receiveShadow position={[0, 1.25, 0]}>
          <boxGeometry args={[7, 2.5, 5]} />
          <meshStandardMaterial color="#f7f4e8" roughness={0.72} />
        </mesh>
        <mesh castShadow position={[0, 2.8, 0]}>
          <boxGeometry args={[5.2, 1.2, 4]} />
          <meshStandardMaterial color="#fbfaf4" roughness={0.7} />
        </mesh>
        <mesh position={[0, 2.1, 2.51]}>
          <boxGeometry args={[1.1, 0.16, 0.08]} />
          <meshStandardMaterial color="#77a0a8" />
        </mesh>
        <mesh position={[0, 2.1, 2.56]}>
          <boxGeometry args={[0.16, 1.1, 0.08]} />
          <meshStandardMaterial color="#77a0a8" />
        </mesh>
        {[-2.2, -1.1, 1.1, 2.2].map((x) => (
          <mesh key={x} position={[x, 1.7, 2.52]}>
            <boxGeometry args={[0.48, 0.65, 0.05]} />
            <meshStandardMaterial color="#91aeb1" metalness={0.1} roughness={0.35} />
          </mesh>
        ))}
        <mesh castShadow position={[0, 0.72, 2.56]}>
          <boxGeometry args={[1.15, 1.35, 0.12]} />
          <meshStandardMaterial color="#6e898b" metalness={0.16} roughness={0.43} />
        </mesh>
        <mesh castShadow position={[0, 1.43, 2.78]}>
          <boxGeometry args={[1.8, 0.12, 0.62]} />
          <meshStandardMaterial color="#e5e0d1" roughness={0.7} />
        </mesh>
      </SelectableGroup>
      <ClientEquipmentZone site={CLIENTS[0]} stage={stage} focusClient={focusClient} />
      {showLabel && <Label position={[0, 4.1, 0]}>HOSPITAL CLIENT</Label>}
      {showLabel && stage === 6 && <Label position={[0, 5, 0]}>LOCAL INFERENCE · BENIGN / MALICIOUS</Label>}
    </group>
  )
}

function SelectableGroup({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <group onClick={(event) => { event.stopPropagation(); onClick() }} onPointerOver={(event) => { event.stopPropagation(); document.body.style.cursor = 'pointer' }} onPointerOut={() => { document.body.style.cursor = 'default' }}>
      {active && (
        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[5.2, 5.36, 48]} />
          <meshBasicMaterial color="#df9a62" transparent opacity={0.7} />
        </mesh>
      )}
      {children}
    </group>
  )
}

function Workstation({ position, active }: { position: [number, number, number]; active: boolean }) {
  return (
    <group position={position}>
      <mesh castShadow position={[0, 0.55, 0]}>
        <boxGeometry args={[1.55, 0.12, 0.82]} />
        <meshStandardMaterial color="#a9aaa1" roughness={0.65} />
      </mesh>
      {[-0.63, 0.63].map((x) => [-0.29, 0.29].map((z) => (
        <mesh key={`${x}-${z}`} position={[x, 0.28, z]}>
          <boxGeometry args={[0.07, 0.5, 0.07]} />
          <meshStandardMaterial color="#747e78" metalness={0.2} roughness={0.6} />
        </mesh>
      )))}
      <RoundedBox args={[0.95, 0.68, 0.1]} radius={0.04} position={[0, 1.12, -0.2]} castShadow>
        <meshStandardMaterial color="#485651" metalness={0.18} roughness={0.48} />
      </RoundedBox>
      <mesh position={[0, 1.12, -0.145]}>
        <planeGeometry args={[0.82, 0.53]} />
        <meshStandardMaterial
          color={active ? '#e9b27e' : '#77939a'}
          emissive={active ? '#d4874d' : '#30464b'}
          emissiveIntensity={active ? 0.45 : 0.12}
          roughness={0.38}
        />
      </mesh>
      {active && [-0.22, 0, 0.22].map((x, index) => (
        <mesh key={x} position={[x, 1.12 + (index - 1) * 0.09, -0.137]}>
          <planeGeometry args={[0.1, 0.018]} />
          <meshBasicMaterial color="#fff4dd" />
        </mesh>
      ))}
      <mesh castShadow position={[0, 0.62, 0.19]}>
        <boxGeometry args={[0.6, 0.035, 0.24]} />
        <meshStandardMaterial color="#7c8982" roughness={0.55} />
      </mesh>
      <mesh castShadow position={[0.99, 0.35, -0.15]}>
        <boxGeometry args={[0.3, 0.66, 0.48]} />
        <meshStandardMaterial color="#65736d" metalness={0.22} roughness={0.52} />
      </mesh>
      <mesh position={[1, 0.54, 0.1]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshBasicMaterial color={active ? '#df9a62' : '#83aa8f'} />
      </mesh>
    </group>
  )
}

function NeuralNetwork({ position, active, showLabel }: { position: [number, number, number]; active: boolean; showLabel: boolean }) {
  const nodesRef = useRef<THREE.Group>(null)
  const layers: [number, number, number][][] = [
    [[-0.58, 0.15, 0], [-0.58, 0.62, 0], [-0.58, 1.09, 0]],
    [[0, 0.15, 0], [0, 0.62, 0], [0, 1.09, 0]],
    [[0.58, 0.15, 0], [0.58, 0.62, 0], [0.58, 1.09, 0]],
  ]

  useFrame(({ clock }) => {
    if (!nodesRef.current) return
    const pulse = active ? 1 + (Math.sin(clock.elapsedTime * 5) + 1) * 0.09 : 1
    nodesRef.current.children.forEach((node) => node.scale.setScalar(pulse))
  })

  return (
    <group position={position}>
      {layers.slice(0, -1).flatMap((layer, layerIndex) =>
        layer.flatMap((from, fromIndex) =>
          layers[layerIndex + 1].map((to, toIndex) => (
            <Line
              key={`edge-${layerIndex}-${fromIndex}-${toIndex}`}
              points={[from, to]}
              color={active ? '#cf9667' : '#829b99'}
              lineWidth={active ? 1.2 : 0.7}
              transparent
              opacity={active ? 0.8 : 0.48}
            />
          )),
        ),
      )}
      <group ref={nodesRef}>
        {layers.flatMap((layer, layerIndex) =>
          layer.map((point, nodeIndex) => (
            <mesh key={`node-${layerIndex}-${nodeIndex}`} position={point}>
              <sphereGeometry args={[0.085, 10, 10]} />
              <meshStandardMaterial
                color={active ? '#e5a56d' : '#91aaa1'}
                emissive={active ? '#d38c57' : '#4b615c'}
                emissiveIntensity={active ? 0.42 : 0.12}
                roughness={0.4}
              />
            </mesh>
          )),
        )}
      </group>
      {showLabel && (
        <Text position={[0, 1.42, 0]} fontSize={0.2} color="#59665f" anchorX="center" anchorY="middle">
          LOCAL NEURAL MODEL
        </Text>
      )}
    </group>
  )
}

function EncryptionDevice({ position, active, showLabel }: { position: [number, number, number]; active: boolean; showLabel: boolean }) {
  return (
    <group position={position}>
      <mesh receiveShadow position={[0, 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.95, 32]} />
        <meshStandardMaterial color={active ? '#f0d7b8' : '#cdd5cc'} />
      </mesh>
      <RoundedBox args={[0.92, 0.86, 0.72]} radius={0.08} position={[0, 0.5, 0]} castShadow>
        <meshStandardMaterial color={active ? '#df9a62' : '#697a74'} metalness={0.22} roughness={0.46} />
      </RoundedBox>
      <mesh position={[0, 0.67, 0.37]}>
        <planeGeometry args={[0.54, 0.25]} />
        <meshBasicMaterial color={active ? '#a9d2d7' : '#52615c'} />
      </mesh>
      <mesh position={[0, 0.67, 0.385]}>
        <planeGeometry args={[0.38, 0.025]} />
        <meshBasicMaterial color={active ? '#f8ead2' : '#788780'} />
      </mesh>
      <mesh position={[0, 0.34, 0.39]}>
        <boxGeometry args={[0.25, 0.17, 0.035]} />
        <meshStandardMaterial color="#46534f" metalness={0.15} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.48, 0.4]}>
        <torusGeometry args={[0.105, 0.035, 8, 16, Math.PI]} />
        <meshStandardMaterial color="#46534f" metalness={0.15} roughness={0.5} />
      </mesh>
      <mesh position={[0.3, 0.19, 0.39]}>
        <sphereGeometry args={[0.035, 8, 8]} />
        <meshBasicMaterial color={active ? '#a6d8d1' : '#d1a26f'} />
      </mesh>
      {showLabel && <Label position={[0, 1.12, 0]}>CKKS · TENSEAL</Label>}
    </group>
  )
}

function Bank({ stage, selected, onSelect }: { stage: number; selected: FacilityId | null; onSelect: (id: FacilityId) => void }) {
  return (
    <group position={CLIENT_POSITIONS.bank.toArray() as [number, number, number]}>
      <SelectableGroup active={selected === 'bank'} onClick={() => onSelect('bank')}>
        <mesh castShadow receiveShadow position={[0, 1.5, 0]}>
          <boxGeometry args={[6.8, 3, 5]} />
          <meshStandardMaterial color="#ece6d5" roughness={0.78} />
        </mesh>
        <mesh castShadow position={[0, 3.25, 0]}>
          <boxGeometry args={[5.8, 0.5, 4.2]} />
          <meshStandardMaterial color="#faf8ef" roughness={0.7} />
        </mesh>
        {[-2.2, -1.1, 1.1, 2.2].map((x) => (
          <mesh key={x} castShadow position={[x, 1.45, 2.53]}>
            <boxGeometry args={[0.7, 2.4, 0.1]} />
            <meshStandardMaterial color="#789a9a" metalness={0.18} roughness={0.4} />
          </mesh>
        ))}
        <mesh castShadow position={[0, 2.9, 2.58]}>
          <boxGeometry args={[1.4, 0.42, 0.15]} />
          <meshStandardMaterial color="#9b8d68" />
        </mesh>
        <mesh castShadow position={[0, 0.9, 2.58]}>
          <boxGeometry args={[1.15, 1.8, 0.16]} />
          <meshStandardMaterial color="#536563" metalness={0.22} roughness={0.42} />
        </mesh>
      </SelectableGroup>
      <ClientEquipmentZone site={CLIENTS[1]} stage={stage} />
      <Label position={[0, 4.25, 0]}>BANK CLIENT</Label>
      {stage === 6 && <Label position={[0, 5.1, 0]}>LOCAL INFERENCE · BENIGN / MALICIOUS</Label>}
    </group>
  )
}

function Factory({ stage, selected, onSelect }: { stage: number; selected: FacilityId | null; onSelect: (id: FacilityId) => void }) {
  return (
    <group position={CLIENT_POSITIONS.factory.toArray() as [number, number, number]}>
      <SelectableGroup active={selected === 'factory'} onClick={() => onSelect('factory')}>
        <mesh castShadow receiveShadow position={[0, 1.15, 0]}>
          <boxGeometry args={[8, 2.3, 5.2]} />
          <meshStandardMaterial color="#c9c7bc" roughness={0.82} />
        </mesh>
        {[-2.4, 0, 2.4].map((x) => (
          <mesh key={x} castShadow position={[x, 2.9, 0]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[1.8, 1.8, 4]} />
            <meshStandardMaterial color="#d7d4c7" roughness={0.82} />
          </mesh>
        ))}
        {[-2.6, 2.6].map((x) => (
          <mesh key={x} castShadow position={[x, 1.4, 2.61]}>
            <boxGeometry args={[1.2, 1.8, 0.12]} />
            <meshStandardMaterial color="#67736f" metalness={0.15} roughness={0.5} />
          </mesh>
        ))}
        {[-2.8, 2.8].map((x) => (
          <group key={x} position={[x, 3.35, -1.5]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.24, 0.3, 1.2, 10]} />
              <meshStandardMaterial color="#8c9188" roughness={0.72} />
            </mesh>
            <mesh castShadow position={[0, 0.62, 0]}>
              <cylinderGeometry args={[0.36, 0.36, 0.12, 10]} />
              <meshStandardMaterial color="#777f78" roughness={0.7} />
            </mesh>
          </group>
        ))}
      </SelectableGroup>
      <ClientEquipmentZone site={CLIENTS[2]} stage={stage} />
      <Label position={[0, 4.4, 0]}>MANUFACTURING CLIENT</Label>
      {stage === 6 && <Label position={[0, 5.2, 0]}>LOCAL INFERENCE · BENIGN / MALICIOUS</Label>}
    </group>
  )
}

function CloudDataCenter({ stage, selected, onSelect }: { stage: number; selected: FacilityId | null; onSelect: (id: FacilityId) => void }) {
  const active = stage === 4 || stage === 5 || stage === 7
  return (
    <group position={CLIENT_POSITIONS.cloud.toArray() as [number, number, number]}>
      <SelectableGroup active={selected === 'cloud'} onClick={() => onSelect('cloud')}>
        <mesh castShadow receiveShadow position={[0, 0.16, 0]}>
          <boxGeometry args={[9.4, 0.32, 7]} />
          <meshStandardMaterial color="#c2cec7" roughness={0.62} />
        </mesh>
        <mesh castShadow receiveShadow position={[0, 1.28, -3.25]}>
          <boxGeometry args={[9.2, 2.2, 0.34]} />
          <meshStandardMaterial color="#e1e9e4" roughness={0.58} />
        </mesh>
        {[-4.45, 4.45].map((x) => (
          <mesh key={x} castShadow receiveShadow position={[x, 1.18, 0]}>
            <boxGeometry args={[0.34, 1.95, 6.6]} />
            <meshStandardMaterial color="#d5dfd9" roughness={0.62} />
          </mesh>
        ))}
        <mesh castShadow position={[0, 2.28, 3.2]}>
          <boxGeometry args={[8.9, 0.3, 0.32]} />
          <meshStandardMaterial color="#dce5df" roughness={0.55} />
        </mesh>
        <mesh castShadow position={[0, 2.56, -2.55]}>
          <boxGeometry args={[9.1, 0.3, 1.4]} />
          <meshStandardMaterial color="#eef1e8" roughness={0.58} />
        </mesh>
        {[-3, 0, 3].map((x) => (
          <group key={x} position={[x, 2.84, -2.5]}>
            <mesh castShadow>
              <boxGeometry args={[1.45, 0.42, 0.9]} />
              <meshStandardMaterial color="#b9c5bf" roughness={0.65} />
            </mesh>
            {[-0.42, -0.14, 0.14, 0.42].map((z) => (
              <mesh key={z} position={[0, 0.22, z]}>
                <boxGeometry args={[1.12, 0.025, 0.035]} />
                <meshStandardMaterial color="#71817b" metalness={0.2} roughness={0.5} />
              </mesh>
            ))}
          </group>
        ))}
        {[[-3, -1.15], [0, -1.15], [3, -1.15], [-3, 1.1], [0, 1.1], [3, 1.1]].map(([x, z]) => (
          <ServerRack key={`${x}-${z}`} position={[x, 0.3, z]} active={active} />
        ))}
        {(stage === 4 || stage === 5) && <CentralProcessingConsole stage={stage} position={[0, 0.32, 2.42]} />}
      </SelectableGroup>
      <Label position={[0, 4.55, 0]}>
        {stage === 4 ? 'WEIGHTED · CIPHERTEXT' : stage === 5 ? 'AUTHORIZED DECRYPTION' : 'CENTRAL CLOUD'}
      </Label>
    </group>
  )
}

function CentralProcessingConsole({ stage, position }: { stage: number; position: [number, number, number] }) {
  const aggregating = stage === 4
  const accent = aggregating ? '#8bb9c3' : '#dfa06c'
  return (
    <group position={position}>
      <mesh castShadow position={[0, 0.32, 0]}>
        <boxGeometry args={[2.45, 0.64, 1.05]} />
        <meshStandardMaterial color="#65736d" metalness={0.24} roughness={0.48} />
      </mesh>
      <RoundedBox args={[1.78, 0.48, 0.07]} radius={0.04} position={[0, 0.76, 0.54]} castShadow>
        <meshStandardMaterial color="#35433e" metalness={0.18} roughness={0.42} />
      </RoundedBox>
      <mesh position={[0, 0.76, 0.585]}>
        <planeGeometry args={[1.56, 0.3]} />
        <meshBasicMaterial color={accent} />
      </mesh>
      <Text position={[0, 0.76, 0.6]} fontSize={0.19} color="#f8f3e7" anchorX="center" anchorY="middle">
        {aggregating ? 'WEIGHTED AVG · CKKS' : 'AUTHORIZED KEY · AGGREGATE'}
      </Text>
      {[-0.72, 0, 0.72].map((x) => (
        <mesh key={x} position={[x, 0.38, 0.55]}>
          <sphereGeometry args={[0.055, 10, 10]} />
          <meshBasicMaterial color={accent} />
        </mesh>
      ))}
    </group>
  )
}

function Packet({ color, position, scale = 1.25 }: { color: string; position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh geometry={FOLDER_GEOMETRY} castShadow receiveShadow>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.2} roughness={0.42} />
      </mesh>
      <mesh position={[0.08, -0.055, 0.076]}>
        <boxGeometry args={[0.2, 0.022, 0.008]} />
        <meshBasicMaterial color="#f7f3e7" />
      </mesh>
    </group>
  )
}

function AnimatedPackets({ stage, running, speed }: { stage: number; running: boolean; speed: number }) {
  const group = useRef<THREE.Group>(null)
  const phase = useRef(0)
  const outboundRoutes = useMemo(() => CLIENTS.map((site) => {
    const start = getClientWorldPosition(site, site.ckks, 1.5)
    const destination = CLIENT_POSITIONS.cloud.clone().add(new THREE.Vector3(0, 3.3, 2.3))
    return new THREE.CatmullRomCurve3([
      start,
      new THREE.Vector3((start.x + destination.x) / 2, 7, (start.z + destination.z) / 2),
      destination,
    ])
  }), [])
  const distributionRoutes = useMemo(() => CLIENTS.map((site) => {
    const origin = CLIENT_POSITIONS.cloud.clone().add(new THREE.Vector3(0, 2.1, 2.4))
    const destination = getClientWorldPosition(site, site.workstation, 1.65)
    return new THREE.CatmullRomCurve3([
      origin,
      new THREE.Vector3((origin.x + destination.x) / 2, 7, (origin.z + destination.z) / 2),
      destination,
    ])
  }), [])

  useFrame((_, delta) => {
    if (running) phase.current += delta * 0.9 * speed
    if (!group.current) return
    group.current.children.forEach((child, index) => {
      const clientIndex = index % CLIENTS.length
      const site = CLIENTS[clientIndex]
      const t = (phase.current * 0.45 + clientIndex / CLIENTS.length) % 1
      if (stage === 4) {
        child.position.copy(outboundRoutes[clientIndex].getPoint(t))
      } else if (stage === 5) {
        child.position.copy(distributionRoutes[clientIndex].getPoint(t))
      } else if (stage === 2) {
        const tLocal = (phase.current * 0.55 + clientIndex / CLIENTS.length) % 1
        const workstation = getClientWorldPosition(site, site.workstation, 1.55)
        const ckks = getClientWorldPosition(site, site.ckks, 1.15)
        child.position.lerpVectors(workstation, ckks, tLocal)
        child.position.y += Math.sin(tLocal * Math.PI) * 0.35
      } else if (stage === 0 || stage === 7) {
        const tLocal = (phase.current * 0.5 + clientIndex / CLIENTS.length) % 1
        const server = getClientWorldPosition(site, site.rack, 1.05)
        const workstation = getClientWorldPosition(site, site.workstation, 1.55)
        child.position.lerpVectors(stage === 0 ? server : workstation, stage === 0 ? workstation : server, tLocal)
        child.position.y += Math.sin(tLocal * Math.PI) * 0.24
      } else if (stage === 3) {
        const ckks = getClientWorldPosition(site, site.ckks, 1.15)
        child.position.set(ckks.x, ckks.y + Math.sin(phase.current * 2 + clientIndex) * 0.12, ckks.z)
      } else {
        const angle = phase.current * 1.5 + clientIndex * 2.1
        const workstation = getClientWorldPosition(site, site.workstation, stage === 1 ? 2.65 : 1.55)
        const radius = stage === 6 ? 0.72 : 0.9
        child.position.set(workstation.x + Math.cos(angle) * radius, workstation.y + (clientIndex % 2) * 0.2, workstation.z + Math.sin(angle) * radius)
      }
    })
  })

  const color = stage === 0 || stage === 6 ? '#91a980' : stage === 3 || stage === 4 ? '#78afc1' : stage === 5 ? '#d7a071' : stage === 7 ? '#86a69a' : '#e5a56d'
  return (
    <group ref={group}>
      {[0, 1, 2].map((index) => (
        <Packet key={index} color={color} position={[0, 0, 0]} />
      ))}
    </group>
  )
}

function NetworkPaths({ stage }: { stage: number }) {
  const paths = useMemo(() => CLIENTS.map((site) => {
    if (stage === 5) {
      const start = CLIENT_POSITIONS.cloud.clone().add(new THREE.Vector3(0, 2.1, 2.4))
      const destination = getClientWorldPosition(site, site.workstation, 1.65)
      return new THREE.CatmullRomCurve3([
        start,
        new THREE.Vector3((start.x + destination.x) / 2, 7, (start.z + destination.z) / 2),
        destination,
      ])
    }
    const start = getClientWorldPosition(site, site.ckks, 1.5)
    const destination = CLIENT_POSITIONS.cloud.clone().add(new THREE.Vector3(0, 3.3, 2.3))
    const mid = new THREE.Vector3((start.x + destination.x) / 2, 7, (start.z + destination.z) / 2)
    return new THREE.CatmullRomCurve3([start, mid, destination])
  }), [stage])
  if (stage !== 4 && stage !== 5) return null
  const color = stage === 4 ? '#91bac8' : '#d7a071'
  return (
    <group>
      {paths.map((curve, index) => (
        <mesh key={index}>
          <tubeGeometry args={[curve, 48, 0.045, 8, false]} />
          <meshBasicMaterial color={color} transparent opacity={0.72} />
        </mesh>
      ))}
    </group>
  )
}

export default function CityCanvas(props: Props) {
  const controlsRef = useRef<OrbitControlsImpl>(null)
  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [0, 27, 42], fov: 42, near: 0.1, far: 120 }}
      gl={{ antialias: true, alpha: false }}
      onPointerMissed={() => props.onSelect(null)}
      style={{ background: '#edf1ed' }}
    >
      <color attach="background" args={['#edf1ed']} />
      <fog attach="fog" args={['#edf1ed', 48, 82]} />
      <ambientLight intensity={0.65} />
      <hemisphereLight args={['#dfeeff', '#b8b09a', 0.82]} />
      <directionalLight
        castShadow
        position={[12, 22, 10]}
        intensity={1.9}
        color="#fff1d4"
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-20}
        shadow-camera-right={20}
        shadow-camera-top={20}
        shadow-camera-bottom={-20}
      />
      <Ground />
      <StageHighlights stage={props.stage} />
      <Hospital stage={props.stage} selected={props.selected} onSelect={props.onSelect} />
      <Bank stage={props.stage} selected={props.selected} onSelect={props.onSelect} />
      <Factory stage={props.stage} selected={props.selected} onSelect={props.onSelect} />
      <CloudDataCenter stage={props.stage} selected={props.selected} onSelect={props.onSelect} />
      <NetworkPaths stage={props.stage} />
      <AnimatedPackets stage={props.stage} running={props.running} speed={props.speed} />
      <Environment preset="city" environmentIntensity={0.32} />
      <CameraController guided={props.guided} stage={props.stage} selected={props.selected} focusClient={props.focusClient} controlsRef={controlsRef} />
      <OrbitControls
        ref={controlsRef}
        makeDefault
        enableDamping
        dampingFactor={0.08}
        minDistance={10}
        maxDistance={60}
        maxPolarAngle={Math.PI / 2.05}
        target={[0, 0.5, 0]}
      />
    </Canvas>
  )
}
