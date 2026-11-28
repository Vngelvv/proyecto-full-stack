import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Table, Button, Alert } from "react-bootstrap";
import VentaService from "../../services/VentaService";
import ClienteService from "../../services/ClienteService";
import { mensajeError } from "../../services/api";

const VentaList = () => {
  const [ventas, setVentas] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [error, setError] = useState("");

  const fetchVentas = () => {
    VentaService.getAll()
      .then((response) => setVentas(response.data))
      .catch((err) => setError(mensajeError(err)));
  };

  useEffect(() => {
    fetchVentas();
    // Los clientes se cargan solo para mostrar el nombre en vez del clienteId
    ClienteService.getAll()
      .then((response) => setClientes(response.data))
      .catch(() => {});
  }, []);

  const deleteVenta = (id) => {
    if (!window.confirm(`¿Eliminar la venta #${id}?`)) return;
    VentaService.delete(id)
      .then(() => fetchVentas())
      .catch((err) => setError(mensajeError(err)));
  };

  const nombreCliente = (clienteId) => {
    const c = clientes.find((cli) => cli.id === clienteId);
    return c ? `${c.nombre} ${c.apellido}` : `#${clienteId ?? "-"}`;
  };

  const formatearFecha = (fecha) =>
    fecha ? new Date(fecha).toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" }) : "";

  return (
    <section className="seccion">
      <h2>Ventas</h2>
      <Link to="/panel" className="volver">← Volver al panel</Link>      <Link to="/admin/ventas/nuevo" className="boton" style={{ marginBottom: "20px" }}>
        Registrar venta
      </Link>

      {error && <Alert variant="danger">{error}</Alert>}

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>ID</th>
            <th>Fecha</th>
            <th>Cliente</th>
            <th>Cant. productos</th>
            <th>Total</th>
            <th>Método de pago</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {ventas.map((venta) => (
            <tr key={venta.id}>
              <td>{venta.id}</td>
              <td>{formatearFecha(venta.fecha)}</td>
              <td>{nombreCliente(venta.clienteId)}</td>
              <td>{venta.cantidadProductos}</td>
              <td>${venta.total.toLocaleString("es-CL")}</td>
              <td>{venta.metodoPago}</td>
              <td style={{ whiteSpace: "nowrap" }}>
                <Link to={`/admin/ventas/editar/${venta.id}`} className="btn btn-sm btn-warning me-2">
                  Editar
                </Link>
                <Button size="sm" variant="danger" onClick={() => deleteVenta(venta.id)}>
                  Eliminar
                </Button>
              </td>
            </tr>
          ))}
          {ventas.length === 0 && !error && (
            <tr><td colSpan="7" style={{ textAlign: "center" }}>No hay ventas registradas.</td></tr>
          )}
        </tbody>
      </Table>
    </section>
  );
};

export default VentaList;
