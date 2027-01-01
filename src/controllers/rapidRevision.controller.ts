import { NextFunction, RequestHandler, Response } from "express";
import {
    isMongoId,
    RapidRevisionFeaturedInput,
    RapidRevisionSubjectInput,
    RapidRevisionVideoInput
} from "../models/rapidRevision.model";
import { rapidRevisionService } from "../services/rapidRevision.service";
import {
    validateRapidRevisionFeatured,
    validateRapidRevisionSubject,
    validateRapidRevisionVideo
} from "../validation/rapidRevision.validation";

function parsePositiveInteger(value: unknown, fallback: number, maximum?: number) {
    if (value === undefined) return fallback;
    if (typeof value !== "string" || !/^\d+$/.test(value)) return null;
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < 1) return null;
    return maximum === undefined ? parsed : Math.min(parsed, maximum);
}

function sendError(res: Response, status: number, message: string, errors?: string[]) {
    res.status(status).json({
        success: false,
        message,
        data: null,
        ...(errors ? { errors } : {})
    });
}

function duplicateKey(error: unknown) {
    return typeof error === "object" && error !== null && "code" in error &&
        error.code === 11000;
}

export const rapidRevisionController = {
    listSubjects: wrap(async (_req, res) => {
        const data = await rapidRevisionService.listSubjects();
        res.json({ success: true, message: "Rapid Revision subjects fetched successfully", data });
    }),

    listVideos: wrap(async (req, res) => {
        const page = parsePositiveInteger(req.query.page, 1);
        const pageSize = parsePositiveInteger(req.query.page_size, 10, rapidRevisionService.pageSizeMax);
        const subjectId = req.query.subject_id;
        const keyword = req.query.keyword;
        if (page === null || pageSize === null ||
            page > Math.floor(Number.MAX_SAFE_INTEGER / pageSize)) {
            return sendError(res, 400, "page and page_size must be positive integers within the supported range");
        }
        if (subjectId !== undefined && !isMongoId(subjectId)) {
            return sendError(res, 400, "subject_id must be a valid MongoDB ObjectId");
        }
        if (keyword !== undefined && typeof keyword !== "string") {
            return sendError(res, 400, "keyword must be a string");
        }
        const result = await rapidRevisionService.listVideos({
            page,
            pageSize,
            subjectId: typeof subjectId === "string" ? subjectId : undefined,
            keyword: typeof keyword === "string" ? keyword.trim() : undefined
        });
        res.json({
            success: true,
            message: "Rapid Revision videos fetched successfully",
            data: result.data,
            pagination: result.pagination
        });
    }),

    getVideo: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid Rapid Revision video ID");
        const data = await rapidRevisionService.getVideo(req.params.id);
        if (!data) return sendError(res, 404, "Rapid Revision video not found");
        res.json({ success: true, message: "Rapid Revision video fetched successfully", data });
    }),

    listFeatured: wrap(async (req, res) => {
        const page = parsePositiveInteger(req.query.page, 1);
        const pageSize = parsePositiveInteger(req.query.page_size, 10, rapidRevisionService.pageSizeMax);
        if (page === null || pageSize === null ||
            page > Math.floor(Number.MAX_SAFE_INTEGER / pageSize)) {
            return sendError(res, 400, "page and page_size must be positive integers within the supported range");
        }
        const result = await rapidRevisionService.listFeatured(page, pageSize);
        res.json({
            success: true,
            message: "Featured Rapid Revision videos fetched successfully",
            data: result.data,
            pagination: result.pagination
        });
    }),

    search: wrap(async (req, res) => {
        const keyword = req.query.keyword;
        const page = parsePositiveInteger(req.query.page, 1);
        const pageSize = parsePositiveInteger(req.query.page_size, 10, rapidRevisionService.pageSizeMax);
        if (typeof keyword !== "string" || !keyword.trim()) {
            return sendError(res, 400, "keyword is required and must be a non-empty string");
        }
        if (page === null || pageSize === null ||
            page > Math.floor(Number.MAX_SAFE_INTEGER / pageSize)) {
            return sendError(res, 400, "page and page_size must be positive integers within the supported range");
        }
        const result = await rapidRevisionService.listVideos({
            page,
            pageSize,
            keyword: keyword.trim()
        });
        res.json({
            success: true,
            message: "Rapid Revision video search completed successfully",
            data: result.data,
            pagination: result.pagination
        });
    }),

    listSubjectVideos: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid Rapid Revision subject ID");
        const page = parsePositiveInteger(req.query.page, 1);
        const pageSize = parsePositiveInteger(req.query.page_size, 10, rapidRevisionService.pageSizeMax);
        if (page === null || pageSize === null ||
            page > Math.floor(Number.MAX_SAFE_INTEGER / pageSize)) {
            return sendError(res, 400, "page and page_size must be positive integers within the supported range");
        }
        const result = await rapidRevisionService.listSubjectVideos(req.params.id, page, pageSize);
        if (!result) return sendError(res, 404, "Rapid Revision subject not found");
        res.json({
            success: true,
            message: "Rapid Revision subject videos fetched successfully",
            data: result.data,
            pagination: result.pagination
        });
    }),

    createSubject: wrap(async (req, res) => {
        const validation = validateRapidRevisionSubject(req.body);
        if (validation.errors.length) return sendError(res, 400, "Request validation failed", validation.errors);
        const data = await rapidRevisionService.createSubject(validation.value as RapidRevisionSubjectInput);
        res.status(201).json({ success: true, message: "Rapid Revision subject created successfully", data });
    }),

    updateSubject: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid Rapid Revision subject ID");
        const validation = validateRapidRevisionSubject(req.body, true);
        if (validation.errors.length) return sendError(res, 400, "Request validation failed", validation.errors);
        const data = await rapidRevisionService.updateSubject(req.params.id, validation.value);
        if (!data) return sendError(res, 404, "Rapid Revision subject not found");
        res.json({ success: true, message: "Rapid Revision subject updated successfully", data });
    }),

    deleteSubject: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid Rapid Revision subject ID");
        const data = await rapidRevisionService.deactivateSubject(req.params.id);
        if (!data) return sendError(res, 404, "Rapid Revision subject not found");
        res.json({ success: true, message: "Rapid Revision subject deactivated successfully", data });
    }),

    createVideo: wrap(async (req, res) => {
        const validation = validateRapidRevisionVideo(req.body);
        if (validation.errors.length) return sendError(res, 400, "Request validation failed", validation.errors);
        const result = await rapidRevisionService.createVideo(validation.value as RapidRevisionVideoInput);
        if ("error" in result) return sendError(res, 404, "Active Rapid Revision subject not found");
        res.status(201).json({ success: true, message: "Rapid Revision video created successfully", data: result.data });
    }),

    updateVideo: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid Rapid Revision video ID");
        const validation = validateRapidRevisionVideo(req.body, true);
        if (validation.errors.length) return sendError(res, 400, "Request validation failed", validation.errors);
        const result = await rapidRevisionService.updateVideo(req.params.id, validation.value);
        if ("error" in result) return sendError(res, 404, "Active Rapid Revision subject not found");
        if (!result.data) return sendError(res, 404, "Rapid Revision video not found");
        res.json({ success: true, message: "Rapid Revision video updated successfully", data: result.data });
    }),

    deleteVideo: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid Rapid Revision video ID");
        const deleted = await rapidRevisionService.deactivateVideo(req.params.id);
        if (!deleted) return sendError(res, 404, "Rapid Revision video not found");
        res.json({ success: true, message: "Rapid Revision video deactivated successfully", data: { id: req.params.id } });
    }),

    createFeatured: wrap(async (req, res) => {
        const validation = validateRapidRevisionFeatured(req.body);
        if (validation.errors.length) return sendError(res, 400, "Request validation failed", validation.errors);
        try {
            const result = await rapidRevisionService.createFeatured(validation.value as RapidRevisionFeaturedInput);
            if ("error" in result) return sendError(res, 404, "Active Rapid Revision video not found");
            res.status(201).json({ success: true, message: "Featured Rapid Revision video created successfully", data: result.data });
        } catch (error) {
            if (duplicateKey(error)) return sendError(res, 409, "Rapid Revision video is already featured");
            throw error;
        }
    }),

    updateFeatured: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid featured Rapid Revision video ID");
        const validation = validateRapidRevisionFeatured(req.body, true);
        if (validation.errors.length) return sendError(res, 400, "Request validation failed", validation.errors);
        try {
            const result = await rapidRevisionService.updateFeatured(req.params.id, validation.value);
            if ("error" in result) return sendError(res, 404, "Active Rapid Revision video not found");
            if (!result.data) return sendError(res, 404, "Featured Rapid Revision video not found");
            res.json({ success: true, message: "Featured Rapid Revision video updated successfully", data: result.data });
        } catch (error) {
            if (duplicateKey(error)) return sendError(res, 409, "Rapid Revision video is already featured");
            throw error;
        }
    }),

    deleteFeatured: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid featured Rapid Revision video ID");
        const deleted = await rapidRevisionService.deactivateFeatured(req.params.id);
        if (!deleted) return sendError(res, 404, "Featured Rapid Revision video not found");
        res.json({ success: true, message: "Featured Rapid Revision video removed successfully", data: { id: req.params.id } });
    })
};

function wrap(
    handler: (req: Parameters<RequestHandler>[0], res: Response) => Promise<unknown>
): RequestHandler {
    return (req, res, next: NextFunction) => {
        Promise.resolve(handler(req, res)).catch(error => {
            if (res.headersSent) {
                next(error);
                return;
            }
            console.error(error);
            sendError(res, 500, "Internal server error");
        });
    };
}
