import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Form, Button, Alert } from "react-bootstrap";
import ProductoService from "../../services/ProductoService";
import { mensajeError } from "../../services/api";
import { useProductos } from "../../context/ProductosContext";
import { categorias } from "../../data/categorias";

const VACIO = {
  nombre: "",
  categoria: "herramientas-electricas",
  precio: "",
  stock: "",
  descripcion: "",
  imagen: "/img/default.jpg",
};

const ProductoForm = () => {
  const [producto, setProducto] = useState(VACIO);
  const [error, setError] = useState("");
  const { id } = useParams();          // existe solo al editar: /admin/productos/editar/:id
  const navigate = useNavigate();
  const { cargarProductos } = useProductos();

  useEffect(() => {
    if (id) {
      ProductoService.getById(id)
        .then((response) => {
          const p = response.data;
          setProducto({
            nombre: p.nombre,
            categoria: p.categoria,
            precio: p.precio,
            stock: p.stock,
            descripcion: p.descripcion ?? "",
            imagen: p.imagen ?? "/img/default.jpg",
          });
        })
        .catch((err) => setError(mensajeError(err)));
    }
  }, [id]);

  const handleChange = (e) => {
    setProducto({ ...producto, [e.target.name]: e.target.value });
  };

  const saveOrUpdateProducto = (e) => {
    e.preventDefault();
    // Mismos nombres y tipos que la entidad Producto del backend
    const datos = {
      ...producto,
      precio: Number(producto.precio),
      stock: Number(producto.stock),
    };

    const peticion = id ? ProductoService.update(id, datos) : ProductoService.create(datos);

    peticion
      .then(() => {
        cargarProductos(); // refresca el catalogo publico
        navigate("/admin/productos");
      })
      .catch((err) => setError(mensajeError(err)));
  };

  return (
    <section className="seccion">
      <h2>{id ? "Editar producto" : "Agregar producto"}</h2>
      {error && <Alert variant="danger">{error}</Alert>}

      <Form onSubmit={saveOrUpdateProducto} style={{ maxWidth: "500px", margin: "0 auto" }}>
        <Form.Group className="mb-3">
          <Form.Label>Nombre</Form.Label>
          <Form.Control name="nombre" value={producto.nombre} onChange={handleChange} required maxLength={100} />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Categoría</Form.Label>
          <Form.Select name="categoria" value={producto.categoria} onChange={handleChange}>
            {categorias.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre}</option>
            ))}
          </Form.Select>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Precio</Form.Label>
          <Form.Control type="number" name="precio" value={producto.precio} onChange={handleChange} required min={1} />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Stock</Form.Label>
          <Form.Control type="number" name="stock" value={producto.stock} onChange={handleChange} required min={0} />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Descripción</Form.Label>
          <Form.Control as="textarea" rows={3} name="descripcion" value={producto.descripcion} onChange={handleChange} maxLength={255} />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Imagen (ruta)</Form.Label>
          <Form.Control name="imagen" value={producto.imagen} onChange={handleChange} maxLength={150} />
        </Form.Group>

        <Button type="submit" variant="success" className="me-2">{id ? "Actualizar" : "Guardar"}</Button>
        <Link to="/admin/productos" className="btn btn-secondary">Cancelar</Link>
      </Form>
    </section>
  );
};

export default ProductoForm;
