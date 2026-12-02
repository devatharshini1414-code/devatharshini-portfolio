import { useEffect, useRef, useState } from 'react'
import { about, journey, profile, projects, skillGroups } from '../data/portfolioData'

const suggestions = ['help', 'about', 'skills', 'projects', 'journey', 'contact']

function responseFor(command) {
  switch (command) {
    case 'help': return ['Available commands:', 'about · skills · projects · journey · contact · clear', 'Tip: ↑ / ↓ cycles through previous commands.']
    case 'about': return [profile.name, about]
    case 'skills': return skillGroups.map((g) => `${g.name.padEnd(12)} ${g.skills.join(' · ')}`)
    case 'projects': return projects.map((p) => `${p.number}  ${p.title}`)
    case 'journey': return journey.map((j) => `${j.date.padEnd(18)} ${j.title}`)
    case 'contact': return [`Email: ${profile.email}`, 'Or use the form below — I read everything.']
    case 'secret': return ['✦ Achievement unlocked: curiosity looks good on you.']
    default: return [`command not found: ${command}`, 'Type “help” to see what you can do.']
  }
}

export default function Terminal() {
  const [input, setInput] = useState('')
  const [history, setHistory] = useState([{ cmd: 'help', lines: responseFor('help') }])
  const [cursor, setCursor] = useState(-1)
  const bodyRef = useRef(null)

  useEffect(() => {
    const el = bodyRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [history])

  function run(value = input) {
    const cmd = value.trim().toLowerCase()
    setInput('')
    setCursor(-1)
    if (!cmd) return
    if (cmd === 'clear') { setHistory([]); return }
    setHistory((h) => [...h, { cmd, lines: responseFor(cmd) }])
  }

  function onKeyDown(event) {
    const past = history.map((h) => h.cmd)
    if (event.key === 'ArrowUp' && past.length) {
      event.preventDefault()
      const next = Math.min(cursor + 1, past.length - 1)
      setCursor(next)
      setInput(past[past.length - 1 - next])
    } else if (event.key === 'ArrowDown') {
      event.preventDefault()
      const next = Math.max(cursor - 1, -1)
      setCursor(next)
      setInput(next === -1 ? '' : past[past.length - 1 - next])
    }
  }

  return (
    <div className="term">
      <div className="term-bar"><i /><i /><i /><span>deva@portfolio — zsh</span></div>
      <div className="term-body" ref={bodyRef} onClick={(e) => e.currentTarget.querySelector('input')?.focus({ preventScroll: true })}>
        {history.map((h, i) => (
          <div key={i} className="term-entry">
            <p className="term-cmd"><b>❯</b> {h.cmd}</p>
            {h.lines.map((l, j) => <p key={j} className="term-line">{l}</p>)}
          </div>
        ))}
        <form className="term-input" onSubmit={(e) => { e.preventDefault(); run() }}>
          <b>❯</b>
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={onKeyDown} aria-label="Terminal command" placeholder="type a command…" autoComplete="off" spellCheck="false" />
        </form>
      </div>
      <div className="term-chips">
        {suggestions.map((s) => <button key={s} type="button" onClick={() => run(s)}>{s}</button>)}
      </div>
    </div>
  )
}
