import { Router } from "express";
import * as controller from "../controllers/auth.controller.js";
import { requireUser } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { authLimiter } from "../middleware/rate-limit.js";
import { registerSchema, loginSchema, changePasswordSchema, guestSchema } from "../validators/schemas.js";

const router = Router();

router.post("/register", authLimiter, validateBody(registerSchema), controller.register);
router.post("/login", authLimiter, validateBody(loginSchema), controller.login);
router.post("/guest", authLimiter, validateBody(guestSchema), controller.guest);
router.get("/me", requireUser, controller.me);
router.post("/logout", requireUser, controller.logout);
router.post("/change-password", requireUser, authLimiter, validateBody(changePasswordSchema), controller.changePassword);

export default router;
