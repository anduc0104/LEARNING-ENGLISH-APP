import { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { User } from "../models";
import { HttpError } from "../utils/httpError";

export const requireAuth = async (req: Request, _res: Response, next: NextFunction) => {
  try {
    let user: User | null = null;
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
      const demoUser = await User.findOne({ where: { email: "demo@example.com" } });
      if (!demoUser) {
        throw new HttpError(401, "Không tìm thấy tài khoản học thử.");
      }
      user = demoUser;
    } else {
      const token = header.slice("Bearer ".length);
      const payload = jwt.verify(token, env.jwtSecret) as any;
      const dbUser = await User.findByPk(payload.id);
      if (!dbUser) {
        throw new HttpError(401, "Tài khoản không còn tồn tại.");
      }
      user = dbUser;
    }

    const clientTimezone = req.headers["x-timezone"] as string | undefined;
    if (clientTimezone && user.get("timezone") !== clientTimezone) {
      await user.update({ timezone: clientTimezone });
    }

    (req as any).user = user;
    next();
  } catch (error) {
    next(error instanceof HttpError ? error : new HttpError(401, "Phiên đăng nhập không hợp lệ."));
  }
};

export const requireAdmin = (req: Request, _res: Response, next: NextFunction) => {
  const user = (req as any).user;
  if (user?.get("role") !== "admin") {
    next(new HttpError(403, "Cần quyền quản trị viên."));
    return;
  }
  next();
};
