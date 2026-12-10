import api from "./api";

export const obtenerProductos = async () => {
  const response = await api.get("/productos");
  return response.data;
};

export const obtenerProductoPorId = async (id) => {
  const response = await api.get(`/productos/${id}`);
  return response.data;
};

export const obtenerCategorias = async () => {
  const response = await api.get("/productos/categorias");
  return response.data;
};

export const crearProducto = async (payload) => {
  const response = await api.post("/productos", payload);
  return response.data;
};

export const actualizarProducto = async (id, payload) => {
  const response = await api.put(`/productos/${id}`, payload);
  return response.data;
};
