import { Router } from "express";
import quoteRoutes from "./quote.routes.js";

const router = Router();

router.get("/health", (req, res) => res.json({ status: "ok" }));

router.use("/api/quotes", quoteRoutes);

export default router;
