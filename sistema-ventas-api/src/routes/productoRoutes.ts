
import { Router } from "express";

import {
  obtenerProductos,
  obtenerProductoPorId,
  buscarImagenesProductoController,
  guardarImagenProducto,
  obtenerProductosSinImagen,
  buscarImagenesPendientes,
} from "../controllers/productoController.js";

const router = Router();

// Productos
router.get("/", obtenerProductos);
router.get("/sin-imagen", obtenerProductosSinImagen);
router.get("/pendientes-imagenes", buscarImagenesPendientes);

// Imágenes
router.get("/:id/imagenes", buscarImagenesProductoController);
router.put("/:id/imagen", guardarImagenProducto);

// Producto individual
router.get("/:id", obtenerProductoPorId);

export default router;
