// Libraries
import { Hono } from "hono";
// Types
import { ZodError } from "zod";
// Models
import { UserModel } from "@/models/user";
// Services
import { JwtService } from "@/shared/services/Jwt.service";
// Utils
import { getEnviroments } from "@/shared/utils/getEnviroments";

interface ConfirmTokenPayload {
  userId: string;
  email: string;
  confirmation: true;
}

const confirm = new Hono();

// Initialize services with environment variables
const JWT_CONFIG = {
  secretKey: getEnviroments("JWT_SECRET"),
  expiresIn: "1h",
};

const jwtService = new JwtService(JWT_CONFIG);

/**
 * Auth Route - Handles account confirmation
 *
 * @description This route handles the confirmation of a user's account.
 * It expects a confirmation token (JWT) as a query parameter or in the body.
 * The token is verified, and if valid, the user's account is marked as confirmed.
 */
confirm.post("/", async (context) => {
  try {
    // Get token from query or body
    const token =
      context.req.query("token") ||
      (await context.req
        .json()
        .then((b: any) => b.token)
        .catch(() => undefined));

    if (!token) {
      return context.json(
        { message: "Token de confirmación requerido", status: 400 },
        400,
      );
    }

    // Verify token
    let payload: ConfirmTokenPayload;
    try {
      payload = await jwtService.verify<ConfirmTokenPayload>(token);
    } catch (_error) {
      return context.json(
        { message: "Token de confirmación inválido o expirado", status: 400 },
        400,
      );
    }

    if (!payload.confirmation || !payload.userId) {
      return context.json(
        { message: "Token de confirmación inválido", status: 400 },
        400,
      );
    }

    // Find user
    const user = await UserModel.findById(payload.userId);
    if (!user) {
      return context.json(
        { message: "Usuario no encontrado", status: 404 },
        404,
      );
    }

    // Check if already confirmed
    if (user.isActive) {
      return context.json(
        { message: "La cuenta ya ha sido confirmada", status: 200 },
        200,
      );
    }

    // Confirm user
    user.isActive = true;
    await user.save();

    return context.json(
      {
        message: "Cuenta confirmada exitosamente",
        status: 200,
        data: {
          userId: user.id,
          email: user.email,
        },
      },
      200,
    );
  } catch (error) {
    console.error("Confirm error:", error);

    const status = error instanceof ZodError ? 400 : 500;
    const message =
      error instanceof ZodError
        ? "Datos de confirmación inválidos"
        : "Error al confirmar la cuenta";

    return context.json({ message, status }, status);
  }
});

export default confirm;
