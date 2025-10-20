import config from "../config.js";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

function adminMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer")) {
        return res.status(401).json({ error: "No token provided" });
    }

    const token = authHeader.split(" ")[1];
    try {
        const decoded = jwt.verify(token, config.JWT_ADMIN_PASSWORD);
        req.adminId = decoded.id;
        next();
    } catch (error) {
        console.log("Invalid or expired token:", error.message);
        return res.status(401).json({ error: "Invalid token or expired" });
    }
}

export default adminMiddleware;
