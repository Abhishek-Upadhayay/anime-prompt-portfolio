import { Component, Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  AnimatePresence,
  LayoutGroup,
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { categories, featured, heroBackground, process, profile, projects } from './content.js'

// The 3D scene is split into its own chunk so the page text loads first.
const HeroScene = lazy(() => import('./components/HeroScene.jsx'))
const HeroBackground = lazy(() => import('./components/HeroBackground.jsx'))

function hasWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')))
  } catch {
    return false
  }
}

class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

const ease = [0.22, 1, 0.36, 1]

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
}

const stagger = (delay = 0.08) => ({
  hidden: {},
  visible: { transition: { staggerChildren: delay } },
})

const ratioToCss = (ratio) => ratio.replace(':', ' / ')

/* ---------- Shared pieces ---------- */

function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  return <motion.div className="progress" style={{ scaleX }} />
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const area = document.createElement('textarea')
    area.value = text
    area.setAttribute('readonly', '')
    area.style.position = 'fixed'
    area.style.opacity = '0'
    document.body.appendChild(area)
    area.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(area)
    return ok
  }
}

function CopyButton({ text, label = 'Copy prompt', className = '' }) {
  const [state, setState] = useState('idle')
  const timer = useRef(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const onCopy = async () => {
    const ok = await copyText(text)
    setState(ok ? 'copied' : 'error')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), 1800)
  }

  const text_ = { idle: label, copied: 'Copied', error: 'Copy failed' }[state]

  return (
    <motion.button
      type="button"
      className={`btn btn-copy ${state} ${className}`}
      onClick={onCopy}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.95 }}
      aria-live="polite"
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={state}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.18 }}
        >
          {text_}
        </motion.span>
      </AnimatePresence>
    </motion.button>
  )
}

function SectionHeading({ eyebrow, title, children }) {
  return (
    <motion.div
      className="section-heading"
      variants={stagger(0.1)}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.8 }}
    >
      <motion.p className="eyebrow" variants={fadeUp}>
        {eyebrow}
      </motion.p>
      <motion.h2 variants={fadeUp}>{title}</motion.h2>
      {children && (
        <motion.p className="section-lede" variants={fadeUp}>
          {children}
        </motion.p>
      )}
    </motion.div>
  )
}

/* ---------- Nav ---------- */

const navItems = [
  { href: '#work', label: 'Work' },
  { href: '#featured', label: 'Featured' },
  { href: '#about', label: 'About' },
  { href: '#contact', label: 'Contact' },
]

function Nav() {
  return (
    <motion.header
      className="nav"
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease }}
    >
      <a className="brand" href="#top">
        <span className="brand-mark" aria-hidden="true" />
        {profile.name}
      </a>
      <nav className="nav-links" aria-label="Main">
        {navItems.map((item) => (
          <a key={item.href} href={item.href}>
            {item.label}
          </a>
        ))}
      </nav>
    </motion.header>
  )
}

/* ---------- Hero ---------- */

function Embers({ count = 28 }) {
  const embers = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const r = (n) => (Math.sin(i * 97.13 + n * 13.7) + 1) / 2
        return {
          left: `${r(1) * 100}%`,
          size: 2 + r(2) * 4,
          duration: 5 + r(3) * 6,
          delay: r(4) * 6,
          drift: (r(5) - 0.5) * 120,
        }
      }),
    [count],
  )

  return (
    <div className="embers" aria-hidden="true">
      {embers.map((e, i) => (
        <motion.span
          key={i}
          className="ember"
          style={{ left: e.left, width: e.size, height: e.size }}
          initial={{ y: 0, x: 0, opacity: 0 }}
          animate={{ y: -520, x: e.drift, opacity: [0, 1, 0.8, 0] }}
          transition={{ duration: e.duration, delay: e.delay, repeat: Infinity, ease: 'easeOut' }}
        />
      ))}
    </div>
  )
}

