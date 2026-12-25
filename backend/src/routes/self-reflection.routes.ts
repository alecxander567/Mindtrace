import { Router } from "express";
import {
  createSelfReflection,
  deleteSelfReflection,
  getSelfReflection,
  listSelfReflections,
  updateSelfReflection,
} from "../controllers/self-reflection.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  paginationQuerySchema,
  selfReflectionIdParamsSchema,
} from "../validators/common.js";
import {
  createSelfReflectionSchema,
  updateSelfReflectionSchema,
} from "../validators/self-reflection.validator.js";

/** Mounted at /self-reflections. */
export const selfReflectionRouter = Router();

selfReflectionRouter.use(requireAuth);

selfReflectionRouter.get(
  "/",
  validate({ query: paginationQuerySchema }),
  listSelfReflections,
);
selfReflectionRouter.post(
  "/",
  validate({ body: createSelfReflectionSchema }),
  createSelfReflection,
);
selfReflectionRouter.get(
  "/:reflectionId",
  validate({ params: selfReflectionIdParamsSchema }),
  getSelfReflection,
);
selfReflectionRouter.patch(
  "/:reflectionId",
  validate({
    params: selfReflectionIdParamsSchema,
    body: updateSelfReflectionSchema,
  }),
  updateSelfReflection,
);
selfReflectionRouter.delete(
  "/:reflectionId",
  validate({ params: selfReflectionIdParamsSchema }),
  deleteSelfReflection,
);
