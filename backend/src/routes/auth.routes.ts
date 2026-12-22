import { Router } from "express";
import { authController } from "../controllers/auth.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { authRateLimiter } from "../middleware/rate-limit.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  loginSchema,
  refreshTokenSchema,
  registerSchema,
} from "../validators/auth.validator.js";

export const authRouter = Router();

authRouter.post(
  "/register",
  authRateLimiter,
  validate({ body: registerSchema }),
  authController.register,
);
authRouter.post(
  "/login",
  authRateLimiter,
  validate({ body: loginSchema }),
  authController.login,
);
authRouter.post(
  "/refresh",
  authRateLimiter,
  validate({ body: refreshTokenSchema }),
  authController.refresh,
);
authRouter.post("/logout", validate({ body: refreshTokenSchema }), authController.logout);
authRouter.get("/me", requireAuth, authController.me);
