import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { academy, courses, faqs, methodology, projects, type Course } from './config'
import './styles.css'

const base = import.meta.env.BASE_URL
const asset = (name: string) => `${base}${name}`
const baseRoot = base.endsWith('/') ? base : `${base}/`
const toUrl = (href: string) => href.startsWith('#') ? `${baseRoot}${href}` : `${baseRoot}${href.replace(/^\/+/, '')}`
const routePath = () => {
  let pathname = window.location.pathname
  if (baseRoot !== '/' && pathname.startsWith(baseRoot)) pathname = `/${pathname.slice(baseRoot.length)}`
  return pathname.replace(/\/+$/, '') || '/'
}

function App() {
  const [path, setPath] = useState(routePath)
  useEffect(() => {
    const onPop = () => setPath(routePath())
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])
  useEffect(() => {
    const course = courses.find(item => path.endsWith(`/courses/${item.slug}`))
    const demo = path.endsWith('/demo-january-2027')
    const title = course ? `${course.title} in Kolkata | KACEA` : demo ? 'January 2027 Demo Weekend | KACEA' : 'AI, Cloud & Engineering Academy in Kolkata | KACEA'
    document.title = title
    const description = course ? course.description : demo ? 'Register your interest in the KACEA January 2027 Demo Weekend in Kolkata.' : 'Learn AI, cloud, DevOps and SRE engineering through simple explanations and practical labs in Kolkata.'
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
    document.querySelector('meta[name="keywords"]')?.setAttribute('content', course ? course.keywords.join(', ') : 'AI Engineering Course in Kolkata, Agentic AI Training in Kolkata, Python AI Course in Kolkata, AI Agent Development Training, DevOps Training in Kolkata, SRE Training in Kolkata, AWS Training in Kolkata, Azure Training in Kolkata, Multi-Cloud Engineering Training')
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description)
    const canonical = document.querySelector('link[rel="canonical"]')
    if (academy.canonical) canonical?.setAttribute('href', `${academy.canonical.replace(/\/$/, '')}${path === '/' ? '/' : path}`)
    else canonical?.remove()
    window.scrollTo(0, 0)
  }, [path])
  function navigate(href: string) {
    const destination = href.startsWith('#') ? `${window.location.pathname}${href}` : toUrl(href)
    window.history.pushState({}, '', destination)
    setPath(routePath())
    if (href.includes('#')) {
      const id = decodeURIComponent(href.split('#')[1] || '')
      requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }))
    } else window.scrollTo(0, 0)
  }
  const go = (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault(); navigate(href)
  }
  const current = courses.find(course => path.endsWith(`/courses/${course.slug}`))
  const demo = path.endsWith('/demo-january-2027')
  const contact = path.endsWith('/contact')
  return <><Header go={go} path={path}/>{current ? <CoursePage course={current} go={go}/> : demo ? <DemoPage go={go}/> : contact ? <ContactPage/> : <Home go={go}/>}<Footer go={go}/></>
}

function Link({ href, go, children, className = '' }: { href: string; go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void; children: React.ReactNode; className?: string }) {
  return <a href={toUrl(href)} onClick={go(href)} className={className}>{children}</a>
}

function Header({ go, path }: { go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void; path: string }) {
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [path])
  return <header className="header"><div className="nav-wrap"><Link href="/" go={go} className="brand"><img src={asset('favicon.svg')} alt=""/><span>KACEA<small>KOLKATA AI & CLOUD ENGINEERING ACADEMY</small></span></Link><button className="menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={open}>{open ? '×' : '☰'}</button><nav className={open ? 'nav open' : 'nav'} aria-label="Main navigation"><a href={toUrl('/#courses')} onClick={go('/#courses')}>Programs</a><a href={toUrl('/#approach')} onClick={go('/#approach')}>Our approach</a><a href={toUrl('/#projects')} onClick={go('/#projects')}>Projects</a><Link href="/demo-january-2027" go={go}>Demo weekend</Link><Link href="/contact" go={go} className="nav-cta">Talk to us <span>↗</span></Link></nav></div></header>
}

