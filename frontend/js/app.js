// ═══════════════════════════════════════════
//   SISTEMA DE DEMERITOS — CETI
//   Main Application JS
// ═══════════════════════════════════════════

const API = '';
let currentUser = null;
let currentPage = null;

// ─── INIT ─────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  try {
    const res = await fetch(`${API}/api/auth/me`, { credentials: 'include' });
    if (res.ok) {
      currentUser = await res.json();
      showApp();
    } else {
      showLogin();
    }
  } catch {
    showLogin();
  }
});

// ─── AUTH ─────────────────────────────────
document.getElementById('login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;
  const errEl = document.getElementById('login-error');
  const btn = document.getElementById('login-btn');

  if (!username.endsWith('@clases.edu.sv')) {
    errEl.textContent = 'Solo se permiten correos @clases.edu.sv';
    errEl.classList.remove('hidden');
    return;
  }

  btn.disabled = true;
  btn.innerHTML = '<span>Verificando...</span>';
  errEl.classList.add('hidden');

  try {
    const res = await fetch(`${API}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ username, password })
    });
    const data = await res.json();
    if (res.ok) {
      currentUser = data.user;
      showApp();
    } else {
      errEl.textContent = data.error || 'Credenciales incorrectas';
      errEl.classList.remove('hidden');
    }
  } catch {
    errEl.textContent = 'Error de conexión. Intenta de nuevo.';
    errEl.classList.remove('hidden');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<span>Ingresar al Sistema</span><svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clip-rule="evenodd"/></svg>';
  }
});

async function logout() {
  await fetch(`${API}/api/auth/logout`, { method: 'POST', credentials: 'include' });
  currentUser = null;
  showLogin();
}

function togglePass() {
  const input = document.getElementById('login-password');
  input.type = input.type === 'password' ? 'text' : 'password';
}

// ─── SCREEN MANAGEMENT ────────────────────
function showLogin() {
  document.getElementById('login-screen').classList.add('active');
  document.getElementById('app-screen').classList.remove('active');
  document.getElementById('app-screen').style.display = 'none';
  document.getElementById('login-screen').style.display = 'flex';
}

function showApp() {
  document.getElementById('login-screen').classList.remove('active');
  document.getElementById('login-screen').style.display = 'none';
  document.getElementById('app-screen').classList.add('active');
  document.getElementById('app-screen').style.display = 'flex';

  setupSidebar();
  navigate('dashboard');
}

// ─── SIDEBAR ──────────────────────────────
function setupSidebar() {
  const name = currentUser.nombre;
  document.getElementById('sidebar-name').textContent = name;
  document.getElementById('sidebar-role').textContent = roleLabel(currentUser.rol);
  document.getElementById('sidebar-avatar').textContent = name.charAt(0).toUpperCase();
  document.getElementById('topbar-user').textContent = name;

  const navItems = getNavItems();
  const nav = document.getElementById('sidebar-nav');
  nav.innerHTML = navItems.map(item => `
    <button class="nav-item" data-page="${item.page}" onclick="navigate('${item.page}')">
      ${item.icon}
      ${item.label}
    </button>
  `).join('');
}

function roleLabel(rol) {
  return { admin: 'Administrador', director: 'Director', maestro: 'Maestro', alumno: 'Alumno' }[rol] || rol;
}

function getNavItems() {
  const rol = currentUser.rol;
  const all = [
    {
      page: 'dashboard', label: 'Dashboard', roles: ['admin','director','maestro','alumno'],
      icon: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z"/></svg>`
    },
    {
      page: 'demeritos', label: 'Demeritos', roles: ['admin','director','maestro','alumno'],
      icon: `<svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>`
    },
    {
      page: 'alumnos', label: 'Alumnos', roles: ['admin','director'],
      icon: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v1h8v-1zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-1a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v1h-3zM4.75 14.094A5.973 5.973 0 004 17v1H1v-1a3 3 0 013.75-2.906z"/></svg>`
    },
    {
      page: 'maestros', label: 'Maestros', roles: ['admin'],
      icon: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z"/></svg>`
    },
    {
      page: 'directores', label: 'Directores', roles: ['admin'],
      icon: `<svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-6-3a2 2 0 11-4 0 2 2 0 014 0zm-2 4a5 5 0 00-4.546 2.916A5.986 5.986 0 0010 16a5.986 5.986 0 004.546-2.084A5 5 0 0010 11z" clip-rule="evenodd"/></svg>`
    },
    {
      page: 'secciones', label: 'Secciones', roles: ['admin'],
      icon: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z"/></svg>`
    },
    {
      page: 'usuarios', label: 'Usuarios', roles: ['admin'],
      icon: `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"/></svg>`
    },
  ];
  return all.filter(i => i.roles.includes(rol));
}

