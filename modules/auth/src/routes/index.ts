import { Hono } from "hono";
import { connectDB } from "@/db/connect";
import changePassword from "@/routes/auth/change-password";
import confirm from "@/routes/auth/confirm";
import requestResetPassword from "@/routes/auth/request-reset-password";
import resetPassword from "@/routes/auth/reset-password";
// Routes
import signin from "@/routes/auth/signin";
import signup from "@/routes/auth/signup";
// Utils
import { rateLimit } from "@/shared/utils/rateLimit";

const routes = new Hono();

// Apply rate limiting to all auth routes
routes.use("/*", rateLimit());
routes.use("/*", async (_c, next) => {
  await connectDB();
  await next();
});

// Mount auth routes
routes.route("/signin", signin);
routes.route("/signup", signup);
routes.route("/confirm", confirm);
routes.route("/reset-password", resetPassword);
routes.route("/change-password", changePassword);
routes.route("/request-reset-password", requestResetPassword);

export default routes;
