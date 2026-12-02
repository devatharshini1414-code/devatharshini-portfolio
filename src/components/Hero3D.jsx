import { useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

// Deterministic PRNG so the particle field is stable between renders.
function mulberry32(seed) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uSeed;
  uniform float uWidth;
  uniform float uAmp;
  uniform float uLen;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vW;

  // Centre-line of the ribbon: layered waves give a flowing, dance-like sweep.
  vec3 curve(float u) {
    float t = uTime;
    float x = (u - 0.5) * uLen;
    float y = sin(u * 4.2 + t * 0.55 + uSeed) * 0.85 * uAmp
            + sin(u * 9.0 - t * 0.80 + uSeed * 2.1) * 0.18;
    float z = cos(u * 3.4 + t * 0.45 + uSeed * 1.7) * 0.90 * uAmp
            + sin(u * 7.0 + t * 0.60 + uSeed) * 0.15;
    return vec3(x, y, z);
  }

  void main() {
    float u = uv.x;
    float s = uv.y * 2.0 - 1.0;
    vec3 p = curve(u);
    vec3 tangent = normalize(curve(min(u + 0.004, 1.0)) - curve(max(u - 0.004, 0.0)));

    // The ribbon twists along its length, like silk caught mid-spin.
    float tw = u * 5.5 + uTime * 0.5 + uSeed * 3.0;
    vec3 ref = vec3(0.0, cos(tw), sin(tw));
    vec3 binormal = normalize(cross(tangent, ref));
    vec3 nor = normalize(cross(binormal, tangent));

    float taper = pow(sin(3.14159265 * u), 0.75);
    vec3 pos = p + binormal * s * uWidth * taper;

    vec4 wp = modelMatrix * vec4(pos, 1.0);
    vW = wp.xyz;
    vN = normalize(mat3(modelMatrix) * nor);
    vUv = uv;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`

const fragmentShader = /* glsl */ `
  uniform vec3 uA;
  uniform vec3 uB;
  uniform float uTime;
  uniform float uSeed;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vW;

  void main() {
    vec3 n = normalize(vN);
    vec3 v = normalize(cameraPosition - vW);
    float facing = abs(dot(n, v));

    float m = clamp(vUv.x + 0.25 * sin(vUv.x * 6.0 + uTime * 0.4 + uSeed), 0.0, 1.0);
    vec3 col = mix(uA, uB, m);

    float light = 0.35 + 0.65 * abs(dot(n, normalize(vec3(0.4, 0.8, 0.6))));
    float rim = pow(1.0 - facing, 2.5);
    col = col * light + rim * vec3(1.0, 0.85, 0.95) * 0.55 + pow(facing, 12.0) * 0.12;

    float edge = smoothstep(1.0, 0.8, abs(vUv.y * 2.0 - 1.0));
    float ends = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x);
    float a = edge * ends * 0.8;
    gl_FragColor = vec4(col * a, a);
    #include <colorspace_fragment>
  }
`

const ribbons = [
  { seed: 0.0, width: 0.75, amp: 1.0, a: '#3a1d9e', b: '#8d6dff', rot: [0.0, 0.0, 0.05], pos: [0, 0, -0.4] },
  { seed: 1.3, width: 0.5, amp: 1.05, a: '#7a5bf0', b: '#ff9466', rot: [0.1, 0.0, -0.12], pos: [0, 0.1, 0] },
  { seed: 2.6, width: 0.34, amp: 0.95, a: '#d9c6ff', b: '#ff9466', rot: [-0.1, 0.1, 0.18], pos: [0, -0.15, 0.2] },
  { seed: 3.9, width: 0.22, amp: 1.12, a: '#ff9466', b: '#ffd3b8', rot: [0.15, -0.1, -0.2], pos: [0, 0.2, 0.4] },
  { seed: 5.1, width: 0.9, amp: 0.85, a: '#2a1470', b: '#a78bfa', rot: [-0.2, 0.0, 0.1], pos: [0, -0.3, -0.8] },
  { seed: 6.4, width: 0.14, amp: 1.2, a: '#ffffff', b: '#d9c6ff', rot: [0.05, 0.15, 0.25], pos: [0, 0.35, 0.6] },
]

function Ribbon({ seed, width, amp, a, b, rot, pos, reduced }) {
  const matRef = useRef(null)
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSeed: { value: seed },
      uWidth: { value: width },
      uAmp: { value: amp },
      uLen: { value: 6.2 },
      uA: { value: new THREE.Color(a) },
      uB: { value: new THREE.Color(b) },
    }),
    [seed, width, amp, a, b],
  )

  useFrame((state) => {
    if (matRef.current && !reduced) matRef.current.uniforms.uTime.value = state.clock.elapsedTime
  })

  return (
    <mesh rotation={rot} position={pos} frustumCulled={false}>
      <planeGeometry args={[1, 1, 160, 1]} />
      <shaderMaterial
        ref={matRef}
        uniforms={uniforms}
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        side={THREE.DoubleSide}
        transparent
        depthWrite={false}
        blending={THREE.CustomBlending}
        blendEquation={THREE.AddEquation}
        blendSrc={THREE.OneFactor}
        blendDst={THREE.OneMinusSrcAlphaFactor}
        blendSrcAlpha={THREE.OneFactor}
        blendDstAlpha={THREE.OneMinusSrcAlphaFactor}
      />
    </mesh>
  )
}

function Particles({ count = 500 }) {
  const ref = useRef(null)
  const positions = useMemo(() => {
    const rand = mulberry32(14)
    const arr = new Float32Array(count * 3)
    for (let i = 0; i < count; i += 1) {
      const r = 3.6 + rand() * 8
      const theta = rand() * Math.PI * 2
      const phi = Math.acos(2 * rand() - 1)
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta)
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta)
      arr[i * 3 + 2] = r * Math.cos(phi)
    }
    return arr
  }, [count])

  useFrame((_, dt) => {
    if (ref.current) ref.current.rotation.y += dt * 0.02
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.026} color="#e3d4ff" transparent opacity={0.65} sizeAttenuation depthWrite={false} />
    </points>
  )
}

function Rig({ children, reduced }) {
  const group = useRef(null)
  const { viewport } = useThree()

  useFrame((state, dt) => {
    const g = group.current
    if (!g) return
    const scroll = Math.min(window.scrollY / window.innerHeight, 1.4)
    const wide = viewport.width > 6.4
    const base = THREE.MathUtils.clamp(viewport.width / 7.5, 0.55, 1.05)
    const px = reduced ? 0 : state.pointer.x
    const py = reduced ? 0 : state.pointer.y

    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, px * 0.35 - 0.25 + scroll * 0.9, 3, dt)
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -py * 0.25, 3, dt)
    g.position.x = THREE.MathUtils.damp(g.position.x, wide ? viewport.width * 0.2 : 0, 3, dt)
    g.position.y = THREE.MathUtils.damp(g.position.y, wide ? scroll * 2.4 : 0.9 + scroll * 2.4, 3, dt)
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, base * (1 - scroll * 0.2), 3, dt))
  })

  return <group ref={group}>{children}</group>
}

export default function Hero3D({ active, reduced }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 7], fov: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      frameloop={active && !reduced ? 'always' : active ? 'demand' : 'never'}
      eventSource={document.getElementById('root')}
      eventPrefix="client"
      aria-hidden="true"
    >
      <Particles />
      <Rig reduced={reduced}>
        {ribbons.map((r) => (
          <Ribbon key={r.seed} {...r} reduced={reduced} />
        ))}
      </Rig>
    </Canvas>
  )
}