function Button({ href, go, children, kind = 'primary' }: { href: string; go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void; children: React.ReactNode; kind?: string }) {
  return <Link href={href} go={go} className={`button ${kind}`}>{children}</Link>
}

function Hero({ go }: { go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void }) {
  return <section className="hero"><div className="hero-grid"><div className="hero-copy"><div className="eyebrow"><span className="pulse"/> ENGINEERING EDUCATION, MADE PRACTICAL <span className="eyebrow-line"/></div><h1>Build your future in <span>AI, cloud &amp; engineering.</span></h1><p className="hero-sub">{academy.tagline}</p><p className="hero-desc">Learn the technologies shaping tomorrow with patient explanations, live demonstrations and practical engineering projects.</p><div className="hero-actions"><Button href="/#courses" go={go}>Explore programs <span>↗</span></Button><Button href="/demo-january-2027" go={go} kind="secondary"><span className="play">▶</span> Book a free demo</Button></div><div className="hero-proof"><div className="proof-icons"><span>ब</span><span>EN</span><span>⌘</span></div><p><strong>Learn in Bengali &amp; English</strong><small>Built around how you learn best</small></p><span className="proof-divider"/><p><strong>{academy.location}</strong><small>Practical learning, rooted in Kolkata</small></p></div></div><div className="hero-art" aria-label="Abstract illustration of connected AI, cloud and engineering systems"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-glow"/><div className="art-center"><span className="art-k">K</span><small>ENGINEERING<br/>IN PRACTICE</small></div><div className="art-node node-ai"><span>✳</span><small>AI</small></div><div className="art-node node-cloud"><span>☁</span><small>CLOUD</small></div><div className="art-node node-code"><span>⌘</span><small>BUILD</small></div><div className="art-node node-data"><span>◈</span><small>OPERATE</small></div><div className="art-label"><span className="status-dot"/> LEARN · BUILD · GROW</div><div className="art-floating floating-one">$ kubectl get pods<br/><b>all systems understood ✓</b></div><div className="art-floating floating-two"><span>↗</span> From foundations<br/>to real-world skills</div></div></div><div className="hero-bottom"><span>01 / BUILT FOR THE CURIOUS</span><div className="bottom-line"/><span>SCROLL TO EXPLORE <span className="down">↓</span></span></div></section>
}

function SectionHead({ label, title, children, align = '' }: { label: string; title: React.ReactNode; children?: React.ReactNode; align?: string }) {
  return <div className={`section-head ${align}`}><span className="section-label"><span/> {label}</span><h2>{title}</h2>{children && <p>{children}</p>}</div>
}

function CourseCard({ course, go, index }: { course: Course; go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void; index: number }) {
  return <article className={`course-card ${course.color}`}><div className="card-top"><span className="course-icon">{course.icon}</span><span className="course-number">0{index + 1} / 05</span></div><span className="course-category">{course.category}</span><h3>{course.title}</h3><p>{course.short}</p><div className="card-tags">{course.keywords.slice(0, 2).map(tag => <span key={tag}>{tag.replace(' in Kolkata', '')}</span>)}</div><Link href={`/courses/${course.slug}`} go={go} className="text-link">Explore program <span>↗</span></Link></article>
}

