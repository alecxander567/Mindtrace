import { Router } from "express";
import { deleteAccount, exportAccount } from "../controllers/account.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

/** Mounted at /account. */
export const accountRouter = Router();

accountRouter.use(requireAuth);

accountRouter.get("/export", exportAccount);
accountRouter.delete("/", deleteAccount);
