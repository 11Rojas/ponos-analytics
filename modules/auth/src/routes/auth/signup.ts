// Libraries
import { Hono } from "hono";
import { ZodError } from "zod";
// DTO
import { SignupSchema } from "@/dto/signup.dto";

// Models
import { UserModel } from "@/models/user";

// Services
import { JwtService } from "@/shared/services/Jwt.service";
import { MailerService } from "@/shared/services/mailer.service";

// Utils
import { getEnviroments } from "@/shared/utils/getEnviroments";

// Types
interface SignupRequestBody {
  firstName: string;
  lastName: string;
  username: string;
  phone: string;
  email: string;
  password: string;
  confirmPassword: string;
}

interface TokenPayload {
  userId: string;
  email: string;
}

/**
 * Auth Routes - Handles user registration
 *
 * @description This route handles user signup process including:
 * - Data validation
 * - User creation
 * - JWT token generation
 * - Cookie setting
 */
const signup = new Hono();

// Initialize services with environment variables
const JWT_CONFIG = {
  secretKey: getEnviroments("JWT_SECRET"),
  expiresIn: "1h",
};

const jwtService = new JwtService(JWT_CONFIG);

const MAILER_CONFIG = {
  apiKey: getEnviroments("RESEND_API_KEY"),
  from: getEnviroments("RESEND_FROM"),
};

const mailerService = new MailerService(MAILER_CONFIG);

signup.post("/", async (context) => {
  try {
    // Parse and validate request body
    const body: SignupRequestBody = await context.req.json();
    const validatedData = SignupSchema.parse(body);

    const isAlreadyRegistered = await UserModel.findEmail(
      validatedData.email,
      "email",
    );
    if (isAlreadyRegistered) {
      return context.json(
        { message: "El email ya está en uso", status: 400 },
        400,
      );
    }

    const username = await UserModel.findOne({
      username: validatedData.username,
    });
    if (username) {
      return context.json(
        { message: "El nombre de usuario ya está en uso", status: 400 },
        400,
      );
    }

    // Create new user
    const user = new UserModel({
      firstName: validatedData.firstName,
      lastName: validatedData.lastName,
      username: validatedData.username,
      phone: validatedData.phone,
      email: validatedData.email,
      password: validatedData.password,
    });

    await user.save();

    // Generate tokens
    const tokenPayload: TokenPayload = {
      userId: user.id,
      email: user.email,
    };

    const confirmPayload = {
      userId: user.id,
      email: user.email,
      confirmation: true,
    };

    const [accessToken, refreshToken, confirmationToken] = await Promise.all([
      jwtService.sign(tokenPayload, { expiresIn: "5m" }),
      jwtService.sign({ ...tokenPayload, refresh: true }, { expiresIn: "1d" }),
      jwtService.sign(confirmPayload, { expiresIn: "1h" }),
    ]);

    await mailerService.send({
      to: user.email,
      subject: "Bienvenido a nuestra plataforma",
      html: `
      <h1>Bienvenido a nuestra plataforma</h1>
      <p>Para confirmar tu cuenta, haz click en el siguiente enlace: <a href="${getEnviroments("FRONTEND_URL")}/confirm-account?token=${confirmationToken}">Confirmar cuenta</a></p>
      `,
    });

    return context.json(
      {
        message: "Usuario creado correctamente",
        status: 201,
        data: {
          userId: user.id,
          email: user.email,
        },
        accessToken,
        refreshToken,
      },
      201,
    );
  } catch (error) {
    console.error("Signup error:", error);

    const status = error instanceof ZodError ? 400 : 500;
    const message =
      error instanceof ZodError
        ? "Datos de registro inválidos"
        : "Error al crear el usuario";

    return context.json({ message, status }, status);
  }
});

export default signup;
