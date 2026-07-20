// ── SHARED: Particles, Cursor, Sidebar, Observer ──────────────────────────

// Particles
const canvas = document.getElementById('particle-canvas');
const ctx = canvas.getContext('2d');
function resizeCanvas(){ canvas.width=window.innerWidth; canvas.height=window.innerHeight; }
resizeCanvas();
window.addEventListener('resize', resizeCanvas);
class Pt {
  constructor(){ this.reset(); }
  reset(){
    this.x=Math.random()*canvas.width; this.y=Math.random()*canvas.height;
    this.sz=Math.random()*1.4+.3; this.sx=(Math.random()-.5)*.3; this.sy=(Math.random()-.5)*.3;
    this.op=Math.random()*.3+.05;
    this.c=['#1a2b5f','#2c4a8a','#3d6bb5'][Math.floor(Math.random()*3)];
  }
  update(){ this.x+=this.sx; this.y+=this.sy; if(this.x<0||this.x>canvas.width||this.y<0||this.y>canvas.height) this.reset(); }
  draw(){ ctx.beginPath(); ctx.arc(this.x,this.y,this.sz,0,Math.PI*2); ctx.fillStyle=this.c+Math.floor(this.op*255).toString(16).padStart(2,'0'); ctx.fill(); }
}
const pts=Array.from({length:80},()=>new Pt());
(function loop(){ctx.clearRect(0,0,canvas.width,canvas.height);pts.forEach(p=>{p.update();p.draw();});requestAnimationFrame(loop);})();

// Cursor glow
const glow=document.getElementById('cursor-glow');
document.addEventListener('mousemove',e=>{glow.style.left=e.clientX+'px';glow.style.top=e.clientY+'px';});

// Sidebar
// Initialize UI and Preloader
function hidePreloader() {
  const pl = document.getElementById('preloader');
  if(pl) pl.classList.add('loaded');
}
window.addEventListener('load', hidePreloader);
// Safety fallback: Hide if it takes longer than 3s
setTimeout(hidePreloader, 3000);

// Observer for fade-up
const observer = new IntersectionObserver(entries=>{
  entries.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');observer.unobserve(e.target);}});
},{threshold:0.12});

