import { Router } from "express";

import {
  obtenerProductos,
  obtenerProductoPorId,
  crearProducto,
  actualizarProducto,
  obtenerCategorias,
  buscarImagenesProductoController,
  guardarImagenProducto,
  obtenerProductosSinImagen,
  buscarImagenesPendientes,
} from "../controllers/productoController.js";
import { authenticate } from "../middlewares/authenticate.js";
import { requireAdmin } from "../middlewares/requireAdmin.js";

const router = Router();

// Productos (público)
router.get("/", obtenerProductos);
router.get("/categorias", obtenerCategorias);
router.get("/sin-imagen", authenticate, requireAdmin, obtenerProductosSinImagen);
router.get("/pendientes-imagenes", authenticate, requireAdmin, buscarImagenesPendientes);

// Crear / actualizar (solo admin)
router.post("/", authenticate, requireAdmin, crearProducto);
router.put("/:id", authenticate, requireAdmin, actualizarProducto);

// Imágenes (solo admin)
router.get("/:id/imagenes", authenticate, requireAdmin, buscarImagenesProductoController);
router.put("/:id/imagen", authenticate, requireAdmin, guardarImagenProducto);

// Producto individual (público)
router.get("/:id", obtenerProductoPorId);

export default router;