function toggleSidebar() {
  const sidebar = document.getElementById('sidebar');
  sidebar.classList.toggle('open');
  let overlay = document.getElementById('sidebar-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'sidebar-overlay';
    overlay.className = 'sidebar-overlay';
    overlay.onclick = toggleSidebar;
    document.body.appendChild(overlay);
  }
  overlay.classList.toggle('show', sidebar.classList.contains('open'));
}

// ─── NAVIGATION ───────────────────────────
function navigate(page) {
  currentPage = page;
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });

  const titles = {
    dashboard: 'Dashboard', demeritos: 'Gestión de Demeritos',
    alumnos: 'Gestión de Alumnos', maestros: 'Gestión de Maestros',
    directores: 'Gestión de Directores', secciones: 'Gestión de Secciones',
    usuarios: 'Gestión de Usuarios'
  };
  document.getElementById('page-title').textContent = titles[page] || page;

  if (window.innerWidth < 1024) {
    document.getElementById('sidebar').classList.remove('open');
    const overlay = document.getElementById('sidebar-overlay');
    if (overlay) overlay.classList.remove('show');
  }

  const pages = {
    dashboard: renderDashboard,
    demeritos: renderDemeritos,
    alumnos: renderAlumnos,
    maestros: renderMaestros,
    directores: renderDirectores,
    secciones: renderSecciones,
    usuarios: renderUsuarios
  };

  if (pages[page]) pages[page]();
}

