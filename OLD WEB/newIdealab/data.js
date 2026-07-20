// ── CENTRALISED DATA STORE (localStorage backed) ────────────────────────
// All pages read from here. Admin panel writes to here.

const DEFAULT_DATA = {
  eventsAttended: [
    {id:"ea1",icon:"emoji_events",title:"AICTE IDEA Lab National Conclave",date:"March 2024",desc:"Represented SEC at the national-level IDEA Lab conclave organised by AICTE, New Delhi.",badge:"National Level"},
    {id:"ea2",icon:"language",title:"Smart India Hackathon 2024",date:"December 2024",desc:"Student teams participated in SIH 2024 with AI and sustainability solutions.",badge:"National Finalist"},
    {id:"ea3",icon:"science",title:"INAE Innovation Expo",date:"October 2024",desc:"Showcased 3D-printed prototypes and IoT solutions at the INAE Innovation Exhibition.",badge:"Exhibition"},
    {id:"ea4",icon:"rocket_launch",title:"TiE Chennai Startup Summit",date:"August 2024",desc:"Faculty and student members attended the TiE Chennai summit on startup ecosystem building.",badge:"Industry Event"},
  ],
  eventsOrganised: [
    {id:"eo1",sno:1,name:"FDP – 3D Printing",period:"14/06/2025 – 18/06/2025",rp:[
      {n:"Dr. M. Pradeep Kumar",i:"Professor, Anna University & Director, AU-FRG Institute for CAD/CAM"},
      {n:"Dr. N. Ramesh Babu",i:"Professor Emeritus, IIT Madras"},
      {n:"Dr. G. Manimaran",i:"Asso. Dean Transdisciplinary Studies, Professor"},
      {n:"Mr. R. Dharmaraj",i:"Designer, TANCAM"},
      {n:"Dr. S. Sellakumar",i:"Assistant Professor, SEC"},
      {n:"Dr. Caleb Daniel",i:"Assistant Professor, SEC"}],count:50},
    {id:"eo2",sno:2,name:"Six Days Skilling Program on Robotics & 3D Printing",period:"08/12/2025 – 13/12/2025",rp:[
      {n:"Dr. G. Manimaran",i:"Asso. Dean Transdisciplinary Studies, Professor"},
      {n:"Dr. S. Sellakumar",i:"Asst. Prof. (SG) – Mech"},
      {n:"Dr. M. Yuvaraj",i:"Asst. Prof. (SG) – Mech"},
      {n:"Dr. R. Caleb Daniel",i:"Asst. Prof. – Mech"},
      {n:"Dr. J. Anish Kumar",i:"Assoc. Prof. – EEE"},
      {n:"Mrs. M. Karthiga",i:"Asst. Prof. – ECE"}],count:28},
  ],
  projectsCompleted: [
    {id:"pc1",emoji:"agriculture",tag:"AI",title:"AgroVision AI",desc:"AI-powered crop disease detection using smartphone cameras for rural farmers.",award:"Best Project 2023",team:"CSE Final Year"},
    {id:"pc2",emoji:"favorite",tag:"Health",title:"MediTrack Wearable",desc:"Low-cost wearable monitoring vitals and sending alerts via IoT.",award:"SIH Finalist",team:"ECE Team"},
    {id:"pc3",emoji:"eco",tag:"Green",title:"EcoGrid Monitor",desc:"Solar-powered sensors tracking air quality across SEC campus.",award:"Green Innovation",team:"EEE + CSE"},
    {id:"pc4",emoji:"lock",tag:"AI",title:"SecureVault DeFi",desc:"Blockchain-based document verification eliminating certificate fraud.",award:"Funded ₹1.2L",team:"CSBS Team"},
  ],
  projectsOngoing: [
    {id:"po1",emoji:"smart_toy",tag:"Robotics",title:"RoboAssist",desc:"Autonomous wheelchair navigation using LIDAR and edge AI for hospitals.",award:"In Progress",team:"MECH + ECE"},
    {id:"po2",emoji:"nutrition",tag:"Health",title:"NutriSense App",desc:"Real-time nutritional analysis via food image recognition with personalised meal plans.",award:"Testing Phase",team:"AIDS Dept"},
  ],
  facilities: [
    {id:"f1",icon:"print",name:"3D Printers",desc:"FDM & SLA printers for rapid prototyping of complex geometries."},
    {id:"f2",icon:"bolt",name:"Laser Cutters",desc:"CO₂ laser cutters for precision cutting of wood, acrylic, and metals."},
    {id:"f3",icon:"build",name:"CNC Machines",desc:"Computer-controlled machining for high-precision mechanical parts."},
    {id:"f4",icon:"sensors",name:"IoT Dev Kits",desc:"Arduino, Raspberry Pi, ESP32 kits for connected device development."},
    {id:"f5",icon:"smart_toy",name:"Robotics Arena",desc:"Full-scale robotics testing arena with obstacle courses and sensors."},
    {id:"f6",icon:"computer",name:"GPU Workstations",desc:"GPU-enabled workstations for AI/ML model training and simulation."},
    {id:"f7",icon:"memory",name:"Electronics Lab",desc:"PCB fabrication, soldering stations, oscilloscopes for circuit design."},
    {id:"f8",icon:"router",name:"IoT Dashboard",desc:"Centralised dashboard for monitoring all connected lab devices."},
  ],
  members: [
    {id:"m1",name:"Dr. R. Anbuselvi",role:"Faculty Coordinator",dept:"Department of CSE",emoji:"school",bg:"#1a2b5f22",img:""},
    {id:"m2",name:"Dr. G. Manimaran",role:"Asso. Dean / Mentor",dept:"Transdisciplinary Studies",emoji:"biotech",bg:"#2c4a8a22",img:""},
    {id:"m3",name:"Dr. S. Sellakumar",role:"Technical Mentor",dept:"Mechanical Engg.",emoji:"engineering",bg:"#3d6bb522",img:""},
    {id:"m4",name:"Dr. Caleb Daniel",role:"Research Mentor",dept:"Mechanical Engg.",emoji:"code",bg:"#1a2b5f22",img:""},
    {id:"m5",name:"Arjun Mehra",role:"Student Lead",dept:"CSE Final Year",emoji:"code",bg:"#2c4a8a22",img:""},
    {id:"m6",name:"Priya Rajan",role:"Design Lead",dept:"IT 3rd Year",emoji:"palette",bg:"#3d6bb522",img:""},
    {id:"m7",name:"Rohit Sharma",role:"Tech Lead",dept:"ECE Final Year",emoji:"science",bg:"#1a2b5f22",img:""},
    {id:"m8",name:"Kavya Nair",role:"Marketing Lead",dept:"CSBS 3rd Year",emoji:"campaign",bg:"#2c4a8a22",img:""},
  ],
  upcomingEvents: [
    {id:"ue1",title:"FDP – 3D Printing",date:"14 Jun – 18 Jun 2025",seats:50,filled:38,type:"FDP",days:"5 Days",poster:"event_poster_3d_printing_1778050783540.png"},
    {id:"ue2",title:"Skilling Program: Robotics & 3D Printing",date:"08 Dec – 13 Dec 2025",seats:30,filled:12,type:"Workshop",days:"6 Days",poster:"event_poster_robotics_1778050863511.png"},
    {id:"ue3",title:"IoT Bootcamp: Smart Campus Solutions",date:"20 Jan – 24 Jan 2026",seats:40,filled:5,type:"Bootcamp",days:"5 Days",poster:"event_poster_iot_bootcamp_1778050904475.png"},
    {id:"ue4",title:"IdeaThon 2026 – Intra-College Hackathon",date:"15 Feb 2026",seats:100,filled:22,type:"Hackathon",days:"1 Day",poster:"event_poster_3d_printing_1778050783540.png"},
  ],
  startups: [
    {id:"s1",name:"EcoDrive Solutions",domain:"Electric Mobility",desc:"Developing affordable retrofitting kits for electric two-wheelers.",logo:"rocket_launch"},
    {id:"s2",name:"AgriBotics",domain:"Agri-Tech",desc:"Autonomous weeding robots for small-scale organic farms.",logo:"precision_manufacturing"},
    {id:"s3",name:"HealthSync",domain:"Health-Tech",desc:"IoT-based patient monitoring system for rural clinics.",logo:"monitor_heart"},
  ],
  industrialProjects: [
    {id:"ip1",client:"L&T Construction",title:"IoT Concrete Curing Monitor",desc:"Wireless sensor network for real-time strength monitoring.",status:"Ongoing"},
    {id:"ip2",client:"TVS Motors",title:"AI Quality Inspection",desc:"Computer vision system for detecting paint defects on assembly lines.",status:"Completed"},
  ],
  competitions: [
    {id:"c1",title:"Smart India Hackathon",rank:"National Winners",desc:"Won 1st place in the Healthcare category for AI-based diagnosis.",year:"2024"},
    {id:"c2",title:"AICTE Chhatra Vishwakarma",rank:"Finalists",desc:"Recognized for sustainable rural development solution.",year:"2023"},
  ],
  newsTicker: [
    {id:"nt1", text: "🚀 Registration open for FDP on 3D Printing (14-18 June)"},
    {id:"nt2", text: "🏆 AgroVision AI wins Best Project 2023"},
    {id:"nt3", text: "📅 Upcoming IoT Bootcamp in January 2026"},
    {id:"nt4", text: "💡 Submit your innovation ideas today!"}
  ],
  eventRegistrations: [],
  ideaSubmissions: [],
  inquiries: [],
  gallery: [
    {id:"g1",title:"3D Printing Workshop",img:"idealab_hero_bg_1778050120287.png",cat:"Workshop"},
    {id:"g2",title:"IdeaLab Inauguration",img:"idealab_hero_bg_1778050120287.png",cat:"Event"},
    {id:"g3",title:"Student Innovation Expo",img:"idealab_hero_bg_1778050120287.png",cat:"Exhibition"}
  ],
  settings: {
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
  }
};

