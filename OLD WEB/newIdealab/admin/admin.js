/**
 * SEC IDEA Lab - Admin Dashboard Logic
 * Powered by SortableJS & LocalStorage
 */

// AUTH GUARD
const SESSION_KEY = 'idealab_admin_session';
const AUTH_KEY = 'idealab_auth';

if (!localStorage.getItem(AUTH_KEY) && sessionStorage.getItem(SESSION_KEY) !== 'true') {
  window.location.href = 'index.html';
}

document.getElementById('logout-btn').onclick = () => {
  localStorage.removeItem(AUTH_KEY);
  sessionStorage.removeItem(SESSION_KEY);
  window.location.href = 'index.html';
};

// GLOBAL DATA
let siteData = loadData();
let activeTab = 'dashboard';
let editIndex = -1;

// TAB NAVIGATION
const navBtns = document.querySelectorAll('.nav-btn');
const tabPanes = document.querySelectorAll('.tab-pane');
const tabTitle = document.getElementById('tab-title');
const tabDesc = document.getElementById('tab-desc');

const TAB_META = {
  dashboard: { title: 'Dashboard Overview', desc: 'A quick summary of recent submissions and lab activity.' },
  ads: { title: 'Hero Advertisements', desc: 'Drag and drop to reorder event posters on the homepage.' },
  ticker: { title: 'News Ticker', desc: 'Manage the scrolling updates at the top of the site.' },
  projects: { title: 'Featured Projects', desc: 'Manage the innovations showcased in the gallery.' },
  facilities: { title: 'Lab Facilities', desc: 'Update the list of equipment and resources.' },
  team: { title: 'IdeaLab Members', desc: 'Manage the core team and faculty mentors.' },
  startups: { title: 'Startup Tie-ups', desc: 'Incubate and track student-led ventures.' },
  industrial: { title: 'Industrial Projects', desc: 'Manage consultancy and collaborative R&D projects.' },
  competitions: { title: 'Competitions & Awards', desc: 'Track wins at hackathons and national expos.' },
  gallery: { title: 'Institutional Gallery', desc: 'Showcase photos of lab facilities, events, and workshops.' },
  submissions: { title: 'User Submissions', desc: 'View event registrations, innovation ideas, and inquiries.' }
};

navBtns.forEach(btn => {
  btn.onclick = () => {
    const tab = btn.dataset.tab;
    activeTab = tab;
    
    navBtns.forEach(b => b.classList.toggle('active', b === btn));
    tabPanes.forEach(p => p.classList.toggle('active', p.id === `tab-${tab}`));
    
    tabTitle.textContent = TAB_META[tab].title;
    tabDesc.textContent = TAB_META[tab].desc;
    
    if (tab === 'submissions') {
      renderSubmissions('regs');
    } else if (tab === 'dashboard') {
      updateDashboardStats();
    } else {
      renderTab(tab);
    }
  };
});

