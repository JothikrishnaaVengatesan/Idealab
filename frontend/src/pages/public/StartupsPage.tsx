import { useEffect } from 'react'
import { Link } from 'react-router-dom'

const STARTUPS = [
  { id: 's1', name: 'EcoDrive Solutions', domain: 'Electric Mobility', desc: 'Developing affordable retrofitting kits for electric two-wheelers.', logo: 'rocket_launch' },
  { id: 's2', name: 'AgriBotics', domain: 'Agri-Tech', desc: 'Autonomous weeding robots for small-scale organic farms.', logo: 'precision_manufacturing' },
  { id: 's3', name: 'HealthSync', domain: 'Health-Tech', desc: 'IoT-based patient monitoring system for rural clinics.', logo: 'monitor_heart' },
]

export default function StartupsPage() {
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
          <div className="stag">Ecosystem</div>
          <h1 className="stitle page-title">Startup <span className="gtxt">Tie-ups</span></h1>
          <p className="ssub">Incubating and supporting the next generation of technology entrepreneurs.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="proj-grid">
            {STARTUPS.map(s => (
              <div key={s.id} className="pcard fade-up">
                <div className="pcard-img">
                  <span className="mi" style={{ fontSize: '3rem' }}>{s.logo}</span>
                </div>
                <div className="pcard-body">
                  <span className="ptag">{s.domain}</span>
                  <h3>{s.name}</h3>
                  <p>{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
