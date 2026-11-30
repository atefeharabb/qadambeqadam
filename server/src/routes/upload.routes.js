import { Router } from "express";
import * as controller from "../controllers/upload.controller.js";
import { requireUser } from "../middleware/auth.js";
import { validateId } from "../middleware/validate.js";
import { singleUpload } from "../middleware/upload.js";

const router = Router();
router.use(requireUser);

router.post("/", singleUpload, controller.create);
router.get("/", controller.list);
router.get("/:id", validateId(), controller.serve);
router.delete("/:id", validateId(), controller.remove);

export default router;
