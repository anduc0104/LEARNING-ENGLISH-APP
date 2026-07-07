import jwt from "jsonwebtoken";
import { env } from "../config/env";

export const signAuthToken = (user: any) =>
  jwt.sign(
    {
      id: Number(user.get("id")),
      email: user.get("email"),
      role: user.get("role")
    },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn as any }
  );
