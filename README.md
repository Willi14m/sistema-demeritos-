# 🏫 Sistema de Gestión de Demeritos — CETI

Sistema institucional para la gestión de demeritos escolares desarrollado con Node.js, Express y JavaScript puro.

---

## 🚀 Tecnologías

| Capa | Tecnología |
|---|---|
| Frontend | HTML5, CSS3 moderno, JavaScript ES6+ |
| Backend | Node.js + Express.js |
| Base de datos | Archivos JSON estructurados |
| Autenticación | Sesiones con validación @clases.edu.sv |
| PDF | jsPDF + jspdf-autotable |
| Despliegue | Vercel |

---

## 📁 Estructura del Proyecto

```
sistema-demeritos/
├── server.js              # Servidor Express principal
├── package.json
├── vercel.json            # Config Vercel
├── .gitignore
├── frontend/
│   ├── index.html         # SPA principal
│   ├── css/
│   │   └── main.css       # Estilos institucionales
│   └── js/
│       └── app.js         # Lógica SPA completa
└── data/                  # Base de datos JSON
    ├── users/users.json
    ├── alumnos/alumnos.json
    ├── maestros/maestros.json
    ├── directores/directores.json
    ├── secciones/secciones.json
    └── demeritos/demeritos.json
```

---

## ⚙️ Instalación Local

```bash
# 1. Clonar el repositorio
git clone https://github.com/tu-usuario/sistema-demeritos.git
cd sistema-demeritos

# 2. Instalar dependencias
npm install

# 3. Iniciar el servidor
npm start

# 4. Abrir en el navegador
# http://localhost:3000
```

---

## 👤 Usuarios de Prueba

| Correo | Contraseña | Rol |
|---|---|---|
| admin@clases.edu.sv | admin123 | Administrador |
| director@clases.edu.sv | director123 | Director |
| maestro@clases.edu.sv | maestro123 | Maestro |
| alumno@clases.edu.sv | alumno123 | Alumno |

> ⚠️ **Solo se aceptan correos que terminen en @clases.edu.sv**

---

## 🔐 Roles y Permisos

| Función | Admin | Director | Maestro | Alumno |
|---|:---:|:---:|:---:|:---:|
| Dashboard | ✅ | ✅ | ✅ | ✅ |
| Ver demeritos | ✅ Todos | ✅ Todos | ✅ Propios | ✅ Propios |
| Crear demérito | ✅ | ✅ | ✅ | ❌ |
| Editar demérito | ✅ | ✅ | ❌ | ❌ |
| Eliminar demérito | ✅ | ❌ | ❌ | ❌ |
| CRUD Alumnos | ✅ | ✅ | ❌ | ❌ |
| CRUD Maestros | ✅ | ❌ | ❌ | ❌ |
| CRUD Directores | ✅ | ❌ | ❌ | ❌ |
| CRUD Secciones | ✅ | ❌ | ❌ | ❌ |
| CRUD Usuarios | ✅ | ❌ | ❌ | ❌ |
| Exportar PDF | ✅ | ✅ | ✅ | ✅ |

---

## ☁️ Despliegue en Vercel

### Opción A — Vercel CLI
```bash
npm install -g vercel
vercel login
vercel --prod
```

### Opción B — GitHub + Vercel (recomendado)
1. Sube el proyecto a GitHub
2. Ve a [vercel.com](https://vercel.com) e importa el repositorio
3. Vercel detectará automáticamente la configuración con `vercel.json`
4. Click en **Deploy**

> 💡 **Nota sobre datos en Vercel**: Vercel usa un sistema de archivos efímero. Para persistencia real en producción, se recomienda migrar la capa de datos a [Vercel KV](https://vercel.com/docs/storage/vercel-kv) o [PlanetScale](https://planetscale.com). Para uso institucional local, el sistema JSON funciona perfectamente.

---

## 📤 Exportación PDF

El sistema genera reportes PDF profesionales con:
- Encabezado institucional con logo CETI
- Tabla completa de demeritos con todos los campos
- Fecha de generación y total de registros
- Numeración de páginas
- Filas alternadas para mejor legibilidad

---

## 🔧 Subir a GitHub

```bash
git init
git add .
git commit -m "feat: sistema de demeritos CETI v1.0"
git branch -M main
git remote add origin https://github.com/tu-usuario/sistema-demeritos.git
git push -u origin main
```
