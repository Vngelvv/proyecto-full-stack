import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useProductos } from "../context/ProductosContext";
import { useCarrito } from "../context/CarritoContext";

export default function Producto() {
  const { id } = useParams();
  const { productos, cargando } = useProductos();
  const { agregarAlCarrito } = useCarrito();
  
  // CAMBIO: el backend usa ids numericos (1, 2, 3) y useParams entrega texto ("1").
  // Comparamos como texto para que funcione con ambos.
  const producto = productos.find((p) => String(p.id) === String(id));
  const [cantidad, setCantidad] = useState(1);
  const [mensaje, setMensaje] = useState("");
  const [tipoMensaje, setTipoMensaje] = useState("");

  if (cargando) {
    return (
      <section className="seccion">
        <p>Cargando producto...</p>
      </section>
    );
  }

  if (!producto) {
    return (
      <section className="seccion">
        <h2>Producto no encontrado</h2>
        <Link to="/productos" className="boton">Volver al catálogo</Link>
      </section>
    );
  }

  const formatarPrecio = (precio) => {
    return "$" + precio.toLocaleString("es-CL");
  };

  const mostrarMensaje = (texto, tipo) => {
    setMensaje(texto);
    setTipoMensaje(tipo);
    setTimeout(() => {
      setMensaje("");
      setTipoMensaje("");
    }, 3000);
  };

  

  const handleAgregarAlCarrito = () => {
    const cantidadNum = Number(cantidad);
    
    if (isNaN(cantidadNum) || cantidadNum < 1) {
      mostrarMensaje("Ingrese una cantidad válida", "error");
      return;
    }
    
    if (cantidadNum > producto.stock) {
      mostrarMensaje(`Stock insuficiente. Disponible: ${producto.stock} unidades`, "error");
      return;
    }
    
    agregarAlCarrito(producto, cantidadNum);
    mostrarMensaje(`${producto.nombre} agregado al carrito`, "exito");
  };

  return (
    <section className="detalle-producto">
      <div className="imagen-producto">
        <img
          src={producto.imagen}
          alt={producto.nombre}
          onError={(e) => (e.target.src = "/img/default.jpg")}
        />
      </div>

      <div className="info-producto">
        <h2>{producto.nombre}</h2>
        <p className="precio-producto">{formatarPrecio(producto.precio)}</p>
        <p>{producto.descripcion}</p>

        {/* CAMBIO: "caracteristicas" no existe en el backend; solo se muestra si viene */}
        {producto.caracteristicas?.length > 0 && (
          <>
            <h3>Características</h3>
            <ul>
              {producto.caracteristicas.map((caracteristica, index) => (
                <li key={index}>{caracteristica}</li>
              ))}
            </ul>
          </>
        )}

        <p>Stock disponible: <span>{producto.stock} unidades</span></p>

        {mensaje && (
          <div
            style={{
              padding: "12px",
              borderRadius: "8px",
              marginBottom: "15px",
              backgroundColor: tipoMensaje === "exito" ? "#d4edda" : "#f8d7da",
              color: tipoMensaje === "exito" ? "#155724" : "#721c24",
              border: `1px solid ${tipoMensaje === "exito" ? "#c3e6cb" : "#f5c6cb"}`,
              fontWeight: "bold",
            }}
          >
            {mensaje}
          </div>
        )}

        <div className="cantidad-producto">
          <label>Cantidad:</label>
          <input
            type="number"
            value={cantidad}
            onChange={(e) =>
              setCantidad(e.target.value)
            }
            min="1"
            max={producto.stock}
          />
        </div>

                {/* El total se calcula solo al cambiar la cantidad */}
        <p id="totalProducto" style={{ fontSize: "20px", fontWeight: "bold", marginTop: "10px" }}>
          Total: {formatarPrecio((Number(cantidad) || 0) * producto.precio)}
        </p>

        <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
          <button className="boton" onClick={handleAgregarAlCarrito} style={{ flex: 1 }}>
            Agregar al carrito
          </button>
          <Link to="/carrito" className="boton" style={{ flex: 1, textAlign: "center" }}>
            Ver carrito
          </Link>
        </div>

        <Link 
          to="/productos" 
          className="boton" 
          style={{ display: "block", marginTop: "15px", textAlign: "center" }}
        >
          Volver al catálogo
        </Link>
      </div>
    </section>
  );
}