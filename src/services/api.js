import axios from "axios";

// URL base del backend Spring Boot.
// Para desplegar (ej. AWS EC2) crea un archivo .env con: VITE_API_URL=http://IP-DEL-SERVIDOR:8080/api
export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8080/api";

// Instancia de axios que comparten todos los servicios
const api = axios.create({
  headers: { "Content-Type": "application/json" },
});

// Antes de cada peticion: si hay token guardado, se envia en el header Authorization
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Si el backend responde 401 (token vencido o invalido), se cierra la sesion
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const esLogin = error.config?.url?.includes("/auth/login");
    if (error.response?.status === 401 && !esLogin) {
      localStorage.removeItem("token");
      localStorage.removeItem("usuario");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

// Convierte un error de axios en un mensaje para mostrar en pantalla
export function mensajeError(error) {
  if (!error.response) {
    return "No se pudo conectar con el servidor. ¿Está levantado el backend en el puerto 8080?";
  }
  switch (error.response.status) {
    case 401:
      return "Tu sesión expiró. Vuelve a iniciar sesión.";
    case 403:
      return "No tienes permisos para esta acción.";
    case 404:
      return "El registro no existe.";
    default:
      return `Error del servidor (${error.response.status}). Revisa los datos ingresados.`;
  }
}

export default api;
