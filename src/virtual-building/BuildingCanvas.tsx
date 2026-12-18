import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import type { Property } from '../data/types'
import type { UnitOperationalStatus } from '../engine/unitOperationalStatus'
import { unitStatusMeta } from '../engine/unitOperationalStatus'

export type BuildingLayer = 'Documents' | 'Inspection' | 'Operational'

type BuildingProps = {
  property: Property
  layer: BuildingLayer
  selectedUnit: string | null
  onSelect: (unit: string) => void
  operationalStatuses: Record<string, UnitOperationalStatus>
  anomalyActive: boolean
}

const palette = {
  facade: '#e8e4dc',
  facadeLight: '#f5f2eb',
  concrete: '#aeb8bf',
  concreteDark: '#778795',
  frame: '#364b5a',
  glass: '#7ea9bb',
  glassLight: '#c3dbe2',
  landscape: '#718d75',
  paving: '#d7dfe0',
  teal: '#28a38d',
  amber: '#d3a04c',
  blue: '#4c95c5',
  red: '#dc6659',
}

export default function BuildingCanvas({ property, layer, selectedUnit, onSelect, operationalStatuses, anomalyActive }: BuildingProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [webglFailed, setWebglFailed] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' })
    } catch {
      setWebglFailed(true)
      return
    }
    setWebglFailed(false)

    const width = Math.max(canvas.clientWidth, 640)
    const height = Math.max(canvas.clientHeight, 520)
    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#eaf0f3')
    scene.fog = new THREE.Fog('#eaf0f3', 32, 70)

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 140)
    camera.position.set(18, 14 + property.floors * 0.45, 24 + property.floors * 1.05)

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.8))
    renderer.setSize(canvas.clientWidth || width, canvas.clientHeight || height, false)
    renderer.shadowMap.enabled = true
    renderer.shadowMap.type = THREE.PCFSoftShadowMap
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.055
    controls.target.set(0, property.floors * 1.12, 0)
    controls.minDistance = 12
    controls.maxDistance = 42
    controls.maxPolarAngle = Math.PI / 2.02
    controls.minPolarAngle = 0.24

    scene.add(new THREE.HemisphereLight('#ffffff', '#88989b', 2.05))
    const sun = new THREE.DirectionalLight('#fff3dc', 3.25)
    sun.position.set(12, 24, 15)
    sun.castShadow = true
    sun.shadow.mapSize.set(2048, 2048)
    sun.shadow.camera.left = -22
    sun.shadow.camera.right = 22
    sun.shadow.camera.top = 28
    sun.shadow.camera.bottom = -18
    sun.shadow.bias = -0.00025
    scene.add(sun)
    const fill = new THREE.DirectionalLight('#c6e2ee', 1.15)
    fill.position.set(-15, 10, -12)
    scene.add(fill)
    const frontFill = new THREE.DirectionalLight('#ffffff', 0.7)
    frontFill.position.set(0, 8, 18)
    scene.add(frontFill)

    const building = new THREE.Group()
    scene.add(building)
    const architecture = property.structure
    const waterProfile = property.waterTelemetry
    const effectiveFlow = property.scenario === 'operations' ? (anomalyActive ? 3.7 : 2.0) : (waterProfile?.currentFlowLpm ?? 0)
    const flowRatio = waterProfile ? effectiveFlow / Math.max(0.1, waterProfile.baselineFlowLpm) : 1
    const unitHitAreas: THREE.Mesh[] = []
    const pulseMarkers: THREE.Mesh[] = []
    const animatedDroplets: THREE.Mesh[] = []
    const floorHeight = 2.35
    const floorBase = 0.5
    const totalHeight = floorBase + property.floors * floorHeight
    const buildingWidth = 13.0
    const buildingDepth = 8.0
    const bayWidth = architecture === 'twin-tower' ? 2.2 : buildingWidth / property.unitsPerFloor
    const frontZ = buildingDepth / 2
    const centers = architecture === 'twin-tower' ? [-4.8, -2.5, 2.5, 4.8] : Array.from({ length: property.unitsPerFloor }, (_, index) => (index - (property.unitsPerFloor - 1) / 2) * bayWidth)

    const material = (color: string, roughness = 0.75, metalness = 0.02, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra })
    const mats = {
      facade: material(architecture === 'courtyard' ? '#e6e2d2' : architecture === 'twin-tower' ? '#dce3e8' : '#ead9c3', 0.9),
      facadeLight: material(architecture === 'courtyard' ? '#f4f1e7' : architecture === 'twin-tower' ? '#f3f6f7' : '#f6eadb', 0.88),
      concrete: material(architecture === 'courtyard' ? '#b7b9a8' : architecture === 'twin-tower' ? '#9baab5' : '#bd9d7d', 0.85),
      darkConcrete: material(architecture === 'courtyard' ? '#77877b' : architecture === 'twin-tower' ? '#4b5c6b' : '#91694e', 0.8),
      frame: material(architecture === 'courtyard' ? '#46594d' : architecture === 'twin-tower' ? '#263d50' : '#684f3d', 0.48, 0.48),
      glass: material(architecture === 'courtyard' ? '#83aeb0' : architecture === 'twin-tower' ? '#6593aa' : '#8aadb1', 0.18, 0.32, { transparent: true, opacity: architecture === 'twin-tower' ? 0.72 : 0.62 }),
      glassRail: material(architecture === 'twin-tower' ? '#a8c2ce' : '#c3dbe2', 0.18, 0.18, { transparent: true, opacity: 0.42 }),
      interior: material('#e6dfd2', 0.95),
      interiorWall: material('#eeeae2', 0.92),
      dark: material('#344a58', 0.6, 0.22),
      green: material('#547c63', 0.95),
      teal: material(palette.teal, 0.4, 0.12, { emissive: '#0b5a4c', emissiveIntensity: 0.55 }),
      amber: material(palette.amber, 0.42, 0.1, { emissive: '#75501a', emissiveIntensity: 0.35 }),
      blue: material(palette.blue, 0.4, 0.1, { emissive: '#154c73', emissiveIntensity: 0.38 }),
      red: material(palette.red, 0.35, 0.12, { emissive: '#8d2119', emissiveIntensity: 0.85 }),
      terracotta: material('#b96f50', 0.88),
      bronze: material('#806d53', 0.48, 0.55),
      fin: material(architecture === 'twin-tower' ? '#405a6d' : architecture === 'courtyard' ? '#718673' : '#a66b4c', 0.55, 0.3),
      noData: material('#8795a2', 0.42, 0.08, { emissive: '#35424d', emissiveIntensity: 0.25 }),
      white: new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide, depthTest: false }),
    }

    const addBox = (parent: THREE.Object3D, size: [number, number, number], position: [number, number, number], mat: THREE.Material, cast = true, receive = true) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), mat)
      mesh.position.set(...position)
      mesh.castShadow = cast
      mesh.receiveShadow = receive
      parent.add(mesh)
      return mesh
    }
    const addCylinder = (parent: THREE.Object3D, radiusTop: number, radiusBottom: number, height: number, position: [number, number, number], mat: THREE.Material, segments = 18) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radiusTop, radiusBottom, height, segments), mat)
      mesh.position.set(...position)
      mesh.castShadow = true
      mesh.receiveShadow = true
      parent.add(mesh)
      return mesh
    }
    const addLine = (parent: THREE.Object3D, points: THREE.Vector3[], radius: number, mat: THREE.Material) => {
      const curve = new THREE.CatmullRomCurve3(points)
      const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, Math.max(12, points.length * 6), radius, 8, false), mat)
      mesh.castShadow = true
      parent.add(mesh)
      return mesh
    }

    // Every apartment gets a real status badge: colour is the state, the white glyph is its meaning.
    const addUnitStatusMarker = (unitId: string, status: UnitOperationalStatus, x: number, y: number, z: number) => {
      const colorMaterial = status === 'normal' ? mats.teal
        : status === 'monitoring' ? mats.blue
        : status === 'maintenance' ? mats.amber
        : status === 'anomaly' ? mats.red
        : mats.noData
      const badge = new THREE.Mesh(new THREE.CircleGeometry(0.235, 28), colorMaterial)
      badge.position.set(x, y, z)
      badge.userData = { unitId, status }
      badge.renderOrder = 4
      building.add(badge)
      const line = (coords: Array<[number, number]>, radius = 0.022) => addLine(
        building, coords.map(([dx, dy]) => new THREE.Vector3(x + dx, y + dy, z + 0.012)), radius, mats.white,
      )
      if (status === 'normal') {
        line([[-0.105, -0.005], [-0.035, -0.075], [0.11, 0.095]], 0.026)
      } else if (status === 'monitoring') {
        line([[-0.115, 0], [-0.06, 0.055], [-0.005, 0], [0.05, -0.055], [0.115, 0]], 0.023)
      } else if (status === 'maintenance') {
        const head = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.019, 7, 16), mats.white)
        head.position.set(x - 0.055, y + 0.055, z + 0.014)
        head.renderOrder = 5
        building.add(head)
        line([[-0.012, 0.012], [0.095, -0.095]], 0.027)
      } else if (status === 'anomaly') {
        line([[-0.115, -0.09], [0, 0.12], [0.115, -0.09], [-0.115, -0.09]], 0.018)
        addBox(building, [0.034, 0.105, 0.018], [x, y - 0.005, z + 0.015], mats.white, false, false)
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), mats.white)
        dot.position.set(x, y - 0.105, z + 0.018)
        dot.renderOrder = 5
        building.add(dot)
      } else {
        addBox(building, [0.145, 0.032, 0.018], [x, y, z + 0.015], mats.white, false, false)
      }
      if (status === 'anomaly') pulseMarkers.push(badge)
      return badge
    }

    // Site base, paved arrival court and landscape beds.
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), material('#dce4e4', 1))
    ground.rotation.x = -Math.PI / 2
    ground.position.y = -0.22
    ground.receiveShadow = true
    scene.add(ground)
    addBox(building, [18.2, 0.38, 12.6], [0, 0.08, 0], mats.concrete, true, true)
    addBox(building, [16.8, 0.08, 11.3], [0, 0.31, 0], material('#c9d2d0', 0.96), false, true)

    // Entrance paving and stepping tiles.
    for (let i = 0; i < 7; i++) {
      addBox(building, [1.55, 0.055, 0.78], [0, 0.39, 6.0 + i * 0.83], material('#b7c4c5', 0.96), false, true)
    }
    addBox(building, [5.2, 0.09, 1.8], [0, 0.42, 4.65], material('#8d9fa4', 0.92), false, true)

    // Landscape beds and stylised but dimensional trees.
    const addTree = (x: number, z: number, scale = 1) => {
      addBox(building, [1.9 * scale, 0.36, 1.9 * scale], [x, 0.42, z], material('#b8c6b6', 0.98), false, true)
      addCylinder(building, 0.12 * scale, 0.19 * scale, 1.55 * scale, [x, 1.25 * scale, z], material('#806b55', 0.95), 10)
      const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 * scale, 1), mats.green)
      crown.position.set(x, 2.1 * scale, z)
      crown.scale.set(1, 1.08, 0.94)
      crown.castShadow = true
      building.add(crown)
      const crown2 = new THREE.Mesh(new THREE.IcosahedronGeometry(0.58 * scale, 1), material('#6e956f', 0.98))
      crown2.position.set(x + 0.42 * scale, 2.38 * scale, z + 0.12 * scale)
      crown2.castShadow = true
      building.add(crown2)
    }
    addTree(-8.1, 3.8, 0.95)
    addTree(8.1, 3.8, 0.95)
    addTree(-8.0, -3.7, 0.86)
    addTree(8.0, -3.8, 0.86)
    addBox(building, [2.0, 0.42, 0.8], [-7.4, 0.49, -0.8], material('#9aada0', 0.9), false, true)
    addBox(building, [2.0, 0.42, 0.8], [7.4, 0.49, -0.8], material('#9aada0', 0.9), false, true)

    // Podium and parking / service zone. The courtyard typology keeps its centre open at grade.
    if (architecture === 'courtyard') {
      addBox(building, [14.0, 0.42, 3.25], [0, 0.57, 2.45], mats.dark, true, true)
      addBox(building, [3.0, 0.42, 5.9], [-5.05, 0.57, -0.35], mats.dark, true, true)
      addBox(building, [3.0, 0.42, 5.9], [5.05, 0.57, -0.35], mats.dark, true, true)
    } else {
      addBox(building, [14.0, 0.42, 8.8], [0, 0.57, -0.15], mats.dark, true, true)
      for (let p = 0; p < 4; p++) {
        const x = -5.25 + p * 3.5
        addBox(building, [2.6, 0.045, 4.3], [x, 0.8, -0.1], material('#c6d0d0', 0.92), false, true)
        addBox(building, [0.055, 0.025, 4.0], [x - 1.25, 0.84, -0.1], material('#eef1e8', 0.9), false, false)
      }
    }

    // Ground-level lobby, glazed entrance and a light canopy establish a clear residential arrival.
    addBox(building, [4.0, 2.15, 0.16], [0, 1.72, frontZ + 0.1], mats.frame, true, false)
    addBox(building, [3.55, 1.68, 0.07], [0, 1.68, frontZ + 0.2], mats.glass, false, false)
    addBox(building, [0.1, 1.65, 0.12], [0, 1.68, frontZ + 0.26], mats.dark, false, false)
    addBox(building, [5.0, 0.16, 1.65], [0, 2.88, frontZ + 0.62], mats.concrete, true, true)
    addBox(building, [0.18, 2.2, 0.18], [-2.22, 1.72, frontZ + 0.62], mats.dark, true, true)
    addBox(building, [0.18, 2.2, 0.18], [2.22, 1.72, frontZ + 0.62], mats.dark, true, true)
    if (architecture === 'courtyard') {
      addBox(building, [5.5, 0.12, 0.15], [0, 2.98, frontZ + 1.3], mats.fin, false, false)
      addBox(building, [0.42, 0.38, 0.72], [-2.65, 0.72, frontZ + 1.25], mats.fin, false, false)
      addBox(building, [0.42, 0.38, 0.72], [2.65, 0.72, frontZ + 1.25], mats.fin, false, false)
    } else if (architecture === 'twin-tower') {
      addBox(building, [0.14, 2.55, 0.18], [-2.55, 1.72, frontZ + 0.34], mats.fin, false, false)
      addBox(building, [0.14, 2.55, 0.18], [2.55, 1.72, frontZ + 0.34], mats.fin, false, false)
      addBox(building, [5.6, 0.12, 0.55], [0, 3.02, frontZ + 0.58], mats.dark, false, false)
      // The podium reads as mixed-use through two glazed retail bays flanking the residential lobby.
      ;[-4.7, 4.7].forEach((shopX) => {
        addBox(building, [3.0, 1.42, 0.08], [shopX, 1.48, frontZ + 0.12], mats.glass, false, false)
        addBox(building, [3.16, 0.16, 0.22], [shopX, 2.28, frontZ + 0.18], mats.fin, false, false)
        addBox(building, [0.09, 1.46, 0.12], [shopX - 1.48, 1.48, frontZ + 0.2], mats.frame, false, false)
        addBox(building, [0.09, 1.46, 0.12], [shopX + 1.48, 1.48, frontZ + 0.2], mats.frame, false, false)
        addBox(building, [3.34, 0.12, 0.72], [shopX, 2.44, frontZ + 0.55], mats.dark, false, false)
      })
    } else {
      addBox(building, [5.7, 0.22, 1.95], [0, 2.95, frontZ + 0.75], mats.terracotta, true, true)
      for (let slat = 0; slat < 8; slat++) addBox(building, [0.08, 1.85, 0.12], [-2.2 + slat * 0.63, 1.73, frontZ + 1.3], mats.terracotta, false, false)
    }

    // Residential floors use three genuinely different plan forms and massing systems.
    // Aster: U-shaped courtyard wings. Meridian: two towers over a shared podium.
    // Lakeview: floor plates progressively step back to form usable terraces.
    for (let floor = 1; floor <= property.floors; floor++) {
      const baseY = 0.86 + (floor - 1) * floorHeight
      const step = floor - 1
      const floorWidth = architecture === 'terraced' ? buildingWidth - step * 0.9 : buildingWidth
      const floorDepth = architecture === 'courtyard' ? 3.45 : architecture === 'terraced' ? buildingDepth - step * 0.34 : buildingDepth
      const floorCenterZ = architecture === 'courtyard' ? 2.2 : architecture === 'terraced' ? -step * 0.2 : 0
      const floorFrontZ = floorCenterZ + floorDepth / 2
      const floorBayWidth = architecture === 'twin-tower' ? 2.2 : floorWidth / property.unitsPerFloor
      const floorCenters = architecture === 'twin-tower'
        ? [-4.8, -2.5, 2.5, 4.8]
        : Array.from({ length: property.unitsPerFloor }, (_, index) => (index - (property.unitsPerFloor - 1) / 2) * floorBayWidth)

      if (architecture === 'courtyard') {
        // A front residential bar and two deep side wings make a visible open U.
        addBox(building, [buildingWidth + 0.48, 0.2, floorDepth + 0.36], [0, baseY, floorCenterZ], floor % 2 ? mats.concrete : mats.facadeLight, true, true)
        addBox(building, [2.85, 0.2, 5.9], [-5.05, baseY, -0.35], mats.concrete, true, true)
        addBox(building, [2.85, 0.2, 5.9], [5.05, baseY, -0.35], mats.concrete, true, true)
        addBox(building, [buildingWidth, 0.075, floorDepth - 0.25], [0, baseY + 0.14, floorCenterZ], mats.interior, false, true)
        // Low garden-wing walls and repeated openings face the planted court.
        ;[-6.45, -3.65, 3.65, 6.45].forEach((x) => addBox(building, [0.16, 2.04, 5.8], [x, baseY + 1.17, -0.35], mats.facade, true, true))
        ;[-5.05, 5.05].forEach((x) => {
          addBox(building, [2.85, 2.0, 0.18], [x, baseY + 1.17, -3.28], mats.facadeLight, true, true)
          for (let opening = 0; opening < 3; opening++) {
            addBox(building, [0.95, 1.1, 0.06], [x, baseY + 1.22, -2.55 + opening * 1.75], mats.glass, false, false)
          }
        })
      } else if (architecture === 'twin-tower') {
        // Two independently readable tower plates with a central light court.
        ;[-3.55, 3.55].forEach((x) => {
          addBox(building, [5.25, 0.2, floorDepth + 0.36], [x, baseY, floorCenterZ], floor % 2 ? mats.concrete : mats.facadeLight, true, true)
          addBox(building, [5.0, 0.075, floorDepth - 0.25], [x, baseY + 0.14, floorCenterZ], mats.interior, false, true)
          addBox(building, [5.25, 2.03, 0.22], [x, baseY + 1.17, -floorDepth / 2 + 0.13], mats.facadeLight, true, true)
          addBox(building, [0.2, 2.04, floorDepth], [x - 2.62, baseY + 1.17, floorCenterZ], mats.facade, true, true)
          addBox(building, [0.2, 2.04, floorDepth], [x + 2.62, baseY + 1.17, floorCenterZ], mats.facade, true, true)
        })
        // A glazed link at the upper-middle levels makes the twin-tower form explicit.
        if (floor === 3 || floor === 4) {
          addBox(building, [2.15, 0.28, 1.25], [0, baseY + 1.28, 0.45], mats.glass, true, true)
          addBox(building, [2.22, 0.055, 1.32], [0, baseY + 1.45, 0.45], mats.glassRail, false, false)
          addBox(building, [0.08, 0.66, 1.22], [-1.02, baseY + 1.78, 0.45], mats.frame, false, false)
          addBox(building, [0.08, 0.66, 1.22], [1.02, baseY + 1.78, 0.45], mats.frame, false, false)
        }
      } else {
        addBox(building, [floorWidth + 0.48, 0.2, floorDepth + 0.36], [0, baseY, floorCenterZ], floor % 2 ? mats.concrete : mats.facadeLight, true, true)
        addBox(building, [floorWidth, 0.075, floorDepth - 0.25], [0, baseY + 0.14, floorCenterZ], mats.interior, false, true)
        addBox(building, [floorWidth, 2.03, 0.22], [0, baseY + 1.17, floorCenterZ - floorDepth / 2 + 0.13], mats.facadeLight, true, true)
        addBox(building, [0.2, 2.04, floorDepth], [-floorWidth / 2 + 0.08, baseY + 1.17, floorCenterZ], mats.facade, true, true)
        addBox(building, [0.2, 2.04, floorDepth], [floorWidth / 2 - 0.08, baseY + 1.17, floorCenterZ], mats.facade, true, true)
      }

      // Structural piers are aligned with the actual apartment bays, not a generic façade grid.
      if (architecture === 'twin-tower') {
        ;[-3.65, 3.65].forEach((x) => addBox(building, [0.16, 2.13, 0.28], [x, baseY + 1.17, floorFrontZ - 0.18], mats.darkConcrete, true, true))
      } else {
        for (let bay = 0; bay <= property.unitsPerFloor; bay++) {
          const x = -floorWidth / 2 + bay * floorBayWidth
          addBox(building, [0.18, 2.13, 0.28], [x, baseY + 1.17, floorFrontZ - 0.18], mats.darkConcrete, true, true)
        }
      }

      floorCenters.forEach((x, index) => {
        const unitNumber = `${floor}0${index + 1}`
        const unitId = `${property.block}-${unitNumber}`
        const isSelected = selectedUnit === unitId
        const isDocFlag = layer === 'Documents' && property.scenario === 'documents' && floor === 3 && index === 2
        const isInspectionFlag = layer === 'Inspection' && property.scenario === 'operations' && floor === 3 && index === 3
        const roomCenterZ = architecture === 'courtyard' ? floorCenterZ : floorCenterZ - 0.05
        const roomBackZ = architecture === 'courtyard' ? 1.35 : roomCenterZ - 0.95
        const roomFrontZ = architecture === 'courtyard' ? 3.05 : roomCenterZ + 1.75

        // Unit floor and compact internal partitions preserve a readable cutaway.
        addBox(building, [floorBayWidth - 0.2, 0.08, floorDepth - 0.45], [x, baseY + 0.2, roomCenterZ], isSelected ? mats.teal : mats.interior, false, true)
        if (index < property.unitsPerFloor - 1 && (architecture !== 'twin-tower' || index === 0 || index === 2)) {
          const dividerX = architecture === 'twin-tower' ? (index === 0 ? -3.65 : 3.65) : x + floorBayWidth / 2
          addBox(building, [0.09, 1.92, floorDepth - 0.65], [dividerX, baseY + 1.17, roomCenterZ], mats.interiorWall, false, true)
        }

        // Interior furniture reads as scale without pretending to be a detailed BIM interior.
        addBox(building, [Math.min(1.1, floorBayWidth * 0.42), 0.52, 0.64], [x - floorBayWidth * 0.16, baseY + 0.53, roomBackZ], material('#a6aaa2', 0.95), false, false)
        addBox(building, [0.08, 0.5, 0.68], [x - floorBayWidth * 0.38, baseY + 0.75, roomBackZ], material('#8c9a9b', 0.9), false, false)
        addBox(building, [Math.min(0.82, floorBayWidth * 0.38), 0.12, 0.72], [x + floorBayWidth * 0.18, baseY + 0.32, roomFrontZ - 0.3], material('#c8bba6', 0.92), false, false)

        // Unit glazing and balcony geometry adapts to the structural typology.
        addBox(building, [floorBayWidth - 0.48, 1.44, 0.075], [x, baseY + 1.27, floorFrontZ - 0.12], mats.glass, false, true)
        addBox(building, [0.075, 1.5, 0.12], [x, baseY + 1.27, floorFrontZ - 0.04], mats.frame, false, false)
        addBox(building, [floorBayWidth - 0.48, 0.075, 0.12], [x, baseY + 0.53, floorFrontZ - 0.04], mats.frame, false, false)
        addBox(building, [floorBayWidth - 0.48, 0.075, 0.12], [x, baseY + 1.99, floorFrontZ - 0.04], mats.frame, false, false)
        addBox(building, [0.055, 1.34, 0.13], [x - floorBayWidth * 0.25, baseY + 1.27, floorFrontZ - 0.035], mats.frame, false, false)
        addBox(building, [0.055, 1.34, 0.13], [x + floorBayWidth * 0.25, baseY + 1.27, floorFrontZ - 0.035], mats.frame, false, false)
        const balconyDepth = architecture === 'terraced' ? 1.72 : architecture === 'courtyard' ? 1.15 : 0.92
        const balconyProjection = architecture === 'terraced' ? 0.72 : architecture === 'courtyard' ? 0.52 : 0.4
        addBox(building, [floorBayWidth - 0.18, 0.15, balconyDepth], [x, baseY + 0.25, floorFrontZ + balconyProjection], mats.concrete, true, true)

        if (architecture === 'twin-tower') {
          addBox(building, [floorBayWidth - 0.25, 0.48, 0.075], [x, baseY + 0.59, floorFrontZ + 0.82], mats.dark, false, false)
          addBox(building, [floorBayWidth - 0.25, 0.055, 0.1], [x, baseY + 0.86, floorFrontZ + 0.82], mats.bronze, false, false)
          for (let rail = 0; rail < 5; rail++) addBox(building, [0.025, 0.39, 0.035], [x - (floorBayWidth - 0.32) / 2 + rail * (floorBayWidth - 0.32) / 4, baseY + 0.67, floorFrontZ + 0.82], mats.bronze, false, false)
          addBox(building, [0.12, 2.12, 0.16], [x - floorBayWidth * 0.42, baseY + 1.2, floorFrontZ - 0.01], mats.fin, false, false)
          addBox(building, [0.12, 2.12, 0.16], [x + floorBayWidth * 0.42, baseY + 1.2, floorFrontZ - 0.01], mats.fin, false, false)
        } else if (architecture === 'terraced') {
          addBox(building, [floorBayWidth - 0.25, 0.58, 0.12], [x, baseY + 0.58, floorFrontZ + 1.38], mats.terracotta, false, false)
          addBox(building, [floorBayWidth - 0.18, 0.07, 0.13], [x, baseY + 0.91, floorFrontZ + 1.38], mats.frame, false, false)
          for (let screen = 0; screen < 6; screen++) addBox(building, [0.065, 0.78, 0.12], [x - (floorBayWidth - 0.28) / 2 + screen * (floorBayWidth - 0.28) / 5, baseY + 1.0, floorFrontZ + 1.43], mats.terracotta, false, false)
          addBox(building, [floorBayWidth + 0.12, 0.13, 0.82], [x, baseY + 2.1, floorFrontZ + 0.52], mats.facade, false, false)
          // Each stepped setback creates a planted terrace rather than a flat roof edge.
          addBox(building, [floorBayWidth - 0.2, 0.16, 0.58], [x, baseY + 0.18, floorFrontZ - 0.95], mats.green, false, false)
          for (let plant = 0; plant < 3; plant++) {
            const shrub = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 1), mats.green)
            shrub.position.set(x - 0.45 + plant * 0.45, baseY + 0.42, floorFrontZ - 0.95)
            shrub.scale.set(1, 0.7, 0.8)
            building.add(shrub)
          }
        } else {
          addBox(building, [floorBayWidth - 0.25, 0.73, 0.07], [x, baseY + 0.72, floorFrontZ + 1.12], mats.glassRail, false, false)
          addBox(building, [floorBayWidth - 0.18, 0.055, 0.11], [x, baseY + 1.1, floorFrontZ + 1.12], mats.fin, false, false)
          addBox(building, [0.045, 0.72, 0.1], [x - floorBayWidth / 2 + 0.12, baseY + 0.72, floorFrontZ + 1.12], mats.frame, false, false)
          addBox(building, [0.045, 0.72, 0.1], [x + floorBayWidth / 2 - 0.12, baseY + 0.72, floorFrontZ + 1.12], mats.frame, false, false)
          addBox(building, [0.92, 0.22, 0.34], [x - floorBayWidth * 0.28, baseY + 0.39, floorFrontZ + 1.04], material('#87958a', 0.95), false, false)
          const planterLeaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 1), material('#6e9472', 0.96))
          planterLeaves.position.set(x - floorBayWidth * 0.28, baseY + 0.61, floorFrontZ + 1.03)
          planterLeaves.scale.set(1.65, 0.68, 0.72)
          building.add(planterLeaves)
          addBox(building, [0.08, 2.05, 0.13], [x - floorBayWidth * 0.42, baseY + 1.2, floorFrontZ - 0.02], mats.fin, false, false)
        }

        if (isDocFlag || isInspectionFlag) {
          const markerMat = isDocFlag ? mats.amber : mats.blue
          const marker = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.075, 10, 28), markerMat)
          marker.position.set(x + 0.5, baseY + 1.65, floorFrontZ + (architecture === 'terraced' ? 1.68 : 1.25))
          marker.rotation.x = 0.12
          building.add(marker)
        }
        if (isInspectionFlag) {
          const dampPatch = new THREE.Mesh(new THREE.CircleGeometry(0.33, 28), material('#5da4cb', 0.4, 0.05, { transparent: true, opacity: 0.75, emissive: '#164b6a', emissiveIntensity: 0.25, side: THREE.DoubleSide }))
          dampPatch.position.set(x + 0.55, baseY + 1.0, floorFrontZ + 0.025)
          building.add(dampPatch)
          const marker = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), mats.blue)
          marker.position.set(x + 0.55, baseY + 1.46, floorFrontZ + 0.14)
          building.add(marker)
        }

        const status = operationalStatuses[unitId] ?? 'no-data'
        addUnitStatusMarker(unitId, status, x + Math.min(0.82, floorBayWidth * 0.28), baseY + 1.72, floorFrontZ + (architecture === 'terraced' ? 1.86 : architecture === 'courtyard' ? 1.58 : 1.18))

        const hit = new THREE.Mesh(
          new THREE.BoxGeometry(floorBayWidth - 0.16, 1.94, floorDepth - 0.5),
          new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.001, depthWrite: false, colorWrite: false, side: THREE.DoubleSide }),
        )
        hit.position.set(x, baseY + 1.17, roomCenterZ)
        hit.userData = { unitId, floor, status }
        building.add(hit)
        unitHitAreas.push(hit)
      })

      // Floor-edge bands follow the appropriate massing: wing edges, split towers or terrace setback.
      if (architecture === 'courtyard') {
        addBox(building, [buildingWidth + 0.55, 0.11, 0.19], [0, baseY + 2.22, floorFrontZ + 0.02], mats.dark, false, false)
        ;[-5.05, 5.05].forEach((x) => addBox(building, [0.2, 0.11, 5.95], [x, baseY + 2.22, -0.35], mats.dark, false, false))
      } else if (architecture === 'twin-tower') {
        ;[-3.55, 3.55].forEach((x) => addBox(building, [5.5, 0.11, 0.19], [x, baseY + 2.22, floorFrontZ + 0.02], mats.dark, false, false))
      } else {
        addBox(building, [floorWidth + 0.55, 0.11, 0.19], [0, baseY + 2.22, floorFrontZ + 0.02], mats.dark, false, false)
      }
    }

    // The Aster courtyard contains planted seating and a small water feature visible from orbit.
    if (architecture === 'courtyard') {
      addBox(building, [5.2, 0.12, 3.7], [0, 0.43, -0.62], material('#789779', 0.98), false, true)
      addBox(building, [2.25, 0.12, 1.25], [0, 0.51, -0.65], material('#78b7bd', 0.22, 0.18, { transparent: true, opacity: 0.83 }), false, false)
      ;[-2.25, 2.25].forEach((x) => {
        addBox(building, [0.75, 0.24, 0.24], [x, 0.58, -0.58], mats.dark, false, false)
        addCylinder(building, 0.075, 0.11, 1.1, [x, 1.1, -1.18], mats.darkConcrete, 10)
        const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(0.52, 1), mats.green)
        crown.position.set(x, 1.82, -1.18)
        crown.scale.set(1, 1.15, 0.95)
        building.add(crown)
      })
    }

    // Vertical service cores are placed inside each typology's actual structural mass.
    if (architecture === 'twin-tower') {
      ;[-3.55, 3.55].forEach((coreX) => {
        addBox(building, [1.05, property.floors * floorHeight + 0.15, 1.65], [coreX, floorBase + property.floors * floorHeight / 2, -2.6], material('#7d929d', 0.5, 0.16, { transparent: true, opacity: 0.72 }), true, true)
        addBox(building, [0.9, 0.16, 1.82], [coreX, totalHeight + 0.22, -2.6], mats.dark, true, true)
      })
    } else {
      const coreX = architecture === 'courtyard' ? 5.05 : buildingWidth / 2 - 0.55
      const coreZ = architecture === 'courtyard' ? -1.15 : -2.6
      addBox(building, [1.05, property.floors * floorHeight + 0.15, 1.65], [coreX, floorBase + property.floors * floorHeight / 2, coreZ], material('#7d929d', 0.5, 0.16, { transparent: true, opacity: 0.72 }), true, true)
      addBox(building, [0.9, 0.16, 1.82], [coreX, totalHeight + 0.22, coreZ], mats.dark, true, true)
    }
    for (let floor = 0; floor < property.floors; floor++) {
      const y = 1.4 + floor * floorHeight
      const corePositions = architecture === 'twin-tower' ? [-3.55, 3.55] : [architecture === 'courtyard' ? 5.05 : buildingWidth / 2 - 0.55]
      corePositions.forEach((coreX) => {
        const coreZ = architecture === 'courtyard' ? -1.15 : -2.6
        addBox(building, [0.88, 0.055, 0.85], [coreX, y, coreZ + 0.65], material('#bdcbd0', 0.65), false, false)
        addBox(building, [0.76, 0.05, 0.56], [coreX, y + 0.35, coreZ + 0.18], material('#718693', 0.55), false, false)
      })
    }

    // Roofs follow the same massing: open courtyard wings, twin crowns, or a reduced terrace plate.
    const roofY = floorBase + property.floors * floorHeight + 0.12
    const topWidth = buildingWidth - (property.floors - 1) * 0.9
    const topDepth = buildingDepth - (property.floors - 1) * 0.34
    const topZ = -(property.floors - 1) * 0.2
    if (architecture === 'courtyard') {
      addBox(building, [buildingWidth + 0.65, 0.22, 3.75], [0, roofY, 2.2], mats.darkConcrete, true, true)
      addBox(building, [3.0, 0.22, 6.2], [-5.05, roofY, -0.35], mats.darkConcrete, true, true)
      addBox(building, [3.0, 0.22, 6.2], [5.05, roofY, -0.35], mats.darkConcrete, true, true)
      addBox(building, [buildingWidth + 0.65, 0.88, 0.18], [0, roofY + 0.52, 0.32], mats.facade, true, true)
      ;[-6.45, 6.45].forEach((x) => addBox(building, [0.18, 0.88, 5.9], [x, roofY + 0.52, -0.35], mats.facade, true, true))
      addBox(building, [2.1, 1.4, 1.8], [5.05, roofY + 0.9, -2.25], mats.facadeLight, true, true)
      addBox(building, [2.18, 0.12, 1.9], [5.05, roofY + 1.62, -2.25], mats.dark, true, true)
    } else if (architecture === 'twin-tower') {
      ;[-3.55, 3.55].forEach((x) => {
        addBox(building, [5.55, 0.22, buildingDepth + 0.55], [x, roofY, 0], mats.darkConcrete, true, true)
        addBox(building, [5.55, 0.88, 0.18], [x, roofY + 0.52, -buildingDepth / 2], mats.facade, true, true)
        addBox(building, [0.18, 0.88, buildingDepth], [x - 2.78, roofY + 0.52, 0], mats.facade, true, true)
        addBox(building, [0.18, 0.88, buildingDepth], [x + 2.78, roofY + 0.52, 0], mats.facade, true, true)
      })
      addBox(building, [2.4, 0.2, 1.6], [0, roofY + 0.18, 0.4], mats.glassRail, false, false)
      addBox(building, [2.1, 1.4, 1.8], [5.05, roofY + 0.9, -2.5], mats.facadeLight, true, true)
      addBox(building, [2.18, 0.12, 1.9], [5.05, roofY + 1.62, -2.5], mats.dark, true, true)
    } else {
      addBox(building, [topWidth + 0.65, 0.22, topDepth + 0.55], [0, roofY, topZ], mats.darkConcrete, true, true)
      addBox(building, [topWidth + 0.65, 0.88, 0.18], [0, roofY + 0.52, topZ - topDepth / 2], mats.facade, true, true)
      addBox(building, [0.18, 0.88, topDepth], [-topWidth / 2, roofY + 0.52, topZ], mats.facade, true, true)
      addBox(building, [0.18, 0.88, topDepth], [topWidth / 2, roofY + 0.52, topZ], mats.facade, true, true)
      addBox(building, [2.1, 1.4, 1.8], [topWidth / 2 - 1.4, roofY + 0.9, topZ - 1.3], mats.facadeLight, true, true)
      addBox(building, [2.18, 0.12, 1.9], [topWidth / 2 - 1.4, roofY + 1.62, topZ - 1.3], mats.dark, true, true)
    }
    const tankMat = material('#6f9eaa', 0.3, 0.3)
    const tankX = architecture === 'twin-tower' ? -3.55 : architecture === 'courtyard' ? -5.05 : -3.2
    const tankZ = architecture === 'courtyard' ? -2.15 : architecture === 'terraced' ? -2.6 : -2.2
    addCylinder(building, 0.86, 0.86, 1.55, [tankX, roofY + 1.05, tankZ], tankMat, 28)
    addCylinder(building, 0.88, 0.88, 0.12, [tankX, roofY + 1.84, tankZ], mats.dark, 28)
    addCylinder(building, 0.09, 0.09, 0.7, [tankX, roofY + 2.15, tankZ], mats.frame, 14)
    if (architecture === 'courtyard') {
      // Planted communal roof deck and timber-look pergola.
      for (let i = 0; i < 5; i++) {
        const x = -2.7 + i * 1.35
        addBox(building, [0.09, 1.15, 0.09], [x, roofY + 0.67, 1.15], mats.fin, false, false)
        addBox(building, [0.09, 1.15, 0.09], [x, roofY + 0.67, 2.15], mats.fin, false, false)
        addBox(building, [0.1, 0.08, 1.1], [x, roofY + 1.25, 1.65], mats.fin, false, false)
      }
      addBox(building, [6.0, 0.12, 0.12], [0, roofY + 1.28, 1.15], mats.fin, false, false)
      addBox(building, [6.0, 0.12, 0.12], [0, roofY + 1.28, 2.15], mats.fin, false, false)
    } else if (architecture === 'twin-tower') {
      for (let i = 0; i < 9; i++) addBox(building, [0.11, 1.9, 0.16], [-5.8 + i * 0.57, roofY + 1.0, -3.72], mats.fin, false, false)
      for (let i = 0; i < 4; i++) addBox(building, [1.65, 0.07, 0.78], [-1.65 + i * 1.15, roofY + 0.24, 1.55], material('#405d70', 0.28, 0.4), false, false)
    } else {
      // Terraced roof deck, pergola fins and rainwater-harvesting screen.
      for (let i = 0; i < 7; i++) addBox(building, [0.12, 1.2, 0.18], [-3.0 + i * 1.0, roofY + 0.68, tankZ + 3.8], mats.terracotta, false, false)
      addBox(building, [7.1, 0.14, 1.05], [0, roofY + 1.32, tankZ + 3.8], mats.facade, false, false)
      addBox(building, [topWidth - 1.0, 0.1, 1.05], [0, roofY + 0.28, topZ + topDepth / 2 - 1.1], mats.green, false, false)
    }

    // Building-specific water riser; blue indicates normal flow and red identifies the Lakeview alert.
    const hasWaterAnomaly = property.scenario === 'operations' && anomalyActive && layer === 'Operational'
    const pipeMaterial = material('#4f93a5', 0.28, 0.54)
    const alertPipeMaterial = mats.red
    const pipeX = buildingWidth / 2 + 0.38
    const pipeZ = frontZ + 1.02
    // Ground inlet and booster-pump segment feed the metered building riser.
    addLine(building, [
      new THREE.Vector3(pipeX + 2.15, 0.92, pipeZ + 0.18),
      new THREE.Vector3(pipeX + 0.9, 0.92, pipeZ + 0.18),
      new THREE.Vector3(pipeX, 0.92, pipeZ + 0.18),
      new THREE.Vector3(pipeX, 0.92, pipeZ),
      new THREE.Vector3(pipeX, 1.12, pipeZ),
    ], 0.075, pipeMaterial)
    addBox(building, [0.58, 0.58, 0.56], [pipeX + 1.05, 1.18, pipeZ + 0.18], mats.dark, true, true)
    addCylinder(building, 0.16, 0.16, 0.2, [pipeX + 1.05, 1.18, pipeZ + 0.48], mats.bronze, 16)
    // Rooftop storage tank header joins the top of the riser; floor take-offs then branch from it.
    addLine(building, [
      new THREE.Vector3(tankX + 0.82, roofY + 0.3, tankZ + 0.25),
      new THREE.Vector3(tankX + 0.82, roofY + 0.3, pipeZ),
      new THREE.Vector3(pipeX, roofY + 0.3, pipeZ),
    ], 0.07, pipeMaterial)
    addCylinder(building, 0.09, 0.09, property.floors * floorHeight + 1.15, [pipeX, floorBase + property.floors * floorHeight / 2, pipeZ], pipeMaterial, 20)
    addCylinder(building, 0.19, 0.19, 0.16, [pipeX, 0.92, pipeZ], mats.dark, 18)
    // Main inlet meter and isolating valve make the hydraulic path legible in the twin.
    addBox(building, [0.72, 0.62, 0.22], [pipeX - 0.12, 1.43, pipeZ + 0.06], mats.dark, true, true)
    const meterFace = new THREE.Mesh(new THREE.CircleGeometry(0.22, 28), hasWaterAnomaly ? mats.red : mats.blue)
    meterFace.position.set(pipeX - 0.12, 1.43, pipeZ + 0.181)
    meterFace.renderOrder = 4
    building.add(meterFace)
    const meterHand = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.17, 0.02), mats.white)
    meterHand.position.set(pipeX - 0.12, 1.47, pipeZ + 0.2)
    meterHand.rotation.z = hasWaterAnomaly ? -0.82 : -0.32
    meterHand.renderOrder = 5
    building.add(meterHand)
    addCylinder(building, 0.16, 0.16, 0.18, [pipeX, 0.92, pipeZ + 0.17], mats.bronze, 12).rotation.z = Math.PI / 2
    // Complete distribution topology: inlet meter -> vertical riser -> floor manifold ->
    // individual apartment branches. Each branch terminates at the corresponding unit bay.
    // The same floor geometry calculations are reused so stepped terraces stay connected.
    addLine(building, [
      new THREE.Vector3(pipeX, 0.96, pipeZ + 0.17),
      new THREE.Vector3(pipeX, 0.96, pipeZ),
      new THREE.Vector3(pipeX, floorBase + property.floors * floorHeight + 0.25, pipeZ),
    ], 0.09, pipeMaterial)
    for (let floor = 1; floor <= property.floors; floor++) {
      const baseY = 0.86 + (floor - 1) * floorHeight
      const step = floor - 1
      const floorWidth = architecture === 'terraced' ? buildingWidth - step * 0.9 : buildingWidth
      const floorDepth = architecture === 'courtyard' ? 3.45 : architecture === 'terraced' ? buildingDepth - step * 0.34 : buildingDepth
      const floorCenterZ = architecture === 'courtyard' ? 2.2 : architecture === 'terraced' ? -step * 0.2 : 0
      const floorFrontZ = floorCenterZ + floorDepth / 2
      const floorBayWidth = architecture === 'twin-tower' ? 2.2 : floorWidth / property.unitsPerFloor
      const floorCenters = architecture === 'twin-tower'
        ? [-4.8, -2.5, 2.5, 4.8]
        : Array.from({ length: property.unitsPerFloor }, (_, index) => (index - (property.unitsPerFloor - 1) / 2) * floorBayWidth)
      const balconyDepth = architecture === 'terraced' ? 1.72 : architecture === 'courtyard' ? 1.15 : 0.92
      const balconyProjection = architecture === 'terraced' ? 0.72 : architecture === 'courtyard' ? 0.52 : 0.4
      const serviceZ = floorFrontZ + balconyProjection + balconyDepth * 0.42
      const branchY = baseY + 0.48
      const manifoldStartX = Math.min(...floorCenters) - floorBayWidth * 0.42
      const manifoldEndX = Math.max(...floorCenters) + floorBayWidth * 0.42
      addLine(building, [
        new THREE.Vector3(pipeX, branchY, pipeZ),
        new THREE.Vector3(pipeX, branchY, serviceZ),
        new THREE.Vector3(manifoldEndX, branchY, serviceZ),
        new THREE.Vector3(manifoldStartX, branchY, serviceZ),
      ], 0.052, pipeMaterial)
      // Individual take-offs include a visible isolation valve and a short riser into each apartment.
      floorCenters.forEach((unitX, index) => {
        const unitFrontZ = floorFrontZ + balconyProjection + 0.08
        const affectedTakeoff = hasWaterAnomaly && index === property.unitsPerFloor - 1 && floor >= 2 && floor <= 4
        addLine(building, [
          new THREE.Vector3(unitX, branchY, serviceZ),
          new THREE.Vector3(unitX, branchY, unitFrontZ),
          new THREE.Vector3(unitX, baseY + 0.34, unitFrontZ),
        ], 0.038, affectedTakeoff ? alertPipeMaterial : pipeMaterial)
        const valve = addCylinder(building, 0.065, 0.065, 0.12, [unitX, branchY, serviceZ], mats.bronze, 12)
        valve.rotation.z = Math.PI / 2
        const tag = new THREE.Mesh(new THREE.SphereGeometry(0.045, 10, 8), affectedTakeoff ? mats.red : mats.blue)
        tag.position.set(unitX, baseY + 0.34, unitFrontZ + 0.04)
        building.add(tag)
      })
      addCylinder(building, 0.07, 0.07, 0.12, [pipeX, branchY, pipeZ], mats.dark, 12).rotation.z = Math.PI / 2
      // Small capped branch at the manifold end makes the distribution boundary explicit.
      addCylinder(building, 0.055, 0.055, 0.09, [manifoldStartX, branchY, serviceZ], mats.bronze, 12).rotation.z = Math.PI / 2
    }

    if (hasWaterAnomaly) {
      // Pulse at the three apartment take-offs actually correlated with the demo reports.
      ;[2, 3, 4].forEach((floor) => {
        const step = floor - 1
        const floorDepth = architecture === 'terraced' ? buildingDepth - step * 0.34 : buildingDepth
        const floorCenterZ = architecture === 'terraced' ? -step * 0.2 : 0
        const floorFrontZ = floorCenterZ + floorDepth / 2
        const balconyProjection = architecture === 'terraced' ? 0.72 : 0.52
        const y = 0.86 + (floor - 1) * floorHeight + 0.48
        const unitX = architecture === 'twin-tower' ? 4.8 : (buildingWidth - step * (architecture === 'terraced' ? 0.9 : 0)) / property.unitsPerFloor * 1.5
        const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 8, 24), mats.red)
        ring.position.set(unitX, y + 0.1, floorFrontZ + balconyProjection + 0.9)
        ring.rotation.x = 0.12
        building.add(ring)
        pulseMarkers.push(ring)
      })
    }
    // Visible animated flow is present on all three properties, not just the anomaly case.
    if (layer === 'Operational') {
      const dropletMat = hasWaterAnomaly
        ? material('#ff9c72', 0.25, 0.1, { emissive: '#b83d25', emissiveIntensity: 0.9 })
        : material('#83d4e4', 0.22, 0.15, { emissive: '#1b7890', emissiveIntensity: 0.65 })
      const dropletCount = hasWaterAnomaly ? 6 : 4
      for (let i = 0; i < dropletCount; i++) {
        const droplet = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), dropletMat)
        droplet.position.set(pipeX, 1.05 + i * 1.65, pipeZ + 0.13)
        building.add(droplet)
        animatedDroplets.push(droplet)
      }
    }

    // Landscape lighting bollards add scale and a finished site presentation.
    const bollardMat = material('#e3d7a9', 0.28, 0.1, { emissive: '#b9a36c', emissiveIntensity: 0.65 })
    ;[-6.2, -3.9, 3.9, 6.2].forEach((x) => {
      addCylinder(building, 0.055, 0.07, 0.72, [x, 0.83, 5.45], mats.dark, 12)
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), bollardMat)
      cap.position.set(x, 1.2, 5.45)
      building.add(cap)
    })

    const startPoint = new THREE.Vector2()
    let pointerDown = false
    const hoverRaycaster = new THREE.Raycaster()
    const hoverMouse = new THREE.Vector2()
    const onPointerMove = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      hoverMouse.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
      hoverRaycaster.setFromCamera(hoverMouse, camera)
      const hovered = hoverRaycaster.intersectObjects(unitHitAreas, false)[0]?.object
      if (hovered?.userData.unitId) {
        const id = String(hovered.userData.unitId)
        const status = (operationalStatuses[id] ?? 'no-data') as UnitOperationalStatus
        canvas.title = `${id} · ${unitStatusMeta[status].label}: ${unitStatusMeta[status].description}`
        canvas.style.cursor = 'pointer'
      } else {
        canvas.title = 'Interactive architectural 3D building. Drag to rotate, scroll to zoom and click an apartment to select it.'
        canvas.style.cursor = 'grab'
      }
    }
    const onPointerLeave = () => {
      canvas.title = 'Interactive architectural 3D building. Drag to rotate, scroll to zoom and click an apartment to select it.'
      canvas.style.cursor = 'grab'
    }
    const onPointerDown = (event: PointerEvent) => {
      startPoint.set(event.clientX, event.clientY)
      pointerDown = true
    }
    const onPointerUp = (event: PointerEvent) => {
      if (!pointerDown) return
      pointerDown = false
      const distance = Math.hypot(event.clientX - startPoint.x, event.clientY - startPoint.y)
      if (distance > 5) return
      const rect = canvas.getBoundingClientRect()
      const mouse = new THREE.Vector2(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1)
      const raycaster = new THREE.Raycaster()
      raycaster.setFromCamera(mouse, camera)
      const hit = raycaster.intersectObjects(unitHitAreas, false)[0]
      if (hit?.object.userData.unitId) onSelect(String(hit.object.userData.unitId))
    }
    canvas.addEventListener('pointerdown', onPointerDown)
    canvas.addEventListener('pointerup', onPointerUp)
    canvas.addEventListener('pointermove', onPointerMove)
    canvas.addEventListener('pointerleave', onPointerLeave)

    let frame = 0
    const clock = new THREE.Clock()
    const animate = () => {
      const t = clock.getElapsedTime()
      controls.update()
      pulseMarkers.forEach((marker, index) => {
        const pulse = 1 + Math.sin(t * 3.2 + index * 0.7) * 0.11
        marker.scale.setScalar(pulse)
      })
      animatedDroplets.forEach((droplet, index) => {
        const cycle = (t * (0.42 + Math.min(1.2, flowRatio * 0.22)) + index * 0.19) % 1
        droplet.position.y = 1.0 + cycle * Math.max(2.2, property.floors * floorHeight - 0.4)
      })
      renderer.render(scene, camera)
      frame = requestAnimationFrame(animate)
    }
    animate()

    const resize = () => {
      const w = Math.max(canvas.clientWidth, 320)
      const h = Math.max(canvas.clientHeight, 360)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      renderer.setSize(w, h, false)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    resize()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('pointerup', onPointerUp)
      canvas.removeEventListener('pointermove', onPointerMove)
      canvas.removeEventListener('pointerleave', onPointerLeave)
      controls.dispose()
      const geometries = new Set<THREE.BufferGeometry>()
      const materials = new Set<THREE.Material>()
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh) {
          geometries.add(object.geometry)
          const usedMaterials = Array.isArray(object.material) ? object.material : [object.material]
          usedMaterials.forEach((used) => materials.add(used))
        }
      })
      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach((used) => used.dispose())
      renderer.dispose()
    }
  }, [property, layer, selectedUnit, onSelect, operationalStatuses, anomalyActive])

  if (webglFailed) {
    return <div className="building-fallback">
      <div className="building-fallback-icon">3D</div>
      <strong>3D rendering is unavailable in this browser.</strong>
      <span>Enable hardware acceleration or open DwellSignal in an updated Chrome or Edge browser.</span>
    </div>
  }

  return <canvas ref={canvasRef} className="building-canvas" aria-label="Interactive architectural 3D building. Drag to rotate, scroll to zoom and click an apartment to select it."/>
}
