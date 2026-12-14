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
    const project = projects.find(item => path.endsWith(`/projects/${item.slug}`))
    const demo = path.endsWith('/demo-january-2027')
    const title = project ? `${project.title} | KACEA Project Studio` : course ? `${course.title} in Kolkata | KACEA` : demo ? 'January 2027 Demo Weekend | KACEA' : 'AI, Cloud & Engineering Academy in Kolkata | KACEA'
    document.title = title
    const description = project ? project.text : course ? course.description : demo ? 'Register your interest in the KACEA January 2027 Demo Weekend in Kolkata.' : 'Learn advanced AI, agentic AI, production AI, cloud, DevOps and SRE engineering through practical projects in Kolkata.'
    document.querySelector('meta[name="description"]')?.setAttribute('content', description)
    document.querySelector('meta[name="keywords"]')?.setAttribute('content', course ? course.keywords.join(', ') : project ? project.title + ', KACEA Industry Project Studio, ' + project.tag : 'Advanced AI Engineering Course in Kolkata, Agentic AI Engineering, Production AI Engineering, DevOps Training in Kolkata, SRE Training in Kolkata, Cloud and Multi-Cloud Engineering')
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title)
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description)
    let canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (academy.canonical) {
      if (!canonical) {
        canonical = document.createElement('link')
        canonical.rel = 'canonical'
        document.head.append(canonical)
      }
      canonical.href = `${academy.canonical.replace(/\/$/, '')}${path === '/' ? '/' : path}`
    } else canonical?.remove()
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
  const currentProject = projects.find(project => path.endsWith(`/projects/${project.slug}`))
  const demo = path.endsWith('/demo-january-2027')
  const contact = path.endsWith('/contact')
  return <><Header go={go} path={path}/>{current ? <CoursePage course={current} go={go}/> : currentProject ? <ProjectPage project={currentProject} go={go}/> : demo ? <DemoPage go={go}/> : contact ? <ContactPage/> : <Home go={go}/>}<Footer go={go}/></>
}

function Link({ href, go, children, className = '' }: { href: string; go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void; children: React.ReactNode; className?: string }) {
  return <a href={toUrl(href)} onClick={go(href)} className={className}>{children}</a>
}

function Header({ go, path }: { go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void; path: string }) {
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [path])
  return <header className="header"><div className="nav-wrap"><Link href="/" go={go} className="brand"><img src={asset('favicon.svg')} alt=""/><span>KACEA<small>KOLKATA AI & CLOUD ENGINEERING ACADEMY</small></span></Link><button className="menu-toggle" onClick={() => setOpen(!open)} aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} aria-expanded={open}>{open ? '×' : '☰'}</button><nav className={open ? 'nav open' : 'nav'} aria-label="Main navigation"><a href={toUrl('/#courses')} onClick={go('/#courses')}>Programs</a><a href={toUrl('/#approach')} onClick={go('/#approach')}>Our approach</a><a href={toUrl('/#projects')} onClick={go('/#projects')}>Projects</a><a href={toUrl('/#founder')} onClick={go('/#founder')}>Founder</a><Link href="/demo-january-2027" go={go}>Demo weekend</Link><Link href="/contact" go={go} className="nav-cta">Talk to us <span>↗</span></Link></nav></div></header>
}

function Button({ href, go, children, kind = 'primary' }: { href: string; go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void; children: React.ReactNode; kind?: string }) {
  return <Link href={href} go={go} className={`button ${kind}`}>{children}</Link>
}

