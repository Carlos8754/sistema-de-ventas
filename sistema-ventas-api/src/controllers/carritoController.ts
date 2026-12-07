
import type { RequestHandler } from "express";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/AppError.js";

// ==========================================
// OBTENER CARRITO DEL CLIENTE AUTENTICADO
// ==========================================
export const obtenerCarrito: RequestHandler = async (_req, res) => {
  const userId = res.locals.auth.userId;

  const cliente = await prisma.clientes.findUnique({
    where: { id_usuario: userId },
  });

  if (!cliente) {
    throw new AppError("Cliente no encontrado", 404);
  }

  const carrito = await prisma.carrito.findFirst({
    where: {
      id_cliente: cliente.id_cliente,
      estado: "activo",
    },
    include: {
      detalle_carrito: {
        include: {
          productos: {
            include: {
              categorias: true,
            },
          },
        },
      },
    },
  });

  res.status(200).json({
    success: true,
    data: carrito,
  });
};

// ==========================================
// AGREGAR PRODUCTO AL CARRITO
// ==========================================
export const agregarAlCarrito: RequestHandler = async (req, res) => {
  const userId = res.locals.auth.userId;
  const { id_producto, cantidad } = req.body;

  const idProducto = Number(id_producto);
  const cantidadProducto = Number(cantidad);

  if (
    !Number.isInteger(idProducto) ||
    idProducto <= 0 ||
    !Number.isInteger(cantidadProducto) ||
    cantidadProducto <= 0
  ) {
    throw new AppError("Producto o cantidad inválidos", 400);
  }

  const cliente = await prisma.clientes.findUnique({
    where: { id_usuario: userId },
  });

  if (!cliente) {
    throw new AppError("Cliente no encontrado", 404);
  }

  const producto = await prisma.productos.findUnique({
    where: { id_producto: idProducto },
  });

  if (!producto) {
    throw new AppError("Producto no encontrado", 404);
  }

  let carrito = await prisma.carrito.findFirst({
    where: {
      id_cliente: cliente.id_cliente,
      estado: "activo",
    },
  });

  if (!carrito) {
    carrito = await prisma.carrito.create({
      data: {
        id_cliente: cliente.id_cliente,
        fecha: new Date(),
        estado: "activo",
      },
    });
  }

  const detalleExistente = await prisma.detalle_carrito.findUnique({
    where: {
      id_carrito_id_producto: {
        id_carrito: carrito.id_carrito,
        id_producto: idProducto,
      },
    },
  });

  const nuevaCantidad =
    (detalleExistente?.cantidad ?? 0) + cantidadProducto;

  if (nuevaCantidad > producto.stock) {
    throw new AppError("Stock insuficiente", 400);
  }

  const detalle = await prisma.detalle_carrito.upsert({
    where: {
      id_carrito_id_producto: {
        id_carrito: carrito.id_carrito,
        id_producto: idProducto,
      },
    },
    update: {
      cantidad: nuevaCantidad,
    },
    create: {
      id_carrito: carrito.id_carrito,
      id_producto: idProducto,
      cantidad: cantidadProducto,
    },
  });

  res.status(201).json({
    success: true,
    message: "Producto agregado al carrito",
    data: detalle,
  });
};

// ==========================================
// ACTUALIZAR CANTIDAD DE UN PRODUCTO
// ==========================================
export const actualizarCantidad: RequestHandler = async (req, res) => {
  const userId = res.locals.auth.userId;
  const idProducto = Number(req.params.id_producto);
  const cantidad = Number(req.body.cantidad);

  if (
    !Number.isInteger(idProducto) ||
    idProducto <= 0 ||
    !Number.isInteger(cantidad) ||
    cantidad <= 0
  ) {
    throw new AppError("Producto o cantidad inválidos", 400);
  }

  const cliente = await prisma.clientes.findUnique({
    where: { id_usuario: userId },
  });

  if (!cliente) {
    throw new AppError("Cliente no encontrado", 404);
  }

  const carrito = await prisma.carrito.findFirst({
    where: {
      id_cliente: cliente.id_cliente,
      estado: "activo",
    },
  });

  if (!carrito) {
    throw new AppError("Carrito no encontrado", 404);
  }

  const producto = await prisma.productos.findUnique({
    where: { id_producto: idProducto },
  });

  if (!producto) {
    throw new AppError("Producto no encontrado", 404);
  }

  if (cantidad > producto.stock) {
    throw new AppError("Stock insuficiente", 400);
  }

  const detalle = await prisma.detalle_carrito.update({
    where: {
      id_carrito_id_producto: {
        id_carrito: carrito.id_carrito,
        id_producto: idProducto,
      },
    },
    data: {
      cantidad,
    },
  });

  res.status(200).json({
    success: true,
    message: "Cantidad actualizada correctamente",
    data: detalle,
  });
};

// ==========================================
// ELIMINAR PRODUCTO DEL CARRITO
// ==========================================
export const eliminarDelCarrito: RequestHandler = async (req, res) => {
  const userId = res.locals.auth.userId;
  const idProducto = Number(req.params.id_producto);

  if (!Number.isInteger(idProducto) || idProducto <= 0) {
    throw new AppError("Identificador de producto inválido", 400);
  }

  const cliente = await prisma.clientes.findUnique({
    where: { id_usuario: userId },
  });

  if (!cliente) {
    throw new AppError("Cliente no encontrado", 404);
  }

  const carrito = await prisma.carrito.findFirst({
    where: {
      id_cliente: cliente.id_cliente,
      estado: "activo",
    },
  });

  if (!carrito) {
    throw new AppError("Carrito no encontrado", 404);
  }

  await prisma.detalle_carrito.delete({
    where: {
      id_carrito_id_producto: {
        id_carrito: carrito.id_carrito,
        id_producto: idProducto,
      },
    },
  });

  res.status(200).json({
    success: true,
    message: "Producto eliminado del carrito",
  });
};

