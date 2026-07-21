import { useState, useEffect } from 'react'
import { useQuery } from '@tanstack/react-query'
import { publicApi } from '@/api/public.api'

declare global {
  namespace JSX {
    interface IntrinsicElements {
      marquee: React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        behavior?: string
        direction?: string
      }
    }
  }
}

export default function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0)
  
  const { data: eventsData = [] } = useQuery({
    queryKey: ['public-events-hero'],
    queryFn: () => publicApi.getEvents({ limit: 5 }),
    select: (res) => res.data?.data || [],
  })

  const { data: settings } = useQuery({
    queryKey: ['public-site-settings'],
    queryFn: () => publicApi.getSiteSettings(),
    select: (res) => res.data?.data || {},
  })

  // Fallback slides if no events are loaded
  const slides = eventsData.length > 0 ? eventsData : [
    { id: 1, image_url: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=2070' },
    { id: 2, image_url: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=2070' },
    { id: 3, image_url: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?q=80&w=2012' },
  ]

  useEffect(() => {
    if (slides.length <= 1) return
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [slides.length])

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length)
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)

  return (
    <>
      {/* NEWS TICKER */}
      <div id="news-ticker">
        <div className="ticker-label">LATEST UPDATES</div>
        <div className="ticker-content">
          <marquee behavior="scroll" direction="left" onMouseOver={(e: any) => e.target.stop()} onMouseOut={(e: any) => e.target.start()}>
            <span dangerouslySetInnerHTML={{ __html: settings?.news_ticker_text || '🚀 <a href="/events">Registration open for Upcoming Workshops</a> · 🏆 <a href="/projects">AgroVision AI wins Best Project 2025</a> · 💡 <a href="/submit">Submit your innovation ideas today!</a>' }} />
          </marquee>
        </div>
      </div>

      {/* HERO SLIDER SECTION */}
      <section id="hero-ads">
        <div className="hero-slider-wrap">
          <div className="ads-viewport">
            <div 
              className="poster-slider" 
              id="hero-poster-slider"
              style={{ transform: `translateX(-${currentSlide * 100}%)`, display: 'flex', height: '100%', transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)' }}
            >
              {slides.map((slide: any) => {
                const imgUrl = slide.image_url || slide.poster || 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=2070';
                return (
                  <div 
                    key={slide.id} 
                    className="poster-slide" 
                    style={{ 
                      minWidth: '100%', 
                      height: '100%', 
                      position: 'relative', 
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {/* Blurred background cover */}
                    <div 
                      style={{
                        position: 'absolute',
                        inset: '-20px',
                        backgroundImage: `url(${imgUrl})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        filter: 'blur(20px) brightness(0.4)',
                        zIndex: 1,
                        transform: 'scale(1.05)'
                      }}
                    />
                    {/* Centered foreground image */}
                    <img 
                      src={imgUrl} 
                      alt={slide.title || 'Event'} 
                      style={{ 
                        position: 'relative',
                        zIndex: 2,
                        width: '100%', 
                        height: '100%', 
                        objectFit: 'contain'
                      }}
                    />
                  </div>
                );
              })}
            </div>
          </div>
          
          {/* FLOATING BRAND OVERLAY */}
          <div className="floating-brand">
            <div className="fb-inner">
              <span className="fb-tag">AICTE Sponsored</span>
              <h1 className="fb-title">IDEA LAB</h1>
            </div>
          </div>

          <div className="slider-nav">
            <button className="snav-btn prev" onClick={prevSlide}>❮</button>
            <button className="snav-btn next" onClick={nextSlide}>❯</button>
          </div>
          <div className="slider-dots" id="hero-slider-dots">
            {slides.map((_: any, idx: number) => (
              <div 
                key={idx} 
                className={`s-dot ${idx === currentSlide ? 'active' : ''}`}
                onClick={() => setCurrentSlide(idx)}
              ></div>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
