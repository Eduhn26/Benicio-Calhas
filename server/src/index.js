import express from "express";
import cors from "cors";

import quoteRoutes from "./routes/quote.routes.js";
import servicesRoutes from "./routes/services.routes.js";

const app = express();

app.use(express.json());
app.use(cors()); // se quiser travar: cors({ origin: "http://localhost:5173" })

app.use("/api/quote", quoteRoutes);
app.use("/api/services", servicesRoutes);

app.get("/health", (req, res) => res.json({ ok: true }));

const PORT = Number(process.env.PORT) || 3000;
app.listen(PORT, () => console.log(`Budget Engine running on port ${PORT}`));
