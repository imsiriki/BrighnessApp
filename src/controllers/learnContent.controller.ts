import { NextFunction, Request, RequestHandler, Response } from "express";
import { ObjectId } from "mongodb";
import { LearnContentDefinition } from "../models/learnContent.model";
import { createLearnContentService } from "../services/learnContent.service";
import { validateLearnContent } from "../validation/learnContent.validation";

type LearnContentService = ReturnType<typeof createLearnContentService>;

function parsePageValue(
    value: unknown,
    fallback: number,
    maximum?: number
): number | null {
    if (value === undefined) {
        return fallback;
    }
    if (typeof value !== "string" || !/^\d+$/.test(value)) {
        return null;
    }

    const parsed = Number(value);
    if (!Number.isSafeInteger(parsed) || parsed < 1) {
        return null;
    }
    return maximum === undefined ? parsed : Math.min(parsed, maximum);
}

export function createLearnContentController(
    definition: LearnContentDefinition,
    service: LearnContentService,
    label: string
) {
    const list: RequestHandler = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const page = parsePageValue(req.query.page, 1);
            const pageSize = parsePageValue(req.query.page_size, 10, 100);
            const status = req.query.status;
            const search = req.query.search;
            const sort = req.query.sort;

            if (page === null || pageSize === null) {
                res.status(400).json({
                    message: "page and page_size must be positive integers"
                });
                return;
            }
            if (
                status !== undefined &&
                (typeof status !== "string" ||
                    !["active", "inactive"].includes(status))
            ) {
                res.status(400).json({
                    message: "status must be active or inactive"
                });
                return;
            }
            if (search !== undefined && typeof search !== "string") {
                res.status(400).json({
                    message: "search must be a string"
                });
                return;
            }
            if (sort !== undefined && typeof sort !== "string") {
                res.status(400).json({
                    message: "sort must be a string"
                });
                return;
            }
            if (page > Math.floor(Number.MAX_SAFE_INTEGER / pageSize)) {
                res.status(400).json({
                    message: "page and page_size exceed the supported range"
                });
                return;
            }

            const result = await service.list(
                page,
                pageSize,
                typeof status === "string" ? status : undefined,
                typeof search === "string" ? search.trim() : undefined,
                typeof sort === "string" ? sort : undefined
            );
            res.status(200).json({
                data: result.data,
                meta: {
                    request_id: req.requestId,
                    pagination: result.pagination
                }
            });
        } catch (error) {
            next(error);
        }
    };

    const create: RequestHandler = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const validation = validateLearnContent(definition, req.body);
            if (validation.errors.length > 0) {
                res.status(400).json({
                    message: "Request validation failed",
                    errors: validation.errors
                });
                return;
            }

            const record = await service.create(validation.value);
            res.status(201).json({
                message: `${label} created successfully`,
                data: record
            });
        } catch (error) {
            next(error);
        }
    };

    const update: RequestHandler = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const id = req.params.id;
            if (typeof id !== "string" || !ObjectId.isValid(id)) {
                res.status(400).json({ message: `Invalid ${label} ID` });
                return;
            }

            const validation = validateLearnContent(
                definition,
                req.body,
                true
            );
            if (validation.errors.length > 0) {
                res.status(400).json({
                    message: "Request validation failed",
                    errors: validation.errors
                });
                return;
            }

            const record = await service.update(id, validation.value);
            if (!record) {
                res.status(404).json({ message: `${label} not found` });
                return;
            }

            res.status(200).json({
                message: `${label} updated successfully`,
                data: record
            });
        } catch (error) {
            next(error);
        }
    };

    const remove: RequestHandler = async (
        req: Request,
        res: Response,
        next: NextFunction
    ) => {
        try {
            const id = req.params.id;
            if (typeof id !== "string" || !ObjectId.isValid(id)) {
                res.status(400).json({ message: `Invalid ${label} ID` });
                return;
            }

            const deleted = await service.remove(id);
            if (!deleted) {
                res.status(404).json({ message: `${label} not found` });
                return;
            }

            res.status(200).json({
                message: `${label} deleted successfully`,
                id
            });
        } catch (error) {
            next(error);
        }
    };

    return { list, create, update, remove };
}
