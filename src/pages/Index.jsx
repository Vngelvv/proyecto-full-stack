import { Link } from "react-router-dom";
import { categorias } from "../data/categorias";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import MensajeService from "../services/MensajeService";
import { mensajeError } from "../services/api";

export default function Index() {
  const location = useLocation(); 

  useEffect(() => {
    if (location.hash === "#contacto") {
      setTimeout(() => {
        const elemento = document.getElementById("contacto");
        if (elemento) {
          elemento.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 100);
    }
  }, [location]);
    // ===== Formulario de contacto =====
  const contactoVacio = { nombre: "", correo: "", telefono: "", mensaje: "" };
  const [contacto, setContacto] = useState(contactoVacio);
  const [erroresContacto, setErroresContacto] = useState({});
  const [mensajeEnviado, setMensajeEnviado] = useState("");

  const handleContactoChange = (e) => {
    setContacto({ ...contacto, [e.target.name]: e.target.value });
  };

  const enviarContacto = async (e) => {
    e.preventDefault();
    const errores = {};

    if (!contacto.nombre.trim()) {
      errores.nombre = "Ingresa tu nombre";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contacto.correo)) {
      errores.correo = "Ingresa un correo válido (ej: nombre@correo.cl)";
    }
    if (contacto.telefono && !/^\+?\d{8,12}$/.test(contacto.telefono.replace(/\s/g, ""))) {
      errores.telefono = "Teléfono inválido (ej: +56912345678)";
    }
    if (contacto.mensaje.trim().length < 10) {
      errores.mensaje = "El mensaje debe tener al menos 10 caracteres";
    }

    setErroresContacto(errores);

    // Si hay errores, no se envía
    if (Object.keys(errores).length > 0) {
      setMensajeEnviado("");
      return;
    }

        try {
      await MensajeService.create(contacto); // POST /api/mensajes -> se guarda en MySQL
      setMensajeEnviado(`¡Gracias, ${contacto.nombre}! Recibimos tu mensaje y te responderemos a la brevedad.`);
      setContacto(contactoVacio); // limpia el formulario
    } catch (err) {
      setMensajeEnviado("");
      setErroresContacto({ general: mensajeError(err) });
    }
  };

  const limpiarContacto = () => {
    setContacto(contactoVacio);
    setErroresContacto({});
    setMensajeEnviado("");
  };
  
  return (
    <>
      <section className="seccion bienvenida">
        <h2>Bienvenidos a Ferretería Los Maestros</h2>
        <p>Somos un negocio familiar con 22 años de trayectoria en La Serena, Región de Coquimbo.</p>
        <p>Vendemos materiales de construcción, herramientas eléctricas y manuales, gasfitería y artículos de ferretería general.</p>
        <p>Contamos con más de 800 referencias disponibles para particulares y contratistas.</p>
        <Link to="/productos" className="boton">Ver Catálogo</Link>
      </section>

      <section className="seccion">
        <h2>Nuestras Categorías</h2>
        <p>Conoce los productos que ofrecemos para tus proyectos de construcción y remodelación.</p>
        
        <div className="galeria">
          {categorias.map((cat) => (
            <article className="tarjeta" key={cat.id}>
              <div className="espacio-imagen">
                <img src={cat.imagen} alt={cat.nombre} />
              </div>
              <h3>{cat.nombre}</h3>
              <p>{cat.descripcion}</p>
              <Link to={`/productos#${cat.id}`} className="boton">Ver productos</Link>
            </article>
          ))}
        </div>
      </section>

      <section id="contacto" className="seccion">
        <h2>¿Tienes alguna consulta? ¡Contáctanos!</h2>
        <p>Estamos aquí para ayudarte con tu proyecto. Escríbenos y te responderemos a la brevedad.</p>
        
                <div className="contacto-grid">
                    <form onSubmit={enviarContacto} noValidate>
            {mensajeEnviado && (
              <div className="alert alert-success">{mensajeEnviado}</div>
            )}

            {erroresContacto.general && (
              <div className="alert alert-danger">{erroresContacto.general}</div>
            )}
            
            <label htmlFor="nombre">Nombre:</label>
            <input id="nombre" type="text" name="nombre" value={contacto.nombre}
              onChange={handleContactoChange} placeholder="Tu nombre" autoComplete="name" />
            {erroresContacto.nombre && <span style={{ color: "red", fontSize: "13px" }}>{erroresContacto.nombre}</span>}

            <label htmlFor="correo">Correo Electrónico:</label>
            <input id="correo" type="email" name="correo" value={contacto.correo}
              onChange={handleContactoChange} placeholder="nombre@correo.cl" autoComplete="email" />
            {erroresContacto.correo && <span style={{ color: "red", fontSize: "13px" }}>{erroresContacto.correo}</span>}

            <label htmlFor="telefono">Teléfono (opcional):</label>
            <input id="telefono" type="tel" name="telefono" value={contacto.telefono}
              onChange={handleContactoChange} placeholder="+56912345678" autoComplete="tel" />
            {erroresContacto.telefono && <span style={{ color: "red", fontSize: "13px" }}>{erroresContacto.telefono}</span>}

            <label htmlFor="mensaje">Mensaje:</label>
            <textarea id="mensaje" name="mensaje" value={contacto.mensaje}
              onChange={handleContactoChange} placeholder="¿En qué te podemos ayudar?"></textarea>
            {erroresContacto.mensaje && <span style={{ color: "red", fontSize: "13px" }}>{erroresContacto.mensaje}</span>}

            <div className="botones-formulario">
              <button type="submit" className="boton">Enviar Mensaje</button>
              <button type="button" className="boton" onClick={limpiarContacto}>Limpiar Formulario</button>
            </div>
          </form>
          <div className="informacion-contacto">
            <h3>Información de contacto</h3>
            <p><strong>Dirección:</strong> La Serena, Región de Coquimbo</p>
            <p><strong>Correo:</strong> ferreteria@losmaestros.cl</p>
            <p><strong>Teléfono:</strong> +56 9 1234 5678</p>
                        <p>
              <strong>Horario:</strong><br />
              Lunes a Viernes: 8:30 - 19:00 hrs<br />
              Sábados: 9:00 - 14:00 hrs
            </p>
          </div>
        </div>
      </section>
    </>
  );
}