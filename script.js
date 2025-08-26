/* =======================
   MALLA VIRTUAL – LÓGICA MEJORADA
   ======================= */

/* ---------- Utilidades UI ---------- */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => Array.from(ctx.querySelectorAll(sel));

function toast(msg, ms = 2200){
  const el = document.getElementById('toast');
  if(!el) return;
  el.textContent = msg;
  el.classList.add('show');
  setTimeout(()=> el.classList.remove('show'), ms);
}

function fmtPct(v){ return `${Math.round(v*100)}%`; }
function fmtHrs(h){ return `${h.toFixed(1)} h`; }

/* ---------- Datos demo (seeding) ---------- */
const DEMO_DATA = {
  meta: {
    totalCreditos: 240,
    escalaNotas: 12
  },
  agenda: [
    { id: crypto.randomUUID(), title: "Parcial EJ I", date: "2025-09-10", courseId: "ALG1" },
    { id: crypto.randomUUID(), title: "Entrega Proyecto Prog II", date: "2025-09-18", courseId: "PRG2" },
    { id: crypto.randomUUID(), title: "Examen EJ I", date: "2025-12-05", courseId: "FIS1" }
  ],
  semestres: [
    // ----- Ciclo Básico (1–4) -----
    {
      ciclo: "Basico", semestre: 1, cursos: [
        {
          id: "ALG1", nombre: "EJ I", creditos: 8, modalidad:"Presencial",
          horarios: [{dia:"Lun", hora:"10:00–12:00", horas:2}, {dia:"Mie", hora:"10:00–12:00", horas:2}],
          links: { eva:"#", zoom:"#", materiales:"#"},
          profesor: { nombre:"Gabrielgpr", email:"gg54252910@gmail.com" },
          parciales: [
            { nombre:"Parcial 1", fecha:"2025-09-10", nota:null },
            { nombre:"Parcial 2", fecha:"2025-10-22", nota:null }
          ],
          notaFinal: null,
          estado: "inscrita"
        },
        {
          id:"PRG1", nombre:"Programación I", creditos: 10, modalidad:"Zoom",
          horarios: [{dia:"Mar", hora:"18:00–20:00", horas:2}, {dia:"Jue", hora:"18:00–20:00", horas:2}],
          links: { eva:"#", zoom:"#", materiales:"#"},
          profesor: { nombre:"Ing. Martín Silva", email:"msilva@uni.edu" },
          parciales: [
            { nombre:"Parcial Único", fecha:"2025-10-05", nota:null }
          ],
          notaFinal: null,
          estado:"inscrita"
        },
        {
          id:"FIS1", nombre:"Física I", creditos: 8, modalidad:"Presencial",
          horarios: [{dia:"Mar", hora:"10:00–12:00", horas:2}, {dia:"Vie", hora:"10:00–12:00", horas:2}],
          links: { eva:"#", zoom:"#", materiales:"#"},
          profesor: { nombre:"Dr. Héctor Ramos", email:"hramos@uni.edu" },
          parciales: [
            { nombre:"Parcial 1", fecha:"2025-09-20", nota:null }
          ],
          notaFinal: null,
          estado:"pendiente"
        }
      ]
    },
    {
      ciclo: "Basico", semestre: 2, cursos: [
        {
          id:"CAL1", nombre:"Cálculo I", creditos: 10, modalidad:"Presencial",
          horarios: [{dia:"Lun", hora:"08:00–10:00", horas:2}, {dia:"Mie", hora:"08:00–10:00", horas:2}],
          links: { eva:"#", zoom:"#", materiales:"#"},
          profesor: { nombre:"MSc. Sofía Cabrera", email:"scabrera@uni.edu" },
          parciales: [{ nombre:"Parcial 1", fecha:"2026-04-08", nota:null }],
          notaFinal: null,
          estado:"pendiente"
        }
      ]
    },
    { ciclo:"Basico", semestre:3, cursos:[] },
    { ciclo:"Basico", semestre:4, cursos:[] },

    // ----- Ciclo de Profundización (5–8) -----
    {
      ciclo: "Profundizacion", semestre: 5, cursos: [
        {
          id:"PRG2", nombre:"Programación II", creditos: 12, modalidad:"Presencial",
          horarios: [{dia:"Lun", hora:"18:00–21:00", horas:3}],
          links: { eva:"#", zoom:"#", materiales:"#"},
          profesor: { nombre:"Ing. Valentina Núñez", email:"vnunez@uni.edu" },
          parciales: [{ nombre:"Proyecto Final", fecha:"2025-09-18", nota:null }],
          notaFinal: null, estado:"inscrita"
        }
      ]
    },
    { ciclo:"Profundizacion", semestre:6, cursos:[] },
    { ciclo:"Profundizacion", semestre:7, cursos:[] },
    { ciclo:"Profundizacion", semestre:8, cursos:[] },
  ]
};

