import { Router } from "express";
import {
    listExpenses,
    createExpense,
    updateExpense,
    deleteExpense,
} from "../controllers/expense.controller.js";
import { verifyJWT, requirePasswordChanged } from "../middlewares/auth.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import {
    createExpenseSchema,
    updateExpenseSchema,
    listQuerySchema,
} from "../validators/expense.validator.js";

const router = Router();

router.use(verifyJWT, requirePasswordChanged);

router
    .route("/")
    .get(validate(listQuerySchema, "query"), listExpenses)
    .post(validate(createExpenseSchema), createExpense);

router
    .route("/:id")
    .patch(validate(updateExpenseSchema), updateExpense)
    .delete(deleteExpense);

export default router;