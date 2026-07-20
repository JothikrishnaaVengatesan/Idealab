import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import DetailModal from '@/components/public/DetailModal'

const INDUSTRIAL_PROJECTS = [
  { id: 'ip1', client: 'L&T Construction', title: 'IoT Concrete Curing Monitor', desc: 'Wireless sensor network for real-time strength monitoring.', status: 'Ongoing', mentor: 'Dr. G. Manimaran', students: 'ECE Final Year Team', startDate: 'Aug 2024' },
  { id: 'ip2', client: 'TVS Motors', title: 'AI Quality Inspection', desc: 'Computer vision system for detecting paint defects on assembly lines.', status: 'Completed', mentor: 'Dr. S. Sellakumar', students: 'CSE & Mech Students', startDate: 'Feb 2024' },
]

export default function IndustrialPage() {
  const [selectedProject, setSelectedProject] = useState<typeof INDUSTRIAL_PROJECTS[0] | null>(null)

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
          <div className="stag">Consultancy</div>
          <h1 className="stitle page-title">Industrial <span className="gtxt">Projects</span></h1>
          <p className="ssub">Bridging academic research with industrial application through real-world problem solving.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="proj-grid">
            {INDUSTRIAL_PROJECTS.map(p => (
              <div key={p.id} className="pcard fade-up cursor-pointer hover:-translate-y-1 transition-transform duration-300" onClick={() => setSelectedProject(p)}>
                <div className="pcard-img">
                  <span className="mi" style={{ fontSize: '3rem' }}>factory</span>
                </div>
                <div className="pcard-body">
                  <span className="ptag">{p.status}</span>
                  <h3>{p.title}</h3>
                  <p><strong>Client:</strong> {p.client}</p>
                  <p>{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {selectedProject && (
        <DetailModal
          isOpen={!!selectedProject}
          onClose={() => setSelectedProject(null)}
          title={selectedProject.title}
          subtitle={`Client: ${selectedProject.client}`}
          badge={selectedProject.status.toUpperCase()}
          description={selectedProject.desc}
          date={selectedProject.startDate}
          mentor={selectedProject.mentor}
          team={selectedProject.students}
        />
      )}
    </>
  )
}