/* ---------- Storage ---------- */
const KEY = "malla_virtual_data";
const SESSION = "malla_virtual_session";

function loadData(){
  const raw = localStorage.getItem(KEY);
  if(!raw){
    localStorage.setItem(KEY, JSON.stringify(DEMO_DATA));
    return structuredClone(DEMO_DATA);
  }
  try { return JSON.parse(raw); }
  catch{ localStorage.setItem(KEY, JSON.stringify(DEMO_DATA)); return structuredClone(DEMO_DATA); }
}

function saveData(data){
  localStorage.setItem(KEY, JSON.stringify(data));
}

/* ---------- Login ---------- */
function initLoginPage(){
  const form = document.getElementById('loginForm');
  if(!form) return;

  form.addEventListener('submit', (e)=>{
    e.preventDefault();
    const email = document.getElementById('email').value.trim();
    const pass  = document.getElementById('password').value;

    if(email === 'admin@gmail.com' && pass === 'admin'){
      localStorage.setItem(SESSION, JSON.stringify({ email, at: Date.now() }));
      toast('');
      setTimeout(()=> location.href = 'index.html', 600);
    }else{
      toast('Credenciales incorrectas');
    }
  });
}

/* ---------- Protección de ruta ---------- */
function requireSession(){
  const s = localStorage.getItem(SESSION);
  if(!s){
    location.replace('login.html');
    return false;
  }
  return true;
}

/* ---------- Sidebar / Menu ---------- */
function initSidebar(){
  const menuToggle = $('#menuToggle');
  const sidebar = $('#sidebar');
  const sidebarOverlay = $('#sidebarOverlay');
  const sidebarClose = $('#sidebarClose');
  const sidebarLogout = $('#sidebarLogout');

  if(!menuToggle || !sidebar) return;

  // Abrir sidebar
  menuToggle.addEventListener('click', () => {
    toggleSidebar(true);
  });

  // Cerrar sidebar
  sidebarClose?.addEventListener('click', () => {
    toggleSidebar(false);
  });

  // Cerrar con overlay
  sidebarOverlay?.addEventListener('click', () => {
    toggleSidebar(false);
  });

  // Logout desde sidebar
  sidebarLogout?.addEventListener('click', () => {
    logout();
  });

  // Navegación del sidebar
  $$('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const href = item.getAttribute('href');
      navigateToSection(href.substring(1)); // Remover el #
      
      // Marcar como activo
      $$('.nav-item').forEach(nav => nav.classList.remove('active'));
      item.classList.add('active');
      
      // Cerrar sidebar en móvil
      if(window.innerWidth <= 1024) {
        toggleSidebar(false);
      }
    });
  });

  // Cerrar sidebar con tecla Escape
  document.addEventListener('keydown', (e) => {
    if(e.key === 'Escape' && sidebar.classList.contains('open')) {
      toggleSidebar(false);
    }
  });
}

function toggleSidebar(open) {
  const sidebar = $('#sidebar');
  const overlay = $('#sidebarOverlay');
  const menuToggle = $('#menuToggle');

  if(open) {
    sidebar?.classList.add('open');
    overlay?.classList.add('active');
    menuToggle?.classList.add('active');
    document.body.style.overflow = 'hidden'; // Prevenir scroll del body
  } else {
    sidebar?.classList.remove('open');
    overlay?.classList.remove('active');
    menuToggle?.classList.remove('active');
    document.body.style.overflow = ''; // Restaurar scroll
  }
}

