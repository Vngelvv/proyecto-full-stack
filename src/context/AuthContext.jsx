import { createContext, useContext, useEffect, useState } from "react";
import AuthService from "../services/AuthService";

const AuthContext = createContext();

// Lee la fecha de expiración ("exp") que viene dentro del token JWT.
// Un JWT tiene 3 partes separadas por "." y la del medio es un JSON en base64.
const leerExpiracion = (token) => {
  try {
    const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const payload = JSON.parse(atob(base64));
    return payload.exp * 1000; // viene en segundos -> milisegundos
  } catch {
    return 0;
  }
};

export function AuthProvider({ children }) {
  // Recupera la sesion guardada (si el usuario recarga la pagina)
    const [usuario, setUsuario] = useState(() => {
    const usuarioGuardado = localStorage.getItem("usuario");
    return usuarioGuardado ? JSON.parse(usuarioGuardado) : null;
  });

  // Token JWT guardado (también sobrevive a la recarga de página)
    const [token, setToken] = useState(() => localStorage.getItem("token"));

  // CAMBIO: ahora valida contra el backend (POST /api/auth/login) y guarda el token JWT
  const iniciarSesion = async (correo, contrasena) => {
    try {
      const { data } = await AuthService.login(correo, contrasena);
      const usuarioSesion = {
        nombre: data.rol === "admin" ? "Administrador" : data.correo,
        correo: data.correo,
        rol: data.rol,
      };
      localStorage.setItem("token", data.token);
      setToken(data.token);
      localStorage.setItem("usuario", JSON.stringify(usuarioSesion));
            setUsuario(usuarioSesion);
      return { ok: true };
    } catch (error) {
      console.error("Error al iniciar sesión:", error);
      // 401 = el backend respondió que los datos no coinciden
      if (error.response?.status === 401) {
        return { ok: false, mensaje: "Correo o contraseña incorrectos" };
      }
      // Cualquier otro caso: no hubo respuesta del servidor
      return { ok: false, mensaje: "No pudimos iniciar sesión en este momento. Intenta nuevamente en unos minutos." };
    }
  };

  const cerrarSesion = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setUsuario(null);
    setToken(null);
  };

    // Cada vez que cambia el token:
  //  - si ya venció (ej. se cerró la página por horas) -> cierra la sesión
  //  - si sigue vigente -> programa su renovación 5 minutos antes de que expire
  useEffect(() => {
    if (!token) return;

    const tiempoRestante = leerExpiracion(token) - Date.now();
    if (tiempoRestante <= 0) {
      cerrarSesion();
      return;
    }

    const espera = Math.max(tiempoRestante - 5 * 60 * 1000, 0);
    const temporizador = setTimeout(async () => {
      try {
        const { data } = await AuthService.refresh();
        localStorage.setItem("token", data.token);
        setToken(data.token); // al cambiar, este mismo useEffect programa la siguiente renovación
      } catch {
        cerrarSesion();
      }
    }, espera);

    return () => clearTimeout(temporizador); // limpia el temporizador anterior
  }, [token]);

  return (
    <AuthContext.Provider value={{ usuario, iniciarSesion, cerrarSesion }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
