import { Router } from "express";
import * as controller from "../controllers/project.controller.js";
import { requireUser } from "../middleware/auth.js";
import { validateBody, validateId } from "../middleware/validate.js";
import { generateLimiter } from "../middleware/rate-limit.js";
import { projectCreateSchema, projectUpdateSchema, generateSchema, restoreSchema } from "../validators/schemas.js";

const router = Router();
router.use(requireUser);

router.post("/", validateBody(projectCreateSchema), controller.create);
router.get("/", controller.list);
router.get("/:id", validateId(), controller.detail);
router.put("/:id", validateId(), validateBody(projectUpdateSchema), controller.update);
router.delete("/:id", validateId(), controller.remove);

router.post("/:id/generate", validateId(), generateLimiter, validateBody(generateSchema), controller.generate);
router.get("/:id/preview", validateId(), controller.preview);
router.get("/:id/download/html", validateId(), controller.downloadHtml);
router.get("/:id/download/zip", validateId(), controller.downloadZip);
router.get("/:id/export", validateId(), controller.exportFile);

router.post("/:id/update", validateId(), generateLimiter, validateBody(projectUpdateSchema), controller.updateAndRegenerate);
router.post("/:id/regenerate", validateId(), generateLimiter, validateBody(generateSchema), controller.regenerate);

router.get("/:id/versions", validateId(), controller.versions);
router.post("/:id/versions/:version/restore", validateId(), validateBody(restoreSchema), controller.restore);

export default router;
