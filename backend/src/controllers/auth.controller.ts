import type { RequestHandler } from "express";
import { authService } from "../services/auth.service.js";
import { ErrorCode } from "../types/error.js";
import { AppError } from "../utils/app-error.js";
import type {
  LoginInput,
  RefreshTokenInput,
  RegisterInput,
} from "../validators/auth.validator.js";

export const register: RequestHandler = async (req, res) => {
  const result = await authService.register(req.body as RegisterInput);
  res.status(201).json({ data: result });
};

export const login: RequestHandler = async (req, res) => {
  const result = await authService.login(req.body as LoginInput);
  res.status(200).json({ data: result });
};

export const refresh: RequestHandler = async (req, res) => {
  const { refreshToken } = req.body as RefreshTokenInput;
  res.status(200).json({ data: await authService.refresh(refreshToken) });
};

export const logout: RequestHandler = async (req, res) => {
  const { refreshToken } = req.body as RefreshTokenInput;
  await authService.logout(refreshToken);
  res.status(204).send();
};

export const me: RequestHandler = async (req, res) => {
  const userId = req.user?.id;
  if (!userId) {
    throw new AppError(401, ErrorCode.Unauthorized, "Authentication is required.");
  }
  res.status(200).json({ data: await authService.getCurrentUser(userId) });
};

export const authController = { register, login, refresh, logout, me };