function Hero({ go }: { go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void }) {
  return <section className="hero"><div className="hero-grid"><div className="hero-copy"><div className="eyebrow"><span className="pulse"/> INDUSTRY-ORIENTED ENGINEERING EDUCATION <span className="eyebrow-line"/></div><h1>Build your future in <span>AI, cloud &amp; engineering.</span></h1><p className="hero-sub">{academy.tagline}</p><p className="hero-desc">Advanced AI, Agentic AI, Production AI, Cloud, DevOps and SRE learning through clear Bengali and English explanations, live terminal work and industry-inspired projects.</p><div className="hero-actions"><Button href="/#courses" go={go}>Explore programs <span>↗</span></Button><Button href="/demo-january-2027" go={go} kind="secondary"><span className="play">▶</span> Book a free demo</Button></div><div className="hero-proof"><div className="proof-icons"><span>ब</span><span>EN</span><span>⌘</span></div><p><strong>Learn in Bengali &amp; English</strong><small>Build, evaluate and explain your work</small></p><span className="proof-divider"/><p><strong>{academy.location}</strong><small>Practical learning, rooted in Kolkata</small></p></div></div><div className="hero-art" aria-label="Abstract illustration of connected AI, cloud and engineering systems"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-glow"/><div className="art-center"><span className="art-k">K</span><small>ENGINEERING<br/>IN PRACTICE</small></div><div className="art-node node-ai"><span>✳</span><small>AI</small></div><div className="art-node node-cloud"><span>☁</span><small>CLOUD</small></div><div className="art-node node-code"><span>⌘</span><small>BUILD</small></div><div className="art-node node-data"><span>◈</span><small>OPERATE</small></div><div className="art-label"><span className="status-dot"/> LEARN · BUILD · GROW</div><div className="art-floating floating-one">$ kubectl get pods<br/><b>all systems understood ✓</b></div><div className="art-floating floating-two"><span>↗</span> From foundations<br/>to real-world skills</div></div></div><div className="hero-bottom"><span>01 / BUILT FOR THE CURIOUS</span><div className="bottom-line"/><span>SCROLL TO EXPLORE <span className="down">↓</span></span></div></section>
}

function SectionHead({ label, title, children, align = '' }: { label: string; title: React.ReactNode; children?: React.ReactNode; align?: string }) {
  return <div className={`section-head ${align}`}><span className="section-label"><span/> {label}</span><h2>{title}</h2>{children && <p>{children}</p>}</div>
}

function CourseCard({ course, go, index }: { course: Course; go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void; index: number }) {
  return <article className={`course-card ${course.color}`}><div className="card-top"><span className="course-icon">{course.icon}</span><span className="course-number">0{index + 1} / 05</span></div><span className="course-category">{course.category}</span><h3>{course.title}</h3><p>{course.short}</p><div className="card-tags">{course.keywords.slice(0, 2).map(tag => <span key={tag}>{tag.replace(' in Kolkata', '')}</span>)}</div><Link href={`/courses/${course.slug}`} go={go} className="text-link">Explore program <span>↗</span></Link></article>
}

function Home({ go }: { go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void }) {
  return <main><Hero go={go}/><section id="courses" className="section courses-section"><div className="container"><SectionHead label="PROGRAMS / 01" title={<>Engineering skills for <span>what comes next.</span></>}><span>Five focused learning paths in Advanced AI, Agentic AI, Production AI, DevOps/SRE and Cloud. Learn the system, build it, test it and explain how it works.</span></SectionHead><div className="course-grid">{courses.map((course, i) => <CourseCard key={course.slug} course={course} go={go} index={i}/>)}</div><div className="program-note"><span>✳</span><p>Not sure where to start? <strong>We can help you find a path that fits.</strong></p><Button href="/contact" go={go} kind="text-button">Ask us a question <span>↗</span></Button></div></div></section>
    <LearningPathSection go={go}/>
    <section id="approach" className="section approach-section"><div className="container"><div className="approach-intro"><SectionHead label="THE KACEA APPROACH / 02" title={<>Complex tech. <span>Clear steps.</span></>}><span>Learning sticks when you can see it, try it and understand why it works.</span></SectionHead><div className="approach-aside"><div className="aside-symbol">〝</div><p>We explain in <strong>Bengali and English</strong>, so the language never gets between you and the idea.</p><span className="aside-stroke"/></div></div><div className="method-grid">{methodology.map((step, i) => <article className="method-card" key={step.step}><div className="method-top"><span>{step.step}</span>{i < methodology.length - 1 && <span className="method-connector"/>}</div><h3>{step.title}</h3><p>{step.text}</p></article>)}</div><div className="approach-footer"><span>THE JOURNEY</span><div className="journey-line"><i/><i/><i/><i/><i/><i/></div><strong>Understand → Visualize → Build → Evaluate → Troubleshoot → Secure → Deploy → Scale → Monitor → Present</strong></div></div></section>
    <ProjectsSection go={go}/>
    <FounderSection/>
    <DemoBanner go={go}/><FAQSection/><FinalCta go={go}/></main>
}

