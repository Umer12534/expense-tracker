import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { sanitize } from "./middlewares/sanitize.middleware.js";
import authRouter from "./routes/auth.routes.js";
import adminRouter from "./routes/admin.routes.js";
import itemRouter from "./routes/item.routes.js";
import expenseRouter from "./routes/expense.routes.js";
import totalsRouter from "./routes/totals.routes.js";
import exportRouter from "./routes/export.routes.js";

const app = express();

// Vercel terminates TLS before forwarding the request to Express.
app.set("trust proxy", 1);

app.use(helmet());
const clientUrl = (process.env.CLIENT_URL || process.env.CORS_ORIGIN || "")
    .trim()
    .replace(/\/$/, "");
app.use(cors({ origin: clientUrl, credentials: true }));
app.use(express.json({ limit: "16kb" }));
app.use(express.urlencoded({ extended: true, limit: "16kb" }));
app.use(cookieParser());
app.use(sanitize);

app.get("/api/v1/health", (req, res) => {
    res.json({ message: "Server is running" });
});

// routes
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/admin", adminRouter);
app.use("/api/v1/items", itemRouter);
app.use("/api/v1/expenses", expenseRouter);
app.use("/api/v1/totals", totalsRouter);
app.use("/api/v1/export", exportRouter);

// error handler (must be after the routes)
app.use((err, req, res, next) => {
    res.status(err.statusCode || 500).json({
        success: false,
        message: err.message || "Internal Server Error",
        errors: err.errors || [],
    });
});

export { app };
export default app;