function Clash() {
  return (
    <div className="clash" aria-hidden="true">
      <motion.div
        className="orb orb-fire"
        animate={{ x: [-6, 6, -6], scale: [1, 1.06, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="orb orb-air"
        animate={{ x: [6, -6, 6], scale: [1, 1.06, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      />
      {[0, 0.8, 1.6].map((delay) => (
        <motion.div
          key={delay}
          className="shockwave"
          initial={{ scale: 0.2, opacity: 0.8 }}
          animate={{ scale: 2.4, opacity: 0 }}
          transition={{ duration: 2.4, delay, repeat: Infinity, ease: 'easeOut' }}
        />
      ))}
      <motion.div
        className="core"
        animate={{ opacity: [0.7, 1, 0.7], scale: [0.9, 1.15, 0.9] }}
        transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>
  )
}

function HeroVisual() {
  const reducedMotion = useReducedMotion()
  const [webgl] = useState(hasWebGL)
  const fallback = <Clash />

  if (!webgl) return fallback

  return (
    <SceneBoundary fallback={fallback}>
      <Suspense fallback={fallback}>
        <HeroScene reducedMotion={!!reducedMotion} />
      </Suspense>
    </SceneBoundary>
  )
}

function HeroBackdrop() {
  const reducedMotion = useReducedMotion()
  const [webgl] = useState(hasWebGL)
  const [shaken, setShaken] = useState(false)
  const [finePointer] = useState(() => window.matchMedia?.('(hover: hover)').matches ?? true)
  const onFirstShake = useCallback(() => setShaken(true), [])
  const { src, face } = heroBackground

  const showHint = webgl && !reducedMotion && !shaken

  return (
    <div
      className="hero-bg"
      style={{
        backgroundImage: `url(${src})`,
        backgroundPosition: `${face.x * 100}% ${face.y * 100}%`,
      }}
      role="img"
      aria-label={heroBackground.alt}
    >
      {webgl && (
        <SceneBoundary fallback={null}>
          <Suspense fallback={null}>
            <HeroBackground src={src} face={face} reducedMotion={!!reducedMotion} onFirstShake={onFirstShake} />
          </Suspense>
        </SceneBoundary>
      )}
      <div className="hero-bg-shade" />
      <AnimatePresence>
        {showHint && (
          <motion.p
            key="hint"
            className="shake-hint"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0, transition: { delay: 1.6, duration: 0.5, ease } }}
            exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.3 } }}
          >
            <motion.span
              className="shake-hint-dot"
              animate={{ scale: [1, 1.5, 1], opacity: [1, 0.4, 1] }}
              transition={{ duration: 1.4, repeat: Infinity }}
            />
            {finePointer ? 'Move your cursor across his face' : 'Drag across his face'}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

function Hero() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, 140])
  const opacity = useTransform(scrollYProgress, [0, 0.8], [1, 0])

  return (
    <section className="hero" id="top" ref={ref}>
      <HeroBackdrop />
      <Embers />
      <motion.div className="hero-inner" style={{ y, opacity }}>
        <motion.div variants={stagger(0.12)} initial="hidden" animate="visible">
          <motion.p className="eyebrow" variants={fadeUp}>
            {profile.role} · {profile.availability}
          </motion.p>
          <motion.h1 variants={fadeUp}>
            Anime scenes, <span className="fire-text">written</span> to <span className="air-text">move</span>.
          </motion.h1>
          <motion.p className="lede" variants={fadeUp}>
            {profile.tagline}
          </motion.p>
          <motion.div className="cta-row" variants={fadeUp}>
            <motion.a
              href="#work"
              className="btn btn-primary"
              whileHover={{ y: -2, boxShadow: '0 12px 32px rgba(255,106,0,0.45)' }}
              whileTap={{ scale: 0.97 }}
            >
              View work
            </motion.a>
            <motion.a href="#contact" className="btn btn-ghost" whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }}>
              Get in touch
            </motion.a>
          </motion.div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, delay: 0.3, ease }}
        >
          <HeroVisual />
        </motion.div>
      </motion.div>
    </section>
  )
}

/* ---------- Stats ---------- */

