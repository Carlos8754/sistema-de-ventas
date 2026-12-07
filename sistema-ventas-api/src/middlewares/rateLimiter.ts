import { rateLimit } from "express-rate-limit";
import { env } from "../config/index.js";
import { success } from "zod";

export const apiRateLimiter = rateLimit({
  windowMs: env.RATE_LIMIT_WINDOW_MS,

  limit: env.RATE_LIMIT_MAX,

  standardHeaders: "draft-8",

  legacyHeaders: false,

  ipv6Subnet: 56,

  skip: (req) => req.path === "/health",

  handler: (req, res) => {
    req.log.warn(
      {
        requestId: req.id,
        ip: req.ip,
        path: req.path,
      },
      "Rate limit exceeded"
    );

    res.status(429).json({
      success: false,
      requestId: req.id,
      error:{
        code: "RATE_LIMIT_EXCEEDED",
        message: "Demasiadas solicitudes. Por favor, inténtelo de nuevo más tarde.",
      },
  });
},

})