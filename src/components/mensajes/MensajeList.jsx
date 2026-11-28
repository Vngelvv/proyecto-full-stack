import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Table, Button, Alert } from "react-bootstrap";
import MensajeService from "../../services/MensajeService";
import { mensajeError } from "../../services/api";

const MensajeList = () => {
  const [mensajes, setMensajes] = useState([]);
  const [error, setError] = useState("");

  const fetchMensajes = () => {
    MensajeService.getAll()
      .then((response) => setMensajes(response.data))
      .catch((err) => setError(mensajeError(err)));
  };

  useEffect(() => {
    fetchMensajes();
  }, []);

  const deleteMensaje = (id, nombre) => {
    if (!window.confirm(`¿Eliminar el mensaje de "${nombre}"?`)) return;
    MensajeService.delete(id)
      .then(() => fetchMensajes())
      .catch((err) => setError(mensajeError(err)));
  };

  const formatearFecha = (fecha) =>
    fecha ? new Date(fecha).toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" }) : "";

  return (
    <section className="seccion">
      <h2>Mensajes de contacto</h2>
      <Link to="/panel" className="volver">← Volver al panel</Link>
      {error && <Alert variant="danger">{error}</Alert>}

      <Table striped bordered hover responsive>
        <thead>
          <tr>
            <th>Fecha</th>
            <th>Nombre</th>
            <th>Correo</th>
            <th>Teléfono</th>
            <th>Mensaje</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {mensajes.map((m) => (
            <tr key={m.id}>
              <td style={{ whiteSpace: "nowrap" }}>{formatearFecha(m.fecha)}</td>
              <td>{m.nombre}</td>
              <td>{m.correo}</td>
              <td>{m.telefono}</td>
              <td style={{ minWidth: "250px" }}>{m.mensaje}</td>
              <td style={{ whiteSpace: "nowrap" }}>
                {/* Abre el programa de correo para responder */}
                <a href={`mailto:${m.correo}?subject=Respuesta Ferretería Los Maestros`}
                   className="btn btn-sm btn-success me-2">
                  Responder
                </a>
                <Button size="sm" variant="danger" onClick={() => deleteMensaje(m.id, m.nombre)}>
                  Eliminar
                </Button>
              </td>
            </tr>
          ))}
          {mensajes.length === 0 && !error && (
            <tr><td colSpan="6" style={{ textAlign: "center" }}>No hay mensajes.</td></tr>
          )}
        </tbody>
      </Table>
    </section>
  );
};

export default MensajeList;