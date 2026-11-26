import { Router } from "express";
import { exportCsv } from "../controllers/export.controller.js";
import { verifyJWT, requirePasswordChanged } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { totalsQuerySchema } from "../validators/totals.validator.js";

const router = Router();

router.use(verifyJWT, requirePasswordChanged);

// same filters as the list: from, to, userId, itemId, category, search
router.get("/csv", validate(totalsQuerySchema, "query"), exportCsv);

export default router;