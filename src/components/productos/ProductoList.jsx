import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Table, Button, Alert } from "react-bootstrap";
import ProductoService from "../../services/ProductoService";
import { mensajeError } from "../../services/api";
import { useProductos } from "../../context/ProductosContext";

const ProductoList = () => {
  const [productos, setProductos] = useState([]);
  const [error, setError] = useState("");
  const { cargarProductos } = useProductos(); // para refrescar tambien el catalogo publico

  const fetchProductos = () => {
    ProductoService.getAll()
      .then((response) => setProductos(response.data))
      .catch((err) => setError(mensajeError(err)));
  };

  useEffect(() => {
    fetchProductos();
  }, []);

  const deleteProducto = (id, nombre) => {
    if (!window.confirm(`¿Eliminar "${nombre}"?`)) return;
    ProductoService.delete(id)
      .then(() => {
        fetchProductos();
        cargarProductos();
      })
      .catch((err) => setError(mensajeError(err)));
  };

  return (
    <section className="seccion">
      <h2>Productos</h2>
      <Link to="/panel" className="volver">← Volver al panel</Link>
      <Link to="/admin/productos/nuevo" className="boton" style={{ marginBottom: "20px" }}>
        Agregar producto
      </Link>

      {error && <Alert variant="danger">{error}</Alert>}

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Categoría</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {productos.map((producto) => (
            <tr key={producto.id}>
              <td>{producto.id}</td>
              <td>{producto.nombre}</td>
              <td>{producto.categoria}</td>
              <td>${producto.precio.toLocaleString("es-CL")}</td>
              <td>{producto.stock}</td>
              <td style={{ whiteSpace: "nowrap" }}>
                <Link to={`/admin/productos/editar/${producto.id}`} className="btn btn-sm btn-warning me-2">
                  Editar
                </Link>
                <Button size="sm" variant="danger" onClick={() => deleteProducto(producto.id, producto.nombre)}>
                  Eliminar
                </Button>
              </td>
            </tr>
          ))}
          {productos.length === 0 && !error && (
            <tr><td colSpan="6" style={{ textAlign: "center" }}>No hay productos registrados.</td></tr>
          )}
        </tbody>
      </Table>
    </section>
  );
};

export default ProductoList;
