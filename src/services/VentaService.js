import api, { API_URL } from "./api";

const BASE_URL = `${API_URL}/ventas`;

class VentaService {
  // El backend responde con HATEOAS: { _embedded: { ventas: [...] }, _links: {...} }
  // Aqui sacamos el arreglo para que los componentes sigan usando response.data
  getAll() {
    return api.get(BASE_URL).then((response) => ({
      ...response,
      data: response.data._embedded?.ventas ?? [],
    }));
  }

  getById(id) {
    return api.get(`${BASE_URL}/${id}`);
  }

  create(venta) {
    return api.post(BASE_URL, venta);
  }

  update(id, venta) {
    return api.put(`${BASE_URL}/${id}`, venta);
  }

  delete(id) {
    return api.delete(`${BASE_URL}/${id}`);
  }
}

export default new VentaService();
