
import type { RequestHandler } from "express";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/AppError.js";
import { buscarImagenProducto } from "../services/imagenes.service.js";

// Obtener todos los productos
export const obtenerProductos: RequestHandler = async (_req, res) => {
  const productos = await prisma.productos.findMany({
    include: {
      categorias: true,
    },
    orderBy: {
      id_producto: "desc",
    },
  });

  res.status(200).json({
    success: true,
    data: productos,
  });
};

// Obtener un producto por ID
export const obtenerProductoPorId: RequestHandler = async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Identificador de producto inválido", 400);
  }

  const producto = await prisma.productos.findUnique({
    where: {
      id_producto: id,
    },
    include: {
      categorias: true,
    },
  });

  if (!producto) {
    throw new AppError("Producto no encontrado", 404);
  }

  res.status(200).json({
    success: true,
    data: producto,
  });
};

// Buscar imágenes de un producto
export const buscarImagenesProductoController: RequestHandler = async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Identificador de producto inválido", 400);
  }

  const producto = await prisma.productos.findUnique({
    where: {
      id_producto: id,
    },
  });

  if (!producto) {
    throw new AppError("Producto no encontrado", 404);
  }

  const imagenes = await buscarImagenProducto(producto.nombre);

  res.status(200).json({
    success: true,
    producto: producto.nombre,
    data: imagenes,
  });
};

// Guardar imagen y atribución de un producto
export const guardarImagenProducto: RequestHandler = async (req, res) => {
  const id = Number(req.params.id);

  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError("Identificador de producto inválido", 400);
  }

  const {
    imagen_url,
    imagen_autor,
    imagen_autor_url,
    imagen_licencia,
    imagen_licencia_url,
  } = req.body;

  if (!imagen_url) {
    throw new AppError("La URL de la imagen es obligatoria", 400);
  }

  let urlImagen: URL;

  try {
    urlImagen = new URL(imagen_url);
  } catch {
    throw new AppError("URL de imagen inválida", 400);
  }

  if (urlImagen.protocol !== "https:") {
    throw new AppError("La imagen debe utilizar HTTPS", 400);
  }

  const producto = await prisma.productos.update({
    where: {
      id_producto: id,
    },
    data: {
      imagen_url,
      imagen_autor,
      imagen_autor_url,
      imagen_licencia,
      imagen_licencia_url,
    },
  });

  res.status(200).json({
    success: true,
    message: "Imagen guardada correctamente",
    data: producto,
  });
};

// Obtener productos sin imagen
export const obtenerProductosSinImagen: RequestHandler = async (_req, res) => {
  const productos = await prisma.productos.findMany({
    where: {
      imagen_url: null,
    },
    select: {
      id_producto: true,
      codigo: true,
      nombre: true,
    },
    orderBy: {
      id_producto: "asc",
    },
  });

  res.status(200).json({
    success: true,
    total: productos.length,
    data: productos,
  });
};

// Buscar imágenes de los primeros 5 productos pendientes
export const buscarImagenesPendientes: RequestHandler = async (_req, res) => {
  const productos = await prisma.productos.findMany({
    where: {
      imagen_url: null,
    },
    select: {
      id_producto: true,
      codigo: true,
      nombre: true,
    },
    orderBy: {
      id_producto: "asc",
    },
    take: 5,
  });

  const resultados = [];

  for (const producto of productos) {
    const imagenes = await buscarImagenProducto(producto.nombre);

    resultados.push({
      ...producto,
      imagenes,
    });
  }

  res.status(200).json({
    success: true,
    total: resultados.length,
    data: resultados,
  });
};

