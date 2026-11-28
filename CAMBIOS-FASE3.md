# Fase 3 – Integración Full Stack (Guía 3.2.2 aplicada a Producto, Cliente y Venta)

## Cómo usarlo
1. Backend levantado en IntelliJ (puerto 8080) y MySQL encendido en XAMPP.
2. En esta carpeta: `npm install` y luego `npm run dev` → http://localhost:5173
3. Iniciar sesión con `admin@losmaestros.cl` / `Admin123` → menú **Panel**.

## Archivos nuevos
| Archivo | Para qué |
|---------|----------|
| `src/services/api.js` | Instancia de axios. Agrega `Authorization: Bearer <token>` a cada petición y cierra la sesión si el backend responde 401. |
| `src/services/AuthService.js` | `login()` → `POST /api/auth/login` |
| `src/services/ProductoService.js` | `getAll, getById, create, update, delete` → `/api/productos` |
| `src/services/ClienteService.js` | Lo mismo → `/api/clientes` |
| `src/services/VentaService.js` | Lo mismo → `/api/ventas` |
| `src/components/productos/ProductoList.jsx`, `ProductoForm.jsx` | Tabla con Editar/Eliminar y formulario de crear/editar. |
| `src/components/clientes/ClienteList.jsx`, `ClienteForm.jsx` | Ídem para clientes. |
| `src/components/ventas/VentaList.jsx`, `VentaForm.jsx` | Ídem para ventas (el cliente se elige de una lista). |

`getAll()` saca el arreglo de la respuesta HATEOAS (`_embedded.productos`), así los componentes usan `response.data` igual que en la guía.

## Archivos modificados
| Archivo | Cambio |
|---------|--------|
| `package.json` | + `axios` |
| `src/App.jsx` | `BrowserRouter` + `Routes` + `Route` con los 3 CRUD bajo `/admin/...` (solo admin). |
| `src/main.jsx` | Se quitó el `BrowserRouter` (ahora está en `App.jsx`). |
| `src/context/AuthContext.jsx` | Login real contra el backend; guarda el token en `localStorage`. |
| `src/context/ProductosContext.jsx` | El catálogo se carga desde `GET /api/productos` (ya no desde `data/productos.js`). |
| `src/pages/Login.jsx` | `await iniciarSesion(...)`. |
| `src/pages/Registro.jsx` | Guarda el cliente con `POST /api/clientes`, sin enviar las contraseñas. |
| `src/pages/Panel.jsx` | Ahora es el menú de acceso a los 3 CRUD. |
| `src/pages/Productos.jsx`, `src/pages/Producto.jsx` | Muestran "Cargando…" y los errores de conexión. |

## Rutas
| Ruta | Pantalla |
|------|----------|
| `/admin/productos` · `/admin/productos/nuevo` · `/admin/productos/editar/:id` | CRUD Productos |
| `/admin/clientes` · `/admin/clientes/nuevo` · `/admin/clientes/editar/:id` | CRUD Clientes |
| `/admin/ventas` · `/admin/ventas/nuevo` · `/admin/ventas/editar/:id` | CRUD Ventas |

## Backend
No requiere cambios: `CorsConfig` (puertos 5173 y 3000, métodos GET/POST/PUT/DELETE, headers `*`) y la seguridad JWT ya vienen de la corrección de las Fases 1 y 2.

## Limitaciones conocidas
- Solo el administrador puede iniciar sesión. Los clientes que se registran quedan guardados en la BD, pero no tienen contraseña en el backend.
- El carrito sigue simulando la compra: no crea una venta. Las ventas se registran desde el panel.
