
import { Router } from "express";
import {
  obtenerCarrito,
  agregarAlCarrito,
  actualizarCantidad,
  eliminarDelCarrito,
} from "../controllers/carritoController.js";
import { authenticate } from "../middlewares/authenticate.js";

const router = Router();

router.get("/", authenticate, obtenerCarrito);
router.post("/agregar", authenticate, agregarAlCarrito);
router.put("/actualizar/:id_producto", authenticate, actualizarCantidad);
router.delete("/eliminar/:id_producto", authenticate, eliminarDelCarrito);

export default router;
