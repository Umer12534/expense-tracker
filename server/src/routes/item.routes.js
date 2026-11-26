import { Router } from "express";
import { listItems, createItem, updateItem } from "../controllers/item.controller.js";
import { verifyJWT, requirePasswordChanged } from "../middlewares/auth.middleware.js";
import { requireRole } from "../middlewares/role.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { createItemSchema, updateItemSchema } from "../validators/item.validator.js";

const router = Router();

router.use(verifyJWT, requirePasswordChanged);

router.route("/").get(listItems).post(validate(createItemSchema), createItem);
router.patch("/:id", requireRole("admin"), validate(updateItemSchema), updateItem);

export default router;