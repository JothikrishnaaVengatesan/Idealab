import { useEffect } from 'react'
import { Link } from 'react-router-dom'

const EVENTS_ATTENDED = [
  { id: 'ea1', icon: 'emoji_events', title: 'AICTE IDEA Lab National Conclave', date: 'March 2024', desc: 'Represented SEC at the national-level IDEA Lab conclave organised by AICTE, New Delhi.', badge: 'National Level' },
  { id: 'ea2', icon: 'language', title: 'Smart India Hackathon 2024', date: 'December 2024', desc: 'Student teams participated in SIH 2024 with AI and sustainability solutions.', badge: 'National Finalist' },
  { id: 'ea3', icon: 'science', title: 'INAE Innovation Expo', date: 'October 2024', desc: 'Showcased 3D-printed prototypes and IoT solutions at the INAE Innovation Exhibition.', badge: 'Exhibition' },
  { id: 'ea4', icon: 'rocket_launch', title: 'TiE Chennai Startup Summit', date: 'August 2024', desc: 'Faculty and student members attended the TiE Chennai summit on startup ecosystem building.', badge: 'Industry Event' },
]

export default function EventsAttendedPage() {
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target) }
      })
    }, { threshold: 0.12 })
    document.querySelectorAll('.fade-up').forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <Link to="/" className="back-link">← Home</Link>
          <div className="stag">Events Attended</div>
          <h1 className="stitle page-title">Programmes <span className="gtxt">Attended</span></h1>
          <p className="ssub">External conferences, expos, and national-level events attended by IDEA Lab members.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="ev-grid">
            {EVENTS_ATTENDED.map(ev => (
              <div key={ev.id} className="ev-card fade-up">
                <div className="ev-icon"><span className="mi" style={{ fontSize: '1.8rem' }}>{ev.icon}</span></div>
                <h3>{ev.title}</h3>
                <div className="ev-date"><span className="mi">event</span> {ev.date}</div>
                <p>{ev.desc}</p>
                <span className="ev-badge">{ev.badge}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
