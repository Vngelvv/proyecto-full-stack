import api, { API_URL } from "./api";

const BASE_URL = `${API_URL}/mensajes`;

class MensajeService {
  // Respuesta HATEOAS: { _embedded: { mensajes: [...] } } -> devolvemos solo el arreglo
  getAll() {
    return api.get(BASE_URL).then((response) => ({
      ...response,
      data: response.data._embedded?.mensajes ?? [],
    }));
  }

  // Público: lo usa el formulario de contacto
  create(mensaje) {
    return api.post(BASE_URL, mensaje);
  }

  delete(id) {
    return api.delete(`${BASE_URL}/${id}`);
  }
}

export default new MensajeService();