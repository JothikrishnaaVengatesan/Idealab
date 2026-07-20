import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

interface GalleryItem {
  id: string
  title: string
  img: string
  cat: string
}

const GALLERY_DATA: GalleryItem[] = [
  { id: 'g1', title: '3D Printing Workshop', img: '/idealab_hero_bg.png', cat: 'Workshop' },
  { id: 'g2', title: 'IdeaLab Inauguration', img: '/idealab_hero_bg.png', cat: 'Event' },
  { id: 'g3', title: 'Student Innovation Expo', img: '/idealab_hero_bg.png', cat: 'Exhibition' },
]

export default function GalleryPage() {
  const [lightbox, setLightbox] = useState<string | null>(null)
  const [filter, setFilter] = useState('All')

  const categories = ['All', ...new Set(GALLERY_DATA.map(g => g.cat))]
  const filtered = filter === 'All' ? GALLERY_DATA : GALLERY_DATA.filter(g => g.cat === filter)

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target) }
      })
    }, { threshold: 0.12 })
    document.querySelectorAll('.fade-up').forEach(el => observer.observe(el))
    return () => observer.disconnect()
  }, [filtered])

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <Link to="/" className="back-link">← Home</Link>
          <div className="stag">Gallery</div>
          <h1 className="stitle page-title">Our <span className="gtxt">Event Images</span></h1>
          <p className="ssub">A visual journey through our workshops, events, and innovation exhibitions.</p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          {/* Category Filter */}
          <div style={{ display: 'flex', gap: '.5rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '2rem' }}>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setFilter(cat)}
                className="qlink"
                style={{
                  background: filter === cat ? 'rgba(26,43,95,.1)' : undefined,
                  borderColor: filter === cat ? 'var(--accent)' : undefined,
                  color: filter === cat ? 'var(--accent)' : undefined,
                  cursor: 'pointer',
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Gallery Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
            gap: '1.5rem',
          }}>
            {filtered.map(g => (
              <div
                key={g.id}
                className="fade-up"
                onClick={() => setLightbox(g.img)}
                style={{
                  position: 'relative',
                  borderRadius: '20px',
                  overflow: 'hidden',
                  background: '#000',
                  aspectRatio: '4/3',
                  cursor: 'pointer',
                  boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
                }}
              >
                <img
                  src={g.img}
                  alt={g.title}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transition: '0.5s',
                    opacity: 0.9,
                  }}
                  onMouseOver={e => { (e.target as HTMLImageElement).style.transform = 'scale(1.1)'; (e.target as HTMLImageElement).style.opacity = '1' }}
                  onMouseOut={e => { (e.target as HTMLImageElement).style.transform = 'scale(1)'; (e.target as HTMLImageElement).style.opacity = '0.9' }}
                />
                <div style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  padding: '2rem',
                  background: 'linear-gradient(to top, rgba(0,0,0,0.8), transparent)',
                  color: '#fff',
                }}>
                  <div style={{ fontSize: '.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: 'var(--accent3)', marginBottom: '.25rem' }}>{g.cat}</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>{g.title}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Lightbox */}
      {lightbox && (
        <div
          onClick={() => setLightbox(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,0.95)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '2rem',
            cursor: 'zoom-out',
          }}
        >
          <span
            className="mi"
            onClick={() => setLightbox(null)}
            style={{ position: 'absolute', top: '2rem', right: '2rem', color: '#fff', cursor: 'pointer', fontSize: '2rem' }}
          >
            close
          </span>
          <img
            src={lightbox}
            alt="Gallery"
            style={{
              maxWidth: '90%',
              maxHeight: '80vh',
              borderRadius: '10px',
              boxShadow: '0 0 50px rgba(0,0,0,0.5)',
            }}
          />
        </div>
      )}
    </>
  )
}
