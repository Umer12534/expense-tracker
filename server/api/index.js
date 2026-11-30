import connectDB from "../src/db/index.js";
import { app } from "../src/app.js";

let connecting;

export default async function handler(req, res) {
    try {
        connecting = connecting || connectDB();
        await connecting;
    } catch (error) {
        connecting = null;
        console.log("DB connection failed:", error);
        return res
            .status(500)
            .json({ success: false, message: "Database connection failed" });
    }
    return app(req, res);
}