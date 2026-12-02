import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowDown, ArrowUpRight, Award, BriefcaseBusiness, Check, Code2, Copy,
  Download, GraduationCap, LoaderCircle, Mail, Menu, Send, Sparkles, X,
} from 'lucide-react'
import { AnimatePresence, motion, useReducedMotion, useScroll } from 'framer-motion'
import WebGLBoundary from './components/WebGLBoundary'
import ProjectCard from './components/ProjectCard'
import ProjectModal from './components/ProjectModal'
import Reveal from './components/Reveal'
import SkillSphere from './components/SkillSphere'
import Terminal from './components/Terminal'
import { contactEndpoint } from './config/contact'
import { about, interests, journey, profile, projects, skillGroups } from './data/portfolioData'

const Hero3D = lazy(() => import('./components/Hero3D'))

const navigation = [
  ['Work', 'projects'],
  ['About', 'about'],
  ['Skills', 'skills'],
  ['Journey', 'journey'],
  ['Contact', 'contact'],
]

const GitHubMark = (props) => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M12 .5A11.5 11.5 0 0 0 .5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12 11.5 11.5 0 0 0 12 .5Z" />
  </svg>
)
const LinkedInMark = (props) => (
  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true" {...props}>
    <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05a3.74 3.74 0 0 1 3.37-1.85c3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
  </svg>
)

const journeyIcons = { Education: GraduationCap, Internship: BriefcaseBusiness, 'Problem solving': Code2, Certification: Award }

function SectionHead({ index, label, title, accent }) {
  return (
    <Reveal className="section-head">
      <p className="eyebrow"><span>{index}</span> {label}</p>
      <h2>{title} <em>{accent}</em></h2>
    </Reveal>
  )
}