function navigateToSection(section) {
  // Aquí puedes implementar la navegación entre secciones
  console.log(`Navegando a: ${section}`);
  
  switch(section) {
    case 'dashboard':
      // Mostrar dashboard principal
      break;
    case 'materias':
      // Scroll a sección de materias o mostrar vista específica
      document.getElementById('semestersContainer')?.scrollIntoView({ 
        behavior: 'smooth' 
      });
      break;
    case 'agenda':
      // Scroll a agenda
      document.querySelector('.agenda-section')?.scrollIntoView({ 
        behavior: 'smooth' 
      });
      break;
    case 'notas':
      // Implementar vista de notas
      toast('Sección de notas en desarrollo');
      break;
    case 'estadisticas':
      // Implementar estadísticas avanzadas
      toast('Sección de estadísticas en desarrollo');
      break;
  }
}

function logout() {
  localStorage.removeItem(SESSION);
  toast('Cerrando sesión...');
  setTimeout(() => location.href = 'login.html', 400);
}

/* ---------- App Init ---------- */
let state = null;

function initApp(){
  if(!requireSession()) return;

  // Datos
  state = loadData();

  // Inicializar sidebar
  initSidebar();

  // UI base
  $('#logoutBtn')?.addEventListener('click', logout);

  // Filtros
  $('#searchInput')?.addEventListener('input', renderSemesters);
  $('#cycleFilter')?.addEventListener('change', renderSemesters);
  $('#statusFilter')?.addEventListener('change', renderSemesters);

  // Filtros - botón reset
  $('#resetFilters')?.addEventListener('click', () => {
    $('#searchInput').value = '';
    $('#cycleFilter').value = 'all';
    $('#statusFilter').value = 'all';
    renderSemesters();
    toast('Filtros limpiados');
  });

  // Controles de semestres
  $('#expandAll')?.addEventListener('click', () => {
    $$('.semester').forEach(semester => {
      semester.open = true;
    });
    toast('Todos los semestres expandidos');
  });

  $('#collapseAll')?.addEventListener('click', () => {
    $$('.semester').forEach(semester => {
      semester.open = false;
    });
    toast('Todos los semestres colapsados');
  });

  // Agenda
  $('#addEventBtn')?.addEventListener('click', openAddEvent);

  renderAll();
}

/* ---------- Render principal ---------- */
function renderAll(){
  renderHeaderStats();
  renderQuickStats();
  renderSemesters();
  renderAgenda();
  renderUpcomingEvents();
}

function computeTotals(){
  const totalCarrera = state.meta.totalCreditos;
  let aprobados = 0;
  let inscritos = 0;
  let pendientes = 0;
  let cargaHoras = 0;
  const notasFinales = [];

  for(const sem of state.semestres){
    for(const c of sem.cursos){
      if(c.estado === 'aprobada') aprobados += c.creditos;
      if(c.estado === 'inscrita') inscritos += c.creditos;
      if(c.estado === 'pendiente') pendientes += c.creditos;
      
      const h = (c.horarios || []).reduce((s, it)=> s + (it.horas || 0), 0);
      if(c.estado === 'inscrita') cargaHoras += h; // Solo contar horas de materias inscritas
      
      if(typeof c.notaFinal === 'number') notasFinales.push(c.notaFinal);
    }
  }

  const gpa = notasFinales.length ? (notasFinales.reduce((a,b)=>a+b,0) / notasFinales.length) : null;
  const progreso = totalCarrera ? aprobados / totalCarrera : 0;

  return {
    totalCarrera, aprobados, inscritos, pendientes,
    cargaHoras, gpa, progreso
  };
}

function renderHeaderStats(){
  const t = computeTotals();
  
  // Stats en topbar (desktop)
  $('#creditsStat').textContent = `${t.aprobados} / ${t.totalCarrera}`;
  $('#progressStat').textContent = fmtPct(t.progreso);
  $('#hoursStat').textContent = fmtHrs(t.cargaHoras);
  $('#gpaStat').textContent = (t.gpa == null) ? '—' : t.gpa.toFixed(2);
  
  // Stats en sidebar (móvil)
  $('#sidebarCredits').textContent = `${t.aprobados} / ${t.totalCarrera}`;
  $('#sidebarProgress').textContent = fmtPct(t.progreso);
  $('#sidebarHours').textContent = fmtHrs(t.cargaHoras);
  $('#sidebarGPA').textContent = (t.gpa == null) ? '—' : t.gpa.toFixed(2);
  
  // Badge de ciclo
  const cf = $('#cycleFilter')?.value || 'all';
  $('#cycleBadge').textContent = (cf === 'Basico') ? 'Ciclo Básico' : (cf === 'Profundizacion' ? 'Ciclo de Profundización' : 'Todos los ciclos');
}

