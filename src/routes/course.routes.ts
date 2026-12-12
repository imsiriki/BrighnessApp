

import { Router } from "express";

import {
    getCourses,
    postCourse,
    putCourse,
    removeCourse
} from "../controllers/course.controller";

const router = Router();

router.get("/", getCourses);

router.post("/", postCourse);

router.put("/:id", putCourse);

router.delete("/:id", removeCourse);

export default router;

// Courses API endpoints
// GET
// GET /api/courses

// Get all courses with pagination.
// Create a new course.
//     POST
// POST /api/courses



//     PUT
// PUT /api/courses/:id
//     DELETE
// DELETE /api/courses/:id

// http://localhost:3000/api/courses

// GET http://localhost:3000/api/courses?page=1&page_size=10