function LearningPathSection({ go }: { go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void }) {
  const progression = [courses[3], courses[4], courses[0], courses[1], courses[2]]
  return <section className="learning-path-section"><div className="container"><SectionHead label="LEARNING PATH / FOUNDATIONS TO ADVANCED" title={<>Choose a start.<br/><span>Build toward depth.</span></>}><span>These are suggested progression points, not admission requirements. Each program page lists its own prerequisites.</span></SectionHead><div className="learning-path">{progression.map((course, index) => <Link key={course.slug} href={`/courses/${course.slug}`} go={go} className="path-step"><span>0{index + 1} · {course.stage}</span><b>{course.title}</b><small>{course.pathNote}</small></Link>)}</div></div></section>
}

function ProjectsSection({ go }: { go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void }) {
  const marks = ['⌁', '◉', '⌘', '⬡', '⠿', '↗']
  return <section id="projects" className="section projects-section"><div className="container"><SectionHead label="INDUSTRY PROJECT STUDIO / 03" title={<>Learn by <span>making it real.</span></>}><span>Six industry-inspired training tracks. Build working systems using synthetic data and simulated environments, then test, troubleshoot and present your decisions.</span></SectionHead><div className="project-grid">{projects.map((project, i) => <article className="project-card" key={project.slug}><div className="project-visual"><div className="project-orbit"/><span className="project-mark">{marks[i]}</span><span className="project-id">FLAGSHIP TRACK / 0{i + 1}</span></div><div className="project-info"><span className="project-tag">{project.tag}</span><h3>{project.title}</h3><p>{project.text}</p><p className="project-label">Industry-inspired training project</p><Link href={`/projects/${project.slug}`} go={go} className="text-link">Explore the full project brief <span>↗</span></Link></div></article>)}</div><p className="project-disclaimer"><span>ⓘ</span> These six tracks are industry-inspired training projects. Students may later build KACEA reference implementations; no client deployment or completed student work is claimed.</p></div></section>
}

function SocialIcon({ network }: { network: 'linkedin' | 'github' | 'youtube' }) {
  if (network === 'linkedin') return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5.2 3.5a1.8 1.8 0 1 1 0 3.6 1.8 1.8 0 0 1 0-3.6ZM3.7 9h3v11.3h-3V9Zm5 0h2.9v1.5h.1a3.2 3.2 0 0 1 2.9-1.7c3.1 0 3.7 2 3.7 4.6v6.9h-3v-6.1c0-1.5 0-3.4-2.1-3.4s-2.4 1.6-2.4 3.3v6.2h-3V9Z"/></svg>
  if (network === 'github') return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 .9a11.1 11.1 0 0 0-3.5 21.6c.6.1.8-.3.8-.6v-2.1c-3.3.7-4-1.4-4-1.4-.5-1.3-1.3-1.6-1.3-1.6-1.1-.8.1-.8.1-.8 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.6-1.4-5.6-6.1 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.6.1-3.2 0 0 1-.3 3.3 1.2a11.4 11.4 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.6.3 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.7-2.9 5.7-5.6 6.1.4.4.8 1 .8 2v3.3c0 .3.2.7.8.6A11.1 11.1 0 0 0 12 .9Z"/></svg>
  return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z"/></svg>
}

