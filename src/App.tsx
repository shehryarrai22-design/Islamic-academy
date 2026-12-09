import { useState } from 'react'
import { ArrowRight, BookOpen, BookMarked, CalendarDays, CheckCircle2, ChevronDown, GraduationCap, Headphones, Menu, MoonStar, PlayCircle, ShieldCheck, Sparkles, Users, X } from 'lucide-react'
import { isSupabaseConfigured } from './lib/supabase'

const courses = [
  { icon: '۞', level: 'BEGINNER', title: 'Quran Reading', detail: 'Build a confident foundation in reading the Holy Quran with correct pronunciation.', duration: 'Flexible schedule' },
  { icon: 'ت', level: 'ALL LEVELS', title: 'Tajweed & Recitation', detail: 'Learn the rules of Tajweed and improve the beauty and accuracy of your recitation.', duration: 'Live teacher sessions' },
  { icon: 'ع', level: 'BEGINNER', title: 'Arabic Language', detail: 'Explore Arabic vocabulary, grammar and the language of the Quran step by step.', duration: 'Structured lessons' },
]

const benefits = [
  { icon: Users, title: 'Dedicated teachers', text: 'Learn with caring teachers who guide your progress.' },
  { icon: CalendarDays, title: 'Flexible learning', text: 'Find a learning routine that fits your day.' },
  { icon: BookMarked, title: 'Clear progress', text: 'Keep your lessons and learning journey organised.' },
]

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [showLogin, setShowLogin] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [notice, setNotice] = useState('')

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice('The sign-in screen is being prepared. Account access will be enabled in the next build.')
  }

  return (
    <div className="site-shell">
      <div className="announcement"><Sparkles size={14} /> A thoughtful place to learn, grow and connect with the Quran</div>
      <header className="header">
        <a className="brand" href="#home" aria-label="Islamic Academy home">
          <span className="brand-mark"><MoonStar size={25} /></span>
          <span><strong>Islamic Academy</strong><small>KNOWLEDGE • FAITH • GROWTH</small></span>
        </a>
        <button className="mobile-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? <X /> : <Menu />}</button>
        <nav className={menuOpen ? 'nav nav-open' : 'nav'}>
          <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#courses" onClick={() => setMenuOpen(false)}>Courses</a>
          <a href="#why-us" onClick={() => setMenuOpen(false)}>Why us</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          <button className="nav-login" onClick={() => { setShowLogin(true); setMenuOpen(false) }}>Student login <ArrowRight size={15} /></button>
        </nav>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-pattern" />
          <div className="hero-copy">
            <div className="eyebrow"><span /> YOUR JOURNEY TO KNOWLEDGE BEGINS HERE</div>
            <h1>Grow your faith.<br /><em>Enrich your life.</em></h1>
            <p className="hero-text">Discover a welcoming learning experience for Quran, Arabic and Islamic studies — guided by dedicated teachers, at a pace that works for you.</p>
            <div className="hero-actions">
              <a className="button-primary" href="#courses">Explore courses <ArrowRight size={17} /></a>
              <a className="button-secondary" href="#about"><PlayCircle size={18} /> Discover our academy</a>
            </div>
            <div className="hero-trust"><span><ShieldCheck size={17} /> Guided learning</span><span><BookOpen size={17} /> Meaningful knowledge</span></div>
          </div>
          <div className="hero-art">
            <div className="art-glow" />
            <div className="arch">
              <div className="arch-inner">
                <div className="quran-symbol">۞</div>
                <div className="arabic-art">اقْرَأْ</div>
                <div className="art-rule" />
                <p>READ · REFLECT · GROW</p>
              </div>
            </div>
            <div className="floating-note note-top"><span className="note-icon"><BookOpen size={18} /></span><span><b>Learn with purpose</b><small>One lesson at a time</small></span></div>
            <div className="floating-note note-bottom"><span className="note-icon gold"><GraduationCap size={19} /></span><span><b>A path for everyone</b><small>Begin your journey today</small></span></div>
          </div>
          <div className="hero-bottom"><span>بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</span><span>SEEK KNOWLEDGE WITH SINCERITY</span></div>
        </section>

        <section className="intro section-wrap" id="about">
          <div className="section-kicker">WELCOME TO OUR ACADEMY</div>
          <h2>Knowledge that <em>nurtures the soul.</em></h2>
          <p className="section-lead">We believe learning should be personal, purposeful and accessible. Our academy brings students and teachers together in a supportive environment rooted in Islamic values.</p>
          <div className="benefit-grid" id="why-us">
            {benefits.map(({ icon: Icon, title, text }) => <article className="benefit" key={title}><span className="benefit-icon"><Icon size={22} /></span><h3>{title}</h3><p>{text}</p></article>)}
          </div>
        </section>

        <section className="courses-section" id="courses">
          <div className="section-wrap">
            <div className="courses-heading"><div><div className="section-kicker">LEARN AT YOUR OWN PACE</div><h2>Explore our <em>courses.</em></h2></div><p>Build strong foundations and deepen your understanding through guided learning.</p></div>
            <div className="course-grid">
              {courses.map((course) => <article className="course-card" key={course.title}><div className="course-card-top"><span className="course-symbol">{course.icon}</span><span className="course-level">{course.level}</span></div><h3>{course.title}</h3><p>{course.detail}</p><div className="course-footer"><span>{course.duration}</span><a href="#contact" aria-label={'Ask about ' + course.title}><ArrowRight size={18} /></a></div></article>)}
            </div>
          </div>
        </section>

        <section className="cta-section" id="contact">
          <div className="cta-pattern">۞</div>
          <div className="section-kicker">TAKE THE FIRST STEP</div>
          <h2>Your learning journey<br /><em>starts with one step.</em></h2>
          <p>Have a question about courses or enrolment? We'd be happy to hear from you.</p>
          <a className="button-gold" href="mailto:info@islamicacademy.example">Contact the academy <ArrowRight size={17} /></a>
        </section>
      </main>

      <footer className="footer"><a className="brand footer-brand" href="#home"><span className="brand-mark"><MoonStar size={22} /></span><span><strong>Islamic Academy</strong><small>KNOWLEDGE • FAITH • GROWTH</small></span></a><span>© {new Date().getFullYear()} Islamic Academy. All rights reserved.</span><a href="#home">Back to top ↑</a></footer>

      {showLogin && <div className="modal-backdrop" onClick={() => setShowLogin(false)}><section className="login-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setShowLogin(false)} aria-label="Close"><X /></button><span className="brand-mark modal-mark"><MoonStar size={24} /></span><div className="section-kicker">WELCOME BACK</div><h2>Student sign in</h2><p className="modal-copy">Your learning space is coming soon. Sign-in will be enabled once accounts and permissions are configured.</p><form onSubmit={signIn}><label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required /></label><label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="Your password" required /></label><button className="button-primary full-button" type="submit">Continue <ArrowRight size={17} /></button></form>{notice && <p className="notice">{notice}</p>}<div className="connection-note"><span className={isSupabaseConfigured ? 'status-dot connected' : 'status-dot'} /> {isSupabaseConfigured ? 'Database settings detected' : 'Database connection will be configured next'}</div></section></div>}
    </div>
  )
}
