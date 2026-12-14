// Pruebas del contexto del carrito: estado compartido y sus funciones.
import { CarritoProvider, useCarrito } from "./CarritoContext";
import { montar, clic, botonConTexto } from "../test/montar";

// Componente de prueba que usa el carrito y muestra su contenido en el DOM
function VistaCarrito({ producto, cantidad }) {
  const { carrito, agregarAlCarrito, vaciarCarrito } = useCarrito();
  return (
    <div>
      <button onClick={() => agregarAlCarrito(producto, cantidad)}>Agregar</button>
      <button onClick={vaciarCarrito}>Vaciar</button>
      <ul>
        {carrito.map((item) => (
          <li key={item.id}>{item.nombre} x {item.cantidad}</li>
        ))}
      </ul>
    </div>
  );
}

describe("CarritoContext", () => {
  const taladro = { id: 1, nombre: "Taladro percutor 750W", precio: 49990 };
  let vista;

  beforeEach(() => {
    vista = montar(
      <CarritoProvider>
        <VistaCarrito producto={taladro} cantidad="2" />
      </CarritoProvider>
    );
  });

  afterEach(() => vista.desmontar());

  it("comienza vacío", () => {
    expect(vista.contenedor.querySelectorAll("li").length).toBe(0);
  });

  it("agrega un producto con la cantidad convertida a número", () => {
    clic(botonConTexto(vista.contenedor, "Agregar"));
    const items = vista.contenedor.querySelectorAll("li");
    expect(items.length).toBe(1);
    expect(items[0].textContent).toBe("Taladro percutor 750W x 2");
  });

  it("suma la cantidad si el producto ya estaba, sin duplicarlo", () => {
    clic(botonConTexto(vista.contenedor, "Agregar"));
    clic(botonConTexto(vista.contenedor, "Agregar"));
    const items = vista.contenedor.querySelectorAll("li");
    expect(items.length).toBe(1);
    expect(items[0].textContent).toBe("Taladro percutor 750W x 4");
  });

  it("vaciarCarrito quita todos los productos", () => {
    clic(botonConTexto(vista.contenedor, "Agregar"));
    clic(botonConTexto(vista.contenedor, "Vaciar"));
    expect(vista.contenedor.querySelectorAll("li").length).toBe(0);
  });
});