function renderQuickStats(){
  const t = computeTotals();
  
  $('#quickProgress').textContent = fmtPct(t.progreso);
  $('#quickGPA').textContent = (t.gpa == null) ? '—' : t.gpa.toFixed(1);
  $('#quickHours').textContent = fmtHrs(t.cargaHoras);
  $('#quickCredits').textContent = t.aprobados.toString();
}

function renderSemesters(){
  const root = $('#semestersContainer');
  if(!root) return;
  
  root.innerHTML = '';

  const search = ($('#searchInput')?.value || '').toLowerCase();
  const cycle  = $('#cycleFilter')?.value || 'all';
  const status = $('#statusFilter')?.value || 'all';

  for(const sem of state.semestres){
    if(cycle !== 'all' && sem.ciclo !== cycle) continue;

    const details = document.createElement('details');
    details.className = 'semester';
    details.open = true;

    const summary = document.createElement('summary');
    const title = `Semestre ${sem.semestre} — ${sem.ciclo === 'Basico' ? 'Básico' : 'Profundización'}`;
    summary.innerHTML = `<span>${title}</span><span class="muted">${sem.cursos.length} materias</span>`;
    details.appendChild(summary);

    const content = document.createElement('div');
    content.className = 'semester-content';

    const grid = document.createElement('div');
    grid.className = 'course-grid';

    for(const c of sem.cursos){
      // Filtros
      if(search && !c.nombre.toLowerCase().includes(search)) continue;
      if(status !== 'all' && c.estado !== status) continue;

      const card = document.createElement('div');
      card.className = 'course';

      const header = document.createElement('div');
      header.className = 'course-header';

      const left = document.createElement('div');
      const statusDot = document.createElement('span');
      statusDot.className = `status-dot status-${c.estado}`;
      const title = document.createElement('h4');
      title.className = 'course-title';
      title.textContent = c.nombre;
      left.append(statusDot, title);

      const right = document.createElement('div');
      right.className = 'chips';
      right.innerHTML = `
        <span class="chip">Créditos: ${c.creditos}</span>
        <span class="chip">${c.modalidad}</span>
        <span class="chip">Sem ${sem.semestre}</span>
      `;

      header.append(left, right);

      const sub = document.createElement('div');
      sub.className = 'course-sub';
      const horas = (c.horarios||[]).map(h=>`${h.dia} ${h.hora}`).join(' · ');
      sub.textContent = `Horarios: ${horas || '—'}`;

      const meta = document.createElement('div');
      meta.className = 'course-meta';
      meta.innerHTML = `
        <a class="chip" href="${c.links?.eva||'#'}" target="_blank" rel="noopener">EVA</a>
        <a class="chip" href="${c.links?.zoom||'#'}" target="_blank" rel="noopener">Zoom</a>
        <a class="chip" href="${c.links?.materiales||'#'}" target="_blank" rel="noopener">Materiales</a>
        <a class="chip" href="mailto:${c.profesor?.email}">Mail prof: ${c.profesor?.email||'—'}</a>
      `;
	  
      const actions = document.createElement('div');
      actions.className = 'course-actions';
      const btnDetalle = document.createElement('button');
      btnDetalle.className = 'btn subtle';
      btnDetalle.textContent = 'Ver / Editar';
      btnDetalle.addEventListener('click', ()=> openCourseModal(sem, c));

      const btnAprobar = document.createElement('button');
      btnAprobar.className = 'btn primary';
      btnAprobar.textContent = (c.estado === 'aprobada') ? 'Marcar no aprobada' : 'Marcar aprobada';
      btnAprobar.addEventListener('click', ()=>{
        c.estado = (c.estado === 'aprobada') ? 'inscrita' : 'aprobada';
        if(c.estado !== 'aprobada') c.notaFinal = null;
        saveData(state);
        renderAll();
        toast(c.estado === 'aprobada' ? 'Materia marcada como aprobada' : 'Materia marcada como no aprobada');
      });

      actions.append(btnDetalle, btnAprobar);

      card.append(header, sub, meta, actions);
      grid.appendChild(card);
    }

    if(!grid.children.length){
      const empty = document.createElement('p');
      empty.className = 'muted';
      empty.textContent = 'No hay materias que coincidan con el filtro.';
      content.appendChild(empty);
    }else{
      content.appendChild(grid);
    }

    details.appendChild(content);
    root.appendChild(details);
  }

  renderHeaderStats(); // refresca stats tras filtros también
}


