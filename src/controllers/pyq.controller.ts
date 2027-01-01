import { NextFunction, RequestHandler, Response } from "express";
import {
    isMongoId,
    PyqChapterInput,
    PyqExamFavoriteInput,
    PyqFeaturedInput,
    PyqQuestionBatchInput,
    PyqQuestionUpdateInput,
    PyqSubjectInput
} from "../models/pyq.model";
import { pyqService } from "../services/pyq.service";
import {
    validatePyqChapter,
    validatePyqExamFavorite,
    validatePyqFeatured,
    validatePyqQuestionBatch,
    validatePyqQuestionUpdate,
    validatePyqSubject
} from "../validation/pyq.validation";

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

function validatePage(req: Parameters<RequestHandler>[0], res: Response) {
    const page = parsePositiveInteger(req.query.page, 1);
    const pageSize = parsePositiveInteger(req.query.page_size, 10, pyqService.pageSizeMax);
    if (page === null || pageSize === null ||
        page > Math.floor(Number.MAX_SAFE_INTEGER / pageSize)) {
        sendError(res, 400, "page and page_size must be positive integers within the supported range");
        return null;
    }
    return { page, pageSize };
}

function parseOptionalInteger(value: unknown, field: string, minimum: number, maximum: number, res: Response) {
    if (value === undefined) return undefined;
    if (typeof value !== "string" || !/^\d+$/.test(value)) {
        sendError(res, 400, `${field} must be an integer between ${minimum} and ${maximum}`);
        return null;
    }
    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < minimum || parsed > maximum) {
        sendError(res, 400, `${field} must be an integer between ${minimum} and ${maximum}`);
        return null;
    }
    return parsed;
}

