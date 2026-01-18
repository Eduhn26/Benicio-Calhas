import { Router } from "express";
import { calculate } from "../controllers/quote.controller.js";

const router = Router();

router.post("/calculate", calculate);

export default router;