function FounderSection() {
  const trainer = academy.trainer
  const profileLinks = [
    { network: 'linkedin' as const, label: 'LinkedIn', url: trainer.profiles.linkedin },
    { network: 'github' as const, label: 'GitHub', url: trainer.profiles.github },
    { network: 'youtube' as const, label: 'YouTube', url: trainer.profiles.youtube },
  ]
  return <section id="founder" className="trainer-section"><div className="container founder-wrap"><div className="trainer-layout"><div className="trainer-art"><div className="trainer-initial">{trainer.name.split(' ').map(part => part[0]).join('').slice(0, 2)}</div><div className="trainer-ring ring-a"/><div className="trainer-ring ring-b"/><span className="trainer-caption">FOUNDER · LEAD TECHNICAL TRAINER</span></div><div className="trainer-copy"><span className="section-label"><span/> FOUNDER &amp; LEAD TRAINER / 04</span><h2>{trainer.name}<br/><span>Engineering, made practical.</span></h2><h3>{trainer.headline}</h3><p>{trainer.bio}</p><div className="experience-stats"><div><b>{trainer.overallExperience}</b><span>Overall IT</span></div><div><b>{trainer.devopsCloudExperience}</b><span>DevOps &amp; Cloud</span></div></div><div className="skill-list">{trainer.skills.map(skill => <span key={skill}>{skill}</span>)}</div><nav className="founder-social" aria-label="Founder public profiles">{profileLinks.map(({ network, label, url }) => <a key={network} href={url} aria-label={`${trainer.name} on ${label}`} target="_blank" rel="noopener noreferrer"><SocialIcon network={network}/><span>{label}</span></a>)}</nav></div></div><div className="founder-resources" aria-label="Founder resources"><a className="founder-resource" href={trainer.profiles.github} target="_blank" rel="noopener noreferrer"><span>TECHNICAL PORTFOLIO</span><b>View Technical Portfolio</b><small>Open the public GitHub profile <span aria-hidden="true">↗</span></small></a><a className="founder-resource" href={trainer.profiles.youtube} target="_blank" rel="noopener noreferrer"><span>FREE TUTORIALS</span><b>Watch Free Tutorials</b><small>Visit KubeMindAI on YouTube <span aria-hidden="true">↗</span></small></a></div><section className="career-section"><div><span className="section-label"><span/> CAREER TIMELINE</span><h3>Experience across engineering and operations.</h3></div><div className="career-timeline">{trainer.careerTimeline.map(item => <article key={item.employer}><span>{item.period}</span><div><b>{item.employer}</b><p>{item.detail}</p></div></article>)}</div></section><section className="qualification-section"><div className="qualification-heading"><span className="section-label"><span/> CERTIFICATIONS &amp; EDUCATION</span><h3>Learning that continues alongside practice.</h3></div><div className="qualification-grid">{trainer.qualifications.map(item => <article key={item.title}><span>{item.status}</span><h4>{item.title}</h4><p>{item.detail}</p></article>)}</div><p className="affiliation-note">Career and education details are provided by the trainer. Listing institutions and employers describes individual experience only; it does not imply endorsement or partnership with KACEA. Institution and employer logos are not used.</p></section></div></section>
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
  const [sending, setSending] = useState(false)
  const [referenceId, setReferenceId] = useState('')
  const [emailStatus, setEmailStatus] = useState('')
  const [submissionKey] = useState(() => crypto.randomUUID())
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSent(false); setSending(true); setMessage('')
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name') || '').trim(); const mobile = String(data.get('mobile') || '').trim()
    const email = String(data.get('email') || '').trim(); const selected = String(data.get('course') || '')
    const mode = String(data.get('mode') || 'Not specified'); const level = String(data.get('level') || 'Not specified')
    const note = String(data.get('message') || '').trim()
    if (mobile.replace(/\D/g, '').length < 10) { setMessage('Please enter a valid mobile number with at least 10 digits.'); setSending(false); return }
    const apiUrl = import.meta.env.VITE_ENQUIRY_API_URL || '/api/enquiries'
    const enquiry = {
      name, mobile, email, course: selected || (demo ? 'Demo registration' : 'Not selected'),
      learningMode: mode, experienceLevel: level, message: note, consent: data.get('consent') === 'on',
    }
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Idempotency-Key': submissionKey },
        body: JSON.stringify(enquiry),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) {
        if (response.status === 422) { setMessage(Object.values(result.fields || {}).join(' ' ) || 'Please check the form details and try again.'); setSending(false); return }
        if (response.status === 409) { setMessage('This form submission key was already used with different details. Refresh the page to start a new enquiry.'); setSending(false); return }
        if (response.status === 503) { setMessage('The enquiry could not be saved because the service or database is unavailable. No email was sent; please try again later.'); setSending(false); return }
        setMessage('The enquiry was not accepted. Please check the details and try again.'); setSending(false); return
      }
      setReferenceId(result.referenceId || '')
      setEmailStatus(result.emailStatus || 'pending')
      setSent(true)
      setMessage(`Thank you, ${name}. Your enquiry has been saved${result.referenceId ? ` · Reference ${result.referenceId}` : ''}.`)
      if (result.emailStatus === 'pending' || result.emailStatus === 'retrying') {
        for (let attempt = 0; attempt < 8; attempt++) {
          await new Promise(resolve => window.setTimeout(resolve, 900))
          try {
            const statusResponse = await fetch(`${apiUrl.replace(/\/$/, '')}/${encodeURIComponent(result.referenceId)}/status`, { cache: 'no-store' })
            if (!statusResponse.ok) break
            const statusResult = await statusResponse.json()
            setEmailStatus(statusResult.emailStatus || 'pending')
            if (['accepted', 'not_configured', 'failed'].includes(statusResult.emailStatus)) break
          } catch { break }
        }
      }
    } catch {
      setMessage('The enquiry service could not be reached. Your enquiry was not confirmed as saved; please retry later.')
      setEmailStatus('')
    } finally {
      setSending(false)
    }
  }
  const emailStatusText: Record<string, string> = {
    pending: 'Confirmation email is queued.',
    retrying: 'Email delivery is temporarily delayed; a retry is scheduled.',
    accepted: 'The email provider accepted the confirmation for delivery.',
    not_configured: 'Email was not sent because provider configuration is pending.',
    failed: 'Email could not be sent after retries. Your enquiry is saved.',
  }
  return <form className="enquiry-form" onSubmit={submit}><div className="form-heading"><span className="section-label"><span/> {demo ? 'DEMO REGISTRATION' : 'STUDENT ENQUIRY'}</span><h3>{demo ? 'Register your interest' : 'Let’s start a conversation.'}</h3><p>Your enquiry is stored to respond to your request. Email confirmation is sent only when the provider is configured.</p></div><div className="form-grid"><label>Full name<input name="name" autoComplete="name" required minLength={2} placeholder="Your name"/></label><label>Mobile number<input name="mobile" type="tel" autoComplete="tel" required pattern="\+?[0-9]{10,15}" maxLength={16} placeholder="10 digits or +country code"/></label><label>Email address<input name="email" type="email" autoComplete="email" required placeholder="you@example.com"/></label><label>Interested program<select name="course" defaultValue={initialCourse}><option value="">{demo ? 'Demo registration' : 'Choose a program'}</option>{courses.map(c => <option key={c.slug}>{c.title}</option>)}</select></label><label>Preferred learning mode<select name="mode" defaultValue="To discuss"><option>To discuss</option><option>Classroom</option><option>Online</option><option>Hybrid</option></select></label><label>Current experience level<select name="level" defaultValue="To discuss"><option>To discuss</option><option>Beginner</option><option>Student / fresher</option><option>Working professional</option><option>Experienced engineer</option></select></label></div><label className="message-label">What would you like us to know?<textarea name="message" rows={3} placeholder="A question, goal or anything that can help us guide you…"/></label><label className="privacy-check"><input type="checkbox" name="consent" required/> <span>I agree KACEA may securely store these details and use them to respond to my enquiry. This is not consent to marketing.</span></label><button className="button primary form-submit" type="submit" disabled={sending || sent}>{sending ? 'Sending…' : sent ? 'Enquiry received' : demo ? 'Register interest' : 'Send enquiry'} <span>↗</span></button>{message && <p className={sent ? 'form-feedback success' : 'form-feedback error'} role="status">{message}</p>}{emailStatus && <p className="form-feedback" role="status">Email status: {emailStatusText[emailStatus] || 'pending'}</p>}{sent && referenceId && <p className="form-feedback">Keep your reference: <strong>{referenceId}</strong></p>}{academy.contacts.whatsapp && <a className="text-link" href={`https://wa.me/${academy.contacts.whatsapp}`} target="_blank" rel="noopener noreferrer">Contact KACEA on WhatsApp ↗</a>}</form>
}

