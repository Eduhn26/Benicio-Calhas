import { Router } from "express";
import { list } from "../controllers/services.controller.js";

const router = Router();
router.get("/", list);

export default router;
