
// Simple SPA-like behaviors across the static pages
const state = {
  user: null,
  events: []
};

function loadState(){
  state.events = JSON.parse(localStorage.getItem('events')||'[]');
  state.user = JSON.parse(localStorage.getItem('user')||'null');
}
function saveState(){
  localStorage.setItem('events', JSON.stringify(state.events));
  localStorage.setItem('user', JSON.stringify(state.user));
}

function generateId(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)}

// Render events on index page
function renderEventsGrid(){
  const grid = document.getElementById('eventsGrid');
  if(!grid) return;
  grid.innerHTML = '';
  if(state.events.length===0){
    grid.innerHTML = '<div class="card">No events yet. Admins can log in and create events.</div>';
    return;
  }
  state.events.forEach(ev=>{
    const div = document.createElement('div');
    div.className='card';
    div.innerHTML = `<h4>${ev.title}</h4><small class="muted">${ev.date} • ${ev.location}</small><p>${ev.description.slice(0,140)}</p><div class="row"><a class="btn ghost" href="${ev.link||'#'}" target="_blank">Details</a><button class="btn" onclick="registerEvent('${ev.id}')">Register</button></div>`;
    grid.appendChild(div);
  });
}

// Events table for dashboard
function renderEventsTable(){
  const table = document.querySelector('#eventsTable tbody');
  if(!table) return;
  table.innerHTML='';
  state.events.forEach(ev=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${ev.title}</td><td>${ev.date}</td><td>${ev.location}</td><td>${ev.category}</td><td><button class="btn ghost" onclick="deleteEvent('${ev.id}')">Delete</button></td>`;
    table.appendChild(tr);
  });
  document.getElementById('totalEvents').innerText = state.events.length;
  document.getElementById('upcomingEvents').innerText = state.events.filter(e=> new Date(e.date) >= new Date()).length;
}

// basic auth: user registration & login
function doLogin(email,password){
  // for demo: admin credentials
  if(email==='admin@eventhub.local' && password==='adminpass'){
    state.user = {name:'Admin',email,role:'admin'};
    saveState();
    return true;
  }
  // generic user
  state.user = {name: email.split('@')[0], email, role:'user'};
  saveState();
  return true;
}

function logout(){
  state.user=null;
  saveState();
  window.location.href='index.html';
}

function openModal(){
  document.getElementById('modal').classList.remove('hidden');
}
function closeModal(){
  document.getElementById('modal').classList.add('hidden');
}

// create event
function openCreateModal(){
  document.getElementById('createModal').classList.remove('hidden');
}
function closeCreateModal(){
  document.getElementById('createModal').classList.add('hidden');
}
function saveEventFromForm(){
  const ev = {
    id: generateId(),
    title: document.getElementById('evTitle').value || 'Untitled Event',
    description: document.getElementById('evDesc').value || '',
    location: document.getElementById('evLoc').value || '',
    date: document.getElementById('evDate').value || '',
    start: document.getElementById('evStart').value || '',
    end: document.getElementById('evEnd').value || '',
    category: document.getElementById('evCat').value || 'General',
    link: document.getElementById('evLink').value || ''
  };
  state.events.push(ev);
  saveState();
  renderEventsTable();
  closeCreateModal();
  alert('Event created ✔');
}

// delete
function deleteEvent(id){
  if(!confirm('Delete this event?')) return;
  state.events = state.events.filter(e=>e.id!==id);
  saveState();
  renderEventsTable();
  renderEventsGrid();
}

// registration (very simple)
function registerEvent(id){
  if(!state.user){
    alert('Please log in to register.');
    return;
  }
  const ev = state.events.find(e=>e.id===id);
  if(!ev) return;
  ev.registrations = ev.registrations||[];
  if(ev.registrations.includes(state.user.email)) return alert('Already registered.');
  ev.registrations.push(state.user.email);
  saveState();
  alert('Registered ✔');
}

// bootstrapping UI events
document.addEventListener('DOMContentLoaded',()=>{
  loadState();
  // index page controls
  const browseBtn = document.getElementById('browseEvents');
  if(browseBtn) browseBtn.addEventListener('click',()=>{
    document.getElementById('eventsList').classList.remove('hidden');
    renderEventsGrid();
  });
  const loginBtn = document.getElementById('loginBtn');
  if(loginBtn) loginBtn.addEventListener('click', openModal);

  const close = document.getElementById('closeModal');
  if(close) close.addEventListener('click', closeModal);
  const doLoginBtn = document.getElementById('doLogin');
  if(doLoginBtn) doLoginBtn.addEventListener('click', ()=>{
    const email = document.getElementById('email').value;
    const pass = document.getElementById('password').value;
    if(!email||!pass) return alert('Provide credentials');
    doLogin(email,pass);
    closeModal();
    if(state.user.role==='admin') window.location.href='dashboard.html';
    else window.location.href='profile.html';
  });

  // dashboard page
  const createBtn = document.getElementById('createEventBtn');
  if(createBtn) createBtn.addEventListener('click', openCreateModal);
  const closeCreate = document.getElementById('closeCreate');
  if(closeCreate) closeCreate.addEventListener('click', closeCreateModal);
  const saveEv = document.getElementById('saveEvent');
  if(saveEv) saveEv.addEventListener('click', saveEventFromForm);
  const cancelCreate = document.getElementById('cancelCreate');
  if(cancelCreate) cancelCreate.addEventListener('click', closeCreateModal);

  // dashboard sign out
  const signOutBtn = document.getElementById('signOut');
  if(signOutBtn) signOutBtn.addEventListener('click', logout);
  const signoutBtn2 = document.getElementById('signoutBtn');
  if(signoutBtn2) signoutBtn2.addEventListener('click', logout);

  // profile page population
  const profileName = document.getElementById('profileName');
  if(profileName && state.user){
    profileName.innerText = state.user.name;
    document.getElementById('profileEmail').innerText = state.user.email;
    document.getElementById('registeredCount').innerText = state.events.filter(ev=> (ev.registrations||[]).includes(state.user.email)).length;
  }

  // populate tables/lists
  renderEventsGrid();
  renderEventsTable();
});
