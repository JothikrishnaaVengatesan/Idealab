import { useParams, Link, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { publicApi } from '@/api/public.api'
import { supabase } from '@/lib/supabase'
import { useState } from 'react'
import { toast } from 'sonner'
import { Calendar, MapPin, Users, ArrowLeft, Send, Loader2, CheckCircle, Tag } from 'lucide-react'

export default function EventDetailPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({
    name: '', email: '', phone: '', department: '', year: '', roll_number: '', experience: ''
  })

  const { data: event, isLoading, isError } = useQuery({
    queryKey: ['public-event', id],
    queryFn: () => publicApi.getEvent(id!),
    select: (res) => res.data?.data,
    enabled: !!id,
  })

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || !form.email || !form.roll_number) {
      toast.error('Please fill in all required fields')
      return
    }
    setLoading(true)
    try {
      const { error } = await supabase.from('event_registrations').insert({
        event_id: id,
        attendee_name: form.name,
        attendee_email: form.email,
        attendee_phone: form.phone,
        department: form.department,
        year_of_study: form.year,
        roll_number: form.roll_number,
        prior_experience: form.experience,
      })
      if (error) throw error
      setSubmitted(true)
      toast.success('Registration successful!')
    } catch (err: any) {
      console.error('Registration error:', err)
      toast.error(err.message || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (isLoading) return (
    <section className="section">
      <div className="container" style={{ textAlign: 'center', padding: '5rem 0' }}>
        <div style={{ width: 48, height: 48, border: '4px solid rgba(0,212,255,0.2)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin .7s linear infinite', margin: '0 auto 1rem' }} />
        <p style={{ color: 'var(--text2)' }}>Loading event details...</p>
      </div>
    </section>
  )

  if (isError || !event) return (
    <section className="section">
      <div className="container" style={{ textAlign: 'center', padding: '5rem 0' }}>
        <p style={{ color: 'var(--text2)', marginBottom: '1.5rem' }}>Event not found.</p>
        <Link to="/events" className="btn btn-primary">Back to Events</Link>
      </div>
    </section>
  )

  const eventDate = event.event_date
    ? new Date(event.event_date).toLocaleDateString('en-GB', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })
    : 'Date TBA'

  const eventType = (event.type || 'Event').toUpperCase()
  const inputCls = "w-full px-4 py-3 rounded-xl border text-sm focus:outline-none transition-all"
  const inputStyle = { background: 'rgba(255,255,255,0.04)', borderColor: 'rgba(255,255,255,0.12)', color: 'var(--text1)' }

  return (
    <>
      {/* Hero */}
      <section className="page-hero" style={{ position: 'relative', overflow: 'hidden' }}>
        {event.thumbnail_url || event.image_url ? (
          <div style={{
            position: 'absolute', inset: 0,
            backgroundImage: `url(${event.thumbnail_url || event.image_url})`,
            backgroundSize: 'cover', backgroundPosition: 'center',
            opacity: 0.15, zIndex: 0
          }} />
        ) : null}
        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <button onClick={() => navigate(-1)} className="back-link" style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1.5rem', color: 'var(--text2)' }}>
            <ArrowLeft size={16} /> Back to Events
          </button>
          <div className="stag" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
            <Tag size={12} /> {eventType}
          </div>
          <h1 className="stitle page-title">{event.title}</h1>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.5rem', marginTop: '1rem', color: 'var(--text2)', fontSize: '0.9rem' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
              <Calendar size={15} /> {eventDate}
            </span>
            {event.venue && (
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <MapPin size={15} /> {event.venue}
              </span>
            )}
            {event.capacity && (
              <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Users size={15} /> {event.capacity} seats
              </span>
            )}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', alignItems: 'start' }}>
            {/* Event Details */}
            <div>
              <div className="admin-card" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '1.25rem', padding: '2rem' }}>
                <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.25rem', color: 'var(--text1)' }}>📋 Event Details</h2>
                {event.description && (
                  <div style={{ marginBottom: '1.5rem' }}>
                    <p style={{ color: 'var(--text2)', lineHeight: 1.7 }}>{event.description}</p>
                  </div>
                )}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <DetailRow label="Date" value={eventDate} />
                  {event.venue && <DetailRow label="Venue" value={event.venue} />}
                  {event.duration && <DetailRow label="Duration" value={event.duration} />}
                  {event.capacity && <DetailRow label="Capacity" value={`${event.capacity} participants`} />}
                  {event.organizer && <DetailRow label="Organizer" value={event.organizer} />}
                  {event.registration_fee !== undefined && (
                    <DetailRow label="Fee" value={event.registration_fee === 0 ? 'Free' : `₹${event.registration_fee}`} />
                  )}
                </div>
                {(event.poster_url || event.image_url) && (
                  <div style={{ marginTop: '1.5rem' }}>
                    <img
                      src={event.poster_url || event.image_url}
                      alt={event.title}
                      style={{ width: '100%', borderRadius: '0.75rem', objectFit: 'cover' }}
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Registration Form */}
            <div>
              {submitted ? (
                <div style={{ background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.2)', borderRadius: '1.25rem', padding: '3rem 2rem', textAlign: 'center' }}>
                  <CheckCircle size={56} style={{ color: '#22c55e', margin: '0 auto 1.25rem' }} />
                  <h3 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '0.5rem', color: 'var(--text1)' }}>Registration Confirmed!</h3>
                  <p style={{ color: 'var(--text2)', marginBottom: '0.5rem' }}>
                    You're registered for <strong style={{ color: 'var(--text1)' }}>{event.title}</strong>.
                  </p>
                  <p style={{ color: 'var(--text2)', fontSize: '0.875rem', marginBottom: '2rem' }}>
                    A confirmation will be sent to <strong>{form.email}</strong> within 24 hours.
                  </p>
                  <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: '0.75rem', padding: '1rem 1.5rem', textAlign: 'left', marginBottom: '1.5rem' }}>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text2)', marginBottom: '0.5rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>Your Registration Details</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem' }}>
                      <DetailRow label="Name" value={form.name} small />
                      <DetailRow label="Email" value={form.email} small />
                      <DetailRow label="Roll No." value={form.roll_number} small />
                      {form.department && <DetailRow label="Department" value={form.department} small />}
                    </div>
                  </div>
                  <Link to="/events" className="btn btn-primary">Browse More Events</Link>
                </div>
              ) : (
                <div style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '1.25rem', padding: '2rem' }}>
                  <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: '1.5rem', color: 'var(--text1)' }}>📝 Register for this Event</h2>
                  <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text2)', marginBottom: '0.4rem' }}>Full Name *</label>
                        <input className={inputCls} style={inputStyle} placeholder="Your name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text2)', marginBottom: '0.4rem' }}>Email *</label>
                        <input type="email" className={inputCls} style={inputStyle} placeholder="name@saveetha.ac.in" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text2)', marginBottom: '0.4rem' }}>Phone</label>
                        <input className={inputCls} style={inputStyle} placeholder="+91 98765 43210" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text2)', marginBottom: '0.4rem' }}>Roll Number *</label>
                        <input className={inputCls} style={inputStyle} placeholder="e.g. 312523205001" value={form.roll_number} onChange={e => setForm({ ...form, roll_number: e.target.value })} required />
                      </div>
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text2)', marginBottom: '0.4rem' }}>Department</label>
                        <select className={inputCls} style={inputStyle} value={form.department} onChange={e => setForm({ ...form, department: e.target.value })}>
                          <option value="">Select</option>
                          <option>CSE</option><option>ECE</option><option>EEE</option><option>MECH</option>
                          <option>CIVIL</option><option>IT</option><option>AIDS</option><option>CSBS</option><option>Other</option>
                        </select>
                      </div>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text2)', marginBottom: '0.4rem' }}>Year of Study</label>
                        <select className={inputCls} style={inputStyle} value={form.year} onChange={e => setForm({ ...form, year: e.target.value })}>
                          <option value="">Select</option>
                          <option>1st Year</option><option>2nd Year</option><option>3rd Year</option><option>4th Year</option>
                          <option>Faculty</option><option>Other</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label style={{ display: 'block', fontSize: '0.8rem', color: 'var(--text2)', marginBottom: '0.4rem' }}>Prior Experience (Optional)</label>
                      <textarea className={inputCls} style={{ ...inputStyle, minHeight: 80, resize: 'vertical' }} placeholder="Any relevant skills or experience..." value={form.experience} onChange={e => setForm({ ...form, experience: e.target.value })} />
                    </div>
                    <button type="submit" disabled={loading} className="btn btn-primary btn-full" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', marginTop: '0.5rem' }}>
                      {loading ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                      {loading ? 'Registering...' : 'Register Now'}
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}

function DetailRow({ label, value, small }: { label: string; value: string; small?: boolean }) {
  return (
    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'space-between', alignItems: 'flex-start' }}>
      <span style={{ fontSize: small ? '0.8rem' : '0.875rem', color: 'var(--text2)', flexShrink: 0 }}>{label}:</span>
      <span style={{ fontSize: small ? '0.8rem' : '0.875rem', color: 'var(--text1)', textAlign: 'right', fontWeight: 500 }}>{value}</span>
    </div>
  )
}
