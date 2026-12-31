import { NextFunction, RequestHandler, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { ObjectId } from "mongodb";
import { getDB } from "../config/db";

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET;
type AuthErrorWriter = (res: Response, req: Request, status: number, message: string) => void;

function createAdminAuth(writeError: AuthErrorWriter): RequestHandler {
    return async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        const authorization = req.headers.authorization;
        if (!authorization?.startsWith("Bearer ")) {
            writeError(res, req, 401, "Authentication required");
            return;
        }

        if (!ACCESS_SECRET) {
            writeError(res, req, 500, "Admin authentication is not configured");
            return;
        }

        try {
            const payload = jwt.verify(
                authorization.slice("Bearer ".length),
                ACCESS_SECRET
            ) as jwt.JwtPayload;
            const userId = payload.sub;
            if (!userId) {
                writeError(res, req, 401, "Invalid access token");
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
                writeError(res, req, 403, "Admin authorization required");
                return;
            }

            next();
        } catch {
            writeError(res, req, 401, "Invalid or expired access token");
        }
    };
}

export const requireLearnAdmin = createAdminAuth((res, req, status, message) => {
    res.status(status).json({
        message,
        meta: { request_id: req.requestId }
    });
});

export const requireNotesAdmin = createAdminAuth((res, _req, status, message) => {
    res.status(status).json({
        success: false,
        message,
        data: null
    });
});
