import { useEffect } from 'react'
import { Link } from 'react-router-dom'

const EVENTS_ORGANISED = [
  {
    id: 'eo1', sno: 1, name: 'FDP – 3D Printing', period: '14/06/2025 – 18/06/2025',
    rp: [
      { n: 'Dr. M. Pradeep Kumar', i: 'Professor, Anna University & Director, AU-FRG Institute for CAD/CAM' },
      { n: 'Dr. N. Ramesh Babu', i: 'Professor Emeritus, IIT Madras' },
      { n: 'Dr. G. Manimaran', i: 'Asso. Dean Transdisciplinary Studies, Professor' },
      { n: 'Mr. R. Dharmaraj', i: 'Designer, TANCAM' },
      { n: 'Dr. S. Sellakumar', i: 'Assistant Professor, SEC' },
      { n: 'Dr. Caleb Daniel', i: 'Assistant Professor, SEC' },
    ],
    count: 50,
  },
  {
    id: 'eo2', sno: 2, name: 'Six Days Skilling Program on Robotics & 3D Printing', period: '08/12/2025 – 13/12/2025',
    rp: [
      { n: 'Dr. G. Manimaran', i: 'Asso. Dean Transdisciplinary Studies, Professor' },
      { n: 'Dr. S. Sellakumar', i: 'Asst. Prof. (SG) – Mech' },
      { n: 'Dr. M. Yuvaraj', i: 'Asst. Prof. (SG) – Mech' },
      { n: 'Dr. R. Caleb Daniel', i: 'Asst. Prof. – Mech' },
      { n: 'Dr. J. Anish Kumar', i: 'Assoc. Prof. – EEE' },
      { n: 'Mrs. M. Karthiga', i: 'Asst. Prof. – ECE' },
    ],
    count: 28,
  },
]

export default function EventsOrganisedPage() {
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
          <div className="stag">Events Organised</div>
          <h1 className="stitle page-title">Programmes <span className="gtxt">Conducted</span></h1>
          <p className="ssub">AICTE IDEA Lab STLC Programmes conducted at Saveetha Engineering College.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="year-badge">Academic Year: 2025–26</div>

          {/* Desktop Table */}
          <div className="table-wrap fade-up">
            <table className="ptable">
              <thead>
                <tr>
                  <th>S.No</th>
                  <th>Programme</th>
                  <th>Period</th>
                  <th>Resource Persons</th>
                  <th>Participants</th>
                </tr>
              </thead>
              <tbody>
                {EVENTS_ORGANISED.map((p) => (
                  <tr key={p.id}>
                    <td className="sno">{p.sno}</td>
                    <td className="pname">{p.name}</td>
                    <td className="pperiod">{p.period}</td>
                    <td>
                      {p.rp.map((r, i) => (
                        <span key={i} className="rp-txt">
                          <em>{r.n}</em> – {r.i}
                          {i < p.rp.length - 1 && <br />}
                        </span>
                      ))}
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div className="cbadge">{p.count}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="mob-cards">
            {EVENTS_ORGANISED.map((p) => (
              <div key={p.id} className="mobc fade-up">
                <div className="mobc-hd">
                  <div>
                    <div className="mobc-sno">{String(p.sno).padStart(2, '0')}</div>
                    <div className="mobc-name">{p.name}</div>
                    <div className="mobc-period"><span className="mi">event</span> {p.period}</div>
                  </div>
                  <div className="mobc-cnt">{p.count}</div>
                </div>
                <div className="mobc-rp">
                  {p.rp.map((r, i) => (
                    <span key={i}>• <strong>{r.n}</strong> – {r.i}{i < p.rp.length - 1 && <br />}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
