import { Router } from "express";
import { daily, weekly, monthly, summary } from "../controllers/totals.controller.js";
import { verifyJWT, requirePasswordChanged } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { totalsQuerySchema } from "../validators/totals.validator.js";

const router = Router();

router.use(verifyJWT, requirePasswordChanged);

router.get("/daily", validate(totalsQuerySchema, "query"), daily);
router.get("/weekly", validate(totalsQuerySchema, "query"), weekly);
router.get("/monthly", validate(totalsQuerySchema, "query"), monthly);
router.get("/summary", summary);

export default router;