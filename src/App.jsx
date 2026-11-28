import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

// Organismos
import Header from "./components/organisms/Header";
import Footer from "./components/organisms/Footer";
import RutaProtegida from "./components/routes/RutaProtegida";

// Páginas
import Index from "./pages/Index";
import Productos from "./pages/Productos";
import Producto from "./pages/Producto";
import Login from "./pages/Login";
import Registro from "./pages/Registro";
import Panel from "./pages/Panel";
import Carrito from "./pages/Carrito";
import Perfil from "./pages/Perfil";
import Error404 from "./pages/Error404";

// CRUD conectados al backend (Guía 3.2.2)
import ProductoList from "./components/productos/ProductoList";
import ProductoForm from "./components/productos/ProductoForm";
import ClienteList from "./components/clientes/ClienteList";
import ClienteForm from "./components/clientes/ClienteForm";
import VentaList from "./components/ventas/VentaList";
import VentaForm from "./components/ventas/VentaForm";
import MensajeList from "./components/mensajes/MensajeList";

// Envuelve una pantalla para que solo la vea el administrador
const soloAdmin = (componente) => <RutaProtegida adminOnly>{componente}</RutaProtegida>;

function App() {
  return (
    <Router>
      <Header />

      <Routes>
        {/* Rutas Públicas */}
        <Route path="/" element={<Index />} />
        <Route path="/productos" element={<Productos />} />
        <Route path="/producto/:id" element={<Producto />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/carrito" element={<Carrito />} />

        {/* Rutas Protegidas (Requieren sesión) */}
        <Route path="/perfil" element={<RutaProtegida><Perfil /></RutaProtegida>} />

        {/* Panel de administración (Requiere sesión y rol de admin) */}
        <Route path="/panel" element={soloAdmin(<Panel />)} />

        {/* CRUD Productos */}
        <Route path="/admin/productos" element={soloAdmin(<ProductoList />)} />
        <Route path="/admin/productos/nuevo" element={soloAdmin(<ProductoForm />)} />
        <Route path="/admin/productos/editar/:id" element={soloAdmin(<ProductoForm />)} />

        {/* CRUD Clientes */}
        <Route path="/admin/clientes" element={soloAdmin(<ClienteList />)} />
        <Route path="/admin/clientes/nuevo" element={soloAdmin(<ClienteForm />)} />
        <Route path="/admin/clientes/editar/:id" element={soloAdmin(<ClienteForm />)} />

        {/* CRUD Ventas */}
        <Route path="/admin/ventas" element={soloAdmin(<VentaList />)} />
        <Route path="/admin/ventas/nuevo" element={soloAdmin(<VentaForm />)} />
        <Route path="/admin/ventas/editar/:id" element={soloAdmin(<VentaForm />)} />

        {/* Mensajes de contacto */}
        <Route path="/admin/mensajes" element={soloAdmin(<MensajeList />)} />

        {/* Ruta para error 404 (debe ir al final) */}
        <Route path="*" element={<Error404 />} />
      </Routes>

      <Footer />
    </Router>
  );
}

export default App;
