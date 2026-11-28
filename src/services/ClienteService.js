import api, { API_URL } from "./api";

const BASE_URL = `${API_URL}/clientes`;

class ClienteService {
  // El backend responde con HATEOAS: { _embedded: { clientes: [...] }, _links: {...} }
  // Aqui sacamos el arreglo para que los componentes sigan usando response.data
  getAll() {
    return api.get(BASE_URL).then((response) => ({
      ...response,
      data: response.data._embedded?.clientes ?? [],
    }));
  }

  getById(id) {
    return api.get(`${BASE_URL}/${id}`);
  }

  create(cliente) {
    return api.post(BASE_URL, cliente);
  }

  update(id, cliente) {
    return api.put(`${BASE_URL}/${id}`, cliente);
  }

  delete(id) {
    return api.delete(`${BASE_URL}/${id}`);
  }
}

export default new ClienteService();