function normalizeUrl(url){
  if(!url) return "#";
  if(url.startsWith("http://") || url.startsWith("https://")){
    return url;
  }
  return "https://" + url; // agrega https:// por defecto
}

function renderUpcomingEvents(){
  const upcomingList = $('#upcomingList');
  if(!upcomingList) return;
  
  upcomingList.innerHTML = '';
  
  // Obtener eventos próximos (siguientes 30 días)
  const today = new Date();
  const thirtyDaysFromNow = new Date(today.getTime() + (30 * 24 * 60 * 60 * 1000));
  
  const upcomingEvents = state.agenda.filter(event => {
    if(!event.date) return false;
    const eventDate = new Date(event.date);
    return eventDate >= today && eventDate <= thirtyDaysFromNow;
  }).sort((a, b) => new Date(a.date) - new Date(b.date));
  
  if(upcomingEvents.length === 0){
    upcomingList.innerHTML = '<p class="muted">No hay eventos próximos en los siguientes 30 días.</p>';
    return;
  }
  
  upcomingEvents.slice(0, 5).forEach(event => { // Mostrar solo los primeros 5
    const eventEl = document.createElement('div');
    eventEl.className = 'upcoming-event-item';
    eventEl.style.cssText = `
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem;
      background: rgba(255,168,217,0.1);
      border-radius: 12px;
      margin-bottom: 0.5rem;
    `;
    
    const course = findCourseById(event.courseId);
    const daysUntil = Math.ceil((new Date(event.date) - today) / (1000 * 60 * 60 * 24));
    
    eventEl.innerHTML = `
      <div>
        <strong>${event.title}</strong>
        ${course ? `<br><small class="muted">${course.nombre}</small>` : ''}
      </div>
      <div style="text-align: right;">
        <div style="font-size: 0.8rem; color: var(--muted);">${event.date}</div>
        <div style="font-size: 0.75rem; color: var(--primary-700);">
          ${daysUntil === 0 ? 'Hoy' : daysUntil === 1 ? 'Mañana' : `${daysUntil} días`}
        </div>
      </div>
    `;
    
    upcomingList.appendChild(eventEl);
  });
}

/* ---------- Modal de curso ---------- */
let modalCourse = null;
let modalSemester = null;

