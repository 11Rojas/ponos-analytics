import { z } from "zod";

/**
 * Signin Schema - Zod validation schema for user authentication
 *
 * @description This schema validates the data required for user login,
 * supporting both email and username as identifiers. The schema ensures
 * proper validation of credentials before authentication.
 *
 * @example
 * ```typescript
 * const loginData = {
 *   identifier: 'john.doe@example.com', // or 'johndoe'
 *   password: 'securePassword123'
 * };
 *
 * const result = SigninSchema.parse(loginData);
 * // Returns validated data or throws ZodError if validation fails
 * ```
 *
 * @throws {ZodError} When validation fails for any field
 */
export const SigninSchema = z
  .object({
    /**
     * User identifier - Email or username
     *
     * @description The user's email address or username for authentication.
     * This field accepts either format to provide flexibility in login.
     *
     * @example 'john.doe@example.com'
     * @example 'johndoe'
     */
    identifier: z.string().min(1, "Email o nombre de usuario es requerido"),

    /**
     * User password
     *
     * @description The user's password for authentication. Must meet minimum
     * length requirements for security.
     *
     * @example 'securePassword123'
     */
    password: z
      .string()
      .min(6, "La contraseña debe tener al menos 6 caracteres"),
  })
  .strict();

/**
 * SigninDto Type - Inferred type from the signin schema
 *
 * @description TypeScript type automatically generated from the signin schema.
 * This type represents the validated data structure for user authentication.
 *
 * @example
 * ```typescript
 * function authenticateUser(credentials: SigninDto) {
 *   // credentials is guaranteed to have identifier and password with correct types
 *   return authService.login(credentials);
 * }
 *
 * // Usage
 * const validatedCredentials: SigninDto = {
 *   identifier: 'john.doe@example.com',
 *   password: 'securePassword123'
 * };
 *
 * // Or with username
 * const validatedCredentials: SigninDto = {
 *   identifier: 'johndoe',
 *   password: 'securePassword123'
 * };
 * ```
 */
export type SigninDto = z.infer<typeof SigninSchema>;
