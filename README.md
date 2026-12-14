<p align="center">
  <img src="src/assets/logo-san-marcos.png" alt="Logo Veterinaria San Marcos" width="220" />
</p>

# Veterinaria San Marcos

Aplicación web para la gestión de servicios veterinarios, mascotas y solicitudes de citas. Desarrollada con React, Vite y Bootstrap, ofrece una experiencia responsive y espacios de trabajo organizados según el rol de cada usuario.

Repositorio oficial frontend: [DC-mati/Vet-San-Marcos-React](https://github.com/DC-mati/Vet-San-Marcos-React) — rama **`main`** (EFT definitivo, Evaluación Final Transversal).  
Repositorio oficial backend: [hanaeruu/Vet-San-Marcos-Backend](https://github.com/hanaeruu/Vet-San-Marcos-Backend) — rama **`main`**.

La rama `main` de ambos repositorios concentra el cierre del EFT: paneles por rol, citas con PostgreSQL, inventario, contacto y autenticación JWT. Las ramas históricas (`hana`, `feature/fase-d-inventario`) quedan como referencia de desarrollo; la entrega y el despliegue deben alinearse con `main`.

React, Express y Swagger ya están publicados con Nginx en la EC2. PostgreSQL está en Amazon RDS. La dirección pública depende del laboratorio:

| Uso | Dirección |
|---|---|
| Frontend | `http://IP_PUBLICA_EC2/` |
| API | `http://IP_PUBLICA_EC2/api` |
| Swagger | `http://IP_PUBLICA_EC2/api/docs/` |

`IP_PUBLICA_EC2` es la IP que muestra AWS Academy. Cambia si el laboratorio se reinicia. El laboratorio tiene que estar encendido. Nginx sirve el frontend y systemd inicia Express. La publicación es HTTP temporal: no cifra credenciales y no debe usarse con cuentas o datos sensibles.

---

## Funcionalidades

### Sitio público

- Página de inicio
- Catálogo de servicios con búsqueda y filtros por categoría
- Página de categorías
- Detalle de cada servicio
- Blog informativo
- Nosotros y contacto
- Inicio de sesión y registro de dueños

### Dueño de mascota

- Dashboard personal con resumen de mascotas y citas
- Gestión de mascotas registradas
- Catálogo privado dentro del panel (`/dueno/catalogo`)
- Solicitud de citas con validación y resumen
- Confirmación de solicitudes
- Consulta de citas propias y seguimiento de estados

### Recepción

- Panel de gestión de solicitudes
- Confirmación de citas con un veterinario y cancelación
- Consulta de pacientes (mascotas registradas)
- Filtros por fecha y estado en la agenda

### Veterinario

- Dashboard con indicadores de citas
- Consulta de agenda clínica y próximas atenciones

### Técnico veterinario

- Dashboard de apoyo operativo
- Consulta de agenda próxima e información operativa de citas

### Administrador

- Dashboard con métricas del sistema
- CRUD de servicios del catálogo
- Gestión de usuarios registrados en PostgreSQL
- Gestión de citas
- Inventario de medicamentos con alertas de stock bajo
- Mensajes del formulario de contacto (`/admin/contacto`)
- Acceso a recepción desde el panel admin (`/admin/recepcion`)
- Reportes resumidos por estado, categorías de servicios e inventario

---

## Tecnologías utilizadas

| Tecnología | Uso en el proyecto |
|------------|-------------------|
| React | Interfaz de usuario con componentes funcionales |
| Vite | Entorno de desarrollo y build de producción |
| JavaScript (JSX) | Lenguaje principal del frontend |
| Bootstrap | Estilos base y sistema responsive |
| React Bootstrap | Componentes UI (formularios, tablas, navegación) |
| React Router | Rutas públicas, privadas y redirecciones por rol |
| Context API | Estado compartido (auth, citas, servicios, mascotas, inventario) |
| Axios | Cliente HTTP hacia la API Express, con JWT |
| Vitest | Ejecución de pruebas unitarias e integración ligera |
| Testing Library | Renderizado y aserciones orientadas al usuario |
| Git y GitHub | Control de versiones y trabajo colaborativo en ramas |

---

## Arquitectura

El frontend sigue **Atomic Design** para organizar la interfaz:

| Capa | Contenido |
|------|-----------|
| **Atoms** | Elementos mínimos reutilizables (etiquetas, entradas) |
| **Molecules** | Combinaciones simples (tarjetas, filas, buscadores) |
| **Organisms** | Secciones completas (header, formularios, listados) |
| **Templates** | Layouts de panel (`PlantillaAdmin`, `PlantillaPublica`) |
| **Pages** | Pantallas enlazadas a rutas en `App.jsx` |

Otros directorios relevantes:

| Carpeta | Rol |
|---------|-----|
| `src/data/` | Textos locales del blog. El catálogo y las citas salen de la API |
| `src/services/` | Lógica CRUD y reglas de negocio sin JSX |
| `src/context/` | Proveedores de estado global |
| `src/utils/` | Validaciones, fechas, precios y helpers |
| `src/constants/` | Rutas y enlaces de navegación por rol |
| `src/test/` | Configuración compartida de Vitest (`setup.js`) |

```text
src/
├── components/
│   ├── atoms/
│   ├── molecules/
│   ├── organisms/
│   └── templates/
├── pages/
├── services/
├── context/
├── utils/
├── data/
├── constants/
├── assets/
└── test/
public/          # Favicon e íconos estáticos
```

---

## Instalación

Requisitos: **Node.js 20.19+** o **22.12+** (compatible con Vite 8, según la [documentación oficial de Vite](https://vite.dev/guide/#)) y **npm**.

```bash
git clone https://github.com/DC-mati/Vet-San-Marcos-React.git
cd Vet-San-Marcos-React
npm ci
copy .env.example .env
```

Clona la rama `main` (predeterminada). El backend se obtiene por separado desde [hanaeruu/Vet-San-Marcos-Backend](https://github.com/hanaeruu/Vet-San-Marcos-Backend).

---

## Ejecución

Modo desarrollo:

```bash
npm run dev
```

Abre en el navegador la URL que muestra Vite en consola (habitualmente `http://localhost:5173`).

En desarrollo la aplicación vive en `http://localhost:5173/` y se puede recargar `/dueno`, `/login` o un panel. El build de producción usa la raíz `/`. Nginx entrega `index.html` cuando el navegador recarga una ruta de React.

Para generar el build que Nginx publica, Axios debe llamar a `/api`. En PowerShell:

```powershell
$env:VITE_API_BASE_URL='/api'
npm run build
npm run preview
```

En bash: `VITE_API_BASE_URL=/api npm run build`. El `.env` de desarrollo puede seguir apuntando al túnel y no se modifica con este comando.

Lint:

```bash
npm run lint
```

---

## Pruebas unitarias

La suite activa utiliza **Vitest**, **Testing Library** y el patrón **Arrange, Act, Assert** en español. Cada archivo `.test.js` o `.test.jsx` está junto al módulo que verifica.

La suite cubre servicios, utilidades, el manejo de errores HTTP y que la agenda no ofrezca proponer un horario.

```bash
npm run test:run
npm run test:cov
```

El informe HTML de cobertura se genera en `coverage/` (excluido de Git). No se publica en el repositorio.

---

## Integrantes del Grupo 9

| Integrante | Correo institucional |
|------------|-------------------|
| Hanael Echeverría | ha.echeverria@duocuc.cl |
| Matías Soto | mat.sotoz@duocuc.cl |

---

## Bitácora de desarrollo

Registro del trabajo anterior. Los enlaces apuntan al repositorio histórico. La entrega EFT se clona desde **`main`** en `DC-mati/Vet-San-Marcos-React` y `hanaeruu/Vet-San-Marcos-Backend`.

| Fecha | Responsable | Actividad realizada | Evidencia |
|-------|-------------|---------------------|-----------|
| 2026-09-22 | Matías Soto | Creación del repositorio e inicio del proyecto | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/1459572) |
| 2026-09-22 | Hanael Echeverría | Actualización del README y documentación inicial | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/dc6d7d6) |
| 2026-09-29 a 2026-10-12 | Matías Soto | Incorporación de assets y avance del sitio público | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/8066b49) |
| 2026-10-13 | Matías Soto | Rama de trabajo y ajustes de título de la aplicación | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/a5bce01) |
| 2026-10-23 | Matías Soto | Vista home de la veterinaria y pruebas asociadas | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/9d9d491) |
| 2026-10-23 | Hanael Echeverría | Catálogo, solicitud de citas, CRUD y ampliación de pruebas | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/7095ee2) |
| 2026-10-23 | Hanael Echeverría | Layout responsive y corrección de ancho global | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/f4c1106) |
| 2026-10-23 | Hanael Echeverría | README público y exclusión de documentación privada | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/6b70ae9) |
| 2026-10-23 | Hanael Echeverría | Navegación pública e enlaces internos | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/a3ff840) |
| 2026-10-23 | Hanael Echeverría | Diseño y alineación de categorías | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/73ef16b) |
| 2026-10-23 | Hanael Echeverría | Dashboard del dueño y mis citas privadas | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/1229212) |
| 2026-10-23 | Hanael Echeverría | Unificación de dashboards y flujo privado del dueño | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/4f7aee1) |
| 2026-10-23 | Hanael Echeverría | Mascotas, inventario y paneles ampliados | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/cc4bf4a) |
| 2026-10-23 | Hanael Echeverría | Refuerzo de auth, citas y mascotas para QA | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/1b0623f) |
| 2026-10-24 | Hanael Echeverría | Navegación admin en recepción y textos del sitio | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/a4f05df) |
| 2026-10-24 | Hanael Echeverría | Catálogo del dueño dentro del panel privado | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/72853f5) |
| 2026-10-24 | Hanael Echeverría | Estabilización de pruebas y localStorage en Vitest | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/5d96f92) |
| 2026-10-24 | Hanael Echeverría | Suite reducida a 10 pruebas con formato AAA | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/fdfdc22) |
| 2026-10-24 | Hanael Echeverría | README profesional, identificación Grupo 9 y favicon inicial | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/9c1f06c) |
| 2026-10-24 | Hanael Echeverría | Ajuste del favicon con el logo completo del sitio | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/2cec397) |
| 2026-10-24 | Hanael Echeverría | Ajustes finales: favicon con símbolo, recepción, validación de citas y requisito Node | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/376c75d) |
| 2026-10-24 | Hanael Echeverría | Flujo público de solicitud de cita en dos etapas con registro integrado | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/934a3f1) |
| 2026-10-24 | Hanael Echeverría | Estabilización del flujo público tras registro y limpieza de redirecciones | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/9a1297c) |
| 2026-10-24 | Hanael Echeverría | Confirmación de citas desde el panel del dueño y sincronización de estado | [Ver commit](https://github.com/DC-mati/Vet-San-Marcos-React/commit/371da3b) |
| 2026-10-25 | Hanael Echeverría | Integración de RamaHana en main para entrega final del Grupo 9 | Ver merge en `main` |

---

## Cuentas

El inicio de sesión usa las cuentas guardadas en PostgreSQL. La contraseña de la maqueta anterior no abre la API. Una sesión válida se conserva al recargar mientras el JWT no venza.

---

## Conexión con la API

El frontend habla con el backend real mediante Axios. En Windows, `VITE_API_BASE_URL` apunta a `http://127.0.0.1:3001/api`. El puerto 3000 de Windows no se usa. El build que Nginx ya sirve usa `/api`.

Copia `.env.example` a `.env` antes de `npm run dev`.

Flujos conectados: registro, inicio de sesión, recuperación de sesión con `GET /api/v1/auth/me`, cierre de sesión local, catálogo de servicios, mascotas, citas, inventario, mensajes de contacto y usuarios de administración.

El blog usa contenido estático en el frontend. La pantalla de citas no ofrece «Proponer horario»: ese estado no existe en PostgreSQL. Recepción y administración confirman con un veterinario o cancelan la cita.

Los DTO traducen la respuesta de Express al estado de React. Un HTTP 409, por ejemplo un veterinario con el horario ocupado, se muestra con el texto que envía la API. Swagger se abre en `/api/docs/` del mismo host. En público es `http://IP_PUBLICA_EC2/api/docs/`. Por el túnel de desarrollo es `http://127.0.0.1:3001/api/docs/`.

## Direcciones

| Uso | Dirección |
|---|---|
| Frontend público | `http://IP_PUBLICA_EC2/` |
| API pública | `http://IP_PUBLICA_EC2/api` |
| Swagger público | `http://IP_PUBLICA_EC2/api/docs/` |
| React en desarrollo | `http://localhost:5173/` |
| API por el túnel | `http://127.0.0.1:3001/api` |

La IP pública la muestra AWS Academy y cambia al reiniciar el laboratorio. Si el laboratorio está apagado, esas direcciones no responden. HTTP no cifra las credenciales.

## Limitaciones técnicas

- La publicación pública es HTTP temporal. No cifra contraseñas ni el JWT.
- No hay pagos en línea ni notificaciones por correo o SMS.
- Para editar mascotas, RDS debe conceder `UPDATE` sobre `mascotas` a la cuenta de la aplicación.
- El catálogo público solo muestra servicios activos. El personal autenticado también ve los inactivos.
