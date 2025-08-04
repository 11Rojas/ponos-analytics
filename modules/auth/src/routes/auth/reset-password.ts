/**
 * Módulo de rutas para el reseteo de contraseña.
 *
 * Este módulo proporciona el endpoint para cambiar la contraseña de un usuario
 * utilizando un token de reseteo válido. El proceso incluye validación del token,
 * verificación en Redis, y actualización segura de la contraseña.
 *
 * @module routes/auth/reset-password
 * @author Sistema de Autenticación
 * @version 1.0.0
 * @since 2024
 */
import { Hono } from "hono";
// Types
import { ZodError } from "zod";
import { ResetPasswordSchema } from "@/dto/change-password.dto";
// Models
import { UserModel } from "@/models/user";
// Services
import { JwtService } from "@/shared/services/Jwt.service";
import { RedisService } from "@/shared/services/redis.service";
// Utils
import { getEnviroments } from "@/shared/utils/getEnviroments";

/**
 * Instancia de Hono para manejar las rutas de reseteo de contraseña.
 *
 * @type {Hono}
 */
const resetPassword = new Hono();

/**
 * Configuración para el servicio JWT utilizado en la validación de tokens.
 *
 * @type {Object}
 * @property {string} secretKey - Clave secreta para firmar/verificar tokens JWT
 * @property {string} expiresIn - Tiempo de expiración del token (1 hora)
 */
const JWT_CONFIG = {
  secretKey: getEnviroments("JWT_SECRET"),
  expiresIn: "1h",
};

/**
 * Instancia del servicio JWT para manejar tokens de reseteo.
 *
 * @type {JwtService}
 */
const jwtService = new JwtService(JWT_CONFIG);

/**
 * Instancia del servicio Redis para validar tokens de reseteo.
 *
 * @type {RedisService}
 */
const redisService = new RedisService({
  url: getEnviroments("REDIS_URL"),
});

/**
 * Payload esperado en el token de reseteo de contraseña.
 *
 * Esta interfaz define la estructura que debe tener el payload del token JWT
 * utilizado para el reseteo de contraseña. El flag `reset: true` es crucial
 * para distinguir tokens de reseteo de otros tipos de tokens.
 *
 * @interface ResetTokenPayload
 * @property {string} userId - ID único del usuario que solicita el reseteo
 * @property {string} email - Dirección de correo electrónico del usuario
 * @property {boolean} reset - Flag que indica que es un token de reseteo (debe ser true)
 *
 * @example
 * ```typescript
 * const payload: ResetTokenPayload = {
 *   userId: "507f1f77bcf86cd799439011",
 *   email: "usuario@ejemplo.com",
 *   reset: true
 * };
 * ```
 */
interface ResetTokenPayload {
  userId: string;
  email: string;
  reset: true;
}

/**
 * POST /reset/:token
 *
 * Endpoint para cambiar la contraseña usando un token de reseteo válido.
 *
 * Este endpoint implementa un flujo completo de reseteo de contraseña que incluye:
 *
 * 1. **Validación de entrada**: Verifica que el token esté presente y valida el body usando Zod
 * 2. **Verificación de token en Redis**: Confirma que el token existe en la base de datos temporal
 * 3. **Decodificación JWT**: Verifica y decodifica el token JWT para extraer el payload
 * 4. **Validación de tipo de token**: Confirma que es un token de reseteo (reset: true)
 * 5. **Búsqueda de usuario**: Localiza el usuario en la base de datos
 * 6. **Actualización de contraseña**: Cambia la contraseña y guarda los cambios
 * 7. **Limpieza**: Elimina el token de Redis para evitar reutilización
 *
 * @route POST /reset/:token
 * @param {Object} context - Contexto de la petición Hono
 * @param {string} context.req.param('token') - Token de reseteo extraído de la URL
 * @param {Object} context.req.json() - Body de la petición con la nueva contraseña
 *
 * @body {Object} body - Datos de la nueva contraseña
 * @body {string} body.newPassword - Nueva contraseña del usuario
 *
 * @returns {Object} Respuesta JSON con el resultado de la operación
 * @returns {string} returns.message - Mensaje descriptivo del resultado
 * @returns {number} returns.status - Código de estado HTTP
 *
 * @throws {401} Token no proporcionado - Cuando no se incluye el token en la URL
 * @throws {401} Token no válido - Cuando el token no existe en Redis
 * @throws {401} Token inválido - Cuando el token JWT es inválido o no es de reseteo
 * @throws {404} Usuario no encontrado - Cuando el usuario del token no existe
 * @throws {400} Datos inválidos - Cuando el body no cumple con el esquema de validación
 * @throws {500} Error al restablecer la contraseña - Error interno del servidor
 *
 * @example
 * ```bash
 * curl -X POST http://localhost:3000/reset/eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 * -H "Content-Type: application/json"
 * -d '{"newPassword": "nuevaContraseña123!"}'
 * ```
 *
 * @example Respuesta exitosa:
 * ```json
 * {
 *   "message": "Contraseña actualizada correctamente",
 *   "status": 200
 * }
 * ```
 *
 * @example Respuesta de error:
 * ```json
 * {
 *   "message": "Token no válido",
 *   "status": 401
 * }
 * ```
 *
 * @security JWT Token de reseteo válido
 * @since 1.0.0
 */
resetPassword.post("/:token", async (context) => {
  const token = context.req.param("token");

  try {
    // Validar body de la petición
    const body = await context.req.json();
    const validatedData = ResetPasswordSchema.parse(body);

    // Verificar que el token esté presente
    if (!token) {
      return context.json(
        {
          message: "Token no proporcionado",
          status: 401,
        },
        401,
      );
    }

    // Verificar que el token exista en Redis
    const exists = await redisService.exists(`reset-password:${token}`);
    if (!exists) {
      return context.json(
        {
          message: "Token no válido",
          status: 401,
        },
        401,
      );
    }

    // Decodificar y validar token JWT
    const payload = await jwtService.verify<ResetTokenPayload>(token);
    if (!payload.reset) {
      return context.json(
        {
          message: "Token inválido",
          status: 401,
        },
        401,
      );
    }

    // Buscar usuario en la base de datos
    const user = await UserModel.findById(payload.userId);
    if (!user) {
      return context.json(
        {
          message: "Usuario no encontrado",
          status: 404,
        },
        404,
      );
    }

    // Actualizar contraseña del usuario
    user.password = validatedData.newPassword;
    await user.save();

    // Eliminar token de Redis para evitar reutilización
    await redisService.delete(`reset-password:${token}`);

    return context.json(
      {
        message: "Contraseña actualizada correctamente",
        status: 200,
      },
      200,
    );
  } catch (error) {
    console.error("Reset password error:", error);

    // Manejar errores de validación de Zod
    if (error instanceof ZodError) {
      return context.json(
        {
          message: "Datos inválidos",
          status: 400,
        },
        400,
      );
    }

    // Error interno del servidor
    return context.json(
      {
        message: "Error al restablecer la contraseña",
        status: 500,
      },
      500,
    );
  }
});

/**
 * Exporta la instancia de Hono con las rutas de reseteo de contraseña.
 *
 * @exports resetPassword
 * @type {Hono}
 */
export default resetPassword;