export const pyqController = {
    listSubjects: wrap(async (_req, res) => {
        const data = await pyqService.listSubjects();
        res.json({ success: true, message: "PYQ subjects fetched successfully", data });
    }),

    listChapters: wrap(async (req, res) => {
        const paging = validatePage(req, res);
        if (!paging) return;
        const subjectId = req.query.subject_id;
        const keyword = req.query.keyword;
        if (subjectId !== undefined && !isMongoId(subjectId)) {
            return sendError(res, 400, "subject_id must be a valid MongoDB ObjectId");
        }
        if (keyword !== undefined && (typeof keyword !== "string" || !keyword.trim())) {
            return sendError(res, 400, "keyword must be a non-empty string");
        }
        const result = await pyqService.listChapters({
            ...paging,
            subjectId: typeof subjectId === "string" ? subjectId : undefined,
            keyword: typeof keyword === "string" ? keyword.trim() : undefined
        });
        res.json({
            success: true,
            message: "PYQ chapters fetched successfully",
            data: result.data,
            pagination: result.pagination
        });
    }),

    getChapter: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid PYQ chapter ID");
        const data = await pyqService.getChapter(req.params.id);
        if (!data) return sendError(res, 404, "PYQ chapter not found");
        res.json({ success: true, message: "PYQ chapter fetched successfully", data });
    }),

    listChapterQuestions: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid PYQ chapter ID");
        const paging = validatePage(req, res);
        if (!paging) return;
        const year = parseOptionalInteger(req.query.year, "year", 1900, 2100, res);
        const marks = parseOptionalInteger(req.query.marks, "marks", 1, Number.MAX_SAFE_INTEGER, res);
        if (year === null || marks === null) return;
        const examType = req.query.exam_type;
        const questionType = req.query.question_type;
        if (examType !== undefined && (typeof examType !== "string" || !examType.trim())) {
            return sendError(res, 400, "exam_type must be a non-empty string");
        }
        if (questionType !== undefined && (typeof questionType !== "string" || !questionType.trim())) {
            return sendError(res, 400, "question_type must be a non-empty string");
        }
        const result = await pyqService.listChapterQuestions(req.params.id, {
            ...paging,
            year: typeof year === "number" ? year : undefined,
            marks: typeof marks === "number" ? marks : undefined,
            examType: typeof examType === "string" ? examType.trim() : undefined,
            questionType: typeof questionType === "string" ? questionType.trim() : undefined
        });
        if (!result) return sendError(res, 404, "PYQ chapter not found");
        res.json({
            success: true,
            message: "PYQ chapter questions fetched successfully",
            data: result.data,
            pagination: result.pagination
        });
    }),

    getQuestion: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid PYQ question ID");
        const data = await pyqService.getQuestion(req.params.id);
        if (!data) return sendError(res, 404, "PYQ question not found");
        res.json({ success: true, message: "PYQ question fetched successfully", data });
    }),

    listFeatured: wrap(async (req, res) => {
        const paging = validatePage(req, res);
        if (!paging) return;
        const result = await pyqService.listFeatured(paging.page, paging.pageSize);
        res.json({
            success: true,
            message: "Featured PYQs fetched successfully",
            data: result.data,
            pagination: result.pagination
        });
    }),

    search: wrap(async (req, res) => {
        const keyword = req.query.keyword;
        if (typeof keyword !== "string" || !keyword.trim()) {
            return sendError(res, 400, "keyword is required and must be a non-empty string");
        }
        const paging = validatePage(req, res);
        if (!paging) return;
        const result = await pyqService.search(keyword.trim(), paging.page, paging.pageSize);
        res.json({
            success: true,
            message: "PYQ search completed successfully",
            data: result.data,
            pagination: result.pagination
        });
    }),

    listYears: wrap(async (_req, res) => {
        const result = await pyqService.listYears();
        res.json({
            success: true,
            message: "PYQ years fetched successfully",
            data: result.years,
            year_range: result.range
        });
    }),

    createSubject: wrap(async (req, res) => {
        const validation = validatePyqSubject(req.body);
        if (validation.errors.length) return sendError(res, 400, "Request validation failed", validation.errors);
        const data = await pyqService.createSubject(validation.value as PyqSubjectInput);
        res.status(201).json({ success: true, message: "PYQ subject created successfully", data });
    }),

    updateSubject: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid PYQ subject ID");
        const validation = validatePyqSubject(req.body, true);
        if (validation.errors.length) return sendError(res, 400, "Request validation failed", validation.errors);
        const data = await pyqService.updateSubject(req.params.id, validation.value);
        if (!data) return sendError(res, 404, "PYQ subject not found");
        res.json({ success: true, message: "PYQ subject updated successfully", data });
    }),

    deleteSubject: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid PYQ subject ID");
        const data = await pyqService.deactivateSubject(req.params.id);
        if (!data) return sendError(res, 404, "PYQ subject not found");
        res.json({ success: true, message: "PYQ subject deactivated successfully", data });
    }),

    createChapter: wrap(async (req, res) => {
        const validation = validatePyqChapter(req.body);
        if (validation.errors.length) return sendError(res, 400, "Request validation failed", validation.errors);
        const result = await pyqService.createChapter(validation.value as PyqChapterInput);
        if ("error" in result) return sendError(res, 404, "Active PYQ subject not found");
        res.status(201).json({ success: true, message: "PYQ chapter created successfully", data: result.data });
    }),

    updateChapter: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid PYQ chapter ID");
        const validation = validatePyqChapter(req.body, true);
        if (validation.errors.length) return sendError(res, 400, "Request validation failed", validation.errors);
        const result = await pyqService.updateChapter(req.params.id, validation.value);
        if ("error" in result) return sendError(res, 404, "Active PYQ subject not found");
        if (!result.data) return sendError(res, 404, "PYQ chapter not found");
        res.json({ success: true, message: "PYQ chapter updated successfully", data: result.data });
    }),

    deleteChapter: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid PYQ chapter ID");
        const deleted = await pyqService.deactivateChapter(req.params.id);
        if (!deleted) return sendError(res, 404, "PYQ chapter not found");
        res.json({ success: true, message: "PYQ chapter deactivated successfully", data: { id: req.params.id } });
    }),

    createQuestions: wrap(async (req, res) => {
        const validation = validatePyqQuestionBatch(req.body);
        if (validation.errors.length) return sendError(res, 400, "Request validation failed", validation.errors);
        try {
            const result = await pyqService.createQuestionBatch(validation.value as PyqQuestionBatchInput);
            if ("error" in result) {
                if (result.error === "duplicate_question") return sendError(res, 409, "One or more questions already exist for this chapter, year, and exam");
                if (result.error === "subject_not_found") return sendError(res, 404, "Active PYQ subject not found");
                return sendError(res, 404, "Active PYQ chapter not found for the specified subject");
            }
            res.status(201).json({
                success: true,
                message: "PYQ questions created successfully",
                data: result.data
            });
        } catch (error) {
            if (duplicateKey(error)) return sendError(res, 409, "One or more questions already exist for this chapter, year, and exam");
            throw error;
        }
    }),

    updateQuestion: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid PYQ question ID");
        const validation = validatePyqQuestionUpdate(req.body);
        if (validation.errors.length) return sendError(res, 400, "Request validation failed", validation.errors);
        try {
            const result = await pyqService.updateQuestion(req.params.id, validation.value as PyqQuestionUpdateInput);
            if ("error" in result) {
                if (result.error === "duplicate_question") return sendError(res, 409, "PYQ question already exists for this chapter, year, and exam");
                if (result.error === "subject_not_found") return sendError(res, 404, "Active PYQ subject not found");
                return sendError(res, 404, "Active PYQ chapter not found for the specified subject");
            }
            if (!result.data) return sendError(res, 404, "PYQ question not found");
            res.json({ success: true, message: "PYQ question updated successfully", data: result.data });
        } catch (error) {
            if (duplicateKey(error)) return sendError(res, 409, "PYQ question already exists for this chapter, year, and exam");
            throw error;
        }
    }),

    deleteQuestion: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid PYQ question ID");
        const deleted = await pyqService.deactivateQuestion(req.params.id);
        if (!deleted) return sendError(res, 404, "PYQ question not found");
        res.json({ success: true, message: "PYQ question deactivated successfully", data: { id: req.params.id } });
    }),

    createFavorite: wrap(async (req, res) => {
        const validation = validatePyqExamFavorite(req.body);
        if (validation.errors.length) return sendError(res, 400, "Request validation failed", validation.errors);
        try {
            const result = await pyqService.createFavorite(validation.value as PyqExamFavoriteInput);
            if ("error" in result) return sendError(res, 404, "Active PYQ chapter not found");
            res.status(201).json({ success: true, message: "PYQ exam favorite created successfully", data: result.data });
        } catch (error) {
            if (duplicateKey(error)) return sendError(res, 409, "Exam favorite topic already exists for this chapter");
            throw error;
        }
    }),

    updateFavorite: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid PYQ exam favorite ID");
        const validation = validatePyqExamFavorite(req.body, true);
        if (validation.errors.length) return sendError(res, 400, "Request validation failed", validation.errors);
        try {
            const result = await pyqService.updateFavorite(req.params.id, validation.value);
            if ("error" in result) return sendError(res, 404, "Active PYQ chapter not found");
            if (!result.data) return sendError(res, 404, "PYQ exam favorite not found");
            res.json({ success: true, message: "PYQ exam favorite updated successfully", data: result.data });
        } catch (error) {
            if (duplicateKey(error)) return sendError(res, 409, "Exam favorite topic already exists for this chapter");
            throw error;
        }
    }),

    deleteFavorite: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid PYQ exam favorite ID");
        const deleted = await pyqService.deactivateFavorite(req.params.id);
        if (!deleted) return sendError(res, 404, "PYQ exam favorite not found");
        res.json({ success: true, message: "PYQ exam favorite removed successfully", data: { id: req.params.id } });
    }),

    createFeatured: wrap(async (req, res) => {
        const validation = validatePyqFeatured(req.body);
        if (validation.errors.length) return sendError(res, 400, "Request validation failed", validation.errors);
        try {
            const result = await pyqService.createFeatured(validation.value as PyqFeaturedInput);
            if ("error" in result) return sendError(res, 404, "Active PYQ question not found");
            res.status(201).json({ success: true, message: "Featured PYQ created successfully", data: result.data });
        } catch (error) {
            if (duplicateKey(error)) return sendError(res, 409, "PYQ question is already featured");
            throw error;
        }
    }),

    updateFeatured: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid featured PYQ ID");
        const validation = validatePyqFeatured(req.body, true);
        if (validation.errors.length) return sendError(res, 400, "Request validation failed", validation.errors);
        try {
            const result = await pyqService.updateFeatured(req.params.id, validation.value);
            if ("error" in result) return sendError(res, 404, "Active PYQ question not found");
            if (!result.data) return sendError(res, 404, "Featured PYQ not found");
            res.json({ success: true, message: "Featured PYQ updated successfully", data: result.data });
        } catch (error) {
            if (duplicateKey(error)) return sendError(res, 409, "PYQ question is already featured");
            throw error;
        }
    }),

    deleteFeatured: wrap(async (req, res) => {
        if (!isMongoId(req.params.id)) return sendError(res, 400, "Invalid featured PYQ ID");
        const deleted = await pyqService.deactivateFeatured(req.params.id);
        if (!deleted) return sendError(res, 404, "Featured PYQ not found");
        res.json({ success: true, message: "Featured PYQ removed successfully", data: { id: req.params.id } });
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
