import { useEffect, useMemo, useRef } from 'react'

const hues = ['#a78bfa', '#ff9466', '#6aa5ff', '#4fd8e6', '#f0abfc']

// Draggable 3D tag-sphere. Positions are laid out on a Fibonacci sphere and
// rotated with a tiny rotation matrix each frame; depth drives scale/opacity.
export default function SkillSphere({ groups }) {
  const wrapRef = useRef(null)
  const itemRefs = useRef([])

  const items = useMemo(() => {
    const flat = groups.flatMap((g, gi) => g.skills.map((name) => ({ name, color: hues[gi % hues.length] })))
    const n = flat.length
    return flat.map((it, i) => {
      const y = 1 - (i / (n - 1)) * 2
      const r = Math.sqrt(1 - y * y)
      const theta = Math.PI * (3 - Math.sqrt(5)) * i
      return { ...it, x: Math.cos(theta) * r, y, z: Math.sin(theta) * r }
    })
  }, [groups])

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return undefined
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const state = { ax: 0.0025, ay: 0.004, dragging: false, hover: false, lx: 0, ly: 0, rx: 0.3, ry: 0 }
    let raf = 0

    // Performance: only animate while on screen, and cache the radius
    // instead of reading the layout on every frame.
    let visible = true
    let radius = wrap.clientWidth * 0.4
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    io.observe(wrap)
    const ro = new ResizeObserver(() => {
      radius = wrap.clientWidth * 0.4
    })
    ro.observe(wrap)

    const draw = () => {
      const cx = Math.cos(state.rx)
      const sx = Math.sin(state.rx)
      const cy = Math.cos(state.ry)
      const sy = Math.sin(state.ry)
      items.forEach((it, i) => {
        const el = itemRefs.current[i]
        if (!el) return
        // rotate around Y then X
        const x1 = it.x * cy + it.z * sy
        const z1 = -it.x * sy + it.z * cy
        const y2 = it.y * cx - z1 * sx
        const z2 = it.y * sx + z1 * cx
        const depth = (z2 + 1) / 2
        const scale = 0.62 + depth * 0.6
        el.style.transform = `translate3d(${x1 * radius}px, ${y2 * radius}px, 0) translate(-50%, -50%) scale(${scale})`
        el.style.opacity = String(0.22 + depth * 0.78)
        el.style.zIndex = String(Math.round(depth * 100))
      })
    }

    const tick = () => {
      if (!visible) {
        raf = requestAnimationFrame(tick)
        return
      }
      if (!state.dragging && !state.hover && !reduced) {
        state.ry += state.ay
        state.rx += state.ax * 0.4
      }
      draw()
      raf = requestAnimationFrame(tick)
    }

    const down = (e) => {
      state.dragging = true
      state.lx = e.clientX
      state.ly = e.clientY
      wrap.setPointerCapture?.(e.pointerId)
    }
    const move = (e) => {
      if (!state.dragging) return
      state.ry += (e.clientX - state.lx) * 0.008
      state.rx -= (e.clientY - state.ly) * 0.008
      state.rx = Math.max(-1.2, Math.min(1.2, state.rx))
      state.lx = e.clientX
      state.ly = e.clientY
    }
    const up = () => { state.dragging = false }
    const enter = () => { state.hover = true }
    const leave = () => { state.hover = false; state.dragging = false }

    wrap.addEventListener('pointerdown', down)
    wrap.addEventListener('pointermove', move)
    wrap.addEventListener('pointerup', up)
    wrap.addEventListener('pointercancel', up)
    wrap.addEventListener('pointerenter', enter)
    wrap.addEventListener('pointerleave', leave)
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      wrap.removeEventListener('pointerdown', down)
      wrap.removeEventListener('pointermove', move)
      wrap.removeEventListener('pointerup', up)
      wrap.removeEventListener('pointercancel', up)
      wrap.removeEventListener('pointerenter', enter)
      wrap.removeEventListener('pointerleave', leave)
    }
  }, [items])

  return (
    <div className="sphere" ref={wrapRef} role="img" aria-label={`Skills: ${items.map((i) => i.name).join(', ')}`}>
      <div className="sphere-core" aria-hidden="true" />
      <div className="sphere-ring sphere-ring-a" aria-hidden="true" />
      <div className="sphere-ring sphere-ring-b" aria-hidden="true" />
      {items.map((it, i) => (
        <span
          key={it.name}
          className="sphere-tag"
          aria-hidden="true"
          ref={(el) => { itemRefs.current[i] = el }}
          style={{ '--c': it.color }}
        >
          {it.name}
        </span>
      ))}
      <span className="sphere-hint">drag to rotate</span>
    </div>
  )
}