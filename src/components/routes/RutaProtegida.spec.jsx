// Pruebas de RutaProtegida: restringe pantallas según la sesión y el rol.
// La sesión se simula guardando el usuario en localStorage, igual que lo hace
// AuthContext al iniciar sesión (así también se prueba que sobrevive a una recarga).
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "../../context/AuthContext";
import RutaProtegida from "./RutaProtegida";
import { montar } from "../../test/montar";

function app(rutaInicial) {
  return (
    <AuthProvider>
      <MemoryRouter initialEntries={[rutaInicial]}>
        <Routes>
          <Route path="/" element={<p>Inicio</p>} />
          <Route path="/login" element={<p>Pantalla de login</p>} />
          <Route path="/perfil" element={<RutaProtegida><p>Mi perfil</p></RutaProtegida>} />
          <Route path="/panel" element={<RutaProtegida adminOnly><p>Panel de administración</p></RutaProtegida>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

function iniciarSesionComo(rol) {
  localStorage.setItem("usuario", JSON.stringify({ nombre: "Prueba", correo: "prueba@correo.cl", rol }));
}

describe("RutaProtegida", () => {
  let vista;

  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vista.desmontar();
    localStorage.clear();
  });

  it("redirige al login si no hay sesión", () => {
    vista = montar(app("/perfil"));
    expect(vista.contenedor.textContent).toBe("Pantalla de login");
  });

  it("muestra la pantalla privada a un cliente con sesión", () => {
    iniciarSesionComo("cliente");
    vista = montar(app("/perfil"));
    expect(vista.contenedor.textContent).toBe("Mi perfil");
  });

  it("devuelve al inicio a un cliente que intenta entrar al panel", () => {
    iniciarSesionComo("cliente");
    vista = montar(app("/panel"));
    expect(vista.contenedor.textContent).toBe("Inicio");
  });

  it("permite al administrador entrar al panel", () => {
    iniciarSesionComo("admin");
    vista = montar(app("/panel"));
    expect(vista.contenedor.textContent).toBe("Panel de administración");
  });
});
