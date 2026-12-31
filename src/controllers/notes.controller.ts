import { NextFunction, Request, RequestHandler, Response } from "express";
import {
    FeaturedNoteInput,
    isMongoId,
    NoteChapterInput,
    NoteSubjectInput
} from "../models/notes.model";
import { notesService } from "../services/notes.service";
import {
    validateFeaturedNote,
    validateNoteChapter,
    validateNoteSubject
} from "../validation/notes.validation";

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

export const notesController = {
    listSubjects: wrap(async (_req, res) => {
        const data = await notesService.listSubjects();
        res.json({ success: true, message: "Notes subjects fetched successfully", data });
    }),

    listChapters: wrap(async (req, res) => {
        const page = parsePositiveInteger(req.query.page, 1);
        const pageSize = parsePositiveInteger(req.query.page_size, 10, notesService.pageSizeMax);
        const subjectId = req.query.subject_id;
        const search = req.query.search;
        if (page === null || pageSize === null ||
            page > Math.floor(Number.MAX_SAFE_INTEGER / pageSize)) {
            return sendError(res, 400, "page and page_size must be positive integers within the supported range");
        }
        if (subjectId !== undefined && !isMongoId(subjectId)) {
            return sendError(res, 400, "subject_id must be a valid MongoDB ObjectId");
        }
        if (search !== undefined && typeof search !== "string") {
            return sendError(res, 400, "search must be a string");
        }
        const result = await notesService.listChapters({
            page,
            pageSize,
            subjectId: typeof subjectId === "string" ? subjectId : undefined,
            search: typeof search === "string" ? search.trim() : undefined
        });
        res.json({
            success: true,
            message: "Chapter notes fetched successfully",
            data: result.data,
            pagination: result.pagination
        });
    }),

    getChapter: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid chapter note ID");
        const data = await notesService.getChapter(req.params.id);
        if (!data) return sendError(res, 404, "Chapter notes not found");
        res.json({ success: true, message: "Chapter notes fetched successfully", data });
    }),

    listFeatured: wrap(async (req, res) => {
        const page = parsePositiveInteger(req.query.page, 1);
        const pageSize = parsePositiveInteger(req.query.page_size, 10, notesService.pageSizeMax);
        if (page === null || pageSize === null ||
            page > Math.floor(Number.MAX_SAFE_INTEGER / pageSize)) {
            return sendError(res, 400, "page and page_size must be positive integers within the supported range");
        }
        const result = await notesService.listFeatured(page, pageSize);
        res.json({
            success: true,
            message: "Featured chapter notes fetched successfully",
            data: result.data,
            pagination: result.pagination
        });
    }),

    search: wrap(async (req, res) => {
        const keyword = req.query.q;
        const page = parsePositiveInteger(req.query.page, 1);
        const pageSize = parsePositiveInteger(req.query.page_size, 10, notesService.pageSizeMax);
        if (typeof keyword !== "string" || !keyword.trim()) {
            return sendError(res, 400, "q is required and must be a non-empty string");
        }
        if (page === null || pageSize === null ||
            page > Math.floor(Number.MAX_SAFE_INTEGER / pageSize)) {
            return sendError(res, 400, "page and page_size must be positive integers within the supported range");
        }
        const result = await notesService.listChapters({
            page,
            pageSize,
            search: keyword.trim()
        });
        res.json({
            success: true,
            message: "Chapter notes search completed successfully",
            data: result.data,
            pagination: result.pagination
        });
    }),

    related: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid chapter note ID");
        const limit = parsePositiveInteger(req.query.limit, 5, 20);
        if (limit === null) return sendError(res, 400, "limit must be a positive integer no greater than 20");
        const data = await notesService.relatedChapters(req.params.id, limit);
        if (!data) return sendError(res, 404, "Chapter notes not found");
        res.json({ success: true, message: "Related chapter notes fetched successfully", data });
    }),

    createSubject: wrap(async (req, res) => {
        const result = validateNoteSubject(req.body);
        if (result.errors.length) return sendError(res, 400, "Request validation failed", result.errors);
        const data = await notesService.createSubject(result.value as NoteSubjectInput);
        res.status(201).json({ success: true, message: "Notes subject created successfully", data });
    }),

    updateSubject: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid Notes subject ID");
        const validation = validateNoteSubject(req.body, true);
        if (validation.errors.length) return sendError(res, 400, "Request validation failed", validation.errors);
        const data = await notesService.updateSubject(req.params.id, validation.value);
        if (!data) return sendError(res, 404, "Notes subject not found");
        res.json({ success: true, message: "Notes subject updated successfully", data });
    }),

    deleteSubject: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid Notes subject ID");
        const data = await notesService.deactivateSubject(req.params.id);
        if (!data) return sendError(res, 404, "Notes subject not found");
        res.json({ success: true, message: "Notes subject deactivated successfully", data });
    }),

    createChapter: wrap(async (req, res) => {
        const validation = validateNoteChapter(req.body);
        if (validation.errors.length) return sendError(res, 400, "Request validation failed", validation.errors);
        const result = await notesService.createChapter(validation.value as NoteChapterInput);
        if ("error" in result) return sendError(res, 404, "Active Notes subject not found");
        res.status(201).json({ success: true, message: "Chapter notes created successfully", data: result.data });
    }),

    updateChapter: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid chapter note ID");
        const validation = validateNoteChapter(req.body, true);
        if (validation.errors.length) return sendError(res, 400, "Request validation failed", validation.errors);
        const result = await notesService.updateChapter(req.params.id, validation.value);
        if ("error" in result) return sendError(res, 404, "Active Notes subject not found");
        if (!result.data) return sendError(res, 404, "Chapter notes not found");
        res.json({ success: true, message: "Chapter notes updated successfully", data: result.data });
    }),

    deleteChapter: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid chapter note ID");
        const deleted = await notesService.deactivateChapter(req.params.id);
        if (!deleted) return sendError(res, 404, "Chapter notes not found");
        res.json({ success: true, message: "Chapter notes deactivated successfully", data: { id: req.params.id } });
    }),

    createFeatured: wrap(async (req, res) => {
        const validation = validateFeaturedNote(req.body);
        if (validation.errors.length) return sendError(res, 400, "Request validation failed", validation.errors);
        try {
            const result = await notesService.createFeatured(validation.value as FeaturedNoteInput);
            if ("error" in result) return sendError(res, 404, "Active chapter note not found");
            res.status(201).json({ success: true, message: "Featured chapter note created successfully", data: result.data });
        } catch (error) {
            if (duplicateKey(error)) return sendError(res, 409, "Chapter note is already featured");
            throw error;
        }
    }),

    updateFeatured: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid featured note ID");
        const validation = validateFeaturedNote(req.body, true);
        if (validation.errors.length) return sendError(res, 400, "Request validation failed", validation.errors);
        try {
            const result = await notesService.updateFeatured(req.params.id, validation.value);
            if ("error" in result) return sendError(res, 404, "Active chapter note not found");
            if (!result.data) return sendError(res, 404, "Featured chapter note not found");
            res.json({ success: true, message: "Featured chapter note updated successfully", data: result.data });
        } catch (error) {
            if (duplicateKey(error)) return sendError(res, 409, "Chapter note is already featured");
            throw error;
        }
    }),

    deleteFeatured: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid featured note ID");
        const deleted = await notesService.deactivateFeatured(req.params.id);
        if (!deleted) return sendError(res, 404, "Featured chapter note not found");
        res.json({ success: true, message: "Featured chapter note removed successfully", data: { id: req.params.id } });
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
