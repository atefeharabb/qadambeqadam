import { Router } from "express";
import authRoutes from "./auth.routes.js";
import templateRoutes from "./template.routes.js";
import projectRoutes from "./project.routes.js";
import uploadRoutes from "./upload.routes.js";
import adminRoutes from "./admin.routes.js";
import { health, status } from "../controllers/system.controller.js";
import { apiLimiter } from "../middleware/rate-limit.js";

const router = Router();

router.get("/health", health);
router.get("/system/status", status);

router.use(apiLimiter);
router.use("/auth", authRoutes);
router.use("/templates", templateRoutes);
router.use("/projects", projectRoutes);
router.use("/uploads", uploadRoutes);
router.use("/admin", adminRoutes);

export default router;