// ─── DASHBOARD ────────────────────────────
async function renderDashboard() {
  const mc = document.getElementById('main-content');
  mc.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;

  const [stats, demeritos] = await Promise.all([
    apiFetch('/api/stats'),
    apiFetch('/api/demeritos')
  ]);

  const rol = currentUser.rol;
  const hora = new Date().getHours();
  const saludo = hora < 12 ? 'Buenos días' : hora < 18 ? 'Buenas tardes' : 'Buenas noches';

  let statsCards = '';
  if (rol === 'admin') {
    statsCards = `
      ${statCard('Demeritos Total', stats.total_demeritos, 'red', svgAlert())}
      ${statCard('Alumnos', stats.total_alumnos, 'blue', svgAlumnos())}
      ${statCard('Maestros', stats.total_maestros, 'green', svgMaestros())}
      ${statCard('Secciones', stats.total_secciones, 'amber', svgSecciones())}
      ${statCard('Este mes', stats.demeritos_este_mes, 'purple', svgCalendar())}
      ${statCard('Usuarios', stats.total_users, 'blue', svgUsers())}
    `;
  } else if (rol === 'director') {
    statsCards = `
      ${statCard('Demeritos Total', stats.total_demeritos, 'red', svgAlert())}
      ${statCard('Alumnos', stats.total_alumnos, 'blue', svgAlumnos())}
      ${statCard('Maestros', stats.total_maestros, 'green', svgMaestros())}
      ${statCard('Este mes', stats.demeritos_este_mes, 'purple', svgCalendar())}
    `;
  } else if (rol === 'maestro') {
    statsCards = `
      ${statCard('Mis Demeritos Registrados', demeritos.length, 'red', svgAlert())}
      ${statCard('Este mes', stats.demeritos_este_mes, 'purple', svgCalendar())}
    `;
  } else {
    statsCards = `
      ${statCard('Mis Demeritos', demeritos.length, 'red', svgAlert())}
      ${statCard('Puntos Acumulados', demeritos.reduce((s,d)=>s+d.puntos,0), 'amber', svgAlert())}
    `;
  }

  const recentDem = demeritos.slice(-5).reverse();

  mc.innerHTML = `
    <div class="welcome-banner">
      <div class="welcome-text">
        <h2>${saludo}, ${currentUser.nombre.split(' ')[0]} 👋</h2>
        <p>${roleLabel(rol)} — Sistema de Gestión de Demeritos CETI</p>
      </div>
      ${rol === 'maestro' ? `<button class="btn btn-success" onclick="navigate('demeritos')">
        <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd"/></svg>
        Registrar Demérito
      </button>` : ''}
    </div>

    <div class="stats-grid">${statsCards}</div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">${svgAlert()} Demeritos Recientes</span>
        <button class="btn btn-outline btn-sm" onclick="navigate('demeritos')">Ver todos</button>
      </div>
      <div class="table-wrap">
        ${recentDem.length === 0 ? emptyState('No hay demeritos registrados') : `
        <table>
          <thead>
            <tr>
              <th>Alumno</th>
              <th>Motivo</th>
              <th>Puntos</th>
              <th>Maestro</th>
              <th>Fecha</th>
            </tr>
          </thead>
          <tbody>
            ${recentDem.map(d => `
              <tr>
                <td><strong>${d.alumno_nombre}</strong></td>
                <td>${d.motivo}</td>
                <td><span class="points-pill">${d.puntos}</span></td>
                <td>${d.maestro_nombre}</td>
                <td>${formatDate(d.fecha)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>`}
      </div>
    </div>
  `;
}

// ─── DEMERITOS ────────────────────────────
async function renderDemeritos() {
  const mc = document.getElementById('main-content');
  mc.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;

  const [demeritos, alumnos, maestros] = await Promise.all([
    apiFetch('/api/demeritos'),
    apiFetch('/api/alumnos'),
    apiFetch('/api/maestros')
  ]);

  const canCreate = ['admin','maestro','director'].includes(currentUser.rol);
  const canDelete = currentUser.rol === 'admin';

  mc.innerHTML = `
    <div class="card">
      <div class="card-header">
        <span class="card-title">${svgAlert()} Demeritos</span>
        <div class="card-actions">
          <div class="search-box">
            <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd"/></svg>
            <input type="text" id="search-demeritos" placeholder="Buscar..." oninput="filterTable('demeritos-table', this.value)">
          </div>
          <button class="pdf-export-btn" onclick="exportDemeritosPDF()">
            <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm5 6a1 1 0 10-2 0v3.586l-1.293-1.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V8z" clip-rule="evenodd"/></svg>
            Exportar PDF
          </button>
          ${canCreate ? `<button class="btn btn-primary" onclick="openDemeritoModal(null, ${JSON.stringify(alumnos).replace(/"/g,'&quot;')}, ${JSON.stringify(maestros).replace(/"/g,'&quot;')})">
            <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd"/></svg>
            Nuevo Demérito
          </button>` : ''}
        </div>
      </div>
      <div class="table-wrap">
        ${demeritos.length === 0 ? emptyState('No hay demeritos registrados') : `
        <table id="demeritos-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Alumno</th>
              <th>Motivo</th>
              <th>Descripción</th>
              <th>Puntos</th>
              <th>Maestro</th>
              <th>Fecha</th>
              ${canCreate ? '<th>Acciones</th>' : ''}
            </tr>
          </thead>
          <tbody>
            ${demeritos.map(d => `
              <tr>
                <td><span class="badge badge-gray">#${d.id}</span></td>
                <td><strong>${d.alumno_nombre}</strong></td>
                <td>${d.motivo}</td>
                <td>${d.descripcion || '—'}</td>
                <td><span class="points-pill">${d.puntos}</span></td>
                <td>${d.maestro_nombre}</td>
                <td>${formatDate(d.fecha)}</td>
                ${canCreate ? `<td class="td-actions">
                  ${['admin','director'].includes(currentUser.rol) ? `<button class="btn btn-secondary btn-sm" onclick='openDemeritoModal(${JSON.stringify(d)}, ${JSON.stringify(alumnos)}, ${JSON.stringify(maestros)})'>
                    <svg viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg>
                  </button>` : ''}
                  ${canDelete ? `<button class="btn btn-danger btn-sm" onclick="deleteItem('demeritos', ${d.id}, renderDemeritos)">
                    <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
                  </button>` : ''}
                </td>` : ''}
              </tr>
            `).join('')}
          </tbody>
        </table>`}
      </div>
    </div>
  `;

  // Store for PDF
  window._demeritosPDF = demeritos;
}

function openDemeritoModal(demerito, alumnos, maestros) {
  const isEdit = !!demerito;
  const rol = currentUser.rol;

  const motivosComunes = [
    'Falta de respeto', 'Tarea incompleta', 'Uso de celular en clase',
    'Llegada tardía', 'Comportamiento disruptivo', 'Vocabulario inapropiado',
    'Incumplimiento de normas', 'Otro'
  ];

  openModal(isEdit ? 'Editar Demérito' : 'Registrar Demérito', `
    <div class="app-form-group">
      <label class="app-label">Alumno *</label>
      <select id="f-alumno" class="app-input" required>
        <option value="">Seleccionar alumno...</option>
        ${alumnos.map(a => `<option value="${a.id}" ${demerito?.alumno_id == a.id ? 'selected' : ''}>${a.nombre} ${a.apellido} — ${a.seccion_nombre || ''}</option>`).join('')}
      </select>
    </div>
    <div class="app-form-group">
      <label class="app-label">Motivo *</label>
      <select id="f-motivo-sel" class="app-input" onchange="handleMotivoChange()">
        <option value="">Seleccionar...</option>
        ${motivosComunes.map(m => `<option value="${m}" ${demerito?.motivo === m ? 'selected' : ''}>${m}</option>`).join('')}
      </select>
      <input type="text" id="f-motivo" class="app-input" style="margin-top:8px" placeholder="O escribe el motivo..." value="${demerito?.motivo || ''}" required>
    </div>
    <div class="app-form-group">
      <label class="app-label">Descripción</label>
      <textarea id="f-descripcion" class="app-input" rows="3" placeholder="Descripción detallada (opcional)...">${demerito?.descripcion || ''}</textarea>
    </div>
    <div class="app-form-group">
      <label class="app-label">Puntos de Demérito *</label>
      <select id="f-puntos" class="app-input">
        ${[1,2,3,4,5].map(p => `<option value="${p}" ${(demerito?.puntos || 1) == p ? 'selected' : ''}>${p} punto${p>1?'s':''}</option>`).join('')}
      </select>
    </div>
    ${(rol === 'admin' || rol === 'director') ? `
    <div class="app-form-group">
      <label class="app-label">Maestro</label>
      <select id="f-maestro" class="app-input">
        <option value="">Sin asignar</option>
        ${maestros.map(m => `<option value="${m.id}" ${demerito?.maestro_id == m.id ? 'selected' : ''}>${m.nombre} ${m.apellido}</option>`).join('')}
      </select>
    </div>` : ''}
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
      <button class="btn btn-primary" onclick="saveDemerito(${demerito?.id || 'null'})">
        <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
        ${isEdit ? 'Actualizar' : 'Registrar'}
      </button>
    </div>
  `);
}

function handleMotivoChange() {
  const sel = document.getElementById('f-motivo-sel').value;
  if (sel && sel !== 'Otro') document.getElementById('f-motivo').value = sel;
}

async function saveDemerito(id) {
  const alumno_id = document.getElementById('f-alumno').value;
  const motivo = document.getElementById('f-motivo').value.trim();
  const puntos = document.getElementById('f-puntos').value;
  const descripcion = document.getElementById('f-descripcion').value.trim();
  const maestro_id = document.getElementById('f-maestro')?.value || null;

  if (!alumno_id || !motivo) { showToast('Alumno y motivo son obligatorios', 'error'); return; }

  const body = { alumno_id: parseInt(alumno_id), motivo, puntos: parseInt(puntos), descripcion, maestro_id: maestro_id ? parseInt(maestro_id) : null };

  const res = await apiFetch(`/api/demeritos${id ? '/'+id : ''}`, { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) });
  if (res) {
    closeModal();
    showToast(id ? 'Demérito actualizado' : 'Demérito registrado', 'success');
    renderDemeritos();
  }
}

// ─── ALUMNOS ──────────────────────────────
async function renderAlumnos() {
  const mc = document.getElementById('main-content');
  mc.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
  const [alumnos, secciones] = await Promise.all([apiFetch('/api/alumnos'), apiFetch('/api/secciones')]);
  const canEdit = ['admin','director'].includes(currentUser.rol);

  mc.innerHTML = `
    <div class="card">
      <div class="card-header">
        <span class="card-title">${svgAlumnos()} Alumnos</span>
        <div class="card-actions">
          <div class="search-box">
            <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd"/></svg>
            <input type="text" placeholder="Buscar..." oninput="filterTable('alumnos-table', this.value)">
          </div>
          ${canEdit ? `<button class="btn btn-primary" onclick="openAlumnoModal(null, ${JSON.stringify(secciones).replace(/"/g,'&quot;')})">
            <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd"/></svg>
            Nuevo Alumno
          </button>` : ''}
        </div>
      </div>
      <div class="table-wrap">
        ${alumnos.length === 0 ? emptyState('No hay alumnos registrados') : `
        <table id="alumnos-table">
          <thead>
            <tr><th>#</th><th>Nombre</th><th>Apellido</th><th>Grado</th><th>Sección</th>${canEdit ? '<th>Acciones</th>' : ''}</tr>
          </thead>
          <tbody>
            ${alumnos.map(a => `
              <tr>
                <td>${a.id}</td>
                <td><strong>${a.nombre}</strong></td>
                <td>${a.apellido}</td>
                <td><span class="badge badge-blue">${a.grado || '—'}</span></td>
                <td>${a.seccion_nombre || '—'}</td>
                ${canEdit ? `<td class="td-actions">
                  <button class="btn btn-secondary btn-sm" onclick='openAlumnoModal(${JSON.stringify(a)}, ${JSON.stringify(secciones)})'>
                    <svg viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg>
                  </button>
                  ${currentUser.rol === 'admin' ? `<button class="btn btn-danger btn-sm" onclick="deleteItem('alumnos', ${a.id}, renderAlumnos)">
                    <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
                  </button>` : ''}
                </td>` : ''}
              </tr>
            `).join('')}
          </tbody>
        </table>`}
      </div>
    </div>
  `;
}

function openAlumnoModal(alumno, secciones) {
  const isEdit = !!alumno;
  openModal(isEdit ? 'Editar Alumno' : 'Nuevo Alumno', `
    <div class="app-form-group">
      <label class="app-label">Nombre *</label>
      <input type="text" id="f-nombre" class="app-input" value="${alumno?.nombre || ''}" placeholder="Nombre del alumno" required>
    </div>
    <div class="app-form-group">
      <label class="app-label">Apellido *</label>
      <input type="text" id="f-apellido" class="app-input" value="${alumno?.apellido || ''}" placeholder="Apellido" required>
    </div>
    <div class="app-form-group">
      <label class="app-label">Grado</label>
      <select id="f-grado" class="app-input">
        ${['7°','8°','9°','10°','11°','12°'].map(g => `<option ${alumno?.grado === g ? 'selected' : ''}>${g}</option>`).join('')}
      </select>
    </div>
    <div class="app-form-group">
      <label class="app-label">Sección</label>
      <select id="f-seccion" class="app-input">
        <option value="">Sin sección</option>
        ${secciones.map(s => `<option value="${s.id}" ${alumno?.seccion_id == s.id ? 'selected' : ''}>${s.nombre}</option>`).join('')}
      </select>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
      <button class="btn btn-primary" onclick="saveAlumno(${alumno?.id || 'null'})">
        <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
        ${isEdit ? 'Actualizar' : 'Guardar'}
      </button>
    </div>
  `);
}

async function saveAlumno(id) {
  const nombre = document.getElementById('f-nombre').value.trim();
  const apellido = document.getElementById('f-apellido').value.trim();
  const grado = document.getElementById('f-grado').value;
  const seccion_id = document.getElementById('f-seccion').value;

  if (!nombre || !apellido) { showToast('Nombre y apellido son obligatorios', 'error'); return; }

  const body = { nombre, apellido, grado, seccion_id: seccion_id ? parseInt(seccion_id) : null };
  const res = await apiFetch(`/api/alumnos${id ? '/'+id : ''}`, { method: id ? 'PUT' : 'POST', body: JSON.stringify(body) });
  if (res) { closeModal(); showToast(id ? 'Alumno actualizado' : 'Alumno creado', 'success'); renderAlumnos(); }
}

// ─── MAESTROS ─────────────────────────────
async function renderMaestros() {
  const mc = document.getElementById('main-content');
  mc.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
  const maestros = await apiFetch('/api/maestros');

  mc.innerHTML = `
    <div class="card">
      <div class="card-header">
        <span class="card-title">${svgMaestros()} Maestros</span>
        <div class="card-actions">
          <div class="search-box">
            <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd"/></svg>
            <input type="text" placeholder="Buscar..." oninput="filterTable('maestros-table', this.value)">
          </div>
          <button class="btn btn-primary" onclick="openMaestroModal(null)">
            <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd"/></svg>
            Nuevo Maestro
          </button>
        </div>
      </div>
      <div class="table-wrap">
        ${maestros.length === 0 ? emptyState('No hay maestros registrados') : `
        <table id="maestros-table">
          <thead><tr><th>#</th><th>Nombre</th><th>Apellido</th><th>Materia</th><th>Acciones</th></tr></thead>
          <tbody>
            ${maestros.map(m => `
              <tr>
                <td>${m.id}</td>
                <td><strong>${m.nombre}</strong></td>
                <td>${m.apellido}</td>
                <td><span class="badge badge-green">${m.materia || '—'}</span></td>
                <td class="td-actions">
                  <button class="btn btn-secondary btn-sm" onclick='openMaestroModal(${JSON.stringify(m)})'>
                    <svg viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg>
                  </button>
                  <button class="btn btn-danger btn-sm" onclick="deleteItem('maestros', ${m.id}, renderMaestros)">
                    <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>`}
      </div>
    </div>
  `;
}

function openMaestroModal(maestro) {
  const isEdit = !!maestro;
  openModal(isEdit ? 'Editar Maestro' : 'Nuevo Maestro', `
    <div class="app-form-group">
      <label class="app-label">Nombre *</label>
      <input type="text" id="f-nombre" class="app-input" value="${maestro?.nombre || ''}" required>
    </div>
    <div class="app-form-group">
      <label class="app-label">Apellido *</label>
      <input type="text" id="f-apellido" class="app-input" value="${maestro?.apellido || ''}" required>
    </div>
    <div class="app-form-group">
      <label class="app-label">Materia</label>
      <input type="text" id="f-materia" class="app-input" value="${maestro?.materia || ''}" placeholder="Ej: Matemáticas">
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
      <button class="btn btn-primary" onclick="saveMaestro(${maestro?.id || 'null'})">
        <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
        ${isEdit ? 'Actualizar' : 'Guardar'}
      </button>
    </div>
  `);
}

async function saveMaestro(id) {
  const nombre = document.getElementById('f-nombre').value.trim();
  const apellido = document.getElementById('f-apellido').value.trim();
  const materia = document.getElementById('f-materia').value.trim();
  if (!nombre || !apellido) { showToast('Nombre y apellido son obligatorios', 'error'); return; }
  const res = await apiFetch(`/api/maestros${id ? '/'+id : ''}`, { method: id ? 'PUT' : 'POST', body: JSON.stringify({ nombre, apellido, materia }) });
  if (res) { closeModal(); showToast(id ? 'Maestro actualizado' : 'Maestro creado', 'success'); renderMaestros(); }
}

// ─── DIRECTORES ───────────────────────────
async function renderDirectores() {
  const mc = document.getElementById('main-content');
  mc.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
  const directores = await apiFetch('/api/directores');

  mc.innerHTML = `
    <div class="card">
      <div class="card-header">
        <span class="card-title">${svgUsers()} Directores</span>
        <button class="btn btn-primary" onclick="openDirectorModal(null)">
          <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd"/></svg>
          Nuevo Director
        </button>
      </div>
      <div class="table-wrap">
        ${directores.length === 0 ? emptyState('No hay directores registrados') : `
        <table>
          <thead><tr><th>#</th><th>Nombre</th><th>Apellido</th><th>Acciones</th></tr></thead>
          <tbody>
            ${directores.map(d => `
              <tr>
                <td>${d.id}</td>
                <td><strong>${d.nombre}</strong></td>
                <td>${d.apellido}</td>
                <td class="td-actions">
                  <button class="btn btn-secondary btn-sm" onclick='openDirectorModal(${JSON.stringify(d)})'>
                    <svg viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg>
                  </button>
                  <button class="btn btn-danger btn-sm" onclick="deleteItem('directores', ${d.id}, renderDirectores)">
                    <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>`}
      </div>
    </div>
  `;
}

function openDirectorModal(director) {
  openModal(director ? 'Editar Director' : 'Nuevo Director', `
    <div class="app-form-group">
      <label class="app-label">Nombre *</label>
      <input type="text" id="f-nombre" class="app-input" value="${director?.nombre || ''}" required>
    </div>
    <div class="app-form-group">
      <label class="app-label">Apellido *</label>
      <input type="text" id="f-apellido" class="app-input" value="${director?.apellido || ''}" required>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
      <button class="btn btn-primary" onclick="saveDirector(${director?.id || 'null'})">
        <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
        ${director ? 'Actualizar' : 'Guardar'}
      </button>
    </div>
  `);
}

async function saveDirector(id) {
  const nombre = document.getElementById('f-nombre').value.trim();
  const apellido = document.getElementById('f-apellido').value.trim();
  if (!nombre || !apellido) { showToast('Datos obligatorios', 'error'); return; }
  const res = await apiFetch(`/api/directores${id ? '/'+id : ''}`, { method: id ? 'PUT' : 'POST', body: JSON.stringify({ nombre, apellido }) });
  if (res) { closeModal(); showToast('Guardado correctamente', 'success'); renderDirectores(); }
}

// ─── SECCIONES ────────────────────────────
async function renderSecciones() {
  const mc = document.getElementById('main-content');
  mc.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
  const secciones = await apiFetch('/api/secciones');

  mc.innerHTML = `
    <div class="card">
      <div class="card-header">
        <span class="card-title">${svgSecciones()} Secciones</span>
        <button class="btn btn-primary" onclick="openSeccionModal(null)">
          <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd"/></svg>
          Nueva Sección
        </button>
      </div>
      <div class="table-wrap">
        ${secciones.length === 0 ? emptyState('No hay secciones registradas') : `
        <table>
          <thead><tr><th>#</th><th>Nombre</th><th>Grado</th><th>Sección</th><th>Turno</th><th>Acciones</th></tr></thead>
          <tbody>
            ${secciones.map(s => `
              <tr>
                <td>${s.id}</td>
                <td><strong>${s.nombre}</strong></td>
                <td>${s.grado}</td>
                <td>${s.seccion}</td>
                <td><span class="badge badge-amber">${s.turno}</span></td>
                <td class="td-actions">
                  <button class="btn btn-secondary btn-sm" onclick='openSeccionModal(${JSON.stringify(s)})'>
                    <svg viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg>
                  </button>
                  <button class="btn btn-danger btn-sm" onclick="deleteItem('secciones', ${s.id}, renderSecciones)">
                    <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>`}
      </div>
    </div>
  `;
}

function openSeccionModal(seccion) {
  openModal(seccion ? 'Editar Sección' : 'Nueva Sección', `
    <div class="app-form-group">
      <label class="app-label">Grado *</label>
      <select id="f-grado" class="app-input">
        ${['7°','8°','9°','10°','11°','12°'].map(g=>`<option ${seccion?.grado===g?'selected':''}>${g}</option>`).join('')}
      </select>
    </div>
    <div class="app-form-group">
      <label class="app-label">Sección *</label>
      <select id="f-seccion" class="app-input">
        ${['A','B','C','D','E'].map(s=>`<option ${seccion?.seccion===s?'selected':''}>${s}</option>`).join('')}
      </select>
    </div>
    <div class="app-form-group">
      <label class="app-label">Turno</label>
      <select id="f-turno" class="app-input">
        ${['Matutino','Vespertino'].map(t=>`<option ${seccion?.turno===t?'selected':''}>${t}</option>`).join('')}
      </select>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
      <button class="btn btn-primary" onclick="saveSeccion(${seccion?.id||'null'})">
        <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
        ${seccion ? 'Actualizar' : 'Guardar'}
      </button>
    </div>
  `);
}

async function saveSeccion(id) {
  const grado = document.getElementById('f-grado').value;
  const seccion = document.getElementById('f-seccion').value;
  const turno = document.getElementById('f-turno').value;
  const nombre = `${grado} ${seccion}`;
  const res = await apiFetch(`/api/secciones${id?'/'+id:''}`, { method: id?'PUT':'POST', body: JSON.stringify({ nombre, grado, seccion, turno }) });
  if (res) { closeModal(); showToast('Sección guardada', 'success'); renderSecciones(); }
}

// ─── USUARIOS ─────────────────────────────
async function renderUsuarios() {
  const mc = document.getElementById('main-content');
  mc.innerHTML = `<div class="loading"><div class="spinner"></div></div>`;
  const usuarios = await apiFetch('/api/users');

  const rolBadge = r => ({ admin:'badge-red', director:'badge-purple', maestro:'badge-blue', alumno:'badge-green' }[r] || 'badge-gray');

  mc.innerHTML = `
    <div class="card">
      <div class="card-header">
        <span class="card-title">${svgUsers()} Usuarios del Sistema</span>
        <div class="card-actions">
          <div class="search-box">
            <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd"/></svg>
            <input type="text" placeholder="Buscar..." oninput="filterTable('users-table', this.value)">
          </div>
          <button class="btn btn-primary" onclick="openUserModal(null)">
            <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clip-rule="evenodd"/></svg>
            Nuevo Usuario
          </button>
        </div>
      </div>
      <div class="table-wrap">
        <table id="users-table">
          <thead><tr><th>#</th><th>Nombre</th><th>Correo</th><th>Rol</th><th>Estado</th><th>Acciones</th></tr></thead>
          <tbody>
            ${usuarios.map(u => `
              <tr>
                <td>${u.id}</td>
                <td><strong>${u.nombre}</strong></td>
                <td>${u.username}</td>
                <td><span class="badge ${rolBadge(u.rol)}">${roleLabel(u.rol)}</span></td>
                <td><span class="badge ${u.activo ? 'badge-green' : 'badge-gray'}">${u.activo ? 'Activo' : 'Inactivo'}</span></td>
                <td class="td-actions">
                  <button class="btn btn-secondary btn-sm" onclick='openUserModal(${JSON.stringify(u)})'>
                    <svg viewBox="0 0 20 20" fill="currentColor"><path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/></svg>
                  </button>
                  <button class="btn btn-danger btn-sm" onclick="deleteItem('users', ${u.id}, renderUsuarios)">
                    <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>
                  </button>
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

function openUserModal(user) {
  const isEdit = !!user;
  openModal(isEdit ? 'Editar Usuario' : 'Nuevo Usuario', `
    <div class="app-form-group">
      <label class="app-label">Nombre completo *</label>
      <input type="text" id="f-nombre" class="app-input" value="${user?.nombre || ''}" required>
    </div>
    <div class="app-form-group">
      <label class="app-label">Correo (@clases.edu.sv) *</label>
      <input type="email" id="f-username" class="app-input" value="${user?.username || ''}" placeholder="usuario@clases.edu.sv" required>
    </div>
    <div class="app-form-group">
      <label class="app-label">${isEdit ? 'Nueva Contraseña (dejar vacío = sin cambio)' : 'Contraseña *'}</label>
      <input type="password" id="f-password" class="app-input" placeholder="••••••••">
    </div>
    <div class="app-form-group">
      <label class="app-label">Rol *</label>
      <select id="f-rol" class="app-input">
        ${['admin','director','maestro','alumno'].map(r=>`<option value="${r}" ${user?.rol===r?'selected':''}>${roleLabel(r)}</option>`).join('')}
      </select>
    </div>
    <div class="modal-footer">
      <button class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
      <button class="btn btn-primary" onclick="saveUser(${user?.id||'null'})">
        <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd"/></svg>
        ${isEdit ? 'Actualizar' : 'Crear Usuario'}
      </button>
    </div>
  `);
}

async function saveUser(id) {
  const nombre = document.getElementById('f-nombre').value.trim();
  const username = document.getElementById('f-username').value.trim();
  const password = document.getElementById('f-password').value;
  const rol = document.getElementById('f-rol').value;

  if (!nombre || !username) { showToast('Nombre y correo son obligatorios', 'error'); return; }
  if (!username.endsWith('@clases.edu.sv')) { showToast('El correo debe ser @clases.edu.sv', 'error'); return; }

  const body = { nombre, username, rol };
  if (password) body.password = password;
  if (!id) { if (!password) { showToast('La contraseña es obligatoria', 'error'); return; } }

  const res = await apiFetch(`/api/users${id?'/'+id:''}`, { method: id?'PUT':'POST', body: JSON.stringify(body) });
  if (res) { closeModal(); showToast(id ? 'Usuario actualizado' : 'Usuario creado', 'success'); renderUsuarios(); }
}

// ─── PDF EXPORT ───────────────────────────
async function exportDemeritosPDF() {
  const demeritos = window._demeritosPDF || await apiFetch('/api/demeritos');

  // Load jsPDF
  if (!window.jspdf) {
    await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js');
    await loadScript('https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.1/jspdf.plugin.autotable.min.js');
  }

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  // Header
  doc.setFillColor(30, 58, 138);
  doc.rect(0, 0, 297, 30, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('CETI — Sistema de Gestión de Demeritos', 14, 14);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Reporte generado: ${new Date().toLocaleDateString('es-SV', { dateStyle: 'full' })}`, 14, 22);
  doc.text(`Total de registros: ${demeritos.length}`, 230, 22);

  // Table
  doc.autoTable({
    startY: 36,
    head: [['#', 'Alumno', 'Motivo', 'Descripción', 'Puntos', 'Maestro', 'Fecha']],
    body: demeritos.map(d => [
      d.id,
      d.alumno_nombre,
      d.motivo,
      d.descripcion || '—',
      d.puntos,
      d.maestro_nombre,
      formatDate(d.fecha)
    ]),
    styles: { fontSize: 9, cellPadding: 4 },
    headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold' },
    alternateRowStyles: { fillColor: [239, 246, 255] },
    columnStyles: { 0: { cellWidth: 12 }, 4: { cellWidth: 16, halign: 'center' } }
  });

  // Footer
  const pageCount = doc.internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.text(`Página ${i} de ${pageCount} — CETI Sistema de Demeritos`, 14, doc.internal.pageSize.height - 8);
  }

  doc.save(`demeritos_${new Date().toISOString().split('T')[0]}.pdf`);
  showToast('PDF exportado exitosamente', 'success');
}

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src; s.onload = resolve; s.onerror = reject;
    document.head.appendChild(s);
  });
}

// ─── UTILITIES ────────────────────────────
async function apiFetch(url, options = {}) {
  try {
    const res = await fetch(API + url, {
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    const data = await res.json();
    if (!res.ok) { showToast(data.error || 'Error en la operación', 'error'); return null; }
    return data;
  } catch (err) {
    showToast('Error de conexión', 'error');
    return null;
  }
}

async function deleteItem(entity, id, callback) {
  if (!confirm('¿Estás seguro de que deseas eliminar este registro?')) return;
  const res = await apiFetch(`/api/${entity}/${id}`, { method: 'DELETE' });
  if (res) { showToast('Eliminado correctamente', 'success'); callback(); }
}

function filterTable(tableId, query) {
  const table = document.getElementById(tableId);
  if (!table) return;
  const q = query.toLowerCase();
  table.querySelectorAll('tbody tr').forEach(row => {
    row.style.display = row.textContent.toLowerCase().includes(q) ? '' : 'none';
  });
}

function openModal(title, body) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = body;
  document.getElementById('modal-overlay').classList.remove('hidden');
}

function closeModal(e) {
  if (e && e.target !== document.getElementById('modal-overlay')) return;
  document.getElementById('modal-overlay').classList.add('hidden');
}

function showToast(msg, type = '') {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.className = `toast ${type ? 'toast-' + type : ''}`;
  t.classList.remove('hidden');
  clearTimeout(t._timeout);
  t._timeout = setTimeout(() => t.classList.add('hidden'), 3500);
}

function formatDate(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('es-SV', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function statCard(label, value, color, icon) {
  return `
    <div class="stat-card">
      <div class="stat-icon stat-icon-${color}">${icon}</div>
      <div>
        <div class="stat-value">${value ?? 0}</div>
        <div class="stat-label">${label}</div>
      </div>
    </div>
  `;
}

function emptyState(msg) {
  return `<div class="empty-state">
    <svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M5 4a3 3 0 00-3 3v6a3 3 0 003 3h10a3 3 0 003-3V7a3 3 0 00-3-3H5zm-1 9v-1h5v2H5a1 1 0 01-1-1zm7 1h4a1 1 0 001-1v-1h-5v2zm0-4h5V8h-5v2zM9 8H4v2h5V8z" clip-rule="evenodd"/></svg>
    <p>${msg}</p><small>Agrega registros usando el botón de arriba</small>
  </div>`;
}

// ─── SVG ICONS ────────────────────────────
function svgAlert() { return `<svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"/></svg>`; }
function svgAlumnos() { return `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v1h8v-1zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-1a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v1h-3zM4.75 14.094A5.973 5.973 0 004 17v1H1v-1a3 3 0 013.75-2.906z"/></svg>`; }
function svgMaestros() { return `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838L7.667 9.088l1.94.831a1 1 0 00.787 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0z"/></svg>`; }
function svgSecciones() { return `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z"/></svg>`; }
function svgUsers() { return `<svg viewBox="0 0 20 20" fill="currentColor"><path d="M9 6a3 3 0 11-6 0 3 3 0 016 0zM17 6a3 3 0 11-6 0 3 3 0 016 0zM12.93 17c.046-.327.07-.66.07-1a6.97 6.97 0 00-1.5-4.33A5 5 0 0119 16v1h-6.07zM6 11a5 5 0 015 5v1H1v-1a5 5 0 015-5z"/></svg>`; }
function svgCalendar() { return `<svg viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd"/></svg>`; }
