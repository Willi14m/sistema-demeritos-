const express = require('express');
const cors = require('cors');
const session = require('express-session');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Middleware ───────────────────────────────────────────────────
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'frontend')));
app.use(session({
  secret: 'sistema_demeritos_secret_2026',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }
}));

// ─── Data helpers ─────────────────────────────────────────────────
const DATA_PATH = path.join(__dirname, 'data');

function readData(entity) {
  const file = path.join(DATA_PATH, entity, `${entity}.json`);
  if (!fs.existsSync(file)) return [];
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function writeData(entity, data) {
  const dir = path.join(DATA_PATH, entity);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, `${entity}.json`), JSON.stringify(data, null, 2));
}

function nextId(arr) {
  return arr.length > 0 ? Math.max(...arr.map(i => i.id)) + 1 : 1;
}

// ─── Auth middleware ──────────────────────────────────────────────
function requireAuth(req, res, next) {
  if (!req.session.user) return res.status(401).json({ error: 'No autorizado' });
  next();
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.session.user || !roles.includes(req.session.user.rol))
      return res.status(403).json({ error: 'Acceso denegado' });
    next();
  };
}

// ─── AUTH ROUTES ─────────────────────────────────────────────────
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body;

  // Validate @clases.edu.sv domain
  if (!username || !username.endsWith('@clases.edu.sv')) {
    return res.status(400).json({ error: 'Solo se permiten correos @clases.edu.sv' });
  }

  const users = readData('users');
  const user = users.find(u => u.username === username && u.password === password && u.activo);

  if (!user) return res.status(401).json({ error: 'Credenciales incorrectas' });

  req.session.user = { id: user.id, nombre: user.nombre, rol: user.rol, username: user.username, alumno_id: user.alumno_id || null };
  res.json({ success: true, user: req.session.user });
});

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

app.get('/api/auth/me', (req, res) => {
  if (!req.session.user) return res.status(401).json({ error: 'No autenticado' });
  res.json(req.session.user);
});

// ─── USERS ROUTES ────────────────────────────────────────────────
app.get('/api/users', requireAuth, requireRole('admin'), (req, res) => {
  const users = readData('users').map(u => ({ ...u, password: undefined }));
  res.json(users);
});

app.post('/api/users', requireAuth, requireRole('admin'), (req, res) => {
  const users = readData('users');
  const { username, password, nombre, rol } = req.body;
  if (!username || !username.endsWith('@clases.edu.sv'))
    return res.status(400).json({ error: 'Solo se permiten correos @clases.edu.sv' });
  if (users.find(u => u.username === username))
    return res.status(400).json({ error: 'El usuario ya existe' });
  const newUser = { id: nextId(users), username, password, nombre, rol, activo: true };
  users.push(newUser);
  writeData('users', users);
  res.json({ ...newUser, password: undefined });
});