// Dynamic Navigation & UI
function initGlobalUI() {
  const d = loadData();
  const s = d.settings || {
    siteName: "AICTE IDEA LAB",
    collegeName: "Saveetha Engineering College",
    collegeUrl: "https://www.saveetha.ac.in",
    heroTagline: "AICTE Sponsored",
    heroTitle: "IDEA LAB",
    coordinatorName: "Dr. G. Manimaran",
    coordinatorTitle: "Asso. Dean Transdisciplinary Studies / IDEA Lab Coordinator",
    coordinatorEmail: "idealab@saveetha.ac.in",
    coordinatorPhone: "+91 44 2680 1999",
    location: "Saveetha Engineering College, Thandalam, Chennai – 602 105"
  };
  
  // 1. Render Sidebar
  const sb = document.getElementById('sidebar');
  if (sb) {
    const active = window.location.pathname.split('/').pop() || 'index.html';
    sb.innerHTML = `
      <button id="sidebar-close" aria-label="Close menu">✕</button>
      <div class="sidebar-brand"><img src="idealab_logo.png" alt="IDEA Lab"/></div>
      <nav class="sidebar-nav">
        <a href="index.html" class="sb-link ${active==='index.html'?'sb-active':''}"><span class="mi">home</span> Home Page</a>
        <a href="about.html" class="sb-link ${active==='about.html'?'sb-active':''}"><span class="mi">menu_book</span> About IDEA Lab</a>
        <a href="gallery.html" class="sb-link ${active==='gallery.html'?'sb-active':''}"><span class="mi">photo_library</span> Lab Gallery</a>
        <div style="height:1px; background:rgba(255,255,255,0.1); margin:.5rem 0;"></div>
        <a href="events-attended.html" class="sb-link ${active==='events-attended.html'?'sb-active':''}"><span class="mi">event</span> Events Attended</a>
        <a href="events-organised.html" class="sb-link ${active==='events-organised.html'?'sb-active':''}"><span class="mi">flag</span> Events Organised</a>
        <a href="register.html" class="sb-link ${active==='register.html'?'sb-active':''}"><span class="mi">edit_note</span> Register for Event</a>
        <a href="projects.html" class="sb-link ${active==='projects.html'?'sb-active':''}"><span class="mi">science</span> Projects</a>
        <a href="industrial.html" class="sb-link ${active==='industrial.html'?'sb-active':''}"><span class="mi">factory</span> Industrial Projects</a>
        <a href="startups.html" class="sb-link ${active==='startups.html'?'sb-active':''}"><span class="mi">rocket_launch</span> Startup Tie-ups</a>
        <a href="competitions.html" class="sb-link ${active==='competitions.html'?'sb-active':''}"><span class="mi">workspace_premium</span> Competitions</a>
        <a href="facilities.html" class="sb-link ${active==='facilities.html'?'sb-active':''}"><span class="mi">precision_manufacturing</span> Lab Facilities</a>
        <a href="members.html" class="sb-link ${active==='members.html'?'sb-active':''}"><span class="mi">group</span> IdeaLab Members</a>
        <a href="submit.html" class="sb-link ${active==='submit.html'?'sb-active':''}"><span class="mi">lightbulb</span> Submit Innovation</a>
        <div style="height:1px; background:rgba(255,255,255,0.1); margin:.5rem 0;"></div>
        <a href="admin/index.html" class="sb-link sb-admin-link"><span class="mi">admin_panel_settings</span> Admin Portal</a>
        <a href="${s.collegeUrl}" target="_blank" class="sb-link sb-ext"><span class="mi">language</span> ${s.collegeName} <span class="ext-arrow">↗</span></a>
      </nav>
    `;
    document.getElementById('sidebar-close').onclick = closeSB;
  }

  // 2. Render Navbar
  const nb = document.getElementById('navbar');
  if (nb) {
    nb.innerHTML = `
      <div class="nav-container">
        <div class="nav-left">
          <div class="nav-logos">
            <img src="sec_logo.png" class="nav-logo" alt="SEC"/>
            <div class="nav-divider"></div>
            <img src="aicte_logo.png" class="nav-logo" alt="AICTE"/>
            <div class="nav-divider"></div>
            <img src="idealab_logo.png" class="nav-logo" alt="IDEA Lab"/>
          </div>
          <div class="nav-brand-text">
            <span class="nav-title">${s.siteName}</span>
            <span class="nav-sub">${s.collegeName}</span>
          </div>
        </div>
        <button id="hamburger-btn" class="hamburger" aria-label="Open menu"><span></span><span></span><span></span></button>
      </div>
    `;
    const ham = document.getElementById('hamburger-btn');
    if (ham) ham.addEventListener('click', openSB);
  }

  // 3. Render Ticker
  const tk = document.getElementById('news-ticker');
  if (tk && d.newsTicker) {
    tk.innerHTML = `
      <div class="ticker-label">LATEST UPDATES</div>
      <div class="ticker-content">
        <div class="ticker-track">
          ${d.newsTicker.map(n => `<span class="ticker-item">${n.text}</span>`).join(' <span class="ticker-sep">·</span> ')}
        </div>
      </div>
    `;
  }

  // 4. Render Dynamic Unified Footer
  const ft = document.getElementById('footer');
  if (ft) {
    ft.innerHTML = `
      <div class="container">
        <div class="foot-logos">
          <img src="idealab_logo.png" alt="IDEA Lab" class="flogo"/>
          <img src="sec_logo.png" alt="SEC" class="flogo"/>
          <img src="aicte_logo.png" alt="AICTE" class="flogo"/>
        </div>
        <div class="foot-contact" style="display: flex; flex-wrap: wrap; justify-content: center; gap: 1.5rem; margin-top: 1.5rem; color: var(--text2); font-size: .9rem;">
          <span style="display: flex; align-items: center; gap: 5px;"><span class="mi" style="font-size: 1.2rem; color: var(--accent);">location_on</span> ${s.location}</span>
          <span style="display: flex; align-items: center; gap: 5px;"><span class="mi" style="font-size: 1.2rem; color: var(--accent2);">email</span> <a href="mailto:${s.coordinatorEmail}" style="color: inherit; text-decoration: none;">${s.coordinatorEmail}</a></span>
          <span style="display: flex; align-items: center; gap: 5px;"><span class="mi" style="font-size: 1.2rem; color: var(--accent3);">call</span> ${s.coordinatorPhone}</span>
        </div>
        <p class="foot-copy" style="margin-top: 1.5rem; opacity: .7; font-size: .8rem;">© ${new Date().getFullYear()} ${s.siteName} · ${s.collegeName}. All rights reserved.</p>
      </div>
    `;
  }
}

function openSB(){document.getElementById('sidebar').classList.add('open');document.getElementById('sidebar-overlay').classList.add('open');document.body.style.overflow='hidden';}
function closeSB(){document.getElementById('sidebar').classList.remove('open');document.getElementById('sidebar-overlay').classList.remove('open');document.body.style.overflow='';}

window.addEventListener('DOMContentLoaded', () => {
  // Inject premium Admin sidebar CSS
  if (!document.getElementById('idealab-custom-styles')) {
    const st = document.createElement('style');
    st.id = 'idealab-custom-styles';
    st.textContent = `
      .sb-admin-link {
        background: linear-gradient(135deg, rgba(26,43,95,0.15), rgba(61,107,181,0.15)) !important;
        border: 1px dashed rgba(255,101,132,0.4) !important;
        color: #ff6584 !important;
        font-weight: 700 !important;
        border-radius: 12px !important;
        margin-top: 5px;
        transition: all 0.3s ease;
      }
      .sb-admin-link:hover {
        background: linear-gradient(135deg, rgba(26,43,95,0.3), rgba(61,107,181,0.3)) !important;
        border-color: #ff6584 !important;
        transform: translateX(4px);
      }
    `;
    document.head.appendChild(st);
  }

  initGlobalUI();
  document.getElementById('sidebar-overlay').onclick = closeSB;
});

// Real-time synchronization event listener
document.addEventListener('idealab-data-updated', (e) => {
  console.log('[DOM] Server data synchronized. Refreshing global UI widgets...');
  initGlobalUI();
});

// Counter
function animCount(el){
  const t=+el.dataset.target;let c=0;const step=Math.max(t/45,0.1);
  const timer=setInterval(()=>{c=Math.min(c+step,t);el.textContent=Math.floor(c);if(c>=t)clearInterval(timer);},30);
}
