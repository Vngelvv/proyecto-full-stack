import { createContext, useContext, useEffect, useState } from "react";
import ProductoService from "../services/ProductoService";
import { mensajeError } from "../services/api";

const ProductosContext = createContext();

// CAMBIO: el catalogo ya no sale de src/data/productos.js, se carga desde el backend
export function ProductosProvider({ children }) {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  // Se llama al iniciar y despues de crear/editar/eliminar en el panel admin
  const cargarProductos = () => {
    return ProductoService.getAll()
      .then((response) => {
        setProductos(response.data);
        setError("");
      })
      .catch((err) => {
        console.error("Error cargando productos:", err);
        setError(mensajeError(err));
      })
      .finally(() => setCargando(false));
  };

  useEffect(() => {
    cargarProductos();
  }, []);

  return (
    <ProductosContext.Provider value={{ productos, cargando, error, cargarProductos }}>
      {children}
    </ProductosContext.Provider>
  );
}

export const useProductos = () => useContext(ProductosContext);
