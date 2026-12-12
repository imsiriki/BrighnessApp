
// import { Request, Response } from "express";
// import { getAllCourses } from "../services/course.service";

// export async function getCourses(
//     req: Request,
//     res: Response
// ): Promise<void> {
//     try {
//         const page = Math.max(1, Number(req.query.page) || 1);
//         const pageSize = Math.min(100, Math.max(1, Number(req.query.page_size) || 10));
//         const result = await getAllCourses(page, pageSize);

//         res.status(200).json({
//             data: result.data,
//             meta: {
//                 request_id: `req_${Date.now()}`,
//                 pagination: result.pagination
//             }
//         });

//     } catch (error) {
//         console.error("Get Courses Error:", error);

//         res.status(500).json({
//             success: false,
//             message: "Failed to fetch courses",
//             error:
//                 error instanceof Error
//                     ? error.message
//                     : "Internal Server Error"
//         });
//     }
// }



import { Request, Response } from "express";
import { ObjectId } from "mongodb";

import {
    getAllCourses,
    createCourse,
    updateCourse,
    deleteCourse,
    CourseInput
} from "../services/course.service";

const allowedFields = [
    "title",
    "thumbnail_url",
    "price",
    "mrp",
    "trial_days",
    "mode",
    "stream",
    "seat_limit",
    "seats_left",
    "academic_session",
    "starts_on",
    "duration",
    "class_timing",
    "class_frequency",
    "validity_type",
    "validity_days",
    "valid_until",
    "class_ids",
    "subject_ids",
    "teacher_ids",
    "enrollment_status",
    "access_expires_at",
    "trial_available"
] as const;

function getCoursePayload(
    body: Record<string, unknown>
): Partial<CourseInput> {
    const payload: Record<string, unknown> = {};

    for (const field of allowedFields) {
        if (Object.prototype.hasOwnProperty.call(body, field)) {
            payload[field] = body[field];
        }
    }

    return payload as Partial<CourseInput>;
}

// GET - Get all courses
export async function getCourses(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const requestedPage = Number(req.query.page);
        const requestedSize = Number(req.query.page_size);

        const page =
            Number.isInteger(requestedPage) && requestedPage > 0
                ? requestedPage
                : 1;

        const pageSize =
            Number.isInteger(requestedSize) && requestedSize > 0
                ? Math.min(requestedSize, 100)
                : 10;

        const result = await getAllCourses(page, pageSize);

        res.status(200).json({
            data: result.data,
            meta: {
                request_id: `req_${Date.now()}`,
                pagination: result.pagination
            }
        });
    } catch (error) {
        console.error("Get Courses Error:", error);

        res.status(500).json({
            message: "Failed to fetch courses"
        });
    }
}

// POST - Create course
export async function postCourse(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const body = req.body;

        if (!body || typeof body !== "object" || Array.isArray(body)) {
            res.status(400).json({
                message: "Invalid request body"
            });
            return;
        }

        const payload = getCoursePayload(body);

        if (
            typeof payload.title !== "string" ||
            !payload.title.trim()
        ) {
            res.status(400).json({
                message: "Course title is required"
            });
            return;
        }

        const course = await createCourse(payload as CourseInput);

        res.status(201).json({
            message: "Course created successfully",
            data: course
        });
    } catch (error) {
        console.error("Create Course Error:", error);

        res.status(500).json({
            message: "Failed to create course"
        });
    }
}

// PUT - Update course
export async function putCourse(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const id = req.params.id;

        if (typeof id !== "string" || !ObjectId.isValid(id)) {
            res.status(400).json({
                message: "Invalid course ID"
            });
            return;
        }

        const body = req.body;

        if (!body || typeof body !== "object" || Array.isArray(body)) {
            res.status(400).json({
                message: "Invalid request body"
            });
            return;
        }

        const payload = getCoursePayload(body);

        if (Object.keys(payload).length === 0) {
            res.status(400).json({
                message: "At least one valid course field is required"
            });
            return;
        }

        if (
            payload.title !== undefined &&
            (typeof payload.title !== "string" || !payload.title.trim())
        ) {
            res.status(400).json({
                message: "Course title cannot be empty"
            });
            return;
        }

        const course = await updateCourse(id, payload);

        if (!course) {
            res.status(404).json({
                message: "Course not found"
            });
            return;
        }

        res.status(200).json({
            message: "Course updated successfully",
            data: course
        });
    } catch (error) {
        console.error("Update Course Error:", error);

        res.status(500).json({
            message: "Failed to update course"
        });
    }
}

// DELETE - Delete course
export async function removeCourse(
    req: Request,
    res: Response
): Promise<void> {
    try {
        const id = req.params.id;

        if (typeof id !== "string" || !ObjectId.isValid(id)) {
            res.status(400).json({
                message: "Invalid course ID"
            });
            return;
        }

        const deleted = await deleteCourse(id);

        if (!deleted) {
            res.status(404).json({
                message: "Course not found"
            });
            return;
        }

        res.status(200).json({
            message: "Course deleted successfully",
            id
        });
    } catch (error) {
        console.error("Delete Course Error:", error);

        res.status(500).json({
            message: "Failed to delete course"
        });
    }
}
