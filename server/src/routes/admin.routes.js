import { Router } from "express";
import * as controller from "../controllers/admin.controller.js";
import { requireAdmin } from "../middleware/auth.js";
import { validateBody, validateId } from "../middleware/validate.js";
import { adminUserUpdateSchema } from "../validators/schemas.js";

const router = Router();
router.use(requireAdmin);

router.get("/overview", controller.overview);
router.get("/users", controller.users);
router.patch("/users/:id", validateId(), validateBody(adminUserUpdateSchema), controller.updateUser);
router.get("/logs", controller.logs);
router.get("/templates", controller.templates);
router.patch("/templates/:id", validateId(), controller.toggleTemplate);

export default router;