function Home({ go }: { go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void }) {
  return <main><Hero go={go}/><section id="courses" className="section courses-section"><div className="container"><SectionHead label="PROGRAMS / 01" title={<>Engineering skills for <span>what comes next.</span></>}><span>Five focused learning paths. One practical approach. Choose the direction that fits your next step.</span></SectionHead><div className="course-grid">{courses.map((course, i) => <CourseCard key={course.slug} course={course} go={go} index={i}/>)}</div><div className="program-note"><span>✳</span><p>Not sure where to start? <strong>We can help you find a path that fits.</strong></p><Button href="/contact" go={go} kind="text-button">Ask us a question <span>↗</span></Button></div></div></section>
    <section id="approach" className="section approach-section"><div className="container"><div className="approach-intro"><SectionHead label="THE KACEA APPROACH / 02" title={<>Complex tech. <span>Clear steps.</span></>}><span>Learning sticks when you can see it, try it and understand why it works.</span></SectionHead><div className="approach-aside"><div className="aside-symbol">〝</div><p>We explain in <strong>Bengali and English</strong>, so the language never gets between you and the idea.</p><span className="aside-stroke"/></div></div><div className="method-grid">{methodology.map((step, i) => <article className="method-card" key={step.step}><div className="method-top"><span>{step.step}</span>{i < methodology.length - 1 && <span className="method-connector"/>}</div><h3>{step.title}</h3><p>{step.text}</p></article>)}</div><div className="approach-footer"><span>THE JOURNEY</span><div className="journey-line"><i/><i/><i/><i/><i/><i/></div><strong>Understand → Build</strong></div></div></section>
    <ProjectsSection/>
    <section className="trainer-section"><div className="container trainer-layout"><div className="trainer-art"><div className="trainer-initial">{academy.trainer.name === 'Trainer profile coming soon' ? 'K' : academy.trainer.name[0]}</div><div className="trainer-ring ring-a"/><div className="trainer-ring ring-b"/><span className="trainer-caption">PRACTICE-LED LEARNING</span></div><div className="trainer-copy"><span className="section-label"><span/> LEARN FROM PRACTICE / 04</span><h2>Led by engineering.<br/><span>Grounded in practice.</span></h2><p>{academy.trainer.bio}</p><div className="skill-list">{academy.trainer.skills.map(skill => <span key={skill}>{skill}</span>)}</div><p className="profile-note">Trainer name, verified experience, photograph and credentials will be added once confirmed.</p><Button href="/contact" go={go} kind="text-button">Ask about the trainer <span>↗</span></Button></div></div></section>
    <DemoBanner go={go}/><FAQSection/><FinalCta go={go}/></main>
}

function ProjectsSection() {
  return <section id="projects" className="section projects-section"><div className="container"><SectionHead label="PROJECT STUDIO / 03" title={<>Learn by <span>making it real.</span></>}><span>Ideas for proposed training projects. Each one is an opportunity to connect concepts with practical engineering work.</span></SectionHead><div className="project-grid">{projects.map((project, i) => <details className="project-card" key={project.title}><summary><div className="project-visual"><div className="project-orbit"/><span className="project-mark">{['⌁','◉','⌘','⬡','⠿','↗','⟁'][i]}</span><span className="project-id">PROJECT CONCEPT / 0{i + 1}</span><span className="project-open">+</span></div><div className="project-info"><span className="project-tag">{project.tag}</span><h3>{project.title}</h3><p>{project.text}</p><span className="project-hint">View the concept <span>↓</span></span></div></summary><div className="project-detail"><p><b>Architecture</b>{project.architecture}</p><p><b>Technologies</b>{project.stack}</p><p><b>Learning objectives</b>{project.learn}</p></div></details>)}</div><p className="project-disclaimer"><span>ⓘ</span> These are proposed training projects, not claims of completed student work.</p></div></section>
}

function DemoBanner({ go }: { go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void }) {
  return <section className="demo-banner"><div className="container demo-layout"><div className="demo-orbit"><span className="demo-spark">✳</span><div className="demo-ring"/><span className="demo-orbit-label">JAN<br/>’27</span></div><div className="demo-copy"><span className="section-label"><span/> MARK YOUR INTEREST / 05</span><h2>Start your journey<br/>in <span>AI &amp; cloud engineering.</span></h2><p>Come see how a practical learning experience feels. Join the interest list for our January 2027 demo weekend.</p><div className="demo-meta"><span><i/> {academy.demo.dates}</span><span><i/> Venue &amp; format awaiting confirmation</span></div></div><div className="demo-action"><span className="demo-sticker">FREE<br/>DEMO</span><Button href="/demo-january-2027" go={go}>Register interest <span>↗</span></Button><small>No payment required to register interest</small></div></div></section>
}

