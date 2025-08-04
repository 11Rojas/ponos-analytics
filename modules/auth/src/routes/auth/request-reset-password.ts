/**
 * Módulo de rutas para el reseteo de contraseña.
 *
 * Proporciona el endpoint para solicitar el reseteo de contraseña mediante email.
 *
 * @module routes/auth/reset-password
 */
import { Hono } from "hono";
import { ZodError } from "zod";
// DTO
// Esquema de validación para la solicitud de reseteo de contraseña
import { RequestResetSchema } from "@/dto/request-reset.dto";

// Models
import { UserModel } from "@/models/user";

// Services
import { JwtService } from "@/shared/services/Jwt.service";
import { MailerService } from "@/shared/services/mailer.service";
import { RedisService } from "@/shared/services/redis.service";

// Utilidad para obtener variables de entorno
import { getEnviroments } from "@/shared/utils/getEnviroments";

const resetPassword = new Hono();

// Configuración de JWT para tokens de reseteo
const JWT_CONFIG = {
  secretKey: getEnviroments("JWT_SECRET"),
  expiresIn: "1h",
};
// Instancia del servicio JWT
const jwtService = new JwtService(JWT_CONFIG);
// Configuración del servicio de correo
const MAILER_CONFIG = {
  apiKey: getEnviroments("RESEND_API_KEY"),
  from: getEnviroments("RESEND_FROM"),
};
// Instancia del servicio de correo
const mailerService = new MailerService(MAILER_CONFIG);

const redisService = new RedisService({
  url: getEnviroments("REDIS_URL"),
});

/**
 * Payload del token de reseteo de contraseña.
 * @typedef {Object} ResetTokenPayload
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
 * POST /request
 *
 * Endpoint para solicitar el reseteo de contraseña.
 *
 * 1. Valida el body recibido usando Zod.
 * 2. Busca el usuario por email (sin revelar si existe o no).
 * 3. Si existe, genera un token JWT de reseteo y envía un email con el enlace de reseteo.
 * 4. Siempre responde con un mensaje genérico por seguridad.
 *
 * @param {Request} context.req - Request de Hono con el body JSON { email }
 * @returns {Response} 200 OK con mensaje genérico, o 400/500 en caso de error.
 */
resetPassword.post("/", async (context) => {
  try {
    // Validar el body
    const body = await context.req.json();
    const validatedData = RequestResetSchema.parse(body);

    // Buscar usuario por email
    const user = await UserModel.findEmail(validatedData.email, "email");
    if (!user) {
      // Por seguridad, no revelar si el email existe o no
      return context.json(
        {
          message:
            "Si el email está registrado, recibirás instrucciones para restablecer tu contraseña",
          status: 200,
        },
        200,
      );
    }

    // Generar token de reseteo
    const resetPayload: ResetTokenPayload = {
      userId: user.id,
      email: user.email,
      reset: true,
    };

    const resetToken = await jwtService.sign(resetPayload, {
      expiresIn: "30m",
    });

    await redisService.set(
      `reset-password:${resetToken}`,
      resetPayload,
      30 * 60,
    );

    // Enviar email con el enlace de reseteo
    await mailerService.send({
      to: user.email,
      subject: "Restablece tu contraseña",
      html: `
        <h1>Solicitud de restablecimiento de contraseña</h1>
        <p>Haz click en el siguiente enlace para restablecer tu contraseña:</p>
        <a href="${getEnviroments("FRONTEND_URL")}/reset-password?token=${resetToken}">Restablecer contraseña</a>
        <p>Si no solicitaste este cambio, puedes ignorar este correo.</p>
      `,
    });

    return context.json(
      {
        message:
          "Si el email está registrado, recibirás instrucciones para restablecer tu contraseña",
        status: 200,
      },
      200,
    );
  } catch (error) {
    console.error("Reset password request error:", error);

    const status = error instanceof ZodError ? 400 : 500;
    const message =
      error instanceof ZodError
        ? "Datos inválidos"
        : "Error al solicitar el reseteo de contraseña";

    return context.json({ message, status }, status);
  }
});

export default resetPassword;