export default function App() {
  const reduceMotion = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const [heroVisible, setHeroVisible] = useState(true)
  const [selected, setSelected] = useState(null)
  const [copyStatus, setCopyStatus] = useState('')
  const [formStatus, setFormStatus] = useState({ type: '', message: '' })
  const [submitting, setSubmitting] = useState(false)
  const heroRef = useRef(null)
  const triggerRef = useRef(null)
  const submittingRef = useRef(false)

  const openProject = useCallback((project, trigger) => {
    triggerRef.current = trigger
    setSelected(project)
  }, [])
  const closeProject = useCallback(() => {
    setSelected(null)
    window.requestAnimationFrame(() => triggerRef.current?.focus())
  }, [])

  // Pause the WebGL loop when the hero is off-screen.
  useEffect(() => {
    const el = heroRef.current
    if (!el) return undefined
    const io = new IntersectionObserver(([entry]) => setHeroVisible(entry.isIntersecting), { threshold: 0.02 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Scroll-spy for the nav.
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActiveSection(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    navigation.forEach(([, id]) => {
      const el = document.getElementById(id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(profile.email)
      setCopyStatus('Email copied!')
    } catch {
      setCopyStatus('Copy unavailable — use the email link.')
    }
    window.setTimeout(() => setCopyStatus(''), 2600)
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (submittingRef.current) return
    setFormStatus({ type: '', message: '' })
    const form = event.currentTarget
    if (!form.reportValidity()) return
    if (!contactEndpoint) {
      setFormStatus({ type: 'error', message: 'Delivery is not configured yet. Add VITE_CONTACT_ENDPOINT to connect a form service — or email me directly.' })
      return
    }
    const data = new FormData(form)
    submittingRef.current = true
    setSubmitting(true)
    try {
      const response = await fetch(contactEndpoint, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: data.get('name'),
          email: data.get('email'),
          _subject: data.get('_subject'),
          message: data.get('message'),
          _gotcha: data.get('_gotcha'),
        }),
      })
      if (!response.ok) {
        const result = await response.json().catch(() => null)
        const details = result?.errors?.map((item) => item.message).filter(Boolean).join(' ')
        throw new Error(details || `The contact service responded with status ${response.status}.`)
      }
      form.reset()
      setFormStatus({ type: 'success', message: 'Thank you — your message was sent.' })
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Please try again in a moment.'
      setFormStatus({ type: 'error', message: `Your message could not be sent. ${detail}` })
    } finally {
      submittingRef.current = false
      setSubmitting(false)
    }
  }

  const timeline = journey.filter((j) => j.type === 'Education' || j.type === 'Internship')
  const milestones = journey.filter((j) => j.type !== 'Education' && j.type !== 'Internship')
  const certCount = journey.filter((j) => j.type === 'Certification').length
  const stats = [
    ['1000+', 'problems solved on SkillRack'],
    [journey[0].detail.replace('CGPA ', ''), 'CGPA · B.Tech IT'],
    [String(projects.length).padStart(2, '0'), 'projects built'],
    [String(certCount).padStart(2, '0'), 'NPTEL certifications'],
  ]
  const marquee = skillGroups.flatMap((g) => g.skills)

  return (
    <div className="site">
      <motion.div className="progress" aria-hidden="true" style={{ scaleX: scrollYProgress }} />
      <div className="stars" aria-hidden="true" />
      <div className="nebula" aria-hidden="true"><i /><i /><i /><i /></div>
      <div className="grain" aria-hidden="true" />

      <header className="header">
        <a className="brand" href="#home" aria-label={`${profile.name} — home`}>
          <span className="brand-mark">{profile.initials}</span>
          <span className="brand-name">{profile.name}</span>
        </a>
        <nav className={`nav ${menuOpen ? 'open' : ''}`} aria-label="Main navigation">
          {navigation.map(([label, id]) => (
            <a key={id} href={`#${id}`} className={activeSection === id ? 'active' : ''} onClick={() => setMenuOpen(false)}>{label}</a>
          ))}
        </nav>
        <a className="header-cta" href={profile.resume} download>Resume <Download size={14} /></a>
        <button type="button" className="menu-btn" onClick={() => setMenuOpen((o) => !o)} aria-expanded={menuOpen} aria-label={menuOpen ? 'Close menu' : 'Open menu'}>
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      <main>
        {/* HERO */}
        <section className="hero" id="home" ref={heroRef}>
          <div className="hero-bg" aria-hidden="true" />
          <div className="hero-canvas">
            <WebGLBoundary fallback={<div className="hero-fallback" />}>
              <Suspense fallback={<div className="hero-fallback" />}>
                <Hero3D active={heroVisible} reduced={!!reduceMotion} />
              </Suspense>
            </WebGLBoundary>
          </div>

          <div className="wrap hero-inner">
            <motion.div initial={{ opacity: 0, y: reduceMotion ? 0 : 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease: [0.2, 0.7, 0.2, 1] }}>
              <p className="status"><i /> {profile.availability}</p>
              <p className="hero-name">{profile.name} <span>— {profile.descriptor}</span></p>
              <h1>
                I turn ideas into
                <em>interactive experiences.</em>
              </h1>
              <p className="hero-lede">
                {profile.title}. I build practical web applications, solve problems for fun, and keep shipping projects that make everyday tasks simpler.
              </p>
              <div className="hero-actions">
                <a className="btn btn-primary" href="#projects">Explore my work <ArrowDown size={16} /></a>
                <a className="btn btn-ghost" href={profile.resume} download>Download resume <Download size={16} /></a>
              </div>
              <div className="socials">
                <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><GitHubMark /></a>
                <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><LinkedInMark /></a>
                <a href={`mailto:${profile.email}`} aria-label="Email"><Mail size={16} /></a>
              </div>
            </motion.div>
          </div>

          <div className="scroll-cue" aria-hidden="true"><span /> scroll</div>
        </section>

        {/* TICKER */}
        <div className="ticker" aria-hidden="true">
          <div className="ticker-track">
            {[0, 1].map((k) => (
              <ul key={k}>{marquee.map((s) => <li key={`${k}-${s}`}>{s}<Sparkles size={13} /></li>)}</ul>
            ))}
          </div>
        </div>

        {/* WORK */}
        <section className="section" id="projects">
          <div className="wrap">
            <SectionHead index="01" label="Selected work" title="Projects that solve" accent="real problems." />
            <div className="pgrid">
              {projects.map((p, i) => (
                <Reveal key={p.id} delay={(i % 2) * 0.1}><ProjectCard project={p} onOpen={openProject} /></Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section className="section" id="about">
          <div className="wrap about">
            <div>
              <SectionHead index="02" label="About" title="Curious by default," accent="builder by habit." />
              <Reveal><p className="about-text">{about}</p></Reveal>
              <Reveal delay={0.1}>
                <p className="about-sub">Away from the keyboard</p>
                <ul className="interests">{interests.map((i) => <li key={i}>{i}</li>)}</ul>
              </Reveal>
            </div>
            <Reveal className="stats" delay={0.1}>
              {stats.map(([value, label]) => (
                <div key={label} className="stat"><strong>{value}</strong><span>{label}</span></div>
              ))}
            </Reveal>
          </div>
        </section>

        {/* SKILLS */}
        <section className="section" id="skills">
          <div className="wrap">
            <SectionHead index="03" label="Skills" title="The toolkit," accent="in orbit." />
            <div className="skills">
              <Reveal><SkillSphere groups={skillGroups} /></Reveal>
              <div className="skill-groups">
                {skillGroups.map((g, i) => (
                  <Reveal key={g.name} delay={i * 0.06} className="skill-group">
                    <h3>{g.name}</h3>
                    <ul>{g.skills.map((s) => <li key={s}>{s}</li>)}</ul>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* JOURNEY */}
        <section className="section" id="journey">
          <div className="wrap">
            <SectionHead index="04" label="Journey" title="Learning in public," accent="one step at a time." />
            <div className="journey">
              <ol className="timeline">
                {timeline.map((j, i) => {
                  const Icon = journeyIcons[j.type] || Code2
                  return (
                    <Reveal key={j.title} delay={i * 0.1} className="tl-item">
                      <span className="tl-dot"><Icon size={16} /></span>
                      <p className="tl-date">{j.date}</p>
                      <h3>{j.title}</h3>
                      <p className="tl-org">{j.organization}</p>
                      {j.detail && <p className="tl-detail">{j.detail}</p>}
                    </Reveal>
                  )
                })}
              </ol>
              <Reveal className="milestones" delay={0.1}>
                {milestones.filter((m) => m.type === 'Problem solving').map((m) => (
                  <div key={m.title} className="milestone-hero"><strong>{m.date}</strong><span>{m.title}</span></div>
                ))}
                <p className="about-sub">Certifications</p>
                <ul className="certs">
                  {milestones.filter((m) => m.type === 'Certification').map((m) => (
                    <li key={m.title}><Award size={15} /> <span>{m.title}</span><i>{m.date}</i></li>
                  ))}
                </ul>
              </Reveal>
            </div>
          </div>
        </section>

        {/* TERMINAL */}
        <section className="section section-tight" id="terminal">
          <div className="wrap terminal-wrap">
            <Reveal>
              <p className="eyebrow"><span>05</span> Easter egg</p>
              <h2 className="h2-small">Prefer a terminal? <em>Go ahead.</em></h2>
              <p className="muted">Type a command — or tap a chip — to explore the portfolio the developer way.</p>
            </Reveal>
            <Reveal delay={0.1}><Terminal /></Reveal>
          </div>
        </section>

        {/* CONTACT */}
        <section className="section" id="contact">
          <div className="wrap contact">
            <div className="contact-copy">
              <SectionHead index="06" label="Contact" title="Let’s build something" accent="together." />
              <Reveal>
                <p className="muted">Open to internships and collaborations. Send a note — I’ll get back to you.</p>
                <div className="contact-mail">
                  <a href={`mailto:${profile.email}`}>{profile.email}</a>
                  <button type="button" onClick={copyEmail} aria-label="Copy email address">
                    {copyStatus === 'Email copied!' ? <Check size={15} /> : <Copy size={15} />}
                  </button>
                </div>
                <p className="copy-status" role="status" aria-live="polite">{copyStatus}</p>
                <div className="socials">
                  <a href={profile.github} target="_blank" rel="noreferrer" aria-label="GitHub"><GitHubMark /></a>
                  <a href={profile.linkedin} target="_blank" rel="noreferrer" aria-label="LinkedIn"><LinkedInMark /></a>
                </div>
              </Reveal>
            </div>
            <Reveal delay={0.1}>
              <AnimatePresence mode="wait" initial={false}>
                {formStatus.type === 'success' ? (
                  <motion.div
                    key="success"
                    className="form form-success"
                    role="status"
                    aria-live="polite"
                    initial={{ opacity: 0, y: reduceMotion ? 0 : 18, scale: reduceMotion ? 1 : 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: reduceMotion ? 0 : -10 }}
                    transition={{ duration: reduceMotion ? 0 : 0.45, ease: [0.2, 0.7, 0.2, 1] }}
                  >
                    <motion.span
                      className="success-mark"
                      initial={{ scale: reduceMotion ? 1 : 0.6, rotate: reduceMotion ? 0 : -18 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 220, damping: 14, delay: reduceMotion ? 0 : 0.12 }}
                    >
                      <Check size={30} strokeWidth={2.5} />
                    </motion.span>
                    <p className="eyebrow"><span>Sent</span> Message received</p>
                    <h3>Thank you for reaching out.</h3>
                    <p className="muted">Your note is on its way. I’ll be in touch soon.</p>
                    <button className="btn btn-ghost" type="button" onClick={() => setFormStatus({ type: '', message: '' })}>
                      Send another message <ArrowUpRight size={15} />
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    className="form"
                    onSubmit={handleSubmit}
                    noValidate
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <label>
                      Name
                      <input name="name" type="text" required minLength={2} maxLength={100} autoComplete="name" placeholder="Your name" />
                    </label>
                    <label>
                      Email
                      <input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="you@example.com" />
                    </label>
                    <label>
                      Subject
                      <input name="_subject" type="text" required minLength={3} maxLength={150} placeholder="What would you like to discuss?" />
                    </label>
                    <label>
                      Message
                      <textarea name="message" required minLength={10} maxLength={5000} rows={5} placeholder="Tell me about your project or opportunity…" />
                    </label>
                    <div className="form-honeypot" aria-hidden="true">
                      <label htmlFor="contact-website">Leave this field empty</label>
                      <input id="contact-website" name="_gotcha" type="text" tabIndex="-1" autoComplete="off" />
                    </div>
                    <button className="btn btn-primary" type="submit" disabled={submitting}>
                      {submitting ? <>Sending… <LoaderCircle className="form-spinner" size={16} aria-hidden="true" /></> : <>Send message <Send size={15} aria-hidden="true" /></>}
                    </button>
                    <p className={`form-status ${formStatus.type}`} role={formStatus.type === 'error' ? 'alert' : 'status'} aria-live={formStatus.type === 'error' ? 'assertive' : 'polite'}>
                      {formStatus.message}
                    </p>
                  </motion.form>
                )}
              </AnimatePresence>
            </Reveal>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="wrap footer-inner">
          <p>© {new Date().getFullYear()} {profile.name}. Designed & built with React and Three.js.</p>
          <a href="#home">Back to top <ArrowUpRight size={14} /></a>
        </div>
      </footer>

      <AnimatePresence>
        {selected && <ProjectModal key={selected.id} project={selected} onClose={closeProject} />}
      </AnimatePresence>
    </div>
  )
}
