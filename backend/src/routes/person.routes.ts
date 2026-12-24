import { Router } from "express";
import {
  archivePerson,
  createPerson,
  deletePerson,
  getPerson,
  listPeople,
  restorePerson,
  updatePerson,
} from "../controllers/person.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { personIdParamsSchema } from "../validators/common.js";
import {
  createPersonSchema,
  listPeopleQuerySchema,
  updatePersonSchema,
} from "../validators/person.validator.js";

export const personRouter = Router();

personRouter.use(requireAuth);

personRouter.get("/", validate({ query: listPeopleQuerySchema }), listPeople);
personRouter.post("/", validate({ body: createPersonSchema }), createPerson);
personRouter.get("/:personId", validate({ params: personIdParamsSchema }), getPerson);
personRouter.patch(
  "/:personId",
  validate({ params: personIdParamsSchema, body: updatePersonSchema }),
  updatePerson,
);
personRouter.patch(
  "/:personId/archive",
  validate({ params: personIdParamsSchema }),
  archivePerson,
);
personRouter.patch(
  "/:personId/restore",
  validate({ params: personIdParamsSchema }),
  restorePerson,
);
personRouter.delete("/:personId", validate({ params: personIdParamsSchema }), deletePerson);
