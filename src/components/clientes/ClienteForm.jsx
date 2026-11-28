import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Form, Button, Alert } from "react-bootstrap";
import ClienteService from "../../services/ClienteService";
import { mensajeError } from "../../services/api";

const VACIO = {
  nombre: "",
  apellido: "",
  correo: "",
  telefono: "",
  direccion: "",
  tipoCliente: "Particular",
  fechaNacimiento: "",
};

const ClienteForm = () => {
  const [cliente, setCliente] = useState(VACIO);
  const [error, setError] = useState("");
  const { id } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (id) {
      ClienteService.getById(id)
        .then((response) => {
          const c = response.data;
          setCliente({
            nombre: c.nombre,
            apellido: c.apellido,
            correo: c.correo,
            telefono: c.telefono ?? "",
            direccion: c.direccion ?? "",
            tipoCliente: c.tipoCliente ?? "Particular",
            fechaNacimiento: c.fechaNacimiento ?? "",   // llega como "AAAA-MM-DD"
          });
        })
        .catch((err) => setError(mensajeError(err)));
    }
  }, [id]);

  const handleChange = (e) => {
    setCliente({ ...cliente, [e.target.name]: e.target.value });
  };

  const saveOrUpdateCliente = (e) => {
    e.preventDefault();
    const datos = { ...cliente, fechaNacimiento: cliente.fechaNacimiento || null };
    const peticion = id ? ClienteService.update(id, datos) : ClienteService.create(datos);

    peticion
      .then(() => navigate("/admin/clientes"))
      .catch((err) => {
        // El correo es UNIQUE en la BD: si se repite el backend responde error
        setError(err.response?.status === 500
          ? "No se pudo guardar. Revisa que el correo no esté registrado por otro cliente."
          : mensajeError(err));
      });
  };

  return (
    <section className="seccion">
      <h2>{id ? "Editar cliente" : "Agregar cliente"}</h2>
      {error && <Alert variant="danger">{error}</Alert>}

      <Form onSubmit={saveOrUpdateCliente} style={{ maxWidth: "500px", margin: "0 auto" }}>
        <Form.Group className="mb-3">
          <Form.Label>Nombre</Form.Label>
          <Form.Control name="nombre" value={cliente.nombre} onChange={handleChange} required maxLength={60} />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Apellido</Form.Label>
          <Form.Control name="apellido" value={cliente.apellido} onChange={handleChange} required maxLength={60} />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Correo</Form.Label>
          <Form.Control type="email" name="correo" value={cliente.correo} onChange={handleChange} required maxLength={100} />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Teléfono</Form.Label>
          <Form.Control name="telefono" value={cliente.telefono} onChange={handleChange} maxLength={20} />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Dirección o comuna</Form.Label>
          <Form.Control name="direccion" value={cliente.direccion} onChange={handleChange} maxLength={150} />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Tipo de cliente</Form.Label>
          <Form.Select name="tipoCliente" value={cliente.tipoCliente} onChange={handleChange}>
            <option value="Particular">Particular</option>
            <option value="Contratista">Contratista</option>
            <option value="Empresa">Empresa</option>
          </Form.Select>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Fecha de nacimiento</Form.Label>
          <Form.Control type="date" name="fechaNacimiento" value={cliente.fechaNacimiento} onChange={handleChange}
            max={new Date().toISOString().slice(0, 10)} />
        </Form.Group>

        <Button type="submit" variant="success" className="me-2">{id ? "Actualizar" : "Guardar"}</Button>
        <Link to="/admin/clientes" className="btn btn-secondary">Cancelar</Link>
      </Form>
    </section>
  );
};

export default ClienteForm;
