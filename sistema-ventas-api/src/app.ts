import express from "express";
import cors from "cors";
import helmet from "helmet";
import authRoutes from "./routes/authRoutes.js";
import productoRoutes from "./routes/productoRoutes.js";
import carritoRoutes from "./routes/carritoRoutes.js";
//import userRouter from "./routes/userRouter.js";

import {requestLogger} from "./middlewares/requestLogger.js";
import {errorHandler} from "./middlewares/errorHandler.js";
import {notFoundHandler } from "./middlewares/notFoundHandler.js";
import { corsOptions } from "./config/cors.js";
import {apiRateLimiter} from "./middlewares/rateLimiter.js";
import {env} from "./config/index.js";

const app = express();

app.use(helmet());
app.use(cors(corsOptions));
app.use(requestLogger);
app.use(apiRateLimiter);
app.use(express.json({ limit: "1mb" }));


app.get("/health", (_req, res) => {
    res.status(200).json({
    status: "ok",
    service: "api",
    timestamp: new Date().toISOString(),
    });
});
app.set(
    "trust proxy",
    env.TRUST_PROXY === "loopback" ? "loopback" : false
);
app.get("/debug/ip", (req, res) => {
    res.json({
        ip: req.ip,
        ips: req.ips,
        trustProxy: req.app.get("trust proxy"),
        forwardedFor: req.headers["x-forwarded-for"] ?? null,
    });
});
// Rutas de la API
app.use("/api/auth", authRoutes);
app.use("/api/productos", productoRoutes);
app.use("/api/carrito", carritoRoutes);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;