import { Router } from "express";
import * as controller from "../controllers/template.controller.js";
import { validateBody, validateId } from "../middleware/validate.js";
import { recommendSchema } from "../validators/schemas.js";

const router = Router();

router.get("/", controller.list);
router.post("/recommend", validateBody(recommendSchema), controller.recommend);
router.get("/:id", validateId("id"), controller.detail);
router.get("/:id/preview", validateId("id"), controller.preview);

export default router;
