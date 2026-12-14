// Pruebas de la página Carrito: cálculo del total, restricciones por rol
// y creación del pedido (VentaService simulado con un espía, sin backend).
import { useEffect } from "react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "../context/AuthContext";
import { CarritoProvider, useCarrito } from "../context/CarritoContext";
import VentaService from "../services/VentaService";
import Carrito from "./Carrito";
import { montar, clic, esperar, botonConTexto } from "../test/montar";

// Imagen mínima (1 píxel) para no depender de archivos de public/img
const IMAGEN = "data:image/gif;base64,R0lGODlhAQABAAAAACw=";

// Carga productos en el carrito antes de mostrar la página
function ConProductos({ children }) {
  const { agregarAlCarrito } = useCarrito();
  useEffect(() => {
    agregarAlCarrito({ id: 1, nombre: "Taladro percutor 750W", precio: 49990, imagen: IMAGEN }, 1);
    agregarAlCarrito({ id: 2, nombre: "Martillo carpintero", precio: 8990, imagen: IMAGEN }, 2);
  }, []);
  return children;
}

function app() {
  return (
    <AuthProvider>
      <CarritoProvider>
        <MemoryRouter initialEntries={["/carrito"]}>
          <Routes>
            <Route path="/carrito" element={<ConProductos><Carrito /></ConProductos>} />
            <Route path="/login" element={<p>Pantalla de login</p>} />
          </Routes>
        </MemoryRouter>
      </CarritoProvider>
    </AuthProvider>
  );
}

function iniciarSesionComo(rol) {
  localStorage.setItem("usuario", JSON.stringify({ nombre: "Prueba", correo: "prueba@correo.cl", rol }));
}

describe("Página Carrito", () => {
  let vista;

  beforeEach(() => localStorage.clear());
  afterEach(() => {
    vista.desmontar();
    localStorage.clear();
  });

  it("calcula la cantidad de productos y el total del pedido", () => {
    vista = montar(app());
    const resumen = vista.contenedor.querySelector(".carrito-resumen").textContent;
    expect(resumen).toContain("Productos: 3");
    // 49.990 + 2 x 8.990 = 67.970
    expect(vista.contenedor.querySelector(".carrito-total").textContent)
      .toBe("Total: $" + (67970).toLocaleString("es-CL"));
  });

  it("sin sesión pide iniciar sesión y el botón lleva al login", () => {
    vista = montar(app());
    expect(vista.contenedor.textContent).toContain("Para confirmar tu pedido debes iniciar sesión");
    clic(botonConTexto(vista.contenedor, "Confirmar pedido"));
    expect(vista.contenedor.textContent).toBe("Pantalla de login");
  });

  it("al administrador le desactiva el botón Confirmar pedido", () => {
    iniciarSesionComo("admin");
    vista = montar(app());
    expect(botonConTexto(vista.contenedor, "Confirmar pedido").disabled).toBeTrue();
    expect(vista.contenedor.textContent).toContain("Las ventas se registran desde");
  });

  it("un cliente confirma el pedido: se envía la venta y el carrito se vacía", async () => {
    iniciarSesionComo("cliente");
    spyOn(VentaService, "create").and.returnValue(Promise.resolve({ data: { id: 15 } }));
    vista = montar(app());

    clic(botonConTexto(vista.contenedor, "Confirmar pedido"));
    await esperar();

    expect(VentaService.create).toHaveBeenCalledWith({
      cantidadProductos: 3, total: 67970, metodoPago: "Debito",
    });
    expect(vista.contenedor.textContent).toContain("¡Pedido registrado con éxito! Tu número de pedido es #15");
    expect(vista.contenedor.textContent).toContain("Tu carrito está vacío.");
  });

  it("vaciar carrito deja el carrito vacío", () => {
    vista = montar(app());
    clic(botonConTexto(vista.contenedor, "Vaciar carrito"));
    expect(vista.contenedor.textContent).toContain("Tu carrito está vacío.");
  });
});