app.put('/api/users/:id', requireAuth, requireRole('admin'), (req, res) => {
  const users = readData('users');
  const idx = users.findIndex(u => u.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Usuario no encontrado' });
  users[idx] = { ...users[idx], ...req.body, id: users[idx].id };
  writeData('users', users);
  res.json({ ...users[idx], password: undefined });
});

app.delete('/api/users/:id', requireAuth, requireRole('admin'), (req, res) => {
  let users = readData('users');
  users = users.filter(u => u.id !== parseInt(req.params.id));
  writeData('users', users);
  res.json({ success: true });
});

// ─── ALUMNOS ROUTES ───────────────────────────────────────────────
app.get('/api/alumnos', requireAuth, (req, res) => {
  const alumnos = readData('alumnos');
  const secciones = readData('secciones');
  const result = alumnos.map(a => ({
    ...a,
    seccion_nombre: secciones.find(s => s.id === a.seccion_id)?.nombre || ''
  }));
  res.json(result);
});

app.post('/api/alumnos', requireAuth, requireRole('admin', 'director'), (req, res) => {
  const alumnos = readData('alumnos');
  const newAlumno = { id: nextId(alumnos), ...req.body, activo: true };
  alumnos.push(newAlumno);
  writeData('alumnos', alumnos);
  res.json(newAlumno);
});

app.put('/api/alumnos/:id', requireAuth, requireRole('admin', 'director'), (req, res) => {
  const alumnos = readData('alumnos');
  const idx = alumnos.findIndex(a => a.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Alumno no encontrado' });
  alumnos[idx] = { ...alumnos[idx], ...req.body, id: alumnos[idx].id };
  writeData('alumnos', alumnos);
  res.json(alumnos[idx]);
});

app.delete('/api/alumnos/:id', requireAuth, requireRole('admin'), (req, res) => {
  let alumnos = readData('alumnos');
  alumnos = alumnos.filter(a => a.id !== parseInt(req.params.id));
  writeData('alumnos', alumnos);
  res.json({ success: true });
});

// ─── MAESTROS ROUTES ──────────────────────────────────────────────
app.get('/api/maestros', requireAuth, (req, res) => {
  res.json(readData('maestros'));
});

app.post('/api/maestros', requireAuth, requireRole('admin'), (req, res) => {
  const maestros = readData('maestros');
  const newMaestro = { id: nextId(maestros), ...req.body, activo: true };
  maestros.push(newMaestro);
  writeData('maestros', maestros);
  res.json(newMaestro);
});

app.put('/api/maestros/:id', requireAuth, requireRole('admin'), (req, res) => {
  const maestros = readData('maestros');
  const idx = maestros.findIndex(m => m.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Maestro no encontrado' });
  maestros[idx] = { ...maestros[idx], ...req.body, id: maestros[idx].id };
  writeData('maestros', maestros);
  res.json(maestros[idx]);
});

app.delete('/api/maestros/:id', requireAuth, requireRole('admin'), (req, res) => {
  let maestros = readData('maestros');
  maestros = maestros.filter(m => m.id !== parseInt(req.params.id));
  writeData('maestros', maestros);
  res.json({ success: true });
});

// ─── DIRECTORES ROUTES ───────────────────────────────────────────
app.get('/api/directores', requireAuth, requireRole('admin'), (req, res) => {
  res.json(readData('directores'));
});

app.post('/api/directores', requireAuth, requireRole('admin'), (req, res) => {
  const directores = readData('directores');
  const newDirector = { id: nextId(directores), ...req.body, activo: true };
  directores.push(newDirector);
  writeData('directores', directores);
  res.json(newDirector);
});

app.put('/api/directores/:id', requireAuth, requireRole('admin'), (req, res) => {
  const directores = readData('directores');
  const idx = directores.findIndex(d => d.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Director no encontrado' });
  directores[idx] = { ...directores[idx], ...req.body, id: directores[idx].id };
  writeData('directores', directores);
  res.json(directores[idx]);
});

app.delete('/api/directores/:id', requireAuth, requireRole('admin'), (req, res) => {
  let directores = readData('directores');
  directores = directores.filter(d => d.id !== parseInt(req.params.id));
  writeData('directores', directores);
  res.json({ success: true });
});

// ─── SECCIONES ROUTES ────────────────────────────────────────────
app.get('/api/secciones', requireAuth, (req, res) => {
  res.json(readData('secciones'));
});

app.post('/api/secciones', requireAuth, requireRole('admin'), (req, res) => {
  const secciones = readData('secciones');
  const newSeccion = { id: nextId(secciones), ...req.body, activo: true };
  secciones.push(newSeccion);
  writeData('secciones', secciones);
  res.json(newSeccion);
});

app.put('/api/secciones/:id', requireAuth, requireRole('admin'), (req, res) => {
  const secciones = readData('secciones');
  const idx = secciones.findIndex(s => s.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Sección no encontrada' });
  secciones[idx] = { ...secciones[idx], ...req.body, id: secciones[idx].id };
  writeData('secciones', secciones);
  res.json(secciones[idx]);
});

app.delete('/api/secciones/:id', requireAuth, requireRole('admin'), (req, res) => {
  let secciones = readData('secciones');
  secciones = secciones.filter(s => s.id !== parseInt(req.params.id));
  writeData('secciones', secciones);
  res.json({ success: true });
});

// ─── DEMERITOS ROUTES ────────────────────────────────────────────
app.get('/api/demeritos', requireAuth, (req, res) => {
  const demeritos = readData('demeritos');
  const alumnos = readData('alumnos');
  const maestros = readData('maestros');
  const user = req.session.user;

  let result = demeritos;

  // Filter by role
  if (user.rol === 'alumno') {
    result = demeritos.filter(d => d.alumno_id === user.alumno_id);
  } else if (user.rol === 'maestro') {
    const maestro = maestros.find(m => m.user_id === user.id);
    if (maestro) result = demeritos.filter(d => d.maestro_id === maestro.id);
  }

  result = result.map(d => {
    const alumno = alumnos.find(a => a.id === d.alumno_id);
    const maestro = maestros.find(m => m.id === d.maestro_id);
    return {
      ...d,
      alumno_nombre: alumno ? `${alumno.nombre} ${alumno.apellido}` : 'N/A',
      maestro_nombre: maestro ? `${maestro.nombre} ${maestro.apellido}` : 'N/A',
    };
  });

  res.json(result);
});

app.post('/api/demeritos', requireAuth, requireRole('admin', 'maestro', 'director'), (req, res) => {
  const demeritos = readData('demeritos');
  const maestros = readData('maestros');
  const user = req.session.user;

  let maestro_id = req.body.maestro_id;
  if (user.rol === 'maestro') {
    const maestro = maestros.find(m => m.user_id === user.id);
    maestro_id = maestro ? maestro.id : null;
  }

  const newDemerito = {
    id: nextId(demeritos),
    ...req.body,
    maestro_id,
    fecha: new Date().toISOString()
  };
  demeritos.push(newDemerito);
  writeData('demeritos', demeritos);
  res.json(newDemerito);
});

app.put('/api/demeritos/:id', requireAuth, requireRole('admin', 'director'), (req, res) => {
  const demeritos = readData('demeritos');
  const idx = demeritos.findIndex(d => d.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ error: 'Demérito no encontrado' });
  demeritos[idx] = { ...demeritos[idx], ...req.body, id: demeritos[idx].id };
  writeData('demeritos', demeritos);
  res.json(demeritos[idx]);
});

app.delete('/api/demeritos/:id', requireAuth, requireRole('admin'), (req, res) => {
  let demeritos = readData('demeritos');
  demeritos = demeritos.filter(d => d.id !== parseInt(req.params.id));
  writeData('demeritos', demeritos);
  res.json({ success: true });
});

// ─── STATS ROUTE ─────────────────────────────────────────────────
app.get('/api/stats', requireAuth, (req, res) => {
  const demeritos = readData('demeritos');
  const alumnos = readData('alumnos');
  const maestros = readData('maestros');
  const secciones = readData('secciones');
  const users = readData('users');

  res.json({
    total_demeritos: demeritos.length,
    total_alumnos: alumnos.length,
    total_maestros: maestros.length,
    total_secciones: secciones.length,
    total_users: users.length,
    demeritos_este_mes: demeritos.filter(d => {
      const fecha = new Date(d.fecha);
      const now = new Date();
      return fecha.getMonth() === now.getMonth() && fecha.getFullYear() === now.getFullYear();
    }).length
  });
});

// ─── SPA Fallback ─────────────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'frontend', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`✅ Sistema de Demeritos corriendo en http://localhost:${PORT}`);
});