function Stats() {
  const styles = new Set(projects.map((p) => p.style)).size
  const ratios = new Set(projects.map((p) => p.ratio)).size
  const items = [
    { label: 'Projects', value: projects.length },
    { label: 'Studio & artist styles', value: styles },
    { label: 'Aspect ratios', value: ratios },
    { label: 'Tools', value: 'MJ · Flow' },
  ]
  return (
    <motion.section
      className="stats"
      variants={stagger(0.06)}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.6 }}
    >
      {items.map((s) => (
        <motion.div key={s.label} className="stat" variants={fadeUp}>
          <span className="stat-value">{s.value}</span>
          <span className="stat-label">{s.label}</span>
        </motion.div>
      ))}
    </motion.section>
  )
}

/* ---------- Work gallery ---------- */

function Artwork({ project }) {
  const [a, b] = project.palette
  if (project.image) {
    return <img className="art-img" src={project.image} alt={project.title} />
  }
  return (
    <div
      className="art"
      style={{
        background: `radial-gradient(circle at 30% 40%, ${a} 0%, transparent 55%), radial-gradient(circle at 75% 65%, ${b} 0%, transparent 55%), #101018`,
      }}
      aria-hidden="true"
    >
      <span className="art-grain" />
    </div>
  )
}

function Work({ onOpen }) {
  const [filter, setFilter] = useState('All')
  const visible = filter === 'All' ? projects : projects.filter((p) => p.category === filter)

  return (
    <section className="section" id="work">
      <SectionHeading eyebrow="Selected work" title="Prompt gallery">
        Open any piece to read the full prompt and copy it.
      </SectionHeading>

      <LayoutGroup>
        <div className="filters" role="group" aria-label="Filter projects by genre">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              className={`filter ${filter === c ? 'active' : ''}`}
              aria-pressed={filter === c}
              onClick={() => setFilter(c)}
            >
              {filter === c && (
                <motion.span
                  layoutId="filter-pill"
                  className="filter-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
              <span className="filter-label">{c}</span>
            </button>
          ))}
        </div>

        <motion.div className="gallery" layout>
          <AnimatePresence mode="popLayout">
            {visible.map((p) => (
              <motion.button
                type="button"
                key={p.id}
                layout
                className="tile"
                onClick={() => onOpen(p)}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.35, ease }}
                whileHover={{ y: -6 }}
                aria-label={`Open ${p.title}`}
              >
                <motion.div className="tile-art" layoutId={`art-${p.id}`}>
                  <Artwork project={p} />
                </motion.div>
                <div className="tile-body">
                  <div className="tile-top">
                    <h3>{p.title}</h3>
                    <span className="chip">{p.ratio}</span>
                  </div>
                  <p>{p.summary}</p>
                  <span className="tile-meta">
                    {p.category} · {p.style}
                  </span>
                </div>
              </motion.button>
            ))}
          </AnimatePresence>
        </motion.div>
      </LayoutGroup>
    </section>
  )
}

function ProjectModal({ project, onClose }) {
  const closeRef = useRef(null)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    closeRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <motion.div
      className="backdrop"
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        onClick={(e) => e.stopPropagation()}
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ duration: 0.35, ease }}
      >
        <motion.div className="modal-art" layoutId={`art-${project.id}`}>
          <Artwork project={project} />
        </motion.div>
        <div className="modal-body">
          <div className="modal-head">
            <div>
              <p className="eyebrow">
                {project.category} · {project.style} · {project.ratio}
              </p>
              <h3 id="modal-title">{project.title}</h3>
            </div>
            <button ref={closeRef} type="button" className="close" onClick={onClose} aria-label="Close">
              ×
            </button>
          </div>
          <p className="muted">{project.summary}</p>
          <pre className="code">
            <code>{project.prompt}</code>
          </pre>
          <CopyButton text={project.prompt} />
        </div>
      </motion.div>
    </motion.div>
  )
}

/* ---------- Featured case study ---------- */