function CoursePage({ course, go }: { course: Course; go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void }) {
  const relatedProjects = projects.filter(project => course.projectSlugs.includes(project.slug))
  return <main className="detail-page"><div className="container"><div className="breadcrumbs"><Link href="/" go={go}>Home</Link><span>/</span><Link href="/#courses" go={go}>Programs</Link><span>/</span><span>{course.title}</span></div><section className={`detail-hero ${course.color}`}><div><span className="section-label"><span/> {course.category} · KOLKATA</span><h1>{course.title}</h1><p>{course.description}</p><div className="detail-actions"><a href="#enquiry" className="button primary">Enquire about this program <span>↗</span></a><span className="fees-note">Fees: Contact for Details</span></div></div><div className="detail-symbol">{course.icon}<small>KACEA<br/>PRACTICAL LEARNING</small></div></section><div className="course-path-callout"><b>{course.stage} learning path</b><p>{course.pathNote}</p></div><div className="detail-columns"><div className="detail-main"><section className="detail-block"><span className="section-label"><span/> PROGRAM OUTCOMES</span><h2>What you’ll be able to build</h2><ul className="check-list">{course.objectives.map(item => <li key={item}><span>↗</span>{item}</li>)}</ul></section><section className="detail-block"><span className="section-label"><span/> DETAILED CURRICULUM</span><h2>Explore the modules</h2><div className="module-list">{course.modules.map((module, i) => <details key={module.title} className="module-item" open={i === 0}><summary><span className="module-number">{String(i + 1).padStart(2, '0')}</span><b>{module.title}</b><span className="module-count">{module.topics.length} TOPICS</span><i>+</i></summary><div className="module-topics">{module.topics.map(topic => <span key={topic}>{topic}</span>)}</div></details>)}</div></section><section className="detail-block"><span className="section-label"><span/> PRACTICAL ENGINEERING</span><h2>Hands-on labs</h2><div className="lab-grid">{course.labs.map((lab, i) => <article className="lab-card" key={lab}><span>LAB / {String(i + 1).padStart(2, '0')}</span><p>{lab}</p></article>)}</div></section><section className="detail-block"><span className="section-label"><span/> FLAGSHIP PROJECT MAPPING</span><h2>Build and present a capstone</h2><p>{course.capstone}</p><div className="related-projects">{relatedProjects.map(project => <article key={project.slug}><span className="project-tag">{project.tag}</span><h3>{project.title}</h3><p>{project.text}</p><Link href={`/projects/${project.slug}`} go={go} className="text-link">View project track <span>↗</span></Link></article>)}</div><div className="portfolio-note"><b>Portfolio standard</b><p>Each capstone should include a working demonstration, source repository, architecture notes, tests, failure analysis, security considerations, runbook and a presentation. Training work uses synthetic datasets or simulated environments unless a project is explicitly identified otherwise.</p></div></section></div><aside className="detail-aside"><div className="aside-card"><span className="section-label"><span/> IS THIS FOR YOU?</span><h3>Who this program is for</h3><p>{course.audience}</p><hr/><h3>Prerequisites</h3><p>{course.prerequisites}</p><hr/><h3>Learning progression</h3><p>{course.pathNote}</p><hr/><h3>Duration</h3><p>Contact for Details</p><hr/><h3>Fees</h3><p>Contact for Details</p><a href="#enquiry" className="button primary aside-button">Ask us about this program <span>↗</span></a></div><div className="aside-promise"><span>✳</span><p>Simple explanations.<br/><strong>Bengali &amp; English.</strong></p></div></aside></div><section id="enquiry" className="form-section"><EnquiryForm initialCourse={course.title}/></section></div></main>
}