const DATA_KEY = 'idealab_data';
const BACKEND_URL = 'http://localhost:3000/api';

function loadData() {
  try {
    const stored = localStorage.getItem(DATA_KEY);
    if (stored) {
      const data = JSON.parse(stored);
      // Merge with defaults to ensure new features (startups, etc) are present
      return { ...DEFAULT_DATA, ...data };
    }
  } catch(e) { console.warn('Data load error, using defaults'); }
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}

// Background SWR Synchronization
async function syncWithBackend() {
  try {
    const res = await fetch(`${BACKEND_URL}/data`);
    if (res.ok) {
      const serverData = await res.json();
      const localData = loadData();
      
      // Update local storage if data has updated or diverged
      if (JSON.stringify(serverData) !== JSON.stringify(localData)) {
        localStorage.setItem(DATA_KEY, JSON.stringify(serverData));
        console.log('[SYNC] Local cache successfully updated from central server.');
        // Dispatch CustomEvent to notify active DOM pages to re-render
        document.dispatchEvent(new CustomEvent('idealab-data-updated', { detail: serverData }));
      }
    }
  } catch(e) {
    console.warn('[OFFLINE] Backend server unreachable. Falling back to browser local storage.', e.message);
  }
}

// Initial background sync shortly after load
setTimeout(syncWithBackend, 200);

