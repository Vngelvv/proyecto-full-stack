// Utilidades compartidas por las pruebas (no es un archivo de prueba).
// Monta un componente React dentro de un <div> real del DOM y permite
// interactuar con él como lo haría un usuario.
import { act } from "react";
import { createRoot } from "react-dom/client";

// React necesita esta bandera para que act() funcione fuera de una librería de testing
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

export function montar(elemento) {
  const contenedor = document.createElement("div");
  document.body.appendChild(contenedor);
  const root = createRoot(contenedor);

  act(() => root.render(elemento));

  return {
    contenedor,
    desmontar() {
      act(() => root.unmount());
      contenedor.remove();
    },
  };
}

// Escribe en un input controlado por React (dispara el evento "input" que React escucha)
export function escribir(input, valor) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  act(() => {
    setter.call(input, valor);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

export function clic(elemento) {
  act(() => {
    elemento.dispatchEvent(new MouseEvent("click", { bubbles: true }));
  });
}

// Espera a que terminen las promesas pendientes (por ejemplo, una llamada al backend simulada)
export async function esperar() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
}

// Busca un botón por su texto visible
export function botonConTexto(contenedor, texto) {
  return [...contenedor.querySelectorAll("button")].find((b) => b.textContent.includes(texto));
}
