import { z } from "zod";

/**
 * ChangePasswordSchema - Zod validation schema for changing user password
 *
 * @description Este esquema valida los datos requeridos para cambiar la contraseña de un usuario.
 * Asegura que la contraseña actual, la nueva contraseña y la confirmación de la nueva contraseña sean proporcionadas y cumplan con los requisitos mínimos.
 *
 * @example
 * ```typescript
 * const data = {
 *   currentPassword: 'oldPassword123',
 *   newPassword: 'newPassword456',
 *   confirmNewPassword: 'newPassword456'
 * };
 *
 * const result = ChangePasswordSchema.parse(data);
 * // Devuelve los datos validados o lanza ZodError si la validación falla
 * ```
 *
 * @throws {ZodError} Cuando la validación falla en algún campo
 */
export const ChangePasswordSchema = z
  .object({
    /**
     * Contraseña actual del usuario
     * @example 'oldPassword123'
     */
    currentPassword: z.string().min(6, {
      message:
        "La contraseña actual es requerida y debe tener al menos 6 caracteres",
    }),

    /**
     * Nueva contraseña del usuario
     * @example 'newPassword456'
     */
    newPassword: z.string().min(6, {
      message: "La nueva contraseña debe tener al menos 6 caracteres",
    }),

    /**
     * Confirmación de la nueva contraseña
     * @example 'newPassword456'
     */
    confirmNewPassword: z.string().min(6, {
      message: "La confirmación de la nueva contraseña es requerida",
    }),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "Las contraseñas nuevas no coinciden",
    path: ["confirmNewPassword"],
  });

/**
 * ResetPasswordSchema - Zod validation schema for resetting forgotten password
 *
 * @description Este esquema valida los datos requeridos para restablecer la contraseña cuando el usuario la ha olvidado.
 * Asegura que la nueva contraseña y su confirmación sean proporcionadas y coincidan.
 *
 * @example
 * ```typescript
 * const data = {
 *   newPassword: 'newPassword456',
 *   confirmNewPassword: 'newPassword456'
 * };
 *
 * const result = ResetPasswordSchema.parse(data);
 * // Devuelve los datos validados o lanza ZodError si la validación falla
 * ```
 *
 * @throws {ZodError} Cuando la validación falla en algún campo
 */
export const ResetPasswordSchema = z
  .object({
    /**
     * Nueva contraseña del usuario
     * @example 'newPassword456'
     */
    newPassword: z.string().min(6, {
      message: "La nueva contraseña debe tener al menos 6 caracteres",
    }),

    /**
     * Confirmación de la nueva contraseña
     * @example 'newPassword456'
     */
    confirmNewPassword: z.string().min(6, {
      message: "La confirmación de la nueva contraseña es requerida",
    }),
  })
  .refine((data) => data.newPassword === data.confirmNewPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmNewPassword"],
  });

export type ResetPasswordDto = z.infer<typeof ResetPasswordSchema>;
export type ChangePasswordDto = z.infer<typeof ChangePasswordSchema>;
