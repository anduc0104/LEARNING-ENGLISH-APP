import { Router } from "express";
import { z } from "zod";
import { User } from "../models";
import { requireAuth } from "../middlewares/auth";
import { asyncHandler } from "../utils/asyncHandler";
import { comparePassword, hashPassword } from "../utils/password";
import { signAuthToken } from "../utils/token";
import { HttpError } from "../utils/httpError";

export const authRouter = Router();

const registerSchema = z.object({
  fullName: z.string().min(2).max(255),
  email: z.string().email(),
  password: z.string().min(6)
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1)
});

const profileSchema = z.object({
  fullName: z.string().min(2).max(255).optional(),
  avatarUrl: z.string().url().optional().or(z.literal(""))
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(6)
});

authRouter.post(
  "/register",
  asyncHandler(async (req, res) => {
    const payload = registerSchema.parse(req.body);
    const existing = await User.findOne({ where: { email: payload.email } });
    if (existing) {
      throw new HttpError(409, "Email đã được đăng ký.");
    }

    const user = await User.create({
      fullName: payload.fullName,
      email: payload.email,
      passwordHash: await hashPassword(payload.password),
      role: "user"
    });

    res.status(201).json({ user, token: signAuthToken(user) });
  })
);

authRouter.post(
  "/login",
  asyncHandler(async (req, res) => {
    const payload = loginSchema.parse(req.body);
    const user = await User.findOne({ where: { email: payload.email } });
    if (!user || !(await comparePassword(payload.password, String(user.get("passwordHash"))))) {
      throw new HttpError(401, "Email hoặc mật khẩu không đúng.");
    }

    res.json({ user, token: signAuthToken(user) });
  })
);

authRouter.post("/logout", (_req, res) => {
  res.json({ message: "Đã thoát phiên." });
});

authRouter.post(
  "/forgot-password",
  asyncHandler(async (req, res) => {
    z.object({ email: z.string().email() }).parse(req.body);
    res.json({ message: "Nếu email tồn tại, hệ thống sẽ gửi hướng dẫn đặt lại mật khẩu." });
  })
);

authRouter.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ user: (req as any).user });
  })
);

authRouter.put(
  "/profile",
  requireAuth,
  asyncHandler(async (req, res) => {
    const payload = profileSchema.parse(req.body);
    const user = (req as any).user;
    await user.update(payload);
    res.json({ user });
  })
);

authRouter.post(
  "/change-password",
  requireAuth,
  asyncHandler(async (req, res) => {
    const payload = changePasswordSchema.parse(req.body);
    const user = (req as any).user;
    const matches = await comparePassword(payload.currentPassword, String(user.get("passwordHash")));
    if (!matches) {
      throw new HttpError(401, "Mật khẩu hiện tại không đúng.");
    }

    await user.update({ passwordHash: await hashPassword(payload.newPassword) });
    res.json({ message: "Đã đổi mật khẩu thành công." });
  })
);
