import { NextFunction, RequestHandler, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ObjectId } from "mongodb";
import { getDB } from "../config/db";

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;

export const requireLearnAdmin: RequestHandler = async (
    req: Request,
    res: Response,
    next: NextFunction
) => {
    const authorization = req.headers.authorization;
    if (!authorization?.startsWith("Bearer ")) {
        res.status(401).json({
            message: "Authentication required",
            meta: { request_id: req.requestId }
        });
        return;
    }

    if (!ACCESS_SECRET) {
        res.status(500).json({
            message: "Admin authentication is not configured",
            meta: { request_id: req.requestId }
        });
        return;
    }

    try {
        const payload = jwt.verify(
            authorization.slice("Bearer ".length),
            ACCESS_SECRET
        ) as jwt.JwtPayload;
        const userId = payload.sub;
        if (!userId) {
            res.status(401).json({
                message: "Invalid access token",
                meta: { request_id: req.requestId }
            });
            return;
        }

        const db = getDB();
        const user = await db.collection("users").findOne({
            _id: new ObjectId(userId),
            status: "active"
        });

        const configuredAdmins = (process.env.ADMIN_EMAILS || "")
            .split(",")
            .map(email => email.trim().toLowerCase())
            .filter(Boolean);
        const email = typeof payload.email === "string"
            ? payload.email.toLowerCase()
            : "";
        const isAdmin =
            user?.role === "admin" ||
            user?.is_admin === true ||
            (email.length > 0 && configuredAdmins.includes(email));

        if (!user || !isAdmin) {
            res.status(403).json({
                message: "Admin authorization required",
                meta: { request_id: req.requestId }
            });
            return;
        }

        next();
    } catch {
        res.status(401).json({
            message: "Invalid or expired access token",
            meta: { request_id: req.requestId }
        });
    }
};
