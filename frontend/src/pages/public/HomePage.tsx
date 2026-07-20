import { useEffect } from 'react'
import Hero from '@/components/public/Hero'
import StatsStrip from '@/components/public/StatsStrip'
import EventCard from '@/components/public/EventCard'
import ProjectBox from '@/components/public/ProjectBox'
import { useQuery } from '@tanstack/react-query'
import { publicApi } from '@/api/public.api'
import { Link } from 'react-router-dom'

export default function HomePage() {
  const { data: eventsData = [] } = useQuery({
    queryKey: ['public-events-home'],
    queryFn: () => publicApi.getEvents({ limit: 3 }),
    select: (res) => res.data?.data || [],
  })

  const { data: projectsData = [] } = useQuery({
    queryKey: ['public-projects-home'],
    queryFn: () => publicApi.getProjects({ limit: 3 }),
    select: (res) => res.data?.data || [],
  })

  const { data: settings } = useQuery({
    queryKey: ['public-site-settings'],
    queryFn: () => publicApi.getSiteSettings(),
    select: (res) => res.data?.data || {},
  })

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => { 
        if(e.isIntersecting) { 
          e.target.classList.add('visible')
          observer.unobserve(e.target)
        }
      })
    }, { threshold: 0.12 })

    document.querySelectorAll('.fade-up').forEach(el => observer.observe(el))
    
    return () => observer.disconnect()
  }, [])

  return (
    <>
      <Hero />
      <StatsStrip />

      {/* EVENTS SECTION */}
      <section className="section section-dark" id="upcoming-ads">
        <div className="container">
          <div className="section-hdr fade-up">
            <span className="stag">{settings?.events_section_tag || 'Latest Opportunities'}</span>
            <h2 className="stitle">{settings?.events_section_title || 'Upcoming Events & Registrations'}</h2>
            <p className="ssub">{settings?.events_section_subtitle || 'Join our skill-building programs and workshops to turn your ideas into reality.'}</p>
          </div>
          <div className="ev-grid fade-up" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem', justifyContent: 'center' }}>
            {eventsData.length > 0 ? (
              eventsData.map((event: any) => <EventCard key={event.id} event={event} />)
            ) : (
              <p className="text-center" style={{ color: 'var(--text2)', gridColumn: '1 / -1' }}>No upcoming events right now.</p>
            )}
          </div>
          <div style={{ textAlign: 'center', marginTop: '3rem' }}>
            <Link to="/events" className="btn btn-primary">View All Events</Link>
          </div>
        </div>
      </section>

      {/* PROJECTS SECTION */}
      <section className="section" id="featured-projects">
        <div className="container">
          <div className="section-hdr fade-up">
            <span className="stag">{settings?.projects_section_tag || 'Innovation Gallery'}</span>
            <h2 className="stitle">{settings?.projects_section_title || 'Featured Projects'}</h2>
            <p className="ssub">{settings?.projects_section_subtitle || 'Explore the groundbreaking innovations developed by our students and faculty.'}</p>
          </div>
          <div className="proj-grid fade-up">
            {projectsData.length > 0 ? (
              projectsData.map((project: any) => <ProjectBox key={project.id} project={project} />)
            ) : (
              <p className="text-center" style={{ color: 'var(--text2)', gridColumn: '1 / -1' }}>No featured projects yet.</p>
            )}
          </div>
          <div style={{ textAlign: 'center', marginTop: '3rem' }}>
            <Link to="/projects" className="btn btn-primary">View More Projects</Link>
          </div>
        </div>
      </section>

      {/* ECOSYSTEM SECTION */}
      <section className="section section-dark" id="ecosystem">
        <div className="container">
          <div className="section-hdr fade-up">
            <span className="stag">{settings?.ecosystem_section_tag || 'Collaborative Ecosystem'}</span>
            <h2 className="stitle">{settings?.ecosystem_section_title || 'Startups & Industrial Tie-ups'}</h2>
            <p className="ssub">{settings?.ecosystem_section_subtitle || 'Bridging the gap between academic innovation and commercial reality.'}</p>
          </div>
          <div className="obj-grid">
            <Link to="/startups" className="obj-card fade-up">
              <div className="dc-icon-wrap" style={{ background: 'var(--accent)', color: '#fff' }}><span className="mi">rocket_launch</span></div>
              <h3>Startup Tie-ups</h3>
              <p>Incubating student ventures and providing market connectivity for early-stage startups.</p>
              <span className="btn qlink" style={{ marginTop: '1rem', borderRadius: '20px', fontSize: '.7rem' }}>Learn More</span>
            </Link>
            <Link to="/industrial" className="obj-card fade-up">
              <div className="dc-icon-wrap" style={{ background: 'var(--accent2)', color: '#fff' }}><span className="mi">factory</span></div>
              <h3>Industrial Projects</h3>
              <p>Solving real-world challenges through consultancy and collaborative R&D with industry leaders.</p>
              <span className="btn qlink" style={{ marginTop: '1rem', borderRadius: '20px', fontSize: '.7rem' }}>Learn More</span>
            </Link>
            <Link to="/competitions" className="obj-card fade-up">
              <div className="dc-icon-wrap" style={{ background: 'var(--accent3)', color: '#fff' }}><span className="mi">workspace_premium</span></div>
              <h3>Competitions</h3>
              <p>Winning at national and international hackathons, showcasing SEC's technical prowess.</p>
              <span className="btn qlink" style={{ marginTop: '1rem', borderRadius: '20px', fontSize: '.7rem' }}>Learn More</span>
            </Link>
          </div>
        </div>
      </section>

      {/* JOIN US CTA SECTION */}
      <section className="section" id="join-us">
        <div className="container">
          <div className="join-container fade-up">
            <div className="join-grid">
              <div className="join-content">
                <span className="stag" style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}>Membership</span>
                <h2>{settings?.join_section_title || 'Are you interested to be a part of our IDEA Lab?'}</h2>
                <p>{settings?.join_section_subtitle || 'Join a community of innovators, builders, and dreamers. Get access to world-class facilities and expert mentorship.'}</p>
                <ul className="mlist" style={{ background: 'none', border: 'none', padding: 0 }}>
                  <li style={{ background: 'rgba(255,255,255,0.05)', color: '#fff' }}><div className="mdot" style={{ background: '#fff' }}></div> Access to high-end prototyping tools</li>
                  <li style={{ background: 'rgba(255,255,255,0.05)', color: '#fff' }}><div className="mdot" style={{ background: '#fff' }}></div> Industry-recognised skilling programs</li>
                  <li style={{ background: 'rgba(255,255,255,0.05)', color: '#fff' }}><div className="mdot" style={{ background: '#fff' }}></div> Exclusive hackathons and competitions</li>
                </ul>
              </div>
              <div className="join-form">
                <div style={{ textAlign: 'center' }}>
                  <h3 style={{ marginBottom: '1rem', fontSize: '1.2rem', fontWeight: 700 }}>Submit Your Idea</h3>
                  <p style={{ marginBottom: '1.5rem', color: 'var(--text2)', fontSize: '0.9rem' }}>Ready to build something amazing? Pitch your idea directly to our faculty.</p>
                  <Link to="/submit" className="btn btn-primary btn-full" style={{ padding: '1rem 2rem', fontSize: '1.1rem' }}>Pitch Innovation</Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
