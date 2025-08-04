import { z } from "zod";

export const RequestResetSchema = z.object({
  email: z.email({ message: "Email inválido" }),
});

export type RequestResetDto = z.infer<typeof RequestResetSchema>;
