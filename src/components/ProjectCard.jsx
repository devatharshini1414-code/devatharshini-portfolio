import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'

function Preview({ id }) {
  if (id === 'report-editor') {
    return (
      <div className="pv pv-doc">
        <div className="pv-bar"><i /><i /><i /><span /></div>
        <div className="pv-tools"><b /><b /><b /><b /><em /></div>
        <div className="pv-page">
          <span className="l w60 h" />
          <span className="l w100" /><span className="l w90" /><span className="l w96" />
          <span className="l w40" />
          <span className="l w100" /><span className="l w72" />
        </div>
      </div>
    )
  }
  if (id === 'finora') {
    return (
      <div className="pv pv-fin">
        <div className="pv-bar"><i /><i /><i /><span /></div>
        <div className="pv-fin-body">
          <div className="pv-bars">
            {[46, 70, 38, 84, 58, 92, 64].map((h, i) => <span key={i} style={{ height: `${h}%`, '--d': `${i * 90}ms` }} />)}
          </div>
          <div className="pv-ring"><span /></div>
        </div>
      </div>
    )
  }
  if (id === 'cgpa-calculator') {
    return (
      <div className="pv pv-calc">
        <div className="pv-bar"><i /><i /><i /><span /></div>
        <div className="pv-rows">
          {[0, 1, 2, 3].map((r) => (
            <div key={r} className="pv-row"><span className="l w40" /><b /><b /><b /></div>
          ))}
          <div className="pv-result"><span className="l w40" /><strong /></div>
        </div>
      </div>
    )
  }
  return (
    <div className="pv pv-sensor">
      <div className="pv-bar"><i /><i /><i /><span /></div>
      <svg viewBox="0 0 240 110" preserveAspectRatio="none" aria-hidden="true">
        <path className="wave" d="M0 60 C 20 20, 40 100, 60 60 S 100 20, 120 60 S 160 100, 180 60 S 220 20, 240 60" />
        <path className="wave wave-2" d="M0 70 C 20 40, 40 95, 60 70 S 100 40, 120 70 S 160 95, 180 70 S 220 40, 240 70" />
      </svg>
      {[12, 31, 49, 67, 86].map((x, i) => <span key={x} className="dot" style={{ left: `${x}%`, top: `${[34, 62, 32, 60, 38][i]}%` }} />)}
      <div className="pv-chip"><b /><b /><b /><b /><b /><b /></div>
    </div>
  )
}

export default function ProjectCard({ project, onOpen }) {
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [9, -9]), { stiffness: 180, damping: 18 })
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-11, 11]), { stiffness: 180, damping: 18 })

  function handleMove(event) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width
    const y = (event.clientY - rect.top) / rect.height
    mx.set(x - 0.5)
    my.set(y - 0.5)
    event.currentTarget.style.setProperty('--sx', `${x * 100}%`)
    event.currentTarget.style.setProperty('--sy', `${y * 100}%`)
  }
  function handleLeave() {
    mx.set(0)
    my.set(0)
  }

  return (
    <div className="pcard-wrap">
      <motion.button
        type="button"
        className="pcard"
        data-accent={project.accent}
        style={{ rotateX, rotateY }}
        onPointerMove={handleMove}
        onPointerLeave={handleLeave}
        onClick={(e) => onOpen(project, e.currentTarget)}
        aria-label={`Open case study: ${project.title}`}
      >
        <span className="pcard-glow" aria-hidden="true" />
        <span className="pcard-head">
          <span className="pcard-num">{project.number}</span>
          <span className="pcard-eyebrow">{project.eyebrow}</span>
        </span>
        <span className="pcard-preview"><Preview id={project.id} /></span>
        <span className="pcard-body">
          <span className="pcard-title">{project.title}</span>
          <span className="pcard-desc">{project.description}</span>
          <span className="pcard-tags">
            {project.technologies.slice(0, 4).map((t) => <i key={t}>{t}</i>)}
          </span>
          <span className="pcard-cta">Case study <ArrowUpRight size={15} aria-hidden="true" /></span>
        </span>
      </motion.button>
    </div>
  )
}