function ProjectList({ title, items }: { title: string; items: string[] }) {
  return <section className="project-spec-section"><h3>{title}</h3><ul>{items.map(item => <li key={item}>{item}</li>)}</ul></section>
}

function ProjectPage({ project, go }: { project: typeof projects[number]; go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void }) {
  const relatedCourses = courses.filter(course => project.courseSlugs.includes(course.slug))
  return <main className="detail-page project-page"><div className="container"><div className="breadcrumbs"><Link href="/" go={go}>Home</Link><span>/</span><Link href="/#projects" go={go}>Project Studio</Link><span>/</span><span>{project.title}</span></div><section className="project-detail-hero"><span className="section-label"><span/> INDUSTRY-INSPIRED TRAINING PROJECT</span><p className="project-tag">{project.tag}</p><h1>{project.title}</h1><p>{project.text}</p><div className="project-status-note">Training project brief · Synthetic data and simulated environments by default · No client deployment is claimed</div></section><div className="project-overview-grid"><article><span>BUSINESS PROBLEM</span><p>{project.businessProblem}</p></article><article><span>INDUSTRY SCENARIO</span><p>{project.scenario}</p></article></div><div className="project-architecture-panel"><span className="section-label"><span/> SYSTEM ARCHITECTURE</span><h2>Follow the request through the system</h2><ol className="architecture-flow">{project.architecture.map((step, index) => <li key={step}><span>{String(index + 1).padStart(2, '0')}</span><p>{step}</p></li>)}</ol></div><div className="project-spec-grid"><ProjectList title="Learning objectives" items={project.objectives}/><ProjectList title="Prerequisites" items={project.prerequisites}/><ProjectList title="Technology stack" items={project.stack}/><ProjectList title="End-to-end implementation" items={project.implementation}/><ProjectList title="Suggested repository structure" items={project.repoStructure}/><ProjectList title="Hands-on lab exercises" items={project.labs}/><ProjectList title="Testing and validation" items={project.testing}/><ProjectList title="Failure simulation" items={project.failureSimulation}/><ProjectList title="Troubleshooting and RCA" items={project.troubleshooting}/><ProjectList title="Security and privacy" items={project.security}/><ProjectList title="CI/CD and deployment" items={project.deployment}/><ProjectList title="Monitoring and observability" items={project.monitoring}/><ProjectList title="Performance and cost optimization" items={project.optimization}/><ProjectList title="Runbooks and documentation" items={project.runbooks}/><ProjectList title="Final project demonstration" items={project.demonstration}/></div><section className="rubric-section"><span className="section-label"><span/> STUDENT EVALUATION RUBRIC</span><h2>Show the working system and explain the evidence.</h2><div className="rubric-list">{project.rubric.map(item => <div key={item.criterion}><span>{item.criterion}</span><b>{item.weight}%</b><i><em style={{ width: `${item.weight}%` }}/></i></div>)}</div><p>Suggested rubric totals 100%. Assessment values technical correctness, tests, security, operational readiness, documentation and the clarity of the student demonstration.</p></section><section className="project-related"><span className="section-label"><span/> CONNECTED PROGRAMS</span><h2>Programs that build toward this track</h2><div className="related-projects">{relatedCourses.map(course => <article key={course.slug}><span className="project-tag">{course.stage}</span><h3>{course.title}</h3><p>{course.short}</p><Link href={`/courses/${course.slug}`} go={go} className="text-link">Explore program <span>↗</span></Link></article>)}</div></section><section className="portfolio-cta"><h2>Build it. Test it. Present it.</h2><p>Students should demonstrate a working system, explain design decisions and show what happens when parts fail. These are training tracks, not client-delivery claims.</p><Link href="/contact" go={go} className="button primary">Ask about project-led learning <span>↗</span></Link></section></div></main>
}

