import api, { API_URL } from "./api";

class AuthService {
  // Respuesta del backend: { token, tipo: "Bearer", correo, rol: "admin" }
  login(correo, contrasena) {
    return api.post(`${API_URL}/auth/login`, { correo, contrasena });
  }
    // Pide un token nuevo. El interceptor de api.js envía el token actual en el header.
  refresh() {
    return api.post(`${API_URL}/auth/refresh`);
  }
}

export default new AuthService();