function FAQSection() {
  return <section className="section faq-section"><div className="container faq-layout"><div><SectionHead label="GOOD TO KNOW / 06" title={<>A few things<br/><span>you might wonder.</span></>}><span>Still curious? Send us a question and we’ll help you find an answer.</span></SectionHead><a href={toUrl('/contact')} className="faq-contact">Write to the academy <span>↗</span></a></div><div className="faq-list">{faqs.map((faq, i) => <details key={faq.q} className="faq-item"><summary><span className="faq-index">0{i + 1}</span><span>{faq.q}</span><b>+</b></summary><p>{faq.a}</p></details>)}</div></div></section>
}

function FinalCta({ go }: { go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void }) {
  return <section className="final-cta"><div className="container final-layout"><div><span className="section-label"><span/> YOUR NEXT STEP / 07</span><h2>Curiosity is a<br/><span>great place to start.</span></h2><p>Tell us what you’re hoping to learn. We’ll help you find the right path.</p></div><div className="final-actions"><Button href="/contact" go={go}>Enquire now <span>↗</span></Button><Button href="/#courses" go={go} kind="secondary">Explore programs</Button><span className="location-note">⌖ &nbsp; Kolkata, West Bengal, India</span></div></div></section>
}

function EnquiryForm({ initialCourse = '', demo = false }: { initialCourse?: string; demo?: boolean }) {
  const [message, setMessage] = useState('')
  const [sent, setSent] = useState(false)
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSent(false)
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') || '').trim(); const mobile = String(data.get('mobile') || '').trim()
    const email = String(data.get('email') || '').trim(); const selected = String(data.get('course') || '')
    const mode = String(data.get('mode') || 'Not specified'); const level = String(data.get('level') || 'Not specified')
    const note = String(data.get('message') || '').trim()
    if (mobile.replace(/\D/g, '').length < 10) { setMessage('Please enter a valid mobile number with at least 10 digits.'); return }
    if (academy.contacts.whatsapp) {
      const body = [`${demo ? 'January 2027 Demo' : 'Course enquiry'} — KACEA`, `Name: ${name}`, `Mobile: ${mobile}`, `Email: ${email}`, `Course: ${selected || 'Demo registration'}`, `Learning mode: ${mode}`, `Experience: ${level}`, `Message: ${note}`].join('\n')
      window.open(`https://wa.me/${academy.contacts.whatsapp}?text=${encodeURIComponent(body)}`, '_blank', 'noopener,noreferrer')
      setMessage('Your enquiry is ready in WhatsApp. Please send it there to reach KACEA.'); setSent(true)
    } else {
      setMessage('Thanks — your details are ready, but KACEA’s WhatsApp contact is not configured yet. Please check back or contact the academy once details are published.')
      setSent(true)
    }
  }
  return <form className="enquiry-form" onSubmit={submit}><div className="form-heading"><span className="section-label"><span/> {demo ? 'DEMO REGISTRATION' : 'STUDENT ENQUIRY'}</span><h3>{demo ? 'Register your interest' : 'Let’s start a conversation.'}</h3><p>Share a few details. Your submission is not stored by this website.</p></div><div className="form-grid"><label>Full name<input name="name" autoComplete="name" required minLength={2} placeholder="Your name"/></label><label>Mobile number<input name="mobile" type="tel" autoComplete="tel" required pattern="[+0-9 ()-]{10,}" placeholder="+91 …"/></label><label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com"/></label><label>Interested program<select name="course" defaultValue={initialCourse}><option value="">{demo ? 'Demo registration' : 'Choose a program'}</option>{courses.map(c => <option key={c.slug}>{c.title}</option>)}</select></label><label>Preferred learning mode<select name="mode" defaultValue="To discuss"><option>To discuss</option><option>Classroom</option><option>Online</option><option>Hybrid</option></select></label><label>Current experience level<select name="level" defaultValue="To discuss"><option>To discuss</option><option>Beginner</option><option>Student / fresher</option><option>Working professional</option><option>Experienced engineer</option></select></label></div><label className="message-label">What would you like us to know?<textarea name="message" rows={3} placeholder="A question, goal or anything that can help us guide you…"/></label><label className="privacy-check"><input type="checkbox" required/> <span>I agree that KACEA may use these details to respond to my enquiry. This site does not store form submissions.</span></label><button className="button primary form-submit" type="submit">{demo ? 'Register interest' : 'Send enquiry'} <span>↗</span></button>{message && <p className={sent ? 'form-feedback success' : 'form-feedback error'} role="status">{message}</p>}</form>
}