function DemoPage({ go }: { go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void }) {
  return <main className="detail-page demo-page"><div className="container"><div className="breadcrumbs"><Link href="/" go={go}>Home</Link><span>/</span><span>January 2027 Demo Weekend</span></div><section className="demo-page-hero"><span className="section-label"><span/> KACEA JANUARY 2027 DEMO WEEKEND</span><h1>Start your journey<br/>in <span>AI &amp; cloud engineering.</span></h1><p>A free opportunity to meet the learning approach, explore our programs and see a practical demonstration in action.</p><div className="demo-date-card"><span className="date-icon">▦</span><div><small>PROPOSED WEEKEND</small><strong>Saturday, 2 January 2027<br/>Sunday, 3 January 2027</strong></div><span className="awaiting">DETAILS AWAITING CONFIRMATION</span></div></section><div className="demo-detail-grid"><div className="demo-info"><section className="detail-block"><span className="section-label"><span/> WHAT TO EXPECT</span><h2>A feel for practical engineering.</h2><p>Get an introduction to AI and cloud engineering, see how KACEA explains complex technology, and follow a practical demonstration. Final topics and schedule will be shared after confirmation.</p></section><div className="demo-info-cards"><article><span>01 / MEET THE PROGRAMS</span><p>Explore the five KACEA learning paths and find a starting point for your goals.</p></article><article><span>02 / SEE THE APPROACH</span><p>Experience a clear explanation, a visual walkthrough and a practical demonstration.</p></article><article><span>03 / ASK YOUR QUESTIONS</span><p>Discuss prerequisites, learning mode and the details that matter to you.</p></article></div><div className="confirmation-box"><span>ⓘ</span><div><b>Some details are still being finalized.</b><p>Demo timing, classroom address, delivery mode and final availability are all awaiting confirmation. Register your interest and KACEA can follow up once details are available.</p></div></div></div><div id="register" className="demo-form-wrap"><EnquiryForm demo/></div></div></div></main>
}

