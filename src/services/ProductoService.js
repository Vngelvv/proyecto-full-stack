import api, { API_URL } from "./api";

const BASE_URL = `${API_URL}/productos`;

class ProductoService {
  // El backend responde con HATEOAS: { _embedded: { productos: [...] }, _links: {...} }
  // Aqui sacamos el arreglo para que los componentes sigan usando response.data
  getAll() {
    return api.get(BASE_URL).then((response) => ({
      ...response,
      data: response.data._embedded?.productos ?? [],
    }));
  }

  getById(id) {
    return api.get(`${BASE_URL}/${id}`);
  }

  create(producto) {
    return api.post(BASE_URL, producto);
  }

  update(id, producto) {
    return api.put(`${BASE_URL}/${id}`, producto);
  }

  delete(id) {
    return api.delete(`${BASE_URL}/${id}`);
  }
}

export default new ProductoService();
