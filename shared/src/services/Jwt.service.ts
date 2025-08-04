import jwt from "jsonwebtoken";

//Types
import type { SignOptions, VerifyOptions } from "jsonwebtoken";

/**
 * JWT Payload Interface - Defines the structure of JWT token payload
 * 
 * @description This interface represents the data that will be encoded in the JWT token.
 * Extends the base JwtPayload interface to include custom user data.
 * 
 * @example
 * ```typescript
 * const payload: JwtPayload = {
 *   userId: '507f1f77bcf86cd799439011',
 *   email: 'john@example.com',
 *   role: 'admin',
 *   iat: 1640995200,
 *   exp: 1640998800
 * };
 * ```
 */
export interface JwtPayload extends jwt.JwtPayload {
  userId?: string;
  email?: string;
  role?: string;
  [key: string]: any;
}

/**
 * JWT Service Configuration Interface
 * 
 * @description Configuration options for the JWT service
 * 
 * @example
 * ```typescript
 * const config: JwtServiceConfig = {
 *   secretKey: process.env.JWT_SECRET || 'default-secret',
 *   expiresIn: '24h',
 *   algorithm: 'HS256'
 * };
 * ```
 */
export interface JwtServiceConfig {
  /** Secret key for signing and verifying tokens */
  secretKey: string;
  /** Token expiration time (e.g., '24h', '7d', '1h') */
  expiresIn: string;
  /** JWT signing algorithm (default: 'HS256') */
  algorithm?: jwt.Algorithm;
}

/**
 * JWT Service - Handles JWT token creation and verification
 * 
 * @description This service provides methods for creating and verifying JWT tokens
 * with proper error handling and type safety. It supports custom payloads and
 * configurable expiration times.
 * 
 * @example
 * ```typescript
 * // Initialize the service
 * const jwtService = new JwtService({
 *   secretKey: process.env.JWT_SECRET!,
 *   expiresIn: '24h',
 *   algorithm: 'HS256'
 * });
 * 
 * // Create a token
 * const payload = { userId: '123', email: 'user@example.com' };
 * const token = await jwtService.sign(payload);
 * 
 * // Verify a token
 * const decoded = await jwtService.verify(token);
 * console.log(decoded.userId); // '123'
 * ```
 */
export class JwtService {
  private readonly secretKey: string;
  private readonly expiresIn: string;
  private readonly algorithm: jwt.Algorithm;

  /**
   * Creates a new JWT service instance
   * 
   * @param config - Configuration object for the JWT service
   * @throws {Error} If secretKey is not provided or is empty
   * 
   * @example
   * ```typescript
   * const jwtService = new JwtService({
   *   secretKey: process.env.JWT_SECRET!,
   *   expiresIn: '24h'
   * });
   * ```
   */
  constructor(config: JwtServiceConfig) {
    if (!config.secretKey || config.secretKey.trim() === '') {
      throw new Error('JWT secret key is required and cannot be empty');
    }

    this.secretKey = config.secretKey;
    this.expiresIn = config.expiresIn;
    this.algorithm = config.algorithm || 'HS256';
  }

  /**
   * Signs a payload and creates a JWT token
   * 
   * @description Creates a JWT token with the provided payload and configured
   * expiration time. The token is signed using the configured algorithm.
   * 
   * @param payload - The data to encode in the JWT token
   * @param options - Optional signing options to override defaults
   * @returns Promise<string> The signed JWT token
   * @throws {Error} If signing fails (e.g., invalid payload)
   * 
   * @example
   * ```typescript
   * const payload = {
   *   userId: '507f1f77bcf86cd799439011',
   *   email: 'john@example.com',
   *   role: 'admin'
   * };
   * 
   * const token = await jwtService.sign(payload);
   * console.log(token); // 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
   * 
   * // With custom options
   * const token = await jwtService.sign(payload, { 
   *   issuer: 'my-app',
   *   audience: 'my-users'
   * });
   * ```
   */
  async sign<T extends JwtPayload>(payload: T, options?: SignOptions): Promise<string> {
    try {
      const signOptions: SignOptions = {
        expiresIn: this.expiresIn as jwt.SignOptions['expiresIn'],
        algorithm: this.algorithm,
        ...options
      };

      return jwt.sign(payload, this.secretKey, signOptions);
    } catch (error) {
      throw new Error(`Failed to sign JWT token: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Verifies and decodes a JWT token
   * 
   * @description Verifies the signature and decodes the payload of a JWT token.
   * Throws an error if the token is invalid, expired, or malformed.
   * 
   * @param token - The JWT token to verify
   * @param options - Optional verification options
   * @returns Promise<T> The decoded payload
   * @throws {Error} If token verification fails (expired, invalid signature, etc.)
   * 
   * @example
   * ```typescript
   * try {
   *   const decoded = await jwtService.verify(token);
   *   console.log(decoded.userId); // '507f1f77bcf86cd799439011'
   *   console.log(decoded.email); // 'john@example.com'
   * } catch (error) {
   *   console.error('Token verification failed:', error.message);
   * }
   * 
   * // With custom verification options
   * const decoded = await jwtService.verify(token, {
   *   issuer: 'my-app',
   *   audience: 'my-users'
   * });
   * ```
   */
  async verify<T extends JwtPayload>(token: string, options?: VerifyOptions): Promise<T> {
    try {
      const verifyOptions: VerifyOptions = {
        algorithms: [this.algorithm],
        ...options
      };

      return jwt.verify(token, this.secretKey, verifyOptions) as T;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new Error('JWT token has expired');
      } else if (error instanceof jwt.JsonWebTokenError) {
        throw new Error(`JWT token is invalid: ${error.message}`);
      } else if (error instanceof jwt.NotBeforeError) {
        throw new Error('JWT token is not active yet');
      } else {
        throw new Error(`JWT token verification failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  }

  /**
   * Decodes a JWT token without verification
   * 
   * @description Decodes the payload of a JWT token without verifying the signature.
   * Use this method only when you need to read the payload of an unverified token.
   * 
   * @param token - The JWT token to decode
   * @returns T The decoded payload
   * @throws {Error} If token is malformed
   * 
   * @example
   * ```typescript
   * try {
   *   const decoded = jwtService.decode(token);
   *   console.log(decoded.userId); // '507f1f77bcf86cd799439011'
   * } catch (error) {
   *   console.error('Token decoding failed:', error.message);
   * }
   * ```
   */
  decode<T extends JwtPayload>(token: string): T {
    try {
      return jwt.decode(token) as T;
    } catch (error) {
      throw new Error(`Failed to decode JWT token: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Gets the current configuration of the JWT service
   * 
   * @description Returns the current configuration without exposing sensitive data
   * 
   * @returns Object containing non-sensitive configuration
   * 
   * @example
   * ```typescript
   * const config = jwtService.getConfig();
   * console.log(config.expiresIn); // '24h'
   * console.log(config.algorithm); // 'HS256'
   * ```
   */
  getConfig(): Omit<JwtServiceConfig, 'secretKey'> {
    return {
      expiresIn: this.expiresIn,
      algorithm: this.algorithm
    };
  }
}