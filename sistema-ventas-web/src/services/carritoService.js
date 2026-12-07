
import api from "./api";

const obtenerConfiguracion = () => ({
  headers: {
    Authorization: `Bearer ${sessionStorage.getItem("access_token")}`,
  },
});

// Consultar carrito
export const obtenerCarrito = async () => {
  const response = await api.get(
    "/carrito",
    obtenerConfiguracion()
  );
  return response.data;
};

// Agregar producto
export const agregarAlCarrito = async (id_producto, cantidad) => {
  const response = await api.post(
    "/carrito/agregar",
    { id_producto, cantidad },
    obtenerConfiguracion()
  );
  return response.data;
};

// Actualizar cantidad
export const actualizarCantidad = async (id_producto, cantidad) => {
  const response = await api.put(
    `/carrito/actualizar/${id_producto}`,
    { cantidad },
    obtenerConfiguracion()
  );
  return response.data;
};

// Eliminar producto
export const eliminarDelCarrito = async (id_producto) => {
  const response = await api.delete(
    `/carrito/eliminar/${id_producto}`,
    obtenerConfiguracion()
  );
  return response.data;
};