function openCourseModal(sem, course){
  modalCourse = course;
  modalSemester = sem;
  $('#modalTitle').textContent = `${course.nombre} — Detalle`;
  const body = $('#modalBody');
  body.innerHTML = '';

  const wrap = document.createElement('div');
  wrap.className = 'vstack gap';

  // Info principal
  const info = document.createElement('div');
  info.className = 'grid grid-2 gap';
  info.innerHTML = `
    <label class="label">Modalidad
      <select id="mc_modalidad" class="input">
        <option ${course.modalidad==='Presencial'?'selected':''}>Presencial</option>
        <option ${course.modalidad==='Zoom'?'selected':''}>Zoom</option>
        <option ${course.modalidad==='Híbrida'?'selected':''}>Híbrida</option>
      </select>
    </label>
    <label class="label">Créditos
      <input id="mc_creditos" class="input" type="number" min="0" value="${course.creditos}">
    </label>
    <label class="label">Profesor/a
      <input id="mc_prof" class="input" value="${course.profesor?.nombre||''}">
    </label>
    <label class="label">Mail del profe
      <input id="mc_mail" class="input" type="email" value="${course.profesor?.email||''}">
    </label>
    <label class="label">Link EVA
      <input id="mc_eva" class="input" value="${course.links?.eva||''}">
    </label>
    <label class="label">Link Zoom
      <input id="mc_zoom" class="input" value="${course.links?.zoom||''}">
    </label>
    <label class="label">Materiales (Drive)
      <input id="mc_mat" class="input" value="${course.links?.materiales||''}">
    </label>
    <label class="label">Estado
      <select id="mc_estado" class="input">
        <option value="inscrita" ${course.estado==='inscrita'?'selected':''}>Inscrita</option>
        <option value="aprobada" ${course.estado==='aprobada'?'selected':''}>Aprobada</option>
        <option value="pendiente" ${course.estado==='pendiente'?'selected':''}>Pendiente</option>
      </select>
    </label>
  `;
  wrap.appendChild(info);

  // Horarios
  const horarios = document.createElement('div');
  horarios.innerHTML = `<h4 class="title-sm">Horarios</h4>`;
  const listH = document.createElement('div');
  listH.className = 'vstack gap';
  (course.horarios||[]).forEach((h, idx)=>{
    const row = document.createElement('div');
    row.className = 'grid grid-3 gap';
    row.innerHTML = `
      <input class="input mc_dia" placeholder="Día" value="${h.dia}">
      <input class="input mc_hora" placeholder="10:00–12:00" value="${h.hora}">
      <input class="input mc_horas" type="number" min="0" step="0.5" value="${h.horas||0}">
    `;
    row.dataset.index = idx;
    listH.appendChild(row);
  });
  const btnAddH = document.createElement('button');
  btnAddH.className = 'btn subtle small';
  btnAddH.textContent = 'Añadir horario';
  btnAddH.addEventListener('click', ()=>{
    const row = document.createElement('div');
    row.className = 'grid grid-3 gap';
    row.innerHTML = `
      <input class="input mc_dia" placeholder="Día">
      <input class="input mc_hora" placeholder="10:00–12:00">
      <input class="input mc_horas" type="number" min="0" step="0.5" value="0">
    `;
    listH.appendChild(row);
  });
  horarios.append(listH, btnAddH);
  wrap.appendChild(horarios);

  // Parciales y notas
  const parc = document.createElement('div');
  parc.innerHTML = `<h4 class="title-sm">Parciales y notas</h4>`;
  const listP = document.createElement('div');
  listP.className = 'vstack gap';
  (course.parciales||[]).forEach((p, idx)=>{
    const row = document.createElement('div');
    row.className = 'grid grid-3 gap';
    row.innerHTML = `
      <input class="input mp_nombre" placeholder="Parcial" value="${p.nombre}">
      <input class="input mp_fecha" type="date" value="${p.fecha||''}">
      <input class="input mp_nota" type="number" min="0" step="0.1" max="${state.meta.escalaNotas}" placeholder="0–${state.meta.escalaNotas}" value="${p.nota ?? ''}">
    `;
    row.dataset.index = idx;
    listP.appendChild(row);
  });
  const btnAddP = document.createElement('button');
  btnAddP.className = 'btn subtle small';
  btnAddP.textContent = 'Añadir parcial';
  btnAddP.addEventListener('click', ()=>{
    const row = document.createElement('div');
    row.className = 'grid grid-3 gap';
    row.innerHTML = `
      <input class="input mp_nombre" placeholder="Parcial">
      <input class="input mp_fecha" type="date">
      <input class="input mp_nota" type="number" min="0" step="0.1" max="${state.meta.escalaNotas}" placeholder="0–${state.meta.escalaNotas}">
    `;
    listP.appendChild(row);
  });
  parc.append(listP, btnAddP);
  wrap.appendChild(parc);

  // Nota final
  const final = document.createElement('div');
  final.className = 'grid grid-2 gap';
  final.innerHTML = `
    <label class="label">Nota final (0–${state.meta.escalaNotas})
      <input id="mc_final" class="input" type="number" min="0" step="0.1" max="${state.meta.escalaNotas}" value="${course.notaFinal ?? ''}">
    </label>
    <div class="label">Acciones
      <button id="mc_aprobar" class="btn primary">Marcar aprobada</button>
    </div>
  `;
  wrap.appendChild(final);

  body.appendChild(wrap);

  // Acciones modal
  $('#mc_aprobar').addEventListener('click', ()=>{
    course.estado = 'aprobada';
    const nf = parseFloat($('#mc_final').value);
    if(!isNaN(nf)) course.notaFinal = nf;
    saveData(state); renderAll(); toast('Materia aprobada'); closeModal();
  });

  openModal();
}

