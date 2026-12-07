import { Router } from "express";
import { auth } from "../middlewares/auth.js";
import { list, show, create, update, remove } from "../controllers/expenseController.js";

const router = Router();
router.use(auth);
router.get("/", list);
router.get("/:id", show);
router.post("/", create);
router.put("/:id", update);
router.delete("/:id", remove);
export default router;