import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

import routes from "./routes/index.js";

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());

app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 min
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false
  })
);

app.use(routes);

// fallback 404
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.statusCode || 500;
  res.status(status).json({
    error: err.name || "Error",
    message: err.message || "Internal Server Error"
  });
});

export default app;
