export default function Footer() {
  const currentYear = new Date().getFullYear()
  
  return (
    <footer id="footer">
      <div className="container">
        <div className="foot-logos">
          <img src="/idealab_logo.png" alt="IDEA Lab" className="flogo" />
          <img src="/sec_logo.png" alt="SEC" className="flogo" />
          <img src="/aicte_logo.png" alt="AICTE" className="flogo" />
        </div>
        <div className="foot-contact" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '1.5rem', marginTop: '1.5rem', color: 'var(--text2)', fontSize: '.9rem' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span className="mi" style={{ fontSize: '1.2rem', color: 'var(--accent)' }}>location_on</span> 
            Saveetha Engineering College, Thandalam, Chennai – 602 105
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span className="mi" style={{ fontSize: '1.2rem', color: 'var(--accent2)' }}>email</span> 
            <a href="mailto:idealab@saveetha.ac.in" style={{ color: 'inherit', textDecoration: 'none' }}>idealab@saveetha.ac.in</a>
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
            <span className="mi" style={{ fontSize: '1.2rem', color: 'var(--accent3)' }}>call</span> 
            +91 44 2680 1999
          </span>
        </div>
        <p className="foot-copy" style={{ marginTop: '1.5rem', opacity: .7, fontSize: '.8rem' }}>
          © {currentYear} AICTE IDEA LAB · Saveetha Engineering College. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
