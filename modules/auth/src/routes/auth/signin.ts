// Libraries
import { Hono } from "hono";
import { ZodError } from "zod";
// DTO
import { SigninSchema } from "@/dto/signin.dto";

// Models
import { UserModel } from "@/models/user";

// Services
import { JwtService } from "@/shared/services/Jwt.service";

// Utils
import { getEnviroments } from "@/shared/utils/getEnviroments";

// Types
interface SigninRequestBody {
  identifier: string;
  password: string;
}

interface TokenPayload {
  userId: string;
  email: string;
}

/**
 * Auth Routes - Handles user signin
 *
 * @description This route handles user signin process including:
 * - Data validation
 * - User authentication
 * - JWT token generation
 * - Cookie setting
 */
const signin = new Hono();

// Initialize services with environment variables
const JWT_CONFIG = {
  secretKey: getEnviroments("JWT_SECRET"),
  expiresIn: "1h",
};

const jwtService = new JwtService(JWT_CONFIG);

signin.post("/", async (context) => {
  try {
    // Parse and validate request body
    const body: SigninRequestBody = await context.req.json();
    const validatedData = SigninSchema.parse(body);

    // Find user by email or username
    const user = await UserModel.findOne({
      $or: [
        { email: validatedData.identifier },
        { username: validatedData.identifier },
      ],
    });

    if (!user) {
      return context.json(
        {
          message: "Credenciales inválidas",
          status: 401,
        },
        401,
      );
    }

    // Verify password
    const isValidPassword = await user.comparePassword(validatedData.password);
    if (!isValidPassword) {
      return context.json(
        {
          message: "Credenciales inválidas",
          status: 401,
        },
        401,
      );
    }

    // Generate tokens
    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
    };

    const [accessToken, refreshToken] = await Promise.all([
      jwtService.sign(tokenPayload, { expiresIn: "5m" }),
      jwtService.sign({ ...tokenPayload, refresh: true }, { expiresIn: "1d" }),
    ]);

    return context.json(
      {
        message: "Inicio de sesión exitoso",
        status: 200,
        data: {
          userId: user.id,
          email: user.email,
        },
        accessToken,
        refreshToken,
      },
      200,
    );
  } catch (error) {
    console.error("Signin error:", error);

    const status = error instanceof ZodError ? 400 : 500;
    const message =
      error instanceof ZodError
        ? "Datos de inicio de sesión inválidos"
        : "Error al iniciar sesión";

    return context.json({ message, status }, status);
  }
});

export default signin;
