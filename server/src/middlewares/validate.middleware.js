import { ApiError } from "../utils/ApiError.js";

export const validate = (schema, source = "body") => (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
        const errors = result.error.issues.map((i) => ({
            field: i.path.join("."),
            message: i.message,
        }));
        throw new ApiError(400, "Validation failed", errors);
    }

    if (source === "query") req.validatedQuery = result.data; // Express 5: req.query is read-only
    else req[source] = result.data; // only the fields in the schema survive

    next();
};