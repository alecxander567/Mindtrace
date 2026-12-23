import type { RequestHandler } from "express";
import { accountService } from "../services/account.service.js";
import { requireUserId } from "../utils/require-user.js";

export const exportAccount: RequestHandler = async (req, res) => {
  const payload = await accountService.export(requireUserId(req));
  res
    .status(200)
    .setHeader("Content-Disposition", 'attachment; filename="mindtrace-export.json"')
    .json({ data: payload });
};

export const deleteAccount: RequestHandler = async (req, res) => {
  await accountService.remove(requireUserId(req));
  res.status(204).send();
};
