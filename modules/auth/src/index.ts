import { Hono } from "hono";

// Routes
import auth from "@/routes";

const app = new Hono();

app.get("/", (c) => {
  return c.text("Hello Honeritoso!");
});

app.route("/auth", auth);

export default app;
