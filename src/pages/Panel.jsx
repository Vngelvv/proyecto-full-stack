import { Link } from "react-router-dom";

// CAMBIO: el panel ya no tiene un CRUD en memoria; ahora da acceso a los 3 CRUD del backend
const modulos = [
  { ruta: "/admin/productos", titulo: "Productos", descripcion: "Agregar, editar y eliminar productos del catálogo." },
  { ruta: "/admin/clientes", titulo: "Clientes", descripcion: "Gestionar los clientes registrados." },
  { ruta: "/admin/ventas", titulo: "Ventas", descripcion: "Registrar y revisar las ventas." },
    { ruta: "/admin/mensajes", titulo: "Mensajes", descripcion: "Leer y responder los mensajes del formulario de contacto." },
];

export default function Panel() {
  return (
    <section className="seccion">
      <h2>Panel de Control</h2>
      <p>Bienvenido/a. Desde aquí puedes administrar los productos, clientes, ventas y mensajes de la tienda.</p>
      <div className="galeria">
        {modulos.map((m) => (
          <article className="tarjeta" key={m.ruta}>
            <h3>{m.titulo}</h3>
            <p>{m.descripcion}</p>
            <Link to={m.ruta} className="boton">Administrar</Link>
          </article>
        ))}
      </div>
    </section>
  );
}
