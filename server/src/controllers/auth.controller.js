import { asyncHandler } from "../utils/errors.js";
import * as authService from "../services/auth.service.js";
import { config } from "../config/index.js";

export const register = asyncHandler(async (req, res) => {
  const result = await authService.register(req.store, req.body);
  res.status(201).json({ success: true, ...result });
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.login(req.store, req.body);
  res.json({ success: true, ...result });
});

export const guest = asyncHandler(async (req, res) => {
  const result = await authService.guest(req.store, req.body);
  res.status(201).json({
    success: true,
    ...result,
    limits: { maxProjects: config.security.maxProjectsPerGuest }
  });
});

export const me = asyncHandler(async (req, res) => {
  const result = await authService.me(req.store, req.user);
  res.setHeader("Cache-Control", "no-store");
  res.json({ success: true, ...result });
});

export const changePassword = asyncHandler(async (req, res) => {
  const result = await authService.changePassword(req.store, req.user, req.body);
  res.json({ success: true, ...result });
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logout(req.store, req.user);
  res.json({ success: true, message: "از حساب خارج شدید." });
});
