import { Router } from "express";
import { auth } from "../middlewares/auth.js";
import { list } from "../controllers/categoryController.js";

const router = Router();
router.use(auth);
router.get("/", list);
export default router;