import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const UPCOMING_EVENTS = [
  { id: 'ue1', title: 'FDP – 3D Printing', date: '14 Jun – 18 Jun 2025', seats: 50, filled: 38, type: 'FDP', days: '5 Days' },
  { id: 'ue2', title: 'Skilling Program: Robotics & 3D Printing', date: '08 Dec – 13 Dec 2025', seats: 30, filled: 12, type: 'Workshop', days: '6 Days' },
  { id: 'ue3', title: 'IoT Bootcamp: Smart Campus Solutions', date: '20 Jan – 24 Jan 2026', seats: 40, filled: 5, type: 'Bootcamp', days: '5 Days' },
  { id: 'ue4', title: 'IdeaThon 2026 – Intra-College Hackathon', date: '15 Feb 2026', seats: 100, filled: 22, type: 'Hackathon', days: '1 Day' },
]

export default function RegisterPage() {
  const [selectedEvent, setSelectedEvent] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target) }
      })
    }, { threshold: 0.12 })
    document.querySelectorAll('.fade-up').forEach(el => observer.observe(el))

    // Check URL params for pre-selected event
    const params = new URLSearchParams(window.location.search)
    const eventId = params.get('id')
    if (eventId) {
      const ev = UPCOMING_EVENTS.find(e => e.id === eventId)
      if (ev && ev.filled < ev.seats) {
        setSelectedEvent(eventId)
      }
    }

    return () => observer.disconnect()
  }, [])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    const newErrors: Record<string, string> = {}

    if (!selectedEvent) newErrors['reg-event'] = 'Select an event'
    if (!(formData.get('name') as string)?.trim()) newErrors['reg-name'] = 'Required'
    if (!/\S+@\S+\.\S+/.test(formData.get('email') as string || '')) newErrors['reg-email'] = 'Invalid email'
    if (!/^\+?\d[\d\s-]{8,}$/.test((formData.get('phone') as string || '').trim())) newErrors['reg-phone'] = 'Invalid phone'
    if (!formData.get('dept')) newErrors['reg-dept'] = 'Required'
    if (!formData.get('year')) newErrors['reg-year'] = 'Required'
    if (!(formData.get('roll') as string)?.trim()) newErrors['reg-roll'] = 'Required'
    if (!formData.get('source')) newErrors['reg-source'] = 'Required'
    if (!formData.get('agree')) newErrors['reg-agree'] = 'You must agree'

    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setSubmitting(true)
    await new Promise(r => setTimeout(r, 1500))
    setSubmitting(false)
    setSubmitted(true)
  }

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <Link to="/" className="back-link">← Home</Link>
          <div className="stag">Event Registration</div>
          <h1 className="stitle page-title">Register for <span className="gtxt">Upcoming Events</span></h1>
          <p className="ssub">Secure your spot in IDEA Lab workshops, FDPs, hackathons, and skilling programmes.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="reg-layout">
            {/* UPCOMING EVENTS LIST */}
            <div className="reg-events fade-up">
              <h3 className="reg-heading">📅 Upcoming Events</h3>
              <div className="reg-event-list">
                {UPCOMING_EVENTS.map(ev => {
                  const pct = Math.round((ev.filled / ev.seats) * 100)
                  const avail = ev.seats - ev.filled
                  const full = avail <= 0

                  return (
                    <div
                      key={ev.id}
                      className={`reg-ev-card fade-up ${full ? 'reg-ev-full' : ''} ${selectedEvent === ev.id ? 'rec-selected' : ''}`}
                      onClick={() => {
                        if (!full) setSelectedEvent(ev.id)
                      }}
                    >
                      <div className="rec-top">
                        <span className="rec-type">{ev.type}</span>
                        <span className="rec-days">{ev.days}</span>
                      </div>
                      <h4>{ev.title}</h4>
                      <div className="rec-date">📅 {ev.date}</div>
                      <div className="rec-seats">
                        <div className="rec-bar"><div className="rec-fill" style={{ width: `${pct}%` }}></div></div>
                        <span>{full ? 'Full' : `${avail} seats left`} · {ev.filled}/{ev.seats}</span>
                      </div>
                      {full && <div className="rec-full-tag">Registration Closed</div>}
                    </div>
                  )
                })}
              </div>
              <div className="reg-note">
                <span>ℹ️</span>
                <p>Select an event above, then fill in the registration form. You will receive a confirmation email within 24 hours.</p>
              </div>
            </div>

            {/* REGISTRATION FORM */}
            {!submitted ? (
              <form className="reg-form fade-up" onSubmit={handleSubmit} noValidate>
                <h3 className="reg-heading">📝 Registration Form</h3>

                <div className="fg">
                  <label htmlFor="reg-event">Select Event *</label>
                  <select id="reg-event" value={selectedEvent} onChange={e => setSelectedEvent(e.target.value)} required>
                    <option value="">-- Choose an event --</option>
                    {UPCOMING_EVENTS.filter(e => e.filled < e.seats).map(ev => (
                      <option key={ev.id} value={ev.id}>{ev.title} ({ev.date})</option>
                    ))}
                  </select>
                  {errors['reg-event'] && <span className="ferr show">{errors['reg-event']}</span>}
                </div>

                <div className="frow">
                  <div className="fg">
                    <label htmlFor="reg-name">Full Name *</label>
                    <input type="text" id="reg-name" name="name" placeholder="e.g. Arun Kumar" required />
                    {errors['reg-name'] && <span className="ferr show">{errors['reg-name']}</span>}
                  </div>
                  <div className="fg">
                    <label htmlFor="reg-email">College Email *</label>
                    <input type="email" id="reg-email" name="email" placeholder="name@saveetha.ac.in" required />
                    {errors['reg-email'] && <span className="ferr show">{errors['reg-email']}</span>}
                  </div>
                </div>

                <div className="frow">
                  <div className="fg">
                    <label htmlFor="reg-phone">Phone Number *</label>
                    <input type="tel" id="reg-phone" name="phone" placeholder="+91 98765 43210" required />
                    {errors['reg-phone'] && <span className="ferr show">{errors['reg-phone']}</span>}
                  </div>
                  <div className="fg">
                    <label htmlFor="reg-dept">Department *</label>
                    <select id="reg-dept" name="dept" required>
                      <option value="">Select</option>
                      <option>CSE</option><option>ECE</option><option>EEE</option><option>MECH</option>
                      <option>CIVIL</option><option>IT</option><option>AIDS</option><option>CSBS</option><option>Other</option>
                    </select>
                    {errors['reg-dept'] && <span className="ferr show">{errors['reg-dept']}</span>}
                  </div>
                </div>

                <div className="frow">
                  <div className="fg">
                    <label htmlFor="reg-year">Year of Study *</label>
                    <select id="reg-year" name="year" required>
                      <option value="">Select</option>
                      <option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option>
                      <option>Faculty</option><option>Other</option>
                    </select>
                    {errors['reg-year'] && <span className="ferr show">{errors['reg-year']}</span>}
                  </div>
                  <div className="fg">
                    <label htmlFor="reg-roll">Roll Number *</label>
                    <input type="text" id="reg-roll" name="roll" placeholder="e.g. 312523205001" required />
                    {errors['reg-roll'] && <span className="ferr show">{errors['reg-roll']}</span>}
                  </div>
                </div>

                <div className="fg">
                  <label>Prior Experience (Optional)</label>
                  <textarea name="exp" rows={3} placeholder="Briefly mention any relevant experience or skills..."></textarea>
                </div>

                <div className="fg">
                  <label>How did you hear about this event? *</label>
                  <div className="stage-opts">
                    <label className="sopt"><input type="radio" name="source" value="faculty" /><span>👨‍🏫 Faculty</span></label>
                    <label className="sopt"><input type="radio" name="source" value="friends" /><span>👥 Friends</span></label>
                    <label className="sopt"><input type="radio" name="source" value="website" /><span>🌐 Website</span></label>
                    <label className="sopt"><input type="radio" name="source" value="social" /><span>📱 Social Media</span></label>
                    <label className="sopt"><input type="radio" name="source" value="notice" /><span>📋 Notice Board</span></label>
                  </div>
                  {errors['reg-source'] && <span className="ferr show">{errors['reg-source']}</span>}
                </div>

                <label className="reg-agree">
                  <input type="checkbox" name="agree" />
                  <span>I agree to attend the full duration of the event and abide by IDEA Lab guidelines.</span>
                </label>
                {errors['reg-agree'] && <span className="ferr show">{errors['reg-agree']}</span>}

                <button type="submit" className="btn btn-primary btn-full" disabled={submitting}>
                  {submitting ? (
                    <span className="loader" style={{ width: 16, height: 16, border: '2px solid rgba(255,255,255,.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin .6s linear infinite', display: 'inline-block' }}></span>
                  ) : (
                    '📝 Register Now'
                  )}
                </button>
              </form>
            ) : (
              <div className="reg-form fade-up visible">
                <div className="form-ok">
                  <span>🎉</span>
                  <strong>Registration Successful!</strong>
                  <p>A confirmation email will be sent to your registered email within 24 hours. See you at the event!</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
