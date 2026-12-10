import type { RequestHandler } from "express";
import { AppError } from "../errors/AppError.js";
import { prisma } from "../lib/prisma.js";

export const requireAdmin: RequestHandler = async (_req, res, next) => {
  try {
    const auth = res.locals.auth as { userId?: number } | undefined;
    const userId = auth?.userId;

    if (!userId) {
      throw new AppError("Autenticación requerida", 401, "UNAUTHORIZED");
    }

    const user = await prisma.usuarios.findUnique({
      where: { id_usuario: userId },
      select: { rol: true },
    });

    if (!user || user.rol !== "admin") {
      throw new AppError("No tienes permisos para realizar esta acción", 403, "FORBIDDEN");
    }

    next();
  } catch (error) {
    next(error);
  }
};
