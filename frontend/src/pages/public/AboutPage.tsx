import { useEffect } from 'react'
import { Link } from 'react-router-dom'

export default function AboutPage() {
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
      {/* PAGE HERO */}
      <section className="page-hero">
        <div className="container">
          <Link to="/" className="back-link">← Home</Link>
          <div className="stag">About IDEA Lab</div>
          <h1 className="stitle page-title">AICTE's <span className="gtxt">Innovation Engine</span> at SEC</h1>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section className="section">
        <div className="container">
          <div className="about-grid">
            <div className="about-visual">
              <div className="ring-wrap">
                <div className="ring r1"></div>
                <div className="ring r2"></div>
                <div className="ring r3"></div>
                <span className="cicon"><span className="mi" style={{ fontSize: '3.5rem' }}>lightbulb</span></span>
              </div>
              <div className="fl-badge b1"><span className="mi">print</span> 3D Printing</div>
              <div className="fl-badge b2"><span className="mi">construction</span> CNC</div>
              <div className="fl-badge b3"><span className="mi">sensors</span> IoT</div>
            </div>
            <div className="about-text">
              <p className="sbody">The AICTE IDEA Lab (Idea Development, Evaluation &amp; Application Lab) is a key AICTE initiative designed to cultivate hands-on learning and innovation. These labs provide a well-equipped environment with modern tools like 3D printers, laser cutters, CNC machines, and IoT kits.</p>
              <p className="sbody">The IDEA Lab promotes creativity, critical thinking, and problem-solving through experiential, application-oriented learning. It encourages interdisciplinary collaboration across science, engineering, and design.</p>
              <p className="sbody">Open to all departments, the lab facilitates cross-disciplinary teamwork. Faculty members actively guide real-time projects, research, and product development, while nurturing a start-up culture.</p>
              <div className="feat-list">
                <div className="feat fade-up">
                  <span className="mi" style={{ fontSize: '1.3rem' }}>print</span>
                  <div><strong>Advanced Fabrication</strong><p>3D printers, laser cutters, CNC machines for rapid prototyping.</p></div>
                </div>
                <div className="feat fade-up">
                  <span className="mi" style={{ fontSize: '1.3rem' }}>handshake</span>
                  <div><strong>Interdisciplinary Collaboration</strong><p>Cross-department teamwork integrating STEM &amp; design thinking.</p></div>
                </div>
                <div className="feat fade-up">
                  <span className="mi" style={{ fontSize: '1.3rem' }}>rocket_launch</span>
                  <div><strong>Start-up Culture</strong><p>Mentorship to translate innovative ideas into viable products.</p></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* VISION & MISSION */}
      <section className="section section-dark">
        <div className="container">
          <div className="vm-grid">
            <div>
              <div className="stag">Vision</div>
              <h2 className="stitle mb2">Our <span className="gtxt">Vision</span></h2>
              <div className="vm-cards">
                <div className="vmc fade-up"><span className="vnum">01</span><p>To achieve excellence in product development and innovation thereby creating start-ups of young passionate entrepreneurs.</p></div>
                <div className="vmc fade-up"><span className="vnum">02</span><p>To create an innovative, creative, and entrepreneurial ecosystem combining multidisciplinary education, research, and practical learning.</p></div>
                <div className="vmc fade-up"><span className="vnum">03</span><p>To transform traditional learning into experiential, project-based education where students learn by creating, designing, and innovating.</p></div>
              </div>
            </div>
            <div>
              <div className="stag">Mission</div>
              <h2 className="stitle mb2">Our <span className="gtxt">Mission</span></h2>
              <ul className="mlist">
                <li className="fade-up"><span className="mdot"></span>Nurturing creative young minds to transform innovative ideas into practical products for national development.</li>
                <li className="fade-up"><span className="mdot"></span>Establish a National-level Laboratory to develop products from learners with high-quality ideas.</li>
                <li className="fade-up"><span className="mdot"></span>Encourage collaborative projects across diverse fields to address complex challenges.</li>
                <li className="fade-up"><span className="mdot"></span>Impart high quality training and skill to support idea conversion to products.</li>
                <li className="fade-up"><span className="mdot"></span>Provide resources, mentorship, and support for start-ups and entrepreneurs.</li>
                <li className="fade-up"><span className="mdot"></span>Monitor the success and impact of creating good products for successful business.</li>
                <li className="fade-up"><span className="mdot"></span>Bridge the gap between thinking and implementation.</li>
                <li className="fade-up"><span className="mdot"></span>Build commercial saleable products for economical and social needs.</li>
                <li className="fade-up"><span className="mdot"></span>Continuously enhance infrastructure and expertise to remain at the forefront of innovation.</li>
                <li className="fade-up"><span className="mdot"></span>Facilitate students to <em>"Engage, Explore, Experience, Express and Excel"</em>.</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* OBJECTIVES */}
      <section className="section">
        <div className="container">
          <div className="section-hdr">
            <div className="stag">Objectives</div>
            <h2 className="stitle">What We <span className="gtxt">Strive For</span></h2>
          </div>
          <div className="obj-grid">
            <div className="obj-card fade-up"><div className="oicon"><span className="mi" style={{ fontSize: '2rem' }}>construction</span></div><h3>Prototype Development</h3><p>Convert ideas into tangible prototypes — <em>learning by doing</em>.</p></div>
            <div className="obj-card fade-up"><div className="oicon"><span className="mi" style={{ fontSize: '2rem' }}>psychology</span></div><h3>Skill Enhancement</h3><p>Critical thinking, problem-solving, design thinking, collaboration &amp; communication.</p></div>
            <div className="obj-card fade-up"><div className="oicon"><span className="mi" style={{ fontSize: '2rem' }}>rocket_launch</span></div><h3>Innovation &amp; Entrepreneurship</h3><p>Promote a culture encouraging startups, self-employment, and product development.</p></div>
            <div className="obj-card fade-up"><div className="oicon"><span className="mi" style={{ fontSize: '2rem' }}>precision_manufacturing</span></div><h3>Industry-Academia Linkage</h3><p>Bridge academia and industry to align learning with market needs.</p></div>
            <div className="obj-card fade-up"><div className="oicon"><span className="mi" style={{ fontSize: '2rem' }}>science</span></div><h3>Multidisciplinary Approach</h3><p>Integrate STEM fundamentals across disciplines for holistic problem-solving.</p></div>
            <div className="obj-card fade-up"><div className="oicon"><span className="mi" style={{ fontSize: '2rem' }}>flag</span></div><h3>National Goals</h3><p>Support <strong>Digital India</strong> &amp; <strong>Make-in-India</strong> with skilled manpower.</p></div>
          </div>
        </div>
      </section>
    </>
  )
}