function openModal(){
  const modal = $('#modal');
  modal?.classList.remove('hidden');
  modal.setAttribute('aria-hidden','false');
  
  document.body.classList.add('modal-open');
  
  $('#modalClose')?.addEventListener('click', closeModal);
  $('#modalCancel')?.addEventListener('click', closeModal);
  $('#modalSave')?.addEventListener('click', saveCourseModal);
  
  modal?.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });
  
  document.addEventListener('keydown', handleEscapeKey);
}

function closeModal(){
  const modal = $('#modal');
  modal?.classList.add('hidden');
  modal.setAttribute('aria-hidden','true');
  
  document.body.classList.remove('modal-open');
  
  document.removeEventListener('keydown', handleEscapeKey);
  
  modalCourse = null; 
  modalSemester = null;
}

function handleEscapeKey(e) {
  if (e.key === 'Escape') {
    closeModal();
  }
}

function saveCourseModal(){
  if(!modalCourse) return;
  
  modalCourse.modalidad = $('#mc_modalidad').value;
  modalCourse.creditos = Math.max(0, parseInt($('#mc_creditos').value || '0', 10));
  modalCourse.profesor = {
    nombre: $('#mc_prof').value.trim(),
    email: $('#mc_mail').value.trim()
  };
  modalCourse.links = {
    eva: $('#mc_eva').value.trim(),
    zoom: $('#mc_zoom').value.trim(),
    materiales: $('#mc_mat').value.trim()
  };
  modalCourse.estado = $('#mc_estado').value;

  // Horarios
  const newHor = [];
  const dias = $('.mc_dia');
  const horas = $('.mc_hora');
  const hs = $('.mc_horas');
  for(let i=0;i<dias.length;i++){
    const d = dias[i].value.trim();
    const h = horas[i].value.trim();
    const t = parseFloat(hs[i].value || '0');
    if(d || h || t){ newHor.push({dia:d||'—', hora:h||'—', horas: isNaN(t)?0:t}); }
  }
  modalCourse.horarios = newHor;

  // Parciales
  const pn = $('.mp_nombre');
  const pf = $('.mp_fecha');
  const pnt= $('.mp_nota');
  const newParc = [];
  for(let i=0;i<pn.length;i++){
    const name = pn[i].value.trim();
    const date = pf[i].value || null;
    const nota = pnt[i].value === '' ? null : parseFloat(pnt[i].value);
    if(name || date || pnt[i].value !== ''){
      newParc.push({ nombre:name||'Parcial', fecha:date, nota: isNaN(nota)? null : nota });
    }
  }
  modalCourse.parciales = newParc;

  // Nota final
  const nf = $('#mc_final').value;
  modalCourse.notaFinal = nf === '' ? null : Math.max(0, parseFloat(nf));

  saveData(state);
  renderAll();
  toast('Cambios guardados');
  closeModal();
}

/* ---------- Agenda ---------- */
function renderAgenda(){
  const ul = $('#agendaList');
  if(!ul) return;
  
  ul.innerHTML = '';
  const items = [...state.agenda].sort((a,b)=> (a.date || '').localeCompare(b.date || ''));
  
  if(!items.length){
    const li = document.createElement('li');
    li.textContent = 'Sin eventos';
    li.style.cssText = `
      padding: 1rem;
      text-align: center;
      color: var(--muted);
      background: rgba(255,255,255,0.5);
      border-radius: 12px;
    `;
    ul.appendChild(li);
    return;
  }
  
  for(const ev of items){
    const li = document.createElement('li');
    li.style.cssText = `
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      background: rgba(255,255,255,0.9);
      border-radius: 16px;
      margin-bottom: 0.75rem;
      box-shadow: 0 2px 10px rgba(255,168,217,0.1);
      transition: transform 0.2s ease;
    `;
    
    li.addEventListener('mouseenter', () => {
      li.style.transform = 'translateY(-2px)';
    });
    
    li.addEventListener('mouseleave', () => {
      li.style.transform = 'translateY(0)';
    });
    
    const left = document.createElement('div');
    const right = document.createElement('div');
    right.style.cssText = 'display: flex; gap: 0.5rem; align-items: center;';

    const course = findCourseById(ev.courseId);
    left.innerHTML = `
      <strong>${ev.title}</strong> 
      ${course ? `<span class="muted">· ${course.nombre}</span>` : ''}
      <div class="when">${ev.date || '—'}</div>
    `;

    const edit = document.createElement('button');
    edit.className = 'btn subtle small';
    edit.textContent = 'Editar';
    edit.addEventListener('click', ()=> openEventEditor(ev));

    const del = document.createElement('button');
    del.className = 'btn small';
    del.style.cssText = 'background: var(--danger); color: white;';
    del.textContent = 'Eliminar';
    del.addEventListener('click', ()=>{
      if(confirm('¿Estás seguro de que quieres eliminar este evento?')) {
        state.agenda = state.agenda.filter(x=> x.id !== ev.id);
        saveData(state); 
        renderAll(); 
        toast('Evento eliminado');
      }
    });

    right.append(edit, del);
    li.append(left, right);
    ul.appendChild(li);
  }
}