function CoursePage({ course, go }: { course: Course; go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void }) {
  return <main className="detail-page"><div className="container"><div className="breadcrumbs"><Link href="/" go={go}>Home</Link><span>/</span><Link href="/#courses" go={go}>Programs</Link><span>/</span><span>{course.title}</span></div><section className={`detail-hero ${course.color}`}><div><span className="section-label"><span/> {course.category} · KOLKATA</span><h1>{course.title}</h1><p>{course.description}</p><div className="detail-actions"><a href="#enquiry" className="button primary">Enquire about this program <span>↗</span></a><span className="fees-note">Fees: Contact for Details</span></div></div><div className="detail-symbol">{course.icon}<small>KACEA<br/>PRACTICAL LEARNING</small></div></section><div className="detail-columns"><div className="detail-main"><section className="detail-block"><span className="section-label"><span/> THE PROGRAM</span><h2>What you’ll learn</h2><p>{course.description}</p><ul className="check-list">{course.objectives.map(item => <li key={item}><span>↗</span>{item}</li>)}</ul></section><section className="detail-block"><span className="section-label"><span/> STEP-BY-STEP SYLLABUS</span><h2>Explore the modules</h2><div className="module-list">{course.modules.map((module, i) => <details key={module.title} className="module-item" open={i === 0}><summary><span className="module-number">0{i + 1}</span><b>{module.title}</b><span className="module-count">{module.topics.length} TOPICS</span><i>+</i></summary><div className="module-topics">{module.topics.map(topic => <span key={topic}>{topic}</span>)}</div></details>)}</div></section><section className="detail-block"><span className="section-label"><span/> LEARN BY DOING</span><h2>Practical labs &amp; projects</h2><div className="lab-grid">{course.labs.map((lab, i) => <article className="lab-card" key={lab}><span>LAB / 0{i + 1}</span><p>{lab}</p></article>)}</div><div className="project-proposals"><h3>Proposed project ideas</h3>{course.projects.map(project => <p key={project}><span>⌁</span>{project}</p>)}<small>Proposed training projects; these are not claims of completed student achievements.</small></div></section></div><aside className="detail-aside"><div className="aside-card"><span className="section-label"><span/> IS THIS FOR YOU?</span><h3>Who this program is for</h3><p>{course.audience}</p><hr/><h3>Prerequisites</h3><p>{course.prerequisites}</p><hr/><h3>Duration</h3><p>Contact for Details</p><hr/><h3>Fees</h3><p>Contact for Details</p><a href="#enquiry" className="button primary aside-button">Ask us about this program <span>↗</span></a></div><div className="aside-promise"><span>✳</span><p>Simple explanations.<br/><strong>Bengali &amp; English.</strong></p></div></aside></div><section id="enquiry" className="form-section"><EnquiryForm initialCourse={course.title}/></section></div></main>
}