function updateDashboardStats() {
  document.getElementById('stat-regs').textContent = siteData.eventRegistrations.length;
  document.getElementById('stat-ideas').textContent = siteData.ideaSubmissions.length;
  document.getElementById('stat-projs').textContent = siteData.projectsOngoing.length + siteData.projectsCompleted.length;
  document.getElementById('stat-team').textContent = siteData.members.length;
  
  const recentTable = document.getElementById('recent-subs-table');
  recentTable.innerHTML = '';
  const allSubs = [
    ...siteData.eventRegistrations.map(s => ({...s, _kind: 'Registration'})),
    ...siteData.ideaSubmissions.map(s => ({...s, _kind: 'Idea'})),
    ...siteData.inquiries.map(s => ({...s, _kind: 'Inquiry'}))
  ].sort((a,b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 5);
  
  if(allSubs.length === 0) {
    recentTable.innerHTML = `<tr><td style="text-align:center; padding: 2rem; opacity:.5;">No recent activity.</td></tr>`;
  } else {
    allSubs.forEach(s => {
      recentTable.innerHTML += `<tr>
        <td><span class="cell-tag">${s._kind}</span></td>
        <td class="cell-bold">${s.title || s.eventName || s.type}</td>
        <td>${s.name || s.email}</td>
        <td style="text-align:right;">${s.timestamp.split(',')[0]}</td>
      </tr>`;
    });
  }
}

let currentSubFilter = 'regs';
function filterSub(type) {
  currentSubFilter = type;
  document.querySelectorAll('.mini-btn').forEach(b => b.classList.toggle('active', b.textContent.toLowerCase().includes(type) && !b.textContent.includes('Refresh')));
  renderSubmissions(type);
}

function refreshSubmissions() {
  siteData = loadData(); // Fetch the latest data from the database
  renderSubmissions(currentSubFilter);
  updateDashboardStats(); // Keep dashboard numbers accurate
  
  // Quick spin animation for feedback
  const icon = document.querySelector('button[onclick="refreshSubmissions()"] .mi');
  if(icon) {
    icon.style.transition = 'transform 0.5s ease';
    icon.style.transform = `rotate(360deg)`;
    setTimeout(() => { icon.style.transition = 'none'; icon.style.transform = 'rotate(0deg)'; }, 500);
  }
}

function renderSubmissions(type) {
  const table = document.getElementById('submissions-table');
  table.innerHTML = '';
  
  let headers = [];
  let data = [];
  
  if (type === 'regs') {
    headers = ['Timestamp', 'Event', 'Name', 'Email', 'Roll No', 'Action'];
    data = siteData.eventRegistrations;
  } else if (type === 'ideas') {
    headers = ['Timestamp', 'Idea Title', 'Domain', 'Lead Name', 'Stage', 'Action'];
    data = siteData.ideaSubmissions;
  } else if (type === 'inqs') {
    headers = ['Timestamp', 'Type', 'Email / Message', 'Action'];
    data = siteData.inquiries;
  }
  
  // Header
  const trH = document.createElement('tr');
  headers.forEach(h => { const th = document.createElement('th'); th.textContent = h; trH.appendChild(th); });
  table.appendChild(trH);
  
  // Rows
  if (data.length === 0) {
    table.innerHTML += `<tr><td colspan="${headers.length}" style="text-align:center; padding: 3rem; opacity: .5;">No submissions found yet.</td></tr>`;
    return;
  }
  
  data.slice().reverse().forEach((row, i) => {
    const originalIndex = data.length - 1 - i;
    const tr = document.createElement('tr');
    if (type === 'regs') {
      tr.innerHTML = `<td>${row.timestamp}</td><td class="cell-bold">${row.eventName}</td><td>${row.name}</td><td>${row.email}</td><td><span class="cell-tag">${row.roll}</span></td>`;
    } else if (type === 'ideas') {
      tr.innerHTML = `<td>${row.timestamp}</td><td class="cell-bold">${row.title}</td><td>${row.domain}</td><td>${row.name}</td><td><span class="cell-tag">${row.stage}</span></td>`;
    } else if (type === 'inqs') {
      tr.innerHTML = `<td>${row.timestamp}</td><td class="cell-bold">${row.type}</td><td>${row.email || row.message}</td>`;
    }
    tr.innerHTML += `<td style="text-align:right;"><button class="mini-btn" onclick="viewSubmission('${type}', ${originalIndex})">View Details</button></td>`;
    table.appendChild(tr);
  });
}

function viewSubmission(type, index) {
  let dataObj = {};
  if (type === 'regs') dataObj = siteData.eventRegistrations[index];
  if (type === 'ideas') dataObj = siteData.ideaSubmissions[index];
  if (type === 'inqs') dataObj = siteData.inquiries[index];
  
  const container = document.getElementById('view-details');
  container.innerHTML = '';
  
  for (const [key, value] of Object.entries(dataObj)) {
    if (key === '_kind') continue;
    container.innerHTML += `
      <div style="border-bottom: 1px solid rgba(0,0,0,0.05); padding-bottom: .5rem;">
        <span style="display:block; font-size:.75rem; font-weight:800; color:var(--text2); text-transform:uppercase; margin-bottom:.2rem;">${key}</span>
        <span style="font-weight:600; color:var(--text); white-space:pre-wrap;">${value}</span>
      </div>
    `;
  }
  document.getElementById('view-modal').classList.add('active');
}

// RENDERING LOGIC
function renderTab(tab) {
  const list = document.getElementById(`${tab}-list`);
  list.innerHTML = '';
  
  const items = getItems(tab);
  
  items.forEach((item, index) => {
    const card = document.createElement('div');
    card.className = 'item-card';
    card.dataset.index = index;
    
    let content = `<span class="mi item-drag">drag_indicator</span>`;
    
    if (tab === 'ads') {
      content += `
        <img src="../${item.poster}" class="item-thumb" />
        <div class="item-info">
          <h3>${item.title}</h3>
          <p>${item.date} · ${item.days}</p>
        </div>
      `;
    } else if (tab === 'ticker') {
      content += `
        <div class="item-info">
          <p>${item.text}</p>
        </div>
      `;
    } else if (tab === 'projects') {
      content += `<div class="item-icon"><span class="mi">${item.emoji}</span></div><div class="item-info"><h3>${item.title}</h3><p>${item.desc}</p></div>`;
    } else if (tab === 'facilities') {
      content += `<div class="item-icon"><span class="mi">${item.icon}</span></div><div class="item-info"><h3>${item.title}</h3><p>${item.desc}</p></div>`;
    } else if (tab === 'team') {
      content += `<img src="../${item.img || 'member_placeholder.png'}" class="item-thumb" style="width:48px;height:48px;border-radius:12px;" /><div class="item-info"><h3>${item.name}</h3><p>${item.role} · ${item.dept}</p></div>`;
    } else if (tab === 'startups') {
      content += `<div class="item-icon"><span class="mi">${item.logo}</span></div><div class="item-info"><h3>${item.name}</h3><p>${item.domain}</p></div>`;
    } else if (tab === 'industrial') {
      content += `<div class="item-icon">🏢</div><div class="item-info"><h3>${item.title}</h3><p>${item.client} · ${item.status}</p></div>`;
    } else if (tab === 'competitions') {
      content += `<div class="item-icon">🏆</div><div class="item-info"><h3>${item.title}</h3><p>${item.rank} · ${item.year}</p></div>`;
    } else if (tab === 'gallery') {
      content += `<img src="../${item.img}" class="item-thumb" /><div class="item-info"><h3>${item.title}</h3><p>${item.cat}</p></div>`;
    }
    
    content += `<button class="item-edit" onclick="editItem('${tab}', ${index})"><span class="mi">edit</span></button>`;
    card.innerHTML = content;
    list.appendChild(card);
  });
  
  initSortable(tab);
}

function getItems(tab) {
  switch(tab) {
    case 'ads': return siteData.upcomingEvents;
    case 'ticker': return siteData.newsTicker;
    case 'projects': return siteData.projectsCompleted;
    case 'facilities': return siteData.facilities;
    case 'team': return siteData.members;
    case 'startups': return siteData.startups;
    case 'industrial': return siteData.industrialProjects;
    case 'competitions': return siteData.competitions;
    case 'gallery': return siteData.gallery;
    default: return [];
  }
}

// DRAG AND DROP
function initSortable(tab) {
  const el = document.getElementById(`${tab}-list`);
  new Sortable(el, {
    animation: 150,
    ghostClass: 'sortable-ghost',
    onEnd: (evt) => {
      const items = getItems(tab);
      const movedItem = items.splice(evt.oldIndex, 1)[0];
      items.splice(evt.newIndex, 0, movedItem);
      showToast('Order updated! Click Save to apply.');
    }
  });
}

// EDIT MODAL LOGIC
const modal = document.getElementById('edit-modal');
const formFields = document.getElementById('form-fields');
const deleteBtn = document.getElementById('delete-btn');

function editItem(tab, index) {
  activeTab = tab;
  editIndex = index;
  const item = getItems(tab)[index] || {};
  
  document.getElementById('modal-title').textContent = index === -1 ? 'Add New Item' : 'Edit Item';
  deleteBtn.style.display = index === -1 ? 'none' : 'block';
  
  renderFormFields(tab, item);
  modal.classList.add('active');
}

function renderFormFields(tab, item = {}) {
  formFields.innerHTML = '';
  let fields = [];
  
  if (tab === 'ads') {
    fields = [
      { id: 'title', label: 'Event Title', val: item.title || '' },
      { id: 'poster', label: 'Poster Filename', val: item.poster || '' },
      { id: 'date', label: 'Date Text', val: item.date || '' },
      { id: 'days', label: 'Duration', val: item.days || '' },
      { id: 'type', label: 'Tag (e.g. FDP)', val: item.type || '' }
    ];
  } else if (tab === 'ticker') {
    fields = [{ id: 'text', label: 'Update Text', val: item.text || '', type: 'textarea' }];
  } else if (tab === 'projects') {
    fields = [
      { id: 'title', label: 'Project Title', val: item.title || '' },
      { id: 'desc', label: 'Description', val: item.desc || '', type: 'textarea' },
      { id: 'tag', label: 'Category', val: item.tag || '' },
      { id: 'emoji', label: 'Icon (Emoji)', val: item.emoji || '' },
      { id: 'award', label: 'Recognition', val: item.award || '' }
    ];
  } else if (tab === 'facilities') {
    fields = [
      { id: 'title', label: 'Facility Name', val: item.title || '' },
      { id: 'desc', label: 'Details', val: item.desc || '', type: 'textarea' },
      { id: 'icon', label: 'Icon (Material Symbol)', val: item.icon || 'build' }
    ];
  } else if (tab === 'team') {
    fields = [
      { id: 'name', label: 'Full Name', val: item.name || '' },
      { id: 'role', label: 'Role', val: item.role || '' },
      { id: 'dept', label: 'Department', val: item.dept || '' },
      { id: 'img', label: 'Profile Picture Filename', val: item.img || '' }
    ];
  } else if (tab === 'startups') {
    fields = [
      { id: 'name', label: 'Startup Name', val: item.name || '' },
      { id: 'domain', label: 'Industry/Domain', val: item.domain || '' },
      { id: 'desc', label: 'Description', val: item.desc || '', type: 'textarea' },
      { id: 'logo', label: 'Icon (Material Symbol)', val: item.logo || 'rocket_launch' }
    ];
  } else if (tab === 'industrial') {
    fields = [
      { id: 'title', label: 'Project Title', val: item.title || '' },
      { id: 'client', label: 'Client/Industry', val: item.client || '' },
      { id: 'desc', label: 'Scope of Work', val: item.desc || '', type: 'textarea' },
      { id: 'status', label: 'Status (Ongoing/Completed)', val: item.status || 'Ongoing' }
    ];
  } else if (tab === 'competitions') {
    fields = [
      { id: 'title', label: 'Event Title', val: item.title || '' },
      { id: 'rank', label: 'Achievement/Rank', val: item.rank || '' },
      { id: 'desc', label: 'Short Description', val: item.desc || '', type: 'textarea' },
      { id: 'year', label: 'Year', val: item.year || '2024' }
    ];
  } else if (tab === 'gallery') {
    fields = [
      { id: 'title', label: 'Photo Title', val: item.title || '' },
      { id: 'img', label: 'Image Filename', val: item.img || '' },
      { id: 'cat', label: 'Category (e.g. Workshop)', val: item.cat || 'Event' }
    ];
  }
  
  fields.forEach(f => {
    const div = document.createElement('div');
    div.className = 'fg';
    div.innerHTML = `
      <label>${f.label}</label>
      ${f.type === 'textarea' 
        ? `<textarea id="field-${f.id}" required>${f.val}</textarea>`
        : `<input type="text" id="field-${f.id}" value="${f.val}" required/>`
      }
    `;
    formFields.appendChild(div);
  });
}

function addItem(tab) {
  editItem(tab, -1);
}

document.querySelector('.close-modal').onclick = () => modal.classList.remove('active');

document.getElementById('edit-form').onsubmit = (e) => {
  e.preventDefault();
  
  // Prompt verification before applying updates
  if (!confirm('Are you sure you want to apply these changes to the item?\n\n(Don\'t forget to click "Save Changes" in the top bar afterwards to publish them live!)')) {
    return;
  }
  
  const items = getItems(activeTab);
  const newItem = {};
  
  formFields.querySelectorAll('input, textarea').forEach(input => {
    const key = input.id.replace('field-', '');
    newItem[key] = input.value;
  });
  
  if (editIndex === -1) {
    items.push(newItem);
  } else {
    items[editIndex] = newItem;
  }
  
  modal.classList.remove('active');
  renderTab(activeTab);
  showToast('Item updated!');
};

deleteBtn.onclick = () => {
  if (confirm('Are you sure you want to delete this item?')) {
    const items = getItems(activeTab);
    items.splice(editIndex, 1);
    modal.classList.remove('active');
    renderTab(activeTab);
    showToast('Item deleted!');
  }
};

// SAVE TO LOCALSTORAGE & SERVER DATABASE (with live confirmation)
document.getElementById('save-btn').onclick = () => {
  if (confirm('Are you sure you want to publish all changes to the live website?\n\nThis will update the public-facing content immediately for all visitors.')) {
    saveData(siteData);
    showToast('All changes successfully published live!');
  }
};

// TOAST SYSTEM
function showToast(msg) {
  const toast = document.getElementById('toast');
  if (toast) {
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
  }
}

// REAL-TIME SYNCHRONIZATION (Listen to updates from the background/other forms)
document.addEventListener('idealab-data-updated', (e) => {
  console.log('[DOM] Admin panel data updated. Syncing dashboard states...');
  siteData = e.detail;
  updateDashboardStats();
  if (activeTab === 'submissions') {
    renderSubmissions(currentSubFilter);
  } else if (activeTab !== 'dashboard') {
    renderTab(activeTab);
  }
});

// INITIAL RENDER
updateDashboardStats();
