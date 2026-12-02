import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, X } from 'lucide-react'

// Hide template placeholders so visitors never see "add your role here" text.
const isPlaceholder = (text) => !text || /add your|were not included|supplied/i.test(text)

export default function ProjectModal({ project, onClose }) {
  const closeRef = useRef(null)
  const dialogRef = useRef(null)

  useEffect(() => {
    closeRef.current?.focus()
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
      if (event.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll('a[href], button:not([disabled])')
        if (!focusable.length) return
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const links = [
    project.github && ['Source code', project.github],
    project.demo && ['Live demo', project.demo],
  ].filter(Boolean)

  return (
    <motion.div className="modal-backdrop" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <motion.div
        ref={dialogRef}
        className="modal"
        data-accent={project.accent}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        initial={{ opacity: 0, y: 40, rotateX: 12, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
      >
        <button ref={closeRef} type="button" className="modal-close" onClick={onClose} aria-label="Close case study"><X size={18} /></button>
        <p className="modal-eyebrow"><span>{project.number}</span> {project.eyebrow}</p>
        <h3 id="modal-title">{project.title}</h3>
        <p className="modal-lead">{project.description}</p>

        <div className="modal-grid">
          <section><h4>The problem</h4><p>{project.problem}</p></section>
          <section><h4>The solution</h4><p>{project.solution}</p></section>
        </div>

        <section>
          <h4>Key features</h4>
          <ul className="modal-list">{project.features.map((f) => <li key={f}>{f}</li>)}</ul>
        </section>

        {!isPlaceholder(project.contribution) && <section><h4>My contribution</h4><p>{project.contribution}</p></section>}
        {!isPlaceholder(project.challenges) && <section><h4>Challenges</h4><p>{project.challenges}</p></section>}

        <section>
          <h4>Built with</h4>
          <div className="modal-tags">{project.technologies.map((t) => <i key={t}>{t}</i>)}</div>
        </section>

        {links.length > 0 && (
          <div className="modal-links">
            {links.map(([label, href]) => (
              <a key={label} href={href} target="_blank" rel="noreferrer" className="btn btn-primary">{label} <ArrowUpRight size={15} /></a>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}
