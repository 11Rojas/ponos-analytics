import { z } from "zod";

/**
 * Signup Schema - Zod validation schema for user registration
 *
 * @description This schema validates the data required for user registration,
 * including personal information, contact details, and password confirmation.
 * All fields are required and have specific validation rules.
 *
 * @example
 * ```typescript
 * const userData = {
 *   firstName: 'John',
 *   lastName: 'Doe',
 *   username: 'johndoe',
 *   phone: '+1234567890',
 *   email: 'john.doe@example.com',
 *   password: 'securePassword123',
 *   confirmPassword: 'securePassword123'
 * };
 *
 * const result = signupSchema.parse(userData);
 * // Returns validated data or throws ZodError if validation fails
 * ```
 *
 * @throws {ZodError} When validation fails for any field
 */
const signupSchema = z
  .object({
    /**
     * User's first name
     *
     * @description The user's given name - must not be empty
     * @example 'John'
     */
    firstName: z.string().min(1, { message: "El nombre es requerido" }),

    /**
     * User's last name
     *
     * @description The user's family name - must not be empty
     * @example 'Doe'
     */
    lastName: z.string().min(1, { message: "El apellido es requerido" }),

    /**
     * User's username
     *
     * @description Unique username for the account - must not be empty
     * @example 'johndoe'
     */
    username: z
      .string()
      .min(1, { message: "El nombre de usuario es requerido" }),

    /**
     * User's phone number
     *
     * @description Contact phone number - must not be empty
     * @example '+1234567890'
     */
    phone: z.string().min(1, { message: "El número de teléfono es requerido" }),

    /**
     * User's email address
     *
     * @description Valid email address for account creation and communication
     * @example 'john.doe@example.com'
     */
    email: z.email({ message: "El correo electrónico no es válido" }),

    /**
     * User's password
     *
     * @description Secure password with minimum length requirement
     * @example 'securePassword123'
     */
    password: z
      .string()
      .min(8, { message: "La contraseña debe tener al menos 8 caracteres" }),

    /**
     * Password confirmation
     *
     * @description Must match the password field exactly
     * @example 'securePassword123'
     */
    confirmPassword: z
      .string()
      .min(8, { message: "La contraseña debe tener al menos 8 caracteres" }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Las contraseñas no coinciden",
    path: ["confirmPassword"],
  });

/**
 * SignupSchema Type - Inferred type from the signup schema
 *
 * @description TypeScript type automatically generated from the signup schema.
 * This type represents the validated data structure for user registration.
 *
 * @example
 * ```typescript
 * function createUser(userData: SignupSchema) {
 *   // userData is guaranteed to have all required fields with correct types
 *   return UserModel.create(userData);
 * }
 *
 * // Usage
 * const validatedData: SignupSchema = {
 *   firstName: 'John',
 *   lastName: 'Doe',
 *   username: 'johndoe',
 *   phone: '+1234567890',
 *   email: 'john.doe@example.com',
 *   password: 'securePassword123',
 *   confirmPassword: 'securePassword123'
 * };
 * ```
 */
export const SignupSchema = signupSchema;
export type SignupSchema = z.infer<typeof SignupSchema>;
