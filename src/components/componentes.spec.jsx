// Pruebas de componentes de presentación (Atomic Design): verifican que
// muestren lo que reciben por props y respondan a los eventos.
import { MemoryRouter } from "react-router-dom";
import Boton from "./atoms/Boton";
import Input from "./atoms/Input";
import Titulo from "./atoms/Titulo";
import TarjetaProducto from "./molecules/TarjetaProducto";
import { montar, clic } from "../test/montar";

describe("Componentes de presentación", () => {
  let vista;
  afterEach(() => vista.desmontar());

  describe("Boton", () => {
    it("muestra su texto, aplica la clase y ejecuta onClick", () => {
      const alPulsar = jasmine.createSpy("onClick");
      vista = montar(<Boton onClick={alPulsar} className="grande">Comprar</Boton>);
      const boton = vista.contenedor.querySelector("button");
      expect(boton.textContent).toBe("Comprar");
      expect(boton.className).toBe("boton grande");
      expect(boton.type).toBe("button");
      clic(boton);
      expect(alPulsar).toHaveBeenCalledTimes(1);
    });
  });

  describe("Input", () => {
    it("muestra la etiqueta y el mensaje de error recibido", () => {
      vista = montar(<Input label="Correo" name="correo" value="" onChange={() => {}} error="Campo obligatorio" />);
      expect(vista.contenedor.querySelector("label").textContent).toBe("Correo");
      expect(vista.contenedor.querySelector("input").name).toBe("correo");
      expect(vista.contenedor.querySelector("span").textContent).toBe("Campo obligatorio");
    });

    it("no muestra mensaje si no hay error", () => {
      vista = montar(<Input label="Correo" name="correo" value="" onChange={() => {}} />);
      expect(vista.contenedor.querySelector("span")).toBeNull();
    });
  });

  describe("Titulo", () => {
    it("usa el nivel de encabezado indicado", () => {
      vista = montar(<Titulo nivel={1}>Ferretería Los Maestros</Titulo>);
      expect(vista.contenedor.querySelector("h1").textContent).toBe("Ferretería Los Maestros");
    });
  });

  describe("TarjetaProducto", () => {
    const producto = {
      id: 7, nombre: "Martillo carpintero", descripcion: "Mango de goma",
      precio: 8990, imagen: "data:image/gif;base64,R0lGODlhAQABAAAAACw=",
    };

    it("muestra nombre, descripción, precio formateado y enlace al detalle", () => {
      vista = montar(<MemoryRouter><TarjetaProducto producto={producto} /></MemoryRouter>);
      const tarjeta = vista.contenedor.querySelector("article");
      expect(tarjeta.querySelector("h3").textContent).toBe("Martillo carpintero");
      expect(tarjeta.querySelector(".precio").textContent).toBe("$" + (8990).toLocaleString("es-CL"));
      expect(tarjeta.querySelector("img").alt).toBe("Martillo carpintero");
      expect(tarjeta.querySelector("a").getAttribute("href")).toBe("/producto/7");
    });
  });
});