function ContactPage() {
  return <main className="detail-page"><div className="container contact-page"><span className="section-label"><span/> CONTACT KACEA</span><h1>Have a question?<br/><span>We’re here to help.</span></h1><p className="contact-intro">Tell us what you’re hoping to learn, and we’ll help you explore your options.</p><div className="contact-layout"><div className="contact-cards"><div><span>⌖</span><small>LOCATION</small><b>{academy.location}</b><p>Classroom address awaiting confirmation.</p></div><div><span>◷</span><small>PHONE / WHATSAPP</small><b>{academy.contacts.phone || 'Contact details coming soon'}</b><p>WhatsApp contact will be published once confirmed.</p></div><div><span>✉</span><small>EMAIL</small><b>{academy.contacts.email || 'Contact details coming soon'}</b><p>Use the enquiry form to register your interest.</p></div></div><EnquiryForm/></div><div className="map-placeholder"><span>⌖</span><b>Kolkata, West Bengal, India</b><p>Google Maps will be added when the classroom address is confirmed.</p></div></div></main>
}

function Footer({ go }: { go: (href: string) => (event: React.MouseEvent<HTMLAnchorElement>) => void }) {
  const links = Object.entries(academy.socialLinks).filter(([, url]) => url)
  return <footer className="footer"><div className="container"><div className="footer-main"><div className="footer-brand"><Link href="/" go={go} className="brand"><img src={asset('favicon.svg')} alt=""/><span>KACEA<small>KOLKATA AI & CLOUD ENGINEERING ACADEMY</small></span></Link><p>{academy.tagline}</p><span className="footer-location">⌖ &nbsp; {academy.location}</span><div className="footer-social"><b>FOLLOW KACEA</b>{links.length ? links.map(([name, url]) => <a key={name} href={url} target="_blank" rel="noopener noreferrer">{name}</a>) : <span>Social profiles to be added</span>}</div></div><div className="footer-links"><div><b>EXPLORE</b><a href={toUrl('/#courses')} onClick={go('/#courses')}>Programs</a><a href={toUrl('/#approach')} onClick={go('/#approach')}>Our approach</a><a href={toUrl('/#projects')} onClick={go('/#projects')}>Project studio</a><a href={toUrl('/#founder')} onClick={go('/#founder')}>Founder profile</a></div><div><b>GET STARTED</b><Link href="/demo-january-2027" go={go}>Demo weekend</Link><Link href="/contact" go={go}>Enquire now</Link>{courses.map(c => <Link key={c.slug} href={`/courses/${c.slug}`} go={go}>{c.title}</Link>)}</div></div><div className="footer-note"><span className="status-dot"/> TRAINING DETAILS BEING FINALIZED<p>Program duration, fees and contact details are shared directly once confirmed.</p></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} KACEA · {academy.fullName}</span><span>Made for curious minds in Kolkata <b>✳</b></span><span>Privacy · No analytics activated</span></div></div></footer>
}

const rootHost = window as typeof window & { __kaceaRoot?: ReturnType<typeof createRoot> }
const appRoot = rootHost.__kaceaRoot ?? (rootHost.__kaceaRoot = createRoot(document.getElementById('root')!))
appRoot.render(<React.StrictMode><App/></React.StrictMode>)
