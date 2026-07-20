import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'

export default function StatsStrip() {
  const dashGridRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => { 
        if(e.isIntersecting) { 
          e.target.classList.add('visible')
          observer.unobserve(e.target)
        }
      })
    }, { threshold: 0.12 })

    if (dashGridRef.current) {
      dashGridRef.current.querySelectorAll('.fade-up').forEach(el => observer.observe(el))
    }

    const numObserver = new IntersectionObserver(entries => {
      entries.forEach(e => { 
        if(e.isIntersecting) { 
          const el = e.target as HTMLElement
          const targetStr = el.dataset.target
          if (!targetStr) return
          const target = +targetStr
          let current = 0
          const step = Math.max(target / 45, 0.1)
          const timer = setInterval(() => {
            current = Math.min(current + step, target)
            el.textContent = Math.floor(current).toString()
            if(current >= target) clearInterval(timer)
          }, 30)
          numObserver.unobserve(el)
        }
      })
    }, { threshold: 0.3 })

    if (dashGridRef.current) {
      dashGridRef.current.querySelectorAll('.dc-num').forEach(el => numObserver.observe(el))
    }

    return () => {
      observer.disconnect()
      numObserver.disconnect()
    }
  }, [])

  return (
    <section className="section metrics-section" id="metrics">
      <div className="container">
        <div className="dash-grid" id="dash-grid" ref={dashGridRef}>
          <Link to="/events" className="dash-card dc-purple fade-up" id="dc-organised">
            <div className="dc-icon-wrap"><span className="mi" style={{ fontSize: '2rem' }}>flag</span></div>
            <span className="dc-num" data-target="150">0</span>
            <span className="dc-label">Events Organised</span>
          </Link>
          <Link to="/events" className="dash-card dc-blue fade-up" id="dc-attended">
            <div className="dc-icon-wrap"><span className="mi" style={{ fontSize: '2rem' }}>event</span></div>
            <span className="dc-num" data-target="240">0</span>
            <span className="dc-label">Events Attended</span>
          </Link>
          <Link to="/projects" className="dash-card dc-green fade-up" id="dc-completed">
            <div className="dc-icon-wrap"><span className="mi" style={{ fontSize: '2rem' }}>check_circle</span></div>
            <span className="dc-num" data-target="120">0</span>
            <span className="dc-label">Projects Completed</span>
          </Link>
          <Link to="/projects" className="dash-card dc-orange fade-up" id="dc-ongoing">
            <div className="dc-icon-wrap"><span className="mi" style={{ fontSize: '2rem' }}>sync</span></div>
            <span className="dc-num" data-target="35">0</span>
            <span className="dc-label">Projects Ongoing</span>
          </Link>
        </div>

        {/* QUICK NAV */}
        <div className="quick-row">
          <Link to="/members" className="qlink" id="ql-about"><span className="mi">menu_book</span> About</Link>
          <Link to="/facilities" className="qlink" id="ql-fac"><span className="mi">precision_manufacturing</span> Facilities</Link>
          <Link to="/members" className="qlink" id="ql-mem"><span className="mi">group</span> Members</Link>
          <Link to="/submit" className="qlink" id="ql-sub"><span className="mi">lightbulb</span> Submit Idea</Link>
        </div>
      </div>
    </section>
  )
}
