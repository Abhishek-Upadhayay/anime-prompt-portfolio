import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber'
import { useInView } from 'framer-motion'
import * as THREE from 'three'

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`

// Draws the image with "cover" fit, then shakes and colour-splits the pixels inside
// the face circle. uShake is driven from JS by how fast the pointer moves over the face.
const fragmentShader = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uTex;
  uniform vec2 uRes;      // canvas size in CSS px
  uniform vec2 uDrawn;    // drawn image size in CSS px
  uniform vec2 uOffset;   // drawn image top-left in CSS px
  uniform vec2 uFace;     // face centre, image fraction, y from top
  uniform float uRadius;  // face radius in CSS px
  uniform float uShake;   // 0 = still, ~1.5 = violent
  uniform float uTime;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  vec3 sampleImage(vec2 px) {
    vec2 img = (px - uOffset) / uDrawn;
    img = clamp(img, 0.0, 1.0);
    return texture2D(uTex, vec2(img.x, 1.0 - img.y)).rgb;
  }

  void main() {
    vec2 px = vec2(vUv.x, 1.0 - vUv.y) * uRes;
    vec2 facePx = uOffset + uFace * uDrawn;
    float dist = length(px - facePx);

    // Soft circular mask: 1 at the centre of the face, 0 outside it.
    float mask = 1.0 - smoothstep(uRadius * 0.55, uRadius, dist);
    float s = uShake * mask;

    // Snappy, frame-stepped jitter reads like an anime "shake" cut.
    float step = floor(uTime * 30.0);
    vec2 jitter = vec2(hash(vec2(step, 1.0)), hash(vec2(step, 7.0))) - 0.5;
    float wobble = sin(px.y * 0.09 + uTime * 55.0) * 0.5;
    vec2 offset = (jitter * 26.0 + vec2(wobble * 6.0, 0.0)) * s;

    vec2 split = normalize(jitter + 0.0001) * 7.0 * s;
    vec3 col;
    col.r = sampleImage(px + offset + split).r;
    col.g = sampleImage(px + offset).g;
    col.b = sampleImage(px + offset - split).b;

    // Brief warm flash on the face while it shakes.
    col += vec3(1.0, 0.45, 0.1) * 0.12 * s;
    gl_FragColor = vec4(col, 1.0);
  }
`

function coverLayout(width, height, imgW, imgH, focusX, focusY) {
  const scale = Math.max(width / imgW, height / imgH)
  const drawnW = imgW * scale
  const drawnH = imgH * scale
  // Same maths as CSS background-position with percentages.
  return {
    drawnW,
    drawnH,
    offsetX: (width - drawnW) * focusX,
    offsetY: (height - drawnH) * focusY,
  }
}

function ShakePlane({ src, face, pointer, reducedMotion, onFirstShake }) {
  const texture = useLoader(THREE.TextureLoader, src)
  const size = useThree((s) => s.size)
  const invalidate = useThree((s) => s.invalidate)
  const material = useRef()
  const state = useRef({ hover: 0, speed: 0, last: null, notified: false })

  useMemo(() => {
    texture.minFilter = THREE.LinearFilter
    texture.generateMipmaps = false
    texture.needsUpdate = true
  }, [texture])

  const uniforms = useMemo(
    () => ({
      uTex: { value: texture },
      uRes: { value: new THREE.Vector2() },
      uDrawn: { value: new THREE.Vector2() },
      uOffset: { value: new THREE.Vector2() },
      uFace: { value: new THREE.Vector2(face.x, face.y) },
      uRadius: { value: 100 },
      uShake: { value: 0 },
      uTime: { value: 0 },
    }),
    [texture, face.x, face.y],
  )

  // Recompute the cover layout whenever the canvas is resized.
  useEffect(() => {
    const { width: iw, height: ih } = texture.image
    const l = coverLayout(size.width, size.height, iw, ih, face.x, face.y)
    uniforms.uRes.value.set(size.width, size.height)
    uniforms.uDrawn.value.set(l.drawnW, l.drawnH)
    uniforms.uOffset.value.set(l.offsetX, l.offsetY)
    uniforms.uRadius.value = face.radius * l.drawnH
    invalidate()
  }, [size, texture, face, uniforms, invalidate])

  useFrame((frame, delta) => {
    uniforms.uTime.value = frame.clock.elapsedTime
    if (reducedMotion) {
      uniforms.uShake.value = 0
      return
    }

    const st = state.current
    const p = pointer.current
    const facePx = {
      x: uniforms.uOffset.value.x + face.x * uniforms.uDrawn.value.x,
      y: uniforms.uOffset.value.y + face.y * uniforms.uDrawn.value.y,
    }

    let inside = false
    if (p.active) {
      const d = Math.hypot(p.x - facePx.x, p.y - facePx.y)
      inside = d < uniforms.uRadius.value
      if (st.last) {
        const moved = Math.hypot(p.x - st.last.x, p.y - st.last.y)
        // Pointer speed in px per frame at 60fps, smoothed.
        st.speed = Math.max(st.speed, moved / Math.max(delta * 60, 0.5) / 18)
      }
      st.last = { x: p.x, y: p.y }
    } else {
      st.last = null
    }

    st.hover = THREE.MathUtils.damp(st.hover, inside ? 1 : 0, 10, delta)
    st.speed = THREE.MathUtils.damp(st.speed, 0, 6, delta)
    const shake = st.hover * Math.min(0.12 + st.speed, 1.6)
    uniforms.uShake.value = shake

    if (!st.notified && shake > 0.4) {
      st.notified = true
      onFirstShake?.()
    }
  })

  return (
    <mesh frustumCulled={false}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        ref={material}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        depthTest={false}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}

export default function HeroBackground({ src, face, reducedMotion = false, onFirstShake }) {
  const wrapper = useRef(null)
  const pointer = useRef({ x: 0, y: 0, active: false })
  const inView = useInView(wrapper, { amount: 0 })

  // The canvas sits behind the hero text, so track the pointer on the window
  // and convert it to canvas coordinates.
  useEffect(() => {
    const onMove = (e) => {
      const el = wrapper.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const x = e.clientX - r.left
      const y = e.clientY - r.top
      pointer.current = { x, y, active: x >= 0 && y >= 0 && x <= r.width && y <= r.height }
    }
    const onLeave = () => {
      pointer.current = { ...pointer.current, active: false }
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onMove)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    }
  }, [])

  const frameloop = reducedMotion ? 'demand' : inView ? 'always' : 'never'

  return (
    <div ref={wrapper} className="hero-bg-canvas" aria-hidden="true">
      <Canvas
        frameloop={frameloop}
        dpr={[1, 1.5]}
        flat
        linear
        gl={{ antialias: false, alpha: false, powerPreference: 'high-performance' }}
        orthographic
        camera={{ position: [0, 0, 1] }}
      >
        <ShakePlane
          src={src}
          face={face}
          pointer={pointer}
          reducedMotion={reducedMotion}
          onFirstShake={onFirstShake}
        />
      </Canvas>
    </div>
  )
}
