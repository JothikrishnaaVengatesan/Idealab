import React, { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Header from './Header'
import Footer from './Footer'

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const glowRef = useRef<HTMLDivElement>(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()

  // Cursor glow effect
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (glowRef.current) {
        glowRef.current.style.left = e.clientX + 'px'
        glowRef.current.style.top = e.clientY + 'px'
      }
    }
    document.addEventListener('mousemove', handleMouseMove)
    return () => document.removeEventListener('mousemove', handleMouseMove)
  }, [])

  // Particle Canvas effect
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let animationFrameId: number

    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }
    resizeCanvas()
    window.addEventListener('resize', resizeCanvas)

    class Pt {
      x: number = 0; y: number = 0; sz: number = 0; sx: number = 0; sy: number = 0; op: number = 0; c: string = ''
      constructor() { this.reset() }
      reset() {
        this.x = Math.random() * canvas!.width; this.y = Math.random() * canvas!.height
        this.sz = Math.random() * 1.4 + .3; this.sx = (Math.random() - .5) * .3; this.sy = (Math.random() - .5) * .3
        this.op = Math.random() * .3 + .05
        this.c = ['#1a2b5f', '#2c4a8a', '#3d6bb5'][Math.floor(Math.random() * 3)]
      }
      update() {
        this.x += this.sx; this.y += this.sy
        if (this.x < 0 || this.x > canvas!.width || this.y < 0 || this.y > canvas!.height) this.reset()
      }
      draw() {
        if(!ctx) return;
        ctx.beginPath(); ctx.arc(this.x, this.y, this.sz, 0, Math.PI * 2)
        ctx.fillStyle = this.c + Math.floor(this.op * 255).toString(16).padStart(2, '0')
        ctx.fill()
      }
    }
    const pts = Array.from({ length: 80 }, () => new Pt())

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      pts.forEach(p => { p.update(); p.draw() })
      animationFrameId = requestAnimationFrame(loop)
    }
    loop()

    return () => {
      window.removeEventListener('resize', resizeCanvas)
      cancelAnimationFrame(animationFrameId)
    }
  }, [])

  const closeSidebar = () => setSidebarOpen(false)

  const activePath = location.pathname

  return (
    <>
      <div id="cursor-glow" ref={glowRef}></div>
      <canvas id="particle-canvas" ref={canvasRef}></canvas>

      {/* SIDEBAR */}
      <div id="sidebar-overlay" className={sidebarOpen ? 'open' : ''} onClick={closeSidebar}></div>
      <aside id="sidebar" className={sidebarOpen ? 'open' : ''}>
        <button id="sidebar-close" aria-label="Close menu" onClick={closeSidebar}>✕</button>
        <div className="sidebar-brand">
          <img src="/idealab_logo.png" alt="IDEA Lab" />
        </div>
        <nav className="sidebar-nav">
          <Link to="/" className={`sb-link ${activePath === '/' ? 'sb-active' : ''}`} onClick={closeSidebar}>
            <span className="mi">home</span> Home Page
          </Link>
          <Link to="/about" className={`sb-link ${activePath === '/about' ? 'sb-active' : ''}`} onClick={closeSidebar}>
            <span className="mi">menu_book</span> About IDEA Lab
          </Link>
          <Link to="/gallery" className={`sb-link ${activePath === '/gallery' ? 'sb-active' : ''}`} onClick={closeSidebar}>
            <span className="mi">photo_library</span> Lab Gallery
          </Link>
          <div style={{ height: '1px', background: 'rgba(26,43,95,0.1)', margin: '.5rem 0' }}></div>
          <Link to="/events-attended" className={`sb-link ${activePath === '/events-attended' ? 'sb-active' : ''}`} onClick={closeSidebar}>
            <span className="mi">event</span> Events Attended
          </Link>
          <Link to="/events-organised" className={`sb-link ${activePath === '/events-organised' ? 'sb-active' : ''}`} onClick={closeSidebar}>
            <span className="mi">flag</span> Events Organised
          </Link>
          <Link to="/register" className={`sb-link ${activePath === '/register' ? 'sb-active' : ''}`} onClick={closeSidebar}>
            <span className="mi">edit_note</span> Register for Event
          </Link>
          <Link to="/projects" className={`sb-link ${activePath === '/projects' ? 'sb-active' : ''}`} onClick={closeSidebar}>
            <span className="mi">science</span> Projects
          </Link>
          <Link to="/industrial" className={`sb-link ${activePath === '/industrial' ? 'sb-active' : ''}`} onClick={closeSidebar}>
            <span className="mi">factory</span> Industrial Projects
          </Link>
          <Link to="/startups" className={`sb-link ${activePath === '/startups' ? 'sb-active' : ''}`} onClick={closeSidebar}>
            <span className="mi">rocket_launch</span> Startup Tie-ups
          </Link>
          <Link to="/competitions" className={`sb-link ${activePath === '/competitions' ? 'sb-active' : ''}`} onClick={closeSidebar}>
            <span className="mi">workspace_premium</span> Competitions
          </Link>
          <Link to="/facilities" className={`sb-link ${activePath === '/facilities' ? 'sb-active' : ''}`} onClick={closeSidebar}>
            <span className="mi">precision_manufacturing</span> Lab Facilities
          </Link>
          <Link to="/members" className={`sb-link ${activePath === '/members' ? 'sb-active' : ''}`} onClick={closeSidebar}>
            <span className="mi">group</span> IdeaLab Members
          </Link>
          <Link to="/submit" className={`sb-link ${activePath === '/submit' ? 'sb-active' : ''}`} onClick={closeSidebar}>
            <span className="mi">lightbulb</span> Submit Innovation
          </Link>
          <div style={{ height: '1px', background: 'rgba(26,43,95,0.1)', margin: '.5rem 0' }}></div>
          <a href="https://www.saveetha.ac.in" target="_blank" rel="noopener noreferrer" className="sb-link sb-ext">
            <span className="mi">language</span> Saveetha Engg. College <span className="ext-arrow">↗</span>
          </a>
        </nav>
      </aside>

      <Header toggleSidebar={() => setSidebarOpen(true)} />
      
      <main style={{ position: 'relative', zIndex: 2, minHeight: '100vh' }}>
        {children}
      </main>
      
      <Footer />
    </>
  )
}
