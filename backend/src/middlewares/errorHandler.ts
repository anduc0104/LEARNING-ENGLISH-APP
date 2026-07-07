import { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { HttpError } from "../utils/httpError";
import { env } from "../config/env";

export const notFoundHandler = (req: Request, _res: Response, next: NextFunction) => {
  next(new HttpError(404, `Không tìm thấy route: ${req.method} ${req.originalUrl}`));
};

export const errorHandler = (error: Error, _req: Request, res: Response, _next: NextFunction) => {
  if (error instanceof ZodError) {
    res.status(422).json({
      message: "Dữ liệu không hợp lệ.",
      errors: error.errors.map((item) => ({
        path: item.path.join("."),
        message: item.message
      }))
    });
    return;
  }

  const status = error instanceof HttpError ? error.status : 500;
  res.status(status).json({
    message: error.message || "Lỗi máy chủ không mong muốn.",
    details: error instanceof HttpError ? error.details : undefined,
    stack: env.nodeEnv === "development" && !(error instanceof HttpError) ? error.stack : undefined
  });
};
