/**
 * Módulo de rutas para el cambio de contraseña.
 *
 * Proporciona el endpoint para cambiar la contraseña usando un token de reseteo.
 *
 * @module routes/auth/change-password
 */
import { Hono } from "hono";
// Types
import { ZodError } from "zod";
import { ChangePasswordSchema } from "@/dto/change-password.dto";
// Models
import { UserModel } from "@/models/user";
// Services
import { JwtService } from "@/shared/services/Jwt.service";
// Utils
import { getEnviroments } from "@/shared/utils/getEnviroments";

const changePassword = new Hono();

const JWT_CONFIG = {
  secretKey: getEnviroments("JWT_SECRET"),
  expiresIn: "1h",
};

const jwtService = new JwtService(JWT_CONFIG);

/**
 * Esquema de validación para el cambio de contraseña.
 *
 * Define la estructura esperada del body de la solicitud POST para cambiar la contraseña.
 *
 * @property {string} token - Token de reseteo de contraseña.
 * @property {string} newPassword - Nueva contraseña a establecer.
 */
/**
 * Payload esperado en el token de reseteo de contraseña.
 * @property {string} userId - ID del usuario
 * @property {string} email - Email del usuario
 * @property {boolean} reset - Flag para indicar que es un token de reseteo
 */
interface ResetTokenPayload {
  userId: string;
  email: string;
  reset: true;
}

/**
 * POST /
 *
 * Endpoint para cambiar la contraseña usando un token de reseteo.
 *
 * 1. Valida el body recibido usando Zod.
 * 2. Verifica el token JWT recibido.
 * 3. Busca el usuario por ID del token.
 * 4. Cambia la contraseña y guarda el usuario.
 * 5. Responde con mensaje de éxito o error.
 *
 * @param {Request} context.req - Request de Hono con el body JSON { token, newPassword }
 * @returns {Response} 200 OK si la contraseña fue cambiada, 400/404/500 en caso de error.
 */
changePassword.post("/", async (context) => {
  try {
    const body = await context.req.json();
    const token = context.req.header("Authorization");
    const validatedData = ChangePasswordSchema.parse(body);

    // Verificar el token
    let payload: ResetTokenPayload;
    try {
      payload = await jwtService.verify<ResetTokenPayload>(token || "");
    } catch (_error) {
      return context.json(
        { message: "Token inválido o expirado", status: 400 },
        400,
      );
    }

    if (!payload.reset || !payload.userId) {
      return context.json({ message: "Token inválido", status: 400 }, 400);
    }

    // Buscar usuario
    const user = await UserModel.findById(payload.userId);
    if (!user) {
      return context.json(
        { message: "Usuario no encontrado", status: 404 },
        404,
      );
    }

    // Cambiar la contraseña
    user.password = validatedData.newPassword;
    await user.save();

    return context.json(
      {
        message: "Contraseña cambiada exitosamente",
        status: 200,
      },
      200,
    );
  } catch (error) {
    console.error("Change password error:", error);

    const status = error instanceof ZodError ? 400 : 500;
    const message =
      error instanceof ZodError
        ? "Datos inválidos"
        : "Error al cambiar la contraseña";

    return context.json({ message, status }, status);
  }
});

export default changePassword;
