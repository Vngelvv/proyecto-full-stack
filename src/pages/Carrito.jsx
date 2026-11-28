import { useState } from "react";
import { useCarrito } from "../context/CarritoContext";
import { useAuth } from "../context/AuthContext";          // NUEVO
import VentaService from "../services/VentaService";       // NUEVO
import { mensajeError } from "../services/api";            // NUEVO
import { Button, Form, Alert } from "react-bootstrap";
import { Link, useNavigate } from "react-router-dom";

export default function Carrito() {
  const { carrito, vaciarCarrito } = useCarrito();
  const { usuario } = useAuth();       
  const esAdmin = usuario?.rol === "admin";   // el admin registra ventas desde el Panel                    // NUEVO: ¿hay sesión?
  const navigate = useNavigate();

  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");                  // NUEVO
  const [metodoPago, setMetodoPago] = useState("Debito");  // NUEVO
  const [procesando, setProcesando] = useState(false);     // NUEVO: evita doble clic

  const total = carrito.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
  const cantidadProductos = carrito.reduce((acc, item) => acc + item.cantidad, 0);

  // NUEVO: crea la venta real en el backend (POST /api/ventas)
  const handleFinalizarCompra = async () => {
    if (esAdmin) return; // seguridad extra: el admin no compra desde el carrito
    if (!usuario) {
      navigate("/login"); // para comprar hay que iniciar sesión
      return;
    }

    setProcesando(true);
    setError("");
    try {
      // No enviamos clienteId: el backend lo obtiene del token
      const { data } = await VentaService.create({ cantidadProductos, total, metodoPago });
      vaciarCarrito();
            setMensaje(
        `¡Pedido registrado con éxito! Tu número de pedido es #${data.id}. ` +
        `Pagarás con ${metodoPago === "Debito" ? "débito" : metodoPago === "Credito" ? "crédito" : "efectivo"} al retirar en tienda.`
      );
    } catch (err) {
      setError(mensajeError(err));
    } finally {
      setProcesando(false);
    }
  };

  // Mensaje de éxito (se muestra también cuando el carrito ya quedó vacío)
  const avisoExito = mensaje && <Alert variant="success" style={{ textAlign: "center" }}>{mensaje}</Alert>;

  if (carrito.length === 0) {
    return (
      <section className="seccion">
        <h2>Carrito de Compras</h2>
        {avisoExito}
        <p>Tu carrito está vacío.</p>
        <Link to="/productos" className="boton">Ir al Catálogo</Link>
      </section>
    );
  }

    return (
    <section className="seccion">
      <h2>Carrito de Compras</h2>
      {avisoExito}
      {error && <Alert variant="danger">{error}</Alert>}

      <div className="carrito-contenedor">
        {/* Columna izquierda: productos con su imagen */}
        <div>
          {carrito.map((item) => (
            <div className="carrito-item" key={item.id}>
              <img
                src={item.imagen}
                alt={item.nombre}
                onError={(e) => (e.target.src = "/img/default.jpg")}
              />
              <div className="carrito-item-info">
                <h4>{item.nombre}</h4>
                <p>Precio unitario: ${item.precio.toLocaleString("es-CL")}</p>
                <p>Cantidad: {item.cantidad}</p>
              </div>
              <div className="carrito-item-subtotal">
                ${(item.precio * item.cantidad).toLocaleString("es-CL")}
              </div>
            </div>
          ))}
        </div>

        {/* Columna derecha: resumen del pedido */}
        <aside className="carrito-resumen">
          <h3>Resumen del pedido</h3>
          <p>Productos: <strong>{cantidadProductos}</strong></p>
          <p className="carrito-total">Total: ${total.toLocaleString("es-CL")}</p>

          <Form.Group className="mb-3">
            <Form.Label>Método de pago</Form.Label>
            <Form.Select value={metodoPago} onChange={(e) => setMetodoPago(e.target.value)}>
              <option value="Debito">Débito</option>
              <option value="Credito">Crédito</option>
              <option value="Efectivo">Efectivo</option>
            </Form.Select>
          </Form.Group>

          {!usuario && (
            <p>Para confirmar tu pedido debes <Link to="/login">iniciar sesión</Link>.</p>
          )}

          {esAdmin && (
            <Alert variant="info" style={{ fontSize: "14px" }}>
              Estás conectado como administrador. Las ventas se registran desde{" "}
              <Link to="/admin/ventas">Panel → Ventas</Link>.
            </Alert>
          )}

          <Button variant="success" className="boton w-100 mb-2" onClick={handleFinalizarCompra} disabled={procesando || esAdmin}>
            {procesando ? "Procesando..." : "Confirmar pedido"}
          </Button>
          <Button variant="outline-danger" className="w-100" onClick={vaciarCarrito} disabled={procesando}>
            Vaciar carrito
          </Button>
        </aside>
      </div>
    </section>
  );
}