// Periodically poll backend for live updates (every 8 seconds)
setInterval(syncWithBackend, 8000);

async function saveData(data) {
  // 1. Write to local storage immediately for responsive UX
  localStorage.setItem(DATA_KEY, JSON.stringify(data));
  
  // 2. Publish live updates to central backend storage
  try {
    const res = await fetch(`${BACKEND_URL}/data`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (res.ok) {
      console.log('[SYNC] Live database updates successfully published.');
      document.dispatchEvent(new CustomEvent('idealab-data-updated', { detail: data }));
    } else {
      console.error('[SYNC] Server failed to persist database updates.');
    }
  } catch(e) {
    console.warn('[OFFLINE] Failed to sync with server. Changes saved locally in browser.', e);
  }
}

// REST submissions API endpoints (offline-first fallbacks)
async function apiRegisterForEvent(registration) {
  // Sync to local cache first
  const data = loadData();
  data.eventRegistrations.push(registration);
  
  // Increment filled seats counter locally for instant rendering feedback
  if (data.upcomingEvents) {
    const ev = data.upcomingEvents.find(e => e.id === registration.eventId);
    if (ev) {
      ev.filled = Math.min((ev.filled || 0) + 1, ev.seats);
    }
  }
  localStorage.setItem(DATA_KEY, JSON.stringify(data));
  document.dispatchEvent(new CustomEvent('idealab-data-updated', { detail: data }));

  // Post to Express backend
  try {
    const res = await fetch(`${BACKEND_URL}/submissions/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(registration)
    });
    if (res.ok) {
      console.log('[API] Registration logged in central storage.');
      syncWithBackend();
    }
  } catch(e) {
    console.warn('[OFFLINE] Connection down. Registration stored locally in browser.', e);
  }
}

async function apiSubmitIdea(idea) {
  // Sync to local cache first
  const data = loadData();
  data.ideaSubmissions.push(idea);
  localStorage.setItem(DATA_KEY, JSON.stringify(data));
  document.dispatchEvent(new CustomEvent('idealab-data-updated', { detail: data }));

  // Post to Express backend
  try {
    const res = await fetch(`${BACKEND_URL}/submissions/idea`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(idea)
    });
    if (res.ok) {
      console.log('[API] Innovation idea logged in central storage.');
      syncWithBackend();
    }
  } catch(e) {
    console.warn('[OFFLINE] Connection down. Idea stored locally in browser.', e);
  }
}

async function apiSubmitInquiry(inquiry) {
  // Sync to local cache first
  const data = loadData();
  data.inquiries.push(inquiry);
  localStorage.setItem(DATA_KEY, JSON.stringify(data));
  document.dispatchEvent(new CustomEvent('idealab-data-updated', { detail: data }));

  // Post to Express backend
  try {
    const res = await fetch(`${BACKEND_URL}/submissions/inquiry`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(inquiry)
    });
    if (res.ok) {
      console.log('[API] Inquiry logged in central storage.');
      syncWithBackend();
    }
  } catch(e) {
    console.warn('[OFFLINE] Connection down. Inquiry stored locally in browser.', e);
  }
}

function resetData() {
  localStorage.removeItem(DATA_KEY);
  const cleared = JSON.parse(JSON.stringify(DEFAULT_DATA));
  saveData(cleared);
  return cleared;
}

function genId() {
  return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
}
