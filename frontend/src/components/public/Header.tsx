import { Link } from 'react-router-dom'

interface HeaderProps {
  toggleSidebar?: () => void
}

export default function Header({ toggleSidebar }: HeaderProps) {
  return (
    <nav id="navbar">
      <div className="nav-container">
        <div className="nav-left">
          <Link to="/" className="nav-logos">
            <img src="/sec_logo.png" className="nav-logo" alt="SEC" />
            <div className="nav-divider"></div>
            <img src="/aicte_logo.png" className="nav-logo" alt="AICTE" />
            <div className="nav-divider"></div>
            <img src="/idealab_logo.png" className="nav-logo" alt="IDEA Lab" />
          </Link>
          <div className="nav-brand-text">
            <span className="nav-title">AICTE IDEA LAB</span>
            <span className="nav-sub">Saveetha Engineering College</span>
          </div>
        </div>
        <button 
          id="hamburger" 
          className="hamburger" 
          aria-label="Open menu"
          onClick={toggleSidebar}
        >
          <span></span>
          <span></span>
          <span></span>
        </button>
      </div>
    </nav>
  )
}