function Featured() {
  const [active, setActive] = useState(featured.prompts[0].id)
  const current = featured.prompts.find((p) => p.id === active)

  return (
    <section className="section" id="featured">
      <SectionHeading eyebrow="Case study" title={featured.title}>
        {featured.summary}
      </SectionHeading>

      <motion.div
        className="settings"
        variants={stagger(0.06)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.6 }}
      >
        {featured.settings.map((s) => (
          <motion.div key={s.label} className="setting" variants={fadeUp}>
            <span className="setting-label">{s.label}</span>
            <span className="setting-value">{s.value}</span>
          </motion.div>
        ))}
      </motion.div>

      <motion.div
        className="panel"
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.6, ease }}
      >
        <div className="tabs" role="tablist" aria-label="Prompt versions">
          {featured.prompts.map((p) => (
            <button
              key={p.id}
              role="tab"
              type="button"
              aria-selected={active === p.id}
              className={`tab ${active === p.id ? 'active' : ''}`}
              onClick={() => setActive(p.id)}
            >
              {active === p.id && (
                <motion.span
                  layoutId="tab-pill"
                  className="tab-pill"
                  transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                />
              )}
              <span className="tab-label">{p.label}</span>
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            role="tabpanel"
            className="tab-body"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.25, ease }}
          >
            <div className="tab-meta">
              <div>
                <p className="tool">{current.tool}</p>
                <p className="note">{current.note}</p>
              </div>
              <CopyButton text={current.text} />
            </div>
            <pre className="code">
              <code>{current.text}</code>
            </pre>
          </motion.div>
        </AnimatePresence>
      </motion.div>
    </section>
  )
}

/* ---------- About + process ---------- */

function About() {
  return (
    <section className="section" id="about">
      <div className="about">
        <SectionHeading eyebrow="About" title={`Hi, I'm ${profile.name}.`} />
        <motion.div
          className="about-body"
          variants={stagger(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
        >
          {profile.bio.map((para) => (
            <motion.p key={para.slice(0, 24)} variants={fadeUp}>
              {para}
            </motion.p>
          ))}
          <motion.ul className="skills" variants={stagger(0.04)}>
            {profile.skills.map((s) => (
              <motion.li key={s} variants={fadeUp} whileHover={{ y: -3 }}>
                {s}
              </motion.li>
            ))}
          </motion.ul>
        </motion.div>
      </div>

      <motion.ol
        className="steps"
        variants={stagger(0.12)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
      >
        {process.map((s, i) => (
          <motion.li key={s.title} className="step" variants={fadeUp}>
            <span className="step-num">{i + 1}</span>
            <div>
              <h3>{s.title}</h3>
              <p>{s.body}</p>
            </div>
          </motion.li>
        ))}
      </motion.ol>
    </section>
  )
}

/* ---------- Contact ---------- */

function Contact() {
  return (
    <section className="section" id="contact">
      <motion.div
        className="contact"
        initial={{ opacity: 0, y: 32 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.6, ease }}
      >
        <p className="eyebrow">Contact</p>
        <h2>Have a scene in mind?</h2>
        <p className="muted">
          Send the characters, setting and where the art will be used. I reply within two working days.
        </p>
        <div className="cta-row center">
          <motion.a
            className="btn btn-primary"
            href={`mailto:${profile.email}`}
            whileHover={{ y: -2, boxShadow: '0 12px 32px rgba(255,106,0,0.45)' }}
            whileTap={{ scale: 0.97 }}
          >
            {profile.email}
          </motion.a>
          <CopyButton text={profile.email} label="Copy email" className="btn-copy-ghost" />
        </div>
      </motion.div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <p>
        © {new Date().getFullYear()} {profile.name} · {profile.location}
      </p>
      <p>Fan-art samples. Characters belong to their respective rights holders.</p>
    </footer>
  )
}

export default function App() {
  const [openProject, setOpenProject] = useState(null)
  const closeProject = useCallback(() => setOpenProject(null), [])

  return (
    <MotionConfig reducedMotion="user">
      <ScrollProgress />
      <Nav />
      <main>
        <Hero />
        <Stats />
        <Work onOpen={setOpenProject} />
        <Featured />
        <About />
        <Contact />
      </main>
      <Footer />
      <AnimatePresence>
        {openProject && <ProjectModal key={openProject.id} project={openProject} onClose={closeProject} />}
      </AnimatePresence>
    </MotionConfig>
  )
}
