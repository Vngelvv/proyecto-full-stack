import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Table, Button, Alert } from "react-bootstrap";
import ClienteService from "../../services/ClienteService";
import { mensajeError } from "../../services/api";

const ClienteList = () => {
  const [clientes, setClientes] = useState([]);
  const [error, setError] = useState("");

  const fetchClientes = () => {
    ClienteService.getAll()
      .then((response) => setClientes(response.data))
      .catch((err) => setError(mensajeError(err)));
  };

  useEffect(() => {
    fetchClientes();
  }, []);

  const deleteCliente = (id, nombre) => {
    if (!window.confirm(`¿Eliminar al cliente "${nombre}"?`)) return;
    ClienteService.delete(id)
      .then(() => fetchClientes())
      .catch((err) => setError(mensajeError(err)));
  };

  return (
    <section className="seccion">
      <h2>Clientes</h2>
      <Link to="/panel" className="volver">← Volver al panel</Link>      <Link to="/admin/clientes/nuevo" className="boton" style={{ marginBottom: "20px" }}>
        Agregar cliente
      </Link>

      {error && <Alert variant="danger">{error}</Alert>}

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Correo</th>
            <th>Teléfono</th>
            <th>Dirección</th>
            <th>Tipo</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {clientes.map((cliente) => (
            <tr key={cliente.id}>
              <td>{cliente.id}</td>
              <td>{cliente.nombre} {cliente.apellido}</td>
              <td>{cliente.correo}</td>
              <td>{cliente.telefono}</td>
              <td>{cliente.direccion}</td>
              <td>{cliente.tipoCliente}</td>
              <td style={{ whiteSpace: "nowrap" }}>
                <Link to={`/admin/clientes/editar/${cliente.id}`} className="btn btn-sm btn-warning me-2">
                  Editar
                </Link>
                <Button size="sm" variant="danger" onClick={() => deleteCliente(cliente.id, `${cliente.nombre} ${cliente.apellido}`)}>
                  Eliminar
                </Button>
              </td>
            </tr>
          ))}
          {clientes.length === 0 && !error && (
            <tr><td colSpan="7" style={{ textAlign: "center" }}>No hay clientes registrados.</td></tr>
          )}
        </tbody>
      </Table>
    </section>
  );
};

export default ClienteList;
