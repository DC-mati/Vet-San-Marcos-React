<p align="center">
  <img src="src/assets/logo-san-marcos.png" alt="Logo Veterinaria San Marcos" width="220" />
</p>

# Veterinaria San Marcos — Frontend

Aplicación web para la gestión de servicios veterinarios, mascotas y solicitudes de citas. Está desarrollada con React, Vite, React Router, Axios y React Bootstrap.

## Repositorios oficiales

- **Frontend:** [DC-mati/Vet-San-Marcos-React](https://github.com/DC-mati/Vet-San-Marcos-React)
- **Backend:** [hanaeruu/Vet-San-Marcos-Backend](https://github.com/hanaeruu/Vet-San-Marcos-Backend)

La rama principal y predeterminada es `main`. La rama `mati-eft-base` es una rama de trabajo de origen para Pull Requests cuyo destino debe ser `main`; no reemplaza la rama principal ni representa un despliegue.

## Tecnologías

- React y JavaScript (JSX).
- Vite 8.
- React Router.
- Bootstrap y React Bootstrap.
- Axios con interceptores para autenticación y errores HTTP.
- Context API para estado compartido.
- Vitest y Testing Library para pruebas.
- Oxlint para análisis estático.

## Requisitos

- Node.js `20.19+` o `22.12+`.
- npm.
- Acceso al backend Express y PostgreSQL para probar las funciones conectadas a la API.

## Instalación

Clona el repositorio oficial desde su rama predeterminada `main`:

```bash
git clone https://github.com/DC-mati/Vet-San-Marcos-React.git
cd Vet-San-Marcos-React
npm ci
```

Crea el archivo local de variables de entorno:

**PowerShell:**

```powershell
Copy-Item .env.example .env
```

**Linux/macOS:**

```bash
cp .env.example .env
```

El archivo `.env` no se versiona. Ajusta `VITE_API_BASE_URL` según el entorno donde esté disponible el backend.

## Conexión con el backend

El cliente HTTP está centralizado en `src/api/clienteAxios.js`. La variable `VITE_API_BASE_URL` define la dirección base y, si no está presente, se utiliza `/api/v1`.

| Entorno | Valor de `VITE_API_BASE_URL` |
|---|---|
| Desarrollo mediante túnel SSH | `http://127.0.0.1:3001/api/v1` |
| Desarrollo con backend local en puerto 3000 | `http://127.0.0.1:3000/api/v1` |
| Build servido por Nginx junto a Express | `/api/v1` |

Para desarrollo con el túnel SSH configurado en `.env.example`, conserva:

```env
VITE_API_BASE_URL=http://127.0.0.1:3001/api/v1
```

Para usar el backend local en Docker, cambia el valor en tu `.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:3000/api/v1
```

Para generar el build destinado a Nginx, configura la ruta relativa en PowerShell:

```powershell
$env:VITE_API_BASE_URL='/api/v1'
npm run build
```

En Linux/macOS:

```bash
VITE_API_BASE_URL=/api/v1 npm run build
```

El backend debe permitir el origen del frontend mediante `FRONTEND_URL` y su configuración CORS. No se deben escribir tokens, contraseñas ni direcciones privadas en el código fuente.

## Ejecución y compilación

Iniciar Vite en desarrollo:

```bash
npm run dev
```

La dirección habitual es `http://localhost:5173/`.

Generar el build de producción:

```bash
npm run build
```

Probar localmente el build:

```bash
npm run preview
```

El build de EC2 utiliza la raíz `/`. La configuración también permite establecer `VITE_BASE` para una publicación bajo una subruta, por ejemplo GitHub Pages.

## Scripts npm

| Comando | Función |
|---|---|
| `npm run dev` | Inicia Vite en desarrollo. |
| `npm run build` | Genera los archivos de producción en `dist/`. |
| `npm run preview` | Previsualiza el build. |
| `npm run lint` | Ejecuta Oxlint. |
| `npm run test` | Abre Vitest en modo interactivo. |
| `npm run test:run` | Ejecuta la suite de pruebas una vez. |
| `npm run test:cov` | Ejecuta las pruebas con cobertura. |

La carpeta `dist/` y los informes de cobertura no se versionan.

## Funcionalidades y rutas

### Sitio público

| Ruta | Pantalla |
|---|---|
| `/` | Inicio. |
| `/nosotros` | Información de la veterinaria. |
| `/contacto` | Formulario de contacto. |
| `/servicios` | Catálogo de servicios. |
| `/categorias` | Categorías del catálogo. |
| `/servicios/:codigo` | Detalle de un servicio. |
| `/blog` | Blog informativo. |
| `/blog/:id` | Detalle de una entrada. |
| `/login` | Inicio de sesión. |
| `/registro` | Registro de dueño. |
| `/solicitar-cita` | Solicitud pública de cita. |

### Dueño de mascota

- Dashboard personal.
- Consulta de mascotas propias.
- Catálogo y detalle de servicios.
- Solicitud de citas y pantallas de confirmación, éxito y error.
- Consulta de citas propias.

Rutas principales: `/dueno`, `/dueno/mis-citas`, `/dueno/mis-mascotas`, `/dueno/catalogo` y `/dueno/solicitar-cita`.

### Recepción

- Panel de recepción.
- Consulta de agenda y solicitudes.
- Consulta de pacientes.

Rutas: `/recepcion` y `/recepcion/pacientes`.

### Veterinario y técnico

- Panel de veterinario: `/veterinario`.
- Panel de técnico: `/tecnico`.

### Administrador

- Dashboard: `/admin`.
- Servicios: `/admin/servicios`.
- Citas: `/admin/citas`.
- Usuarios: `/admin/usuarios`.
- Inventario: `/admin/inventario`.
- Reportes: `/admin/reportes`.
- Recepción: `/admin/recepcion`.

Las rutas privadas utilizan controles de sesión y rol en React. La autorización definitiva de cada operación también debe ser aplicada por el backend; la interfaz no sustituye los permisos del servidor.

## Integración con la API

El frontend utiliza Axios y el prefijo versionado `/api/v1`. El interceptor de solicitudes agrega el Bearer JWT cuando existe una sesión vigente. El interceptor de respuestas traduce errores y gestiona la expiración de la sesión.

Módulos conectados a la API incluyen:

- Registro e inicio de sesión.
- Recuperación de sesión mediante `GET /auth/me`.
- Servicios.
- Mascotas.
- Citas.
- Usuarios.
- Contacto.

### Formulario de contacto

El formulario de `/contacto` utiliza `src/services/contactoService.js` y envía las consultas mediante Axios a `POST /contacto`.

El mensaje se persiste en PostgreSQL a través del backend. Los campos incluyen nombre, correo, motivo, mensaje y teléfono opcional; el teléfono se incorpora al texto enviado. El formulario muestra estados de envío, confirmación o error y se limpia cuando el envío es exitoso.

Los mensajes de contacto no se guardan en `localStorage`.

La consulta y administración de mensajes corresponde al backend y requiere autorización de administrador.

### Persistencia local y límites

La sesión se conserva en el navegador mediante el mecanismo de sesión de la aplicación. No debe confundirse ese almacenamiento con la persistencia de los datos del negocio.

El inventario y algunos datos informativos del frontend conservan lógica local y no deben describirse como inventario persistente en PostgreSQL mientras no estén conectados a los endpoints correspondientes. El backend y su README describen las operaciones realmente disponibles en la API.

## Organización del código

La interfaz sigue una estructura inspirada en Atomic Design:

| Directorio | Responsabilidad |
|---|---|
| `src/components/atoms/` | Elementos básicos reutilizables. |
| `src/components/molecules/` | Combinaciones de componentes. |
| `src/components/organisms/` | Secciones funcionales completas. |
| `src/components/templates/` | Plantillas y layouts. |
| `src/pages/` | Pantallas asociadas a rutas. |
| `src/services/` | Servicios de negocio y llamadas a API. |
| `src/api/` | Axios, sesión y traducción de errores. |
| `src/context/` | Estado compartido. |
| `src/utils/` | Validaciones y utilidades. |
| `src/data/` | Contenido local del proyecto. |
| `src/assets/` | Imágenes y recursos. |
| `src/test/` | Configuración común de pruebas. |

## Pruebas y calidad

Ejecutar todas las pruebas:

```bash
npm run test:run
```

Ejecutar lint:

```bash
npm run lint
```

Generar build:

```bash
npm run build
```

La suite utiliza Vitest y Testing Library. Las pruebas de servicios simulan las solicitudes HTTP cuando corresponde; no representan por sí solas una prueba de extremo a extremo contra PostgreSQL.

En la validación de M3 de la rama `mati-eft-base` se registraron 24 pruebas aprobadas, lint con cero errores y build exitoso. Los warnings de lint y el aviso de tamaño del bundle deben revisarse según el resultado de cada ejecución.

## Despliegue de referencia: AWS Academy

La publicación de referencia utiliza Nginx para servir los archivos de React y reenviar `/api` al backend Express. El frontend de producción utiliza una URL relativa `/api/v1`, para que navegador y API compartan el mismo origen.

La IP pública de EC2 puede cambiar al reiniciar el laboratorio. Para consultarla:

1. Inicia AWS Academy.
2. Abre la consola EC2.
3. Selecciona la instancia correspondiente.
4. Consulta **Public IPv4 address**.

Con la IP vigente, las direcciones de referencia son:

| Recurso | Dirección |
|---|---|
| Frontend | `http://IP_PUBLICA_EC2/` |
| API | `http://IP_PUBLICA_EC2/api` |
| Swagger | `http://IP_PUBLICA_EC2/api/docs/` |

La documentación de Swagger se genera desde el backend. Si el laboratorio está apagado, el frontend y la API publicados pueden dejar de responder.

La publicación histórica de EP3 utilizó HTTP, que no cifra contraseñas ni JWT. No debe usarse para datos sensibles ni credenciales reales. Esta rama de trabajo no declara un despliegue nuevo en AWS.

## Documentación del EFT

Los enlaces definitivos de Drive y del video MP4 se incorporarán después de que el equipo termine la integración, prepare los documentos y grabe la presentación.

No se publican enlaces provisionales ni inventados. El acta de traspaso de Matías se mantiene en el repositorio backend:

[Acta de traspaso](https://github.com/hanaeruu/Vet-San-Marcos-Backend/blob/mati-eft-base/docs/EFT_TRASPASO_MATIAS.md).

## Integrantes — Grupo 9

- Hanael Echeverría
- Matías Soto