function DemoPage({ go }: { go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void }) {
  return <main className="detail-page demo-page"><div className="container"><div className="breadcrumbs"><Link href="/" go={go}>Home</Link><span>/</span><span>January 2027 Demo Weekend</span></div><section className="demo-page-hero"><span className="section-label"><span/> KACEA JANUARY 2027 DEMO WEEKEND</span><h1>Start your journey<br/>in <span>AI &amp; cloud engineering.</span></h1><p>A free opportunity to meet the learning approach, explore our programs and see a practical demonstration in action.</p><div className="demo-date-card"><span className="date-icon">▦</span><div><small>PROPOSED WEEKEND</small><strong>Saturday, 2 January 2027<br/>Sunday, 3 January 2027</strong></div><span className="awaiting">DETAILS AWAITING CONFIRMATION</span></div></section><div className="demo-detail-grid"><div className="demo-info"><section className="detail-block"><span className="section-label"><span/> WHAT TO EXPECT</span><h2>A feel for practical engineering.</h2><p>Get an introduction to AI and cloud engineering, see how KACEA explains complex technology, and follow a practical demonstration. Final topics and schedule will be shared after confirmation.</p></section><div className="demo-info-cards"><article><span>01 / MEET THE PROGRAMS</span><p>Explore the five KACEA learning paths and find a starting point for your goals.</p></article><article><span>02 / SEE THE APPROACH</span><p>Experience a clear explanation, a visual walkthrough and a practical demonstration.</p></article><article><span>03 / ASK YOUR QUESTIONS</span><p>Discuss prerequisites, learning mode and the details that matter to you.</p></article></div><div className="confirmation-box"><span>ⓘ</span><div><b>Some details are still being finalized.</b><p>Demo timing, classroom address, delivery mode and final availability are all awaiting confirmation. Register your interest and KACEA can follow up once details are available.</p></div></div></div><div id="register" className="demo-form-wrap"><EnquiryForm demo/></div></div></div></main>
}

function ContactPage() {
  return <main className="detail-page"><div className="container contact-page"><span className="section-label"><span/> CONTACT KACEA</span><h1>Have a question?<br/><span>We’re here to help.</span></h1><p className="contact-intro">Tell us what you’re hoping to learn, and we’ll help you explore your options.</p><div className="contact-layout"><div className="contact-cards"><div><span>⌖</span><small>LOCATION</small><b>{academy.location}</b><p>Classroom address awaiting confirmation.</p></div><div><span>◷</span><small>PHONE / WHATSAPP</small><b>{academy.contacts.phone || 'Contact details coming soon'}</b><p>WhatsApp contact will be published once confirmed.</p></div><div><span>✉</span><small>EMAIL</small><b>{academy.contacts.email || 'Contact details coming soon'}</b><p>Use the enquiry form to register your interest.</p></div></div><EnquiryForm/></div><div className="map-placeholder"><span>⌖</span><b>Kolkata, West Bengal, India</b><p>Google Maps will be added when the classroom address is confirmed.</p></div></div></main>
}

function Footer({ go }: { go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void }) {
  return <footer className="footer"><div className="container"><div className="footer-main"><div className="footer-brand"><Link href="/" go={go} className="brand"><img src={asset('favicon.svg')} alt=""/><span>KACEA<small>KOLKATA AI & CLOUD ENGINEERING ACADEMY</small></span></Link><p>{academy.tagline}</p><span className="footer-location">⌖ &nbsp; {academy.location}</span></div><div className="footer-links"><div><b>EXPLORE</b><a href={toUrl('/#courses')} onClick={go('/#courses')}>Programs</a><a href={toUrl('/#approach')} onClick={go('/#approach')}>Our approach</a><a href={toUrl('/#projects')} onClick={go('/#projects')}>Project studio</a></div><div><b>GET STARTED</b><Link href="/demo-january-2027" go={go}>Demo weekend</Link><Link href="/contact" go={go}>Enquire now</Link>{courses.slice(0,3).map(c => <Link key={c.slug} href={`/courses/${c.slug}`} go={go}>{c.title}</Link>)}</div></div><div className="footer-note"><span className="status-dot"/> TRAINING DETAILS BEING FINALIZED<p>Program duration, fees and contact details are shared directly once confirmed.</p></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} KACEA · {academy.fullName}</span><span>Made for curious minds in Kolkata <b>✳</b></span><span>Privacy · No analytics activated</span></div></div></footer>
}

const rootHost = window as typeof window & { __kaceaRoot?: ReturnType<typeof createRoot> }
const appRoot = rootHost.__kaceaRoot ?? (rootHost.__kaceaRoot = createRoot(document.getElementById('root')!))
appRoot.render(<React.StrictMode><App/></React.StrictMode>)
