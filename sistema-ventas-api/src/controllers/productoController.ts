import type { RequestHandler } from "express";
import { prisma } from "../lib/prisma.js";
import { AppError } from "../errors/AppError.js";
import { buscarImagenProducto } from "../services/imagenes.service.js";

function validarId(id: number, nombre = "Identificador") {
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(`${nombre} inválido`, 400);
  }
}

function validarImagenUrl(imagen_url: unknown) {
  if (imagen_url === undefined || imagen_url === null || imagen_url === "") {
    return null;
  }
  if (typeof imagen_url !== "string") {
    throw new AppError("La URL de la imagen es inválida", 400);
  }
  let urlImagen: URL;
  try {
    urlImagen = new URL(imagen_url);
  } catch {
    throw new AppError("URL de imagen inválida", 400);
  }
  if (urlImagen.protocol !== "https:" && urlImagen.protocol !== "http:") {
    throw new AppError("La imagen debe utilizar HTTP o HTTPS", 400);
  }
  return imagen_url;
}

function leerTexto(valor: unknown) {
  return typeof valor === "string" ? valor.trim() : "";
}

function leerNumero(valor: unknown) {
  const n = typeof valor === "number" ? valor : Number(valor);
  return Number.isFinite(n) ? n : NaN;
}

function leerEntero(valor: unknown) {
  const n = typeof valor === "number" ? valor : Number(valor);
  return Number.isInteger(n) ? n : NaN;
}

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
  validarId(id, "Identificador de producto");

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

// Crear producto (admin)
export const crearProducto: RequestHandler = async (req, res) => {
  const codigo = leerTexto(req.body.codigo);
  const nombre = leerTexto(req.body.nombre);
  const id_categoria = leerEntero(req.body.id_categoria);
  const precio = leerNumero(req.body.precio);
  const stock = leerEntero(req.body.stock);
  const imagen_url = validarImagenUrl(req.body.imagen_url);

  if (!codigo) throw new AppError("El código es obligatorio", 400);
  if (!nombre) throw new AppError("El nombre es obligatorio", 400);
  if (!Number.isInteger(id_categoria) || id_categoria <= 0) {
    throw new AppError("La categoría es inválida", 400);
  }
  if (!Number.isFinite(precio) || precio < 0) {
    throw new AppError("El precio es inválido", 400);
  }
  if (!Number.isInteger(stock) || stock < 0) {
    throw new AppError("El stock es inválido", 400);
  }

  const categoria = await prisma.categorias.findUnique({
    where: { id_categoria },
    select: { id_categoria: true },
  });
  if (!categoria) throw new AppError("La categoría no existe", 404);

  const existente = await prisma.productos.findUnique({ where: { codigo } });
  if (existente) throw new AppError("Ya existe un producto con ese código", 409);

  const producto = await prisma.productos.create({
    data: {
      codigo,
      nombre,
      precio,
      stock,
      id_categoria,
      imagen_url,
      imagen_autor: leerTexto(req.body.imagen_autor) || null,
      imagen_autor_url: leerTexto(req.body.imagen_autor_url) || null,
      imagen_licencia: leerTexto(req.body.imagen_licencia) || null,
      imagen_licencia_url: leerTexto(req.body.imagen_licencia_url) || null,
    },
    include: { categorias: true },
  });

  res.status(201).json({
    success: true,
    message: "Producto creado correctamente",
    data: producto,
  });
};

// Actualizar producto (admin)
export const actualizarProducto: RequestHandler = async (req, res) => {
  const id = Number(req.params.id);
  validarId(id, "Identificador de producto");

  const actual = await prisma.productos.findUnique({ where: { id_producto: id } });
  if (!actual) throw new AppError("Producto no encontrado", 404);

  const data: Record<string, unknown> = {};

  if (req.body.codigo !== undefined) {
    const codigo = leerTexto(req.body.codigo);
    if (!codigo) throw new AppError("El código es obligatorio", 400);
    const existente = await prisma.productos.findUnique({ where: { codigo } });
    if (existente && existente.id_producto !== id) {
      throw new AppError("Ya existe un producto con ese código", 409);
    }
    data.codigo = codigo;
  }

  if (req.body.nombre !== undefined) {
    const nombre = leerTexto(req.body.nombre);
    if (!nombre) throw new AppError("El nombre es obligatorio", 400);
    data.nombre = nombre;
  }

  if (req.body.id_categoria !== undefined) {
    const id_categoria = leerEntero(req.body.id_categoria);
    if (!Number.isInteger(id_categoria) || id_categoria <= 0) {
      throw new AppError("La categoría es inválida", 400);
    }
    const categoria = await prisma.categorias.findUnique({
      where: { id_categoria },
      select: { id_categoria: true },
    });
    if (!categoria) throw new AppError("La categoría no existe", 404);
    data.id_categoria = id_categoria;
  }

  if (req.body.precio !== undefined) {
    const precio = leerNumero(req.body.precio);
    if (!Number.isFinite(precio) || precio < 0) {
      throw new AppError("El precio es inválido", 400);
    }
    data.precio = precio;
  }

  if (req.body.stock !== undefined) {
    const stock = leerEntero(req.body.stock);
    if (!Number.isInteger(stock) || stock < 0) {
      throw new AppError("El stock es inválido", 400);
    }
    data.stock = stock;
  }

  if (req.body.imagen_url !== undefined) {
    data.imagen_url = validarImagenUrl(req.body.imagen_url);
  }
  if (req.body.imagen_autor !== undefined) data.imagen_autor = leerTexto(req.body.imagen_autor) || null;
  if (req.body.imagen_autor_url !== undefined) data.imagen_autor_url = leerTexto(req.body.imagen_autor_url) || null;
  if (req.body.imagen_licencia !== undefined) data.imagen_licencia = leerTexto(req.body.imagen_licencia) || null;
  if (req.body.imagen_licencia_url !== undefined) data.imagen_licencia_url = leerTexto(req.body.imagen_licencia_url) || null;

  if (Object.keys(data).length === 0) {
    throw new AppError("No se enviaron cambios para actualizar", 400);
  }

  const producto = await prisma.productos.update({
    where: { id_producto: id },
    data,
    include: { categorias: true },
  });

  res.status(200).json({
    success: true,
    message: "Producto actualizado correctamente",
    data: producto,
  });
};

// Obtener categorías (para formulario admin)
export const obtenerCategorias: RequestHandler = async (_req, res) => {
  const categorias = await prisma.categorias.findMany({
    orderBy: { nombre: "asc" },
  });

  res.status(200).json({
    success: true,
    data: categorias,
  });
};

// Buscar imágenes de un producto
export const buscarImagenesProductoController: RequestHandler = async (req, res) => {
  const id = Number(req.params.id);
  validarId(id, "Identificador de producto");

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
  validarId(id, "Identificador de producto");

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

  const urlValidada = validarImagenUrl(imagen_url);
  if (!urlValidada) {
    throw new AppError("La URL de la imagen es obligatoria", 400);
  }

  const producto = await prisma.productos.update({
    where: {
      id_producto: id,
    },
    data: {
      imagen_url: urlValidada,
      imagen_autor: imagen_autor ?? null,
      imagen_autor_url: imagen_autor_url ?? null,
      imagen_licencia: imagen_licencia ?? null,
      imagen_licencia_url: imagen_licencia_url ?? null,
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
