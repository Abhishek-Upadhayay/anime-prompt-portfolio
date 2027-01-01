import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Float, MeshDistortMaterial, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

const FIRE = '#ff6a00'
const FIRE_GLOW = '#ffb347'
const AIR = '#2fa8ff'
const AIR_GLOW = '#8fd6ff'

// One shared radial-gradient texture for every glow, so halos fade to nothing at the edge.
let glowTexture
function getGlowTexture() {
  if (glowTexture) return glowTexture
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const ctx = canvas.getContext('2d')
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.25, 'rgba(255,255,255,0.55)')
  g.addColorStop(0.6, 'rgba(255,255,255,0.12)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  glowTexture = new THREE.CanvasTexture(canvas)
  glowTexture.colorSpace = THREE.SRGBColorSpace
  return glowTexture
}

function Halo({ color, scale, opacity = 0.6 }) {
  const map = useMemo(getGlowTexture, [])
  return (
    <sprite scale={[scale, scale, 1]}>
      <spriteMaterial
        map={map}
        color={color}
        transparent
        opacity={opacity}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </sprite>
  )
}

function Orb({ side, color, glow, distort, speed, detail }) {
  const group = useRef()
  const [hovered, setHovered] = useState(false)
  const dir = side === 'left' ? -1 : 1

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : ''
    return () => {
      document.body.style.cursor = ''
    }
  }, [hovered])

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    // Orbs push toward each other and recoil, like two attacks meeting.
    const push = Math.sin(t * 2.2) * 0.12
    group.current.position.x = dir * (1.45 - push)
    group.current.rotation.y += delta * 0.4 * -dir
    const target = hovered ? 1.15 : 1
    const s = THREE.MathUtils.damp(group.current.scale.x, target, 6, delta)
    group.current.scale.setScalar(s)
  })

  return (
    <group
      ref={group}
      position={[dir * 1.45, 0, 0]}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
    >
      <mesh>
        <icosahedronGeometry args={[1, detail]} />
        <MeshDistortMaterial
          color={color}
          emissive={color}
          emissiveIntensity={hovered ? 1.6 : 1.1}
          roughness={0.25}
          metalness={0.1}
          distort={hovered ? distort * 1.4 : distort}
          speed={speed}
          toneMapped={false}
        />
      </mesh>
      <Halo color={color} scale={3.6} opacity={0.55} />
    </group>
  )
}

function Core() {
  const mesh = useRef()
  const light = useRef()

  useFrame((state) => {
    const t = state.clock.elapsedTime
    const pulse = 0.85 + Math.sin(t * 8) * 0.15 + Math.sin(t * 2.2) * 0.1
    mesh.current.scale.setScalar(0.28 * pulse)
    light.current.intensity = 18 * pulse
  })

  return (
    <group>
      <mesh ref={mesh}>
        <sphereGeometry args={[1, 32, 32]} />
        <meshBasicMaterial color="#fff6e8" toneMapped={false} />
      </mesh>
      <Halo color="#ffe2b8" scale={1.6} opacity={0.9} />
      <pointLight ref={light} color="#ffd9a8" distance={8} decay={2} />
    </group>
  )
}

function Shockwaves({ count = 3, period = 2.4 }) {
  const rings = useRef([])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    rings.current.forEach((ring, i) => {
      if (!ring) return
      const p = ((t + (i * period) / count) % period) / period
      ring.scale.setScalar(0.3 + p * 2.6)
      ring.material.opacity = (1 - p) * 0.55
    })
  })

  return Array.from({ length: count }, (_, i) => (
    <mesh key={i} ref={(el) => (rings.current[i] = el)} rotation={[0, 1.15, 0]}>
      <torusGeometry args={[1, 0.012, 8, 96]} />
      <meshBasicMaterial
        color="#ffdcaa"
        transparent
        opacity={0.5}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  ))
}

function Rig({ children }) {
  const group = useRef()

  useFrame((state, delta) => {
    // Tilt the whole scene toward the pointer.
    const { x, y } = state.pointer
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, x * 0.35, 3, delta)
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -y * 0.2, 3, delta)
  })

  return <group ref={group}>{children}</group>
}

function Scene() {
  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 4, 5]} intensity={0.8} />
      <Rig>
        <Float speed={1.4} rotationIntensity={0.15} floatIntensity={0.4}>
          <Orb side="left" color={FIRE} glow={FIRE_GLOW} distort={0.45} speed={3.2} detail={20} />
          <Orb side="right" color={AIR} glow={AIR_GLOW} distort={0.22} speed={1.8} detail={20} />
          <Core />
          <Shockwaves />
        </Float>
        <Sparkles count={60} scale={[3, 3.5, 2]} position={[-1.5, 0.4, 0]} size={3} speed={0.6} color={FIRE_GLOW} />
        <Sparkles count={40} scale={[3, 3.5, 2]} position={[1.5, 0.4, 0]} size={2.5} speed={0.4} color={AIR_GLOW} />
      </Rig>
    </>
  )
}

export default function HeroScene({ reducedMotion = false }) {
  const wrapper = useRef(null)
  const [onScreen, setOnScreen] = useState(true)

  // Stop rendering frames while the hero is scrolled out of view.
  useEffect(() => {
    const el = wrapper.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), { threshold: 0 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const frameloop = reducedMotion ? 'demand' : onScreen ? 'always' : 'never'

  return (
    <div ref={wrapper} className="scene" aria-hidden="true">
      <Canvas
        frameloop={frameloop}
        dpr={[1, 2]}
        camera={{ position: [0, 0, 8], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <Scene />
      </Canvas>
    </div>
  )
}
