
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import type { RegisterInput } from "../validators/registerSchema.js";
import type { LoginInput } from "../validators/loginSchema.js";
import { signAccessToken, ACCESS_TOKEN_EXPIRES_IN } from "../lib/jwt.js";

export async function registerCustomer(input: RegisterInput) {
    const passwordHash = await bcrypt.hash(input.password, 12);

    const user = await prisma.usuarios.create({
        data: {
            nombre_usuario: input.email,
            correo: input.email,
            contrasena: passwordHash,
            rol: "customer",
            clientes: {
                create: {
                    nombres: input.first_name,
                    apellidos: input.last_name,
                    telefono: input.phone ?? null,
                },
            },
        },
        select: {
            id_usuario: true,
            correo: true,
            clientes: {
                select: {
                    nombres: true,
                    apellidos: true,
                },
            },
        },
    });

    return {
        id: user.id_usuario,
        first_name: user.clientes?.nombres,
        last_name: user.clientes?.apellidos,
        email: user.correo,
        role: "customer",
    };
}

export async function loginUser(input: LoginInput) {
    const user = await prisma.usuarios.findUnique({
        where: { correo: input.email },
        select: {
            id_usuario: true,
            correo: true,
            contrasena: true,
            rol: true,
            clientes: {
                select: {
                    nombres: true,
                    apellidos: true,
                },
            },
        },
    });

    const dummyHash =
        "$2b$12$C6UzMDM.H6dfI/f/IKcEe06cQXU6V2p7YQ4QW4wP3E2s0jR9Y6G6S";

    const passwordValid = await bcrypt.compare(
        input.password,
        user?.contrasena ?? dummyHash
    );

    if (!user || !passwordValid) {
        return null;
    }

    const accessToken = signAccessToken(user.id_usuario);

    return {
        access_token: accessToken,
        token_type: "Bearer" as const,
        expires_in: ACCESS_TOKEN_EXPIRES_IN,
        user: {
            id: user.id_usuario,
            first_name: user.clientes?.nombres ?? null,
            last_name: user.clientes?.apellidos ?? null,
            email: user.correo,
            roles: [user.rol],
        },
    };
}

export async function getAuthenticatedUser(userId: number) {
    const user = await prisma.usuarios.findUnique({
        where: { id_usuario: userId },
        select: {
            id_usuario: true,
            correo: true,
            rol: true,
            clientes: {
                select: {
                    nombres: true,
                    apellidos: true,
                    telefono: true,
                },
            },
        },
    });

    if (!user) {
        return null;
    }

    return {
        id: user.id_usuario,
        first_name: user.clientes?.nombres ?? null,
        last_name: user.clientes?.apellidos ?? null,
        email: user.correo,
        phone: user.clientes?.telefono ?? null,
        roles: [user.rol],
    };
}