function openAddEvent(){
  const ev = { id: crypto.randomUUID(), title:'', date:'', courseId:'' };
  openEventEditor(ev, true);
}

function openEventEditor(ev, isNew=false){
  $('#modalTitle').textContent = isNew ? 'Añadir evento' : 'Editar evento';
  const body = $('#modalBody');
  body.innerHTML = '';

  const courses = allCourses();
  const form = document.createElement('div');
  form.className = 'grid grid-2 gap';
  form.innerHTML = `
    <label class="label">Título
      <input id="ev_title" class="input" value="${ev.title||''}" placeholder="Parcial / Examen / Entrega">
    </label>
    <label class="label">Fecha
      <input id="ev_date" type="date" class="input" value="${ev.date||''}">
    </label>
    <label class="label">Materia
      <select id="ev_course" class="input">
        <option value="">(Sin materia)</option>
        ${courses.map(c=> `<option value="${c.id}" ${c.id===ev.courseId?'selected':''}>${c.nombre}</option>`).join('')}
      </select>
    </label>
  `;
  body.appendChild(form);

  const saveBtn = $('#modalSave');
  const cancelBtn = $('#modalCancel');
  const closeBtn = $('#modalClose');
  
  const newSaveBtn = saveBtn.cloneNode(true);
  const newCancelBtn = cancelBtn.cloneNode(true);
  const newCloseBtn = closeBtn.cloneNode(true);
  
  saveBtn.parentNode.replaceChild(newSaveBtn, saveBtn);
  cancelBtn.parentNode.replaceChild(newCancelBtn, cancelBtn);
  closeBtn.parentNode.replaceChild(newCloseBtn, closeBtn);

  newSaveBtn.addEventListener('click', ()=>{
    ev.title = $('#ev_title').value.trim();
    ev.date  = $('#ev_date').value;
    ev.courseId = $('#ev_course').value || '';

    if(!ev.title) {
      toast('El título es obligatorio');
      return;
    }

    if(isNew){
      state.agenda.push(ev);
    }else{
      const idx = state.agenda.findIndex(x=> x.id === ev.id);
      if(idx>=0) state.agenda[idx] = ev;
    }
    saveData(state); 
    renderAll(); 
    toast(isNew?'Evento añadido':'Evento actualizado'); 
    closeModal();
  });
  
  newCancelBtn.addEventListener('click', closeModal);
  newCloseBtn.addEventListener('click', closeModal);
  
  openModal();
}

/* ---------- Helpers data ---------- */
function allCourses(){
  return state.semestres.flatMap(s => s.cursos.map(c=> ({...c, _sem:s})));
}

function findCourseById(id){
  for(const s of state.semestres){
    const c = s.cursos.find(x=> x.id === id);
    if(c) return c;
  }
  return null;
}

/* ---------- Responsive handlers ---------- */
function handleResize() {
  // Cerrar sidebar en desktop si está abierto
  if(window.innerWidth > 1024) {
    const sidebar = $('#sidebar');
    if(sidebar?.classList.contains('open')) {
      toggleSidebar(false);
    }
  }
}

window.addEventListener('resize', handleResize);

/* ---------- Bienvenida ---------- */
(function(){
  try{
    const s = JSON.parse(localStorage.getItem(SESSION)||'{}');
    if(s && s.at && location.pathname.endsWith('index.html')){
      const flagKey = 'malla_welcomed';
      if(!sessionStorage.getItem(flagKey)){
        setTimeout(()=> toast('¡Bienvenido a tu Malla Virtual!'), 250);
        sessionStorage.setItem(flagKey, '1');
      }
    }
  }catch{}
})();