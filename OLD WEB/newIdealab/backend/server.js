const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Initial default high-fidelity dataset (mirroring frontend DEFAULT_DATA)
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

// Database helper functions (Synchronous to ensure consistency on concurrent operations)
function readDB() {
  try {
    if (!fs.existsSync(DATA_FILE)) {
      console.log('Database file missing. Auto-seeding default lab data...');
      writeDB(DEFAULT_DATA);
      return DEFAULT_DATA;
    }
    const data = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(data);
  } catch (e) {
    console.error('CRITICAL: Database read failure, returning defaults', e);
    return DEFAULT_DATA;
  }
}

function writeDB(data) {
  try {
    // Atomic write to avoid corrupting file
    const tempPath = DATA_FILE + '.tmp';
    fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
    fs.renameSync(tempPath, DATA_FILE);
    return true;
  } catch (e) {
    console.error('CRITICAL: Database write failure', e);
    return false;
  }
}

// ──────────────── REST API ENDPOINTS ────────────────

// GET ALL DATA
app.get('/api/data', (req, res) => {
  console.log('[GET] Fetching consolidated website dataset...');
  const data = readDB();
  res.json(data);
});

// SAVE/OVERWRITE ALL DATA (Admin Panel changes)
app.post('/api/data', (req, res) => {
  console.log('[POST] Admin publishing complete site database updates...');
  const newData = req.body;
  if (!newData || typeof newData !== 'object') {
    return res.status(400).json({ success: false, error: 'Invalid data payload' });
  }

  // Ensure default structures exist
  const merged = { ...DEFAULT_DATA, ...newData };
  const ok = writeDB(merged);
  if (ok) {
    res.json({ success: true, message: 'All modifications successfully published live!' });
  } else {
    res.status(500).json({ success: false, error: 'Server database write failed' });
  }
});

// SUBMIT REGISTRATION (Appends registration, increments filled seats if workshop matches)
app.post('/api/submissions/register', (req, res) => {
  console.log('[POST] Submitting new event registration...');
  const reg = req.body;
  if (!reg || !reg.eventId || !reg.name || !reg.email) {
    return res.status(400).json({ success: false, error: 'Incomplete registration payload' });
  }

  const db = readDB();
  if (!db.eventRegistrations) db.eventRegistrations = [];
  
  db.eventRegistrations.push(reg);

  // Auto-increment filled count if matching event is found
  if (db.upcomingEvents) {
    const ev = db.upcomingEvents.find(e => e.id === reg.eventId);
    if (ev) {
      ev.filled = Math.min((ev.filled || 0) + 1, ev.seats);
      console.log(`[SYNC] Live counter updated for "${ev.title}": ${ev.filled}/${ev.seats} filled.`);
    }
  }

  const ok = writeDB(db);
  if (ok) {
    res.json({ success: true, message: 'Registration captured successfully!' });
  } else {
    res.status(500).json({ success: false, error: 'Failed to write registration to database' });
  }
});

// SUBMIT IDEA
app.post('/api/submissions/idea', (req, res) => {
  console.log('[POST] Submitting new student innovation idea...');
  const idea = req.body;
  if (!idea || !idea.title || !idea.name || !idea.email) {
    return res.status(400).json({ success: false, error: 'Incomplete idea payload' });
  }

  const db = readDB();
  if (!db.ideaSubmissions) db.ideaSubmissions = [];
  
  db.ideaSubmissions.push(idea);

  const ok = writeDB(db);
  if (ok) {
    res.json({ success: true, message: 'Innovation idea successfully captured!' });
  } else {
    res.status(500).json({ success: false, error: 'Failed to write idea to database' });
  }
});

// SUBMIT INQUIRY (Membership or Coordinator)
app.post('/api/submissions/inquiry', (req, res) => {
  console.log('[POST] Submitting new inquiry...');
  const inq = req.body;
  if (!inq || (!inq.email && !inq.message)) {
    return res.status(400).json({ success: false, error: 'Incomplete inquiry payload' });
  }

  const db = readDB();
  if (!db.inquiries) db.inquiries = [];
  
  db.inquiries.push(inq);

  const ok = writeDB(db);
  if (ok) {
    res.json({ success: true, message: 'Inquiry captured successfully!' });
  } else {
    res.status(500).json({ success: false, error: 'Failed to write inquiry to database' });
  }
});

// START SERVER
app.listen(PORT, () => {
  console.log(`=================================================`);
  console.log(`  AICTE SEC IDEA Lab Common Backend Active!`);
  console.log(`  API Server Port: http://localhost:${PORT}`);
  console.log(`  Database File:   ${DATA_FILE}`);
  console.log(`=================================================`);
});
