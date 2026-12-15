<p align="center">
  <img src="src/assets/logo-san-marcos.png" alt="Logo Veterinaria San Marcos" width="220" />
</p>

# Veterinaria San Marcos

**Duoc UC · DSY1104 Desarrollo Fullstack II · Sección 003D · Grupo 9 · Evaluación Final Transversal (EFT)**

Aplicación web para la gestión de servicios veterinarios, mascotas y solicitudes de citas. El equipo formado por Hanael Echeverría y Matías Soto desarrolló el sistema con React, Vite, Bootstrap, Express, JWT y PostgreSQL. La interfaz es responsive y organiza el trabajo según el rol de cada usuario.

Este README documenta la **versión definitiva del EFT** en las ramas `main` oficiales, su ejecución local para la presentación y la infraestructura de despliegue configurada en AWS Academy como parte del proyecto.

Repositorio oficial frontend: [DC-mati/Vet-San-Marcos-React](https://github.com/DC-mati/Vet-San-Marcos-React) (rama **`main`**).
Repositorio oficial backend: [hanaeruu/Vet-San-Marcos-Backend](https://github.com/hanaeruu/Vet-San-Marcos-Backend) (rama **`main`**).

La rama `main` de ambos repositorios concentra el cierre de la Evaluación Final Transversal: paneles por rol, citas persistidas en PostgreSQL, inventario, contacto, autenticación JWT y la pantalla Mi perfil. Las ramas históricas (`hana`, `feature/fase-d-inventario` y otras) quedan como referencia de desarrollo. La entrega y la ejecución actual deben alinearse con `main`.

---

## Cómo ejecutar el EFT en local

Esta es la forma actual de revisar el sistema en un computador de desarrollo.

| Uso | Dirección |
|---|---|
| Frontend (Vite) | `http://127.0.0.1:5173/` |
| API Express | `http://127.0.0.1:3101/` |
| Swagger local | `http://127.0.0.1:3101/api/docs/` |
| PostgreSQL | puerto `5432` |

El frontend escucha en el puerto **5173**. En `vite.config.js`, Vite reenvía `/api` hacia `http://127.0.0.1:3101`. Axios usa `/api/v1` cuando no hay otra base configurada. El backend de este cierre se ejecutó en el puerto **3101** para no chocar con otros programas en Windows. PostgreSQL permanece en **5432**.

El archivo `.env.example` del frontend todavía muestra `http://127.0.0.1:3001/api/v1`. Ese valor corresponde a un **túnel SSH utilizado para acceder a Express en AWS Academy**; no es la dirección de la API en la ejecución local demostrada para el EFT. El `.env.example` del backend declara `PORT=3000` como valor por defecto de Express. En la demostración local se usó el puerto **3101**, de acuerdo con el proxy de Vite.

Requisitos: **Node.js 20.19+** o **22.12+** (según la [documentación oficial de Vite](https://vite.dev/guide/#)) y **npm**.

```bash
git clone https://github.com/DC-mati/Vet-San-Marcos-React.git
cd Vet-San-Marcos-React
npm ci
```

El backend se clona por separado desde [hanaeruu/Vet-San-Marcos-Backend](https://github.com/hanaeruu/Vet-San-Marcos-Backend), rama `main`. Cada proyecto usa su propio archivo de entorno local. No se versionan secretos.

Frontend:

```bash
npm run dev
```

La consola de Vite muestra `http://127.0.0.1:5173/`. En desarrollo se puede recargar `/dueno`, `/login`, `/perfil` u otro panel. El build de producción usa la raíz `/`.

Lint y pruebas:

```bash
npm run lint
npm run test:run
npm run test:cov
```

---

## Funcionalidades

### Sitio público

- Página de inicio
- Catálogo de servicios con búsqueda y filtros por categoría
- Página de categorías
- Detalle de cada servicio
- Blog informativo
- Nosotros y contacto
- Mapa referencial de Rancagua en Contacto (no representa una dirección de calle de la clínica)
- Inicio de sesión y registro de dueños

### Cuenta autenticada

- Pantalla **Mi perfil** en `/perfil`
- Consulta de nombre, correo y rol
- Actualización de nombre y correo mediante `PATCH /api/v1/usuarios/:id`
- El rol se muestra solo lectura. No se modifica desde esta pantalla
- Acceso desde la navegación autenticada de cada rol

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
| Express | API REST del backend oficial |
| PostgreSQL | Persistencia de usuarios, citas, mascotas, inventario y contacto |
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

## Pruebas unitarias

La suite activa utiliza **Vitest**, **Testing Library** y el patrón **Arrange, Act, Assert** en español. Cada archivo `.test.js` o `.test.jsx` está junto al módulo que verifica.

La suite cubre servicios, utilidades, el manejo de errores HTTP, la pantalla Mi perfil, el mapa referencial de Contacto y que la agenda no ofrezca proponer un horario.

En el cierre de este frontend se ejecutó `npm run test:run` con **58 pruebas aprobadas de 58, en 25 archivos de prueba**. El build de Vite (`npm run build`) también terminó de forma correcta. Esos resultados corresponden a la corrida local documentada para esta entrega. En el backend oficial (`hanaeruu/Vet-San-Marcos-Backend`, rama `main`) se verificaron **98 pruebas aprobadas de 98**. La cantidad de pruebas aprobadas no es el porcentaje de cobertura.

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

El trabajo se desarrolló de forma conjunta. La bitácora conserva el registro histórico de commits. No reemplaza la autoría compartida de la entrega.

---

## Cuentas y autenticación

El inicio de sesión usa las cuentas guardadas en PostgreSQL. La API valida el JWT en las rutas protegidas. Una sesión válida se conserva al recargar mientras el token no venza. La contraseña de la maqueta anterior no abre la API actual.

---

## Conexión con la API

El frontend habla con el backend real mediante Axios. Las rutas versionadas viven bajo `/api/v1`. Express también mantiene compatibilidad temporal con el prefijo `/api`.

Flujos conectados en el EFT definitivo:

| Recurso | Rutas principales |
|---------|-------------------|
| Autenticación | `POST /api/v1/auth/registro`, `POST /api/v1/auth/login`, `GET /api/v1/auth/me` |
| Perfil | `GET /api/v1/usuarios/:id`, `PATCH /api/v1/usuarios/:id` (nombre y correo) |
| Usuarios (admin) | `GET /api/v1/usuarios`, `POST /api/v1/usuarios`, `PUT /api/v1/usuarios/:id` (rol) |
| Servicios | `GET /api/v1/servicios` y operaciones autenticadas de alta, edición y baja |
| Mascotas | `GET /api/v1/mascotas`, `POST /api/v1/mascotas`, `PATCH /api/v1/mascotas/:id` |
| Citas | `GET /api/v1/citas`, `POST /api/v1/citas`, `PATCH /api/v1/citas/:id/estado` |
| Inventario | `GET /api/v1/inventario/productos`, alertas y movimientos |
| Contacto | `POST /api/v1/contacto`, listado y cambio de estado para administración |

El blog usa contenido estático en el frontend. La pantalla de citas no ofrece «Proponer horario»: ese estado no existe en PostgreSQL. Recepción y administración confirman con un veterinario o cancelan la cita.

Los DTO traducen la respuesta de Express al estado de React. Un HTTP 409, por ejemplo un veterinario con el horario ocupado, se muestra con el texto que envía la API. Swagger se abre en `/api/docs/` del mismo host de la API. En local: `http://127.0.0.1:3101/api/docs/`.

---

## Despliegue en AWS Academy y demostración local

Como parte del proyecto se configuró un **despliegue en AWS Academy** con React servido mediante Nginx en EC2, la API Express con Swagger y PostgreSQL en Amazon RDS. Esta infraestructura documenta el trabajo de despliegue realizado durante el proyecto. **La demostración de la versión final del EFT se hizo en local**; no se afirma que el entorno temporal de AWS estuviera ejecutando exactamente la misma revisión final de `main`.

Para la presentación final, la versión del sistema contenida en las ramas oficiales `main` se demostró **en un entorno local**, con React en `5173`, Express en `3101` y PostgreSQL en `5432`, debido a las limitaciones de disponibilidad y recursos del laboratorio AWS Academy. Esto no implica que el despliegue de AWS esté accesible permanentemente ni que el video muestre una sesión en la nube.

Las direcciones de AWS solo pueden responder mientras el laboratorio esté encendido y correctamente configurado. La IP pública puede cambiar al reiniciarlo.

| Recurso en AWS Academy | Dirección |
|---|---|
| Frontend publicado en el laboratorio | `http://IP_PUBLICA_EC2/` |
| API publicada en el laboratorio | `http://IP_PUBLICA_EC2/api` |
| Swagger publicado en el laboratorio | `http://IP_PUBLICA_EC2/api/docs/` |
| Túnel SSH usado en Windows | `http://127.0.0.1:3001/api` |

`IP_PUBLICA_EC2` representa la IP asignada por AWS Academy durante una sesión activa. Nginx se utilizó para servir el frontend y `systemd` para iniciar Express. El acceso por HTTP no cifra credenciales y no debe usarse con cuentas ni datos sensibles. El puerto **3001** corresponde al túnel SSH hacia Express en EC2; no es el puerto de la API local del video.

La ejecución local indicada al comienzo de este README es la utilizada para demostrar el sistema final. Los detalles de AWS se conservan para documentar la infraestructura configurada durante el proyecto.

---

## Entrega y evidencias

La carpeta principal de entrega del **Grupo 9** está en Google Drive. Allí se organizan la documentación del proyecto, los archivos ZIP del frontend y del backend, el ERS final, el manual de usuario, el informe de cobertura de testing y la presentación EFT en video.

[Documentación y evidencias del EFT](https://drive.google.com/drive/folders/1wFuyeE7WMZUbCEmJbqaacSZsU9rXCeDW?usp=sharing)

[Presentación EFT - video grupal](https://drive.google.com/file/d/15-JfyAznDlqUYDHu3cuexG7ruQMpHOGC/view?usp=sharing)

---

## Bitácora de desarrollo

Registro del trabajo anterior. Los enlaces apuntan a commits históricos. La entrega EFT se clona desde **`main`** en `DC-mati/Vet-San-Marcos-React` y `hanaeruu/Vet-San-Marcos-Backend`.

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

## Limitaciones técnicas

- La versión final del EFT se demostró en local sobre las ramas `main`. El acceso a AWS Academy depende de la disponibilidad y los recursos del laboratorio.
- No hay pagos en línea ni notificaciones por correo o SMS.
- Para editar mascotas, PostgreSQL debe conceder `UPDATE` sobre `mascotas` a la cuenta de la aplicación.
- El catálogo público solo muestra servicios activos. El personal autenticado también ve los inactivos.
- Contacto muestra un mapa referencial de Rancagua. El proyecto no registra una dirección de calle de la clínica.
