import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Form, Button, Alert } from "react-bootstrap";
import VentaService from "../../services/VentaService";
import ClienteService from "../../services/ClienteService";
import { mensajeError } from "../../services/api";

// Fecha y hora actual en el formato que usa <input type="datetime-local">: "AAAA-MM-DDTHH:mm"
// (se ajusta la zona horaria para que sea la hora de Chile y no la de Londres)
const ahoraLocal = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
};

const VACIO = {
  clienteId: "",
  cantidadProductos: "",
  total: "",
  metodoPago: "Debito",
  fecha: "",
};

const VentaForm = () => {
  const [venta, setVenta] = useState(VACIO);
  const [clientes, setClientes] = useState([]);
  const [error, setError] = useState("");
  const { id } = useParams();
  const navigate = useNavigate();

  // Lista de clientes para el selector
  useEffect(() => {
    ClienteService.getAll()
      .then((response) => setClientes(response.data))
      .catch((err) => setError(mensajeError(err)));
  }, []);

  useEffect(() => {
    if (id) {
      VentaService.getById(id)
        .then((response) => {
          const v = response.data;
          setVenta({
            clienteId: v.clienteId ?? "",
            cantidadProductos: v.cantidadProductos,
            total: v.total,
            metodoPago: v.metodoPago ?? "Debito",
            // "2026-11-18T12:30:00" -> "2026-11-18T12:30" (formato del input datetime-local)
            fecha: v.fecha ? v.fecha.slice(0, 16) : "",
          });
        })
        .catch((err) => setError(mensajeError(err)));
    }
  }, [id]);

  const handleChange = (e) => {
    setVenta({ ...venta, [e.target.name]: e.target.value });
  };

  const saveOrUpdateVenta = (e) => {
    e.preventDefault();
        if (venta.fecha && venta.fecha > ahoraLocal()) {
      setError("La fecha de la venta no puede ser posterior a la fecha y hora actual.");
      return;
    }
    // Mismos nombres y tipos que la entidad Venta del backend
    const datos = {
      clienteId: venta.clienteId ? Number(venta.clienteId) : null,
      cantidadProductos: Number(venta.cantidadProductos),
      total: Number(venta.total),
      metodoPago: venta.metodoPago,
      fecha: venta.fecha || null,   // vacio = el backend pone la fecha actual
    };

    const peticion = id ? VentaService.update(id, datos) : VentaService.create(datos);

    peticion
      .then(() => navigate("/admin/ventas"))
      .catch((err) => setError(mensajeError(err)));
  };

  return (
    <section className="seccion">
      <h2>{id ? `Editar venta #${id}` : "Registrar venta"}</h2>
      {error && <Alert variant="danger">{error}</Alert>}

      <Form onSubmit={saveOrUpdateVenta} style={{ maxWidth: "500px", margin: "0 auto" }}>
        <Form.Group className="mb-3">
          <Form.Label>Cliente</Form.Label>
          <Form.Select name="clienteId" value={venta.clienteId} onChange={handleChange} required>
            <option value="">Seleccione un cliente</option>
            {clientes.map((c) => (
              <option key={c.id} value={c.id}>{c.nombre} {c.apellido} ({c.correo})</option>
            ))}
          </Form.Select>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Cantidad de productos</Form.Label>
          <Form.Control type="number" name="cantidadProductos" value={venta.cantidadProductos} onChange={handleChange} required min={1} />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Total ($)</Form.Label>
          <Form.Control type="number" name="total" value={venta.total} onChange={handleChange} required min={1} />
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Método de pago</Form.Label>
          <Form.Select name="metodoPago" value={venta.metodoPago} onChange={handleChange}>
            <option value="Debito">Débito</option>
            <option value="Credito">Crédito</option>
            <option value="Efectivo">Efectivo</option>
          </Form.Select>
        </Form.Group>

        <Form.Group className="mb-3">
          <Form.Label>Fecha (opcional)</Form.Label>
          <Form.Control type="datetime-local" name="fecha" value={venta.fecha} onChange={handleChange}  max={ahoraLocal()}/>
          <Form.Text>Si la dejas vacía al registrar, se usa la fecha y hora actual.</Form.Text>
        </Form.Group>

        <Button type="submit" variant="success" className="me-2">{id ? "Actualizar" : "Guardar"}</Button>
        <Link to="/admin/ventas" className="btn btn-secondary">Cancelar</Link>
      </Form>
    </section>
  );
};

export default VentaForm;
