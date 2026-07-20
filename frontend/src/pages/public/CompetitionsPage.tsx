import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import DetailModal from '@/components/public/DetailModal'

const COMPETITIONS = [
  { id: 'c1', title: 'Smart India Hackathon', rank: 'National Winners', desc: 'Won 1st place in the Healthcare category for AI-based diagnosis.', year: '2024', mentor: 'Dr. Caleb Daniel', team: 'AgroVision AI Team' },
  { id: 'c2', title: 'AICTE Chhatra Vishwakarma', rank: 'Finalists', desc: 'Recognized for sustainable rural development solution.', year: '2023', mentor: 'Dr. R. Anbuselvi', team: 'EcoGrid Team' },
]

export default function CompetitionsPage() {
  const [selectedComp, setSelectedComp] = useState<typeof COMPETITIONS[0] | null>(null)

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
          <div className="stag">Achievements</div>
          <h1 className="stitle page-title">National <span className="gtxt">Competitions</span></h1>
          <p className="ssub">Showcasing the excellence of SEC students in national and international hackathons.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="proj-grid">
            {COMPETITIONS.map(c => (
              <div key={c.id} className="pcard fade-up cursor-pointer hover:-translate-y-1 transition-transform duration-300" onClick={() => setSelectedComp(c)}>
                <div className="pcard-img">
                  <span className="mi" style={{ fontSize: '3rem' }}>workspace_premium</span>
                </div>
                <div className="pcard-body">
                  <span className="ptag">{c.year}</span>
                  <h3>{c.title}</h3>
                  <p><strong>Result:</strong> {c.rank}</p>
                  <p>{c.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {selectedComp && (
        <DetailModal
          isOpen={!!selectedComp}
          onClose={() => setSelectedComp(null)}
          title={selectedComp.title}
          subtitle={`Result: ${selectedComp.rank}`}
          badge={selectedComp.year}
          description={selectedComp.desc}
          date={selectedComp.year}
          mentor={selectedComp.mentor}
          team={selectedComp.team}
        />
      )}
    </>
  )
}
