

// import { Router } from "express";

// import {
//     getCourses,
//     postCourse,
//     putCourse,
//     removeCourse
// } from "../controllers/course.controller";

// const router = Router();

// router.get("/", getCourses);

// router.post("/", postCourse);

// router.put("/:id", putCourse);

// router.delete("/:id", removeCourse);




// export default router;







import { Router } from "express";

import {
    getCourses,
    postCourse,
    putCourse,
    removeCourse
} from "../controllers/course.controller";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Courses
 *   description: Course Management APIs
 */

/**
 * @swagger
 * /api/courses:
 *   get:
 *     summary: Get all courses
 *     tags: [Courses]
 *     responses:
 *       200:
 *         description: Successfully retrieved courses
 */
router.get("/", getCourses);

/**
 * @swagger
 * /api/courses:
 *   post:
 *     summary: Create a new course
 *     tags: [Courses]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 example: Angular
 *               description:
 *                 type: string
 *                 example: Angular complete course
 *               price:
 *                 type: number
 *                 example: 499
 *     responses:
 *       201:
 *         description: Course created successfully
 */
router.post("/", postCourse);

/**
 * @swagger
 * /api/courses/{id}:
 *   put:
 *     summary: Update course by ID
 *     tags: [Courses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *     responses:
 *       200:
 *         description: Course updated successfully
 */
router.put("/:id", putCourse);

/**
 * @swagger
 * /api/courses/{id}:
 *   delete:
 *     summary: Delete course by ID
 *     tags: [Courses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Course deleted successfully
 */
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
