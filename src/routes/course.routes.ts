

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
 *             required: [title]
 *             properties:
 *               title:
 *                 type: string
 *                 example: NCERT School Prep
 *               course_slug:
 *                 type: string
 *                 example: ncert-school-prep
 *               academic_session:
 *                 type: string
 *                 example: 2027-2028
 *               course_type:
 *                 type: string
 *                 example: Classroom Program
 *               target_year:
 *                 type: integer
 *                 example: 2028
 *               discount_percent:
 *                 type: number
 *                 example: 15
 *               schedule:
 *                 type: object
 *                 properties:
 *                   days:
 *                     type: string
 *                   time:
 *                     type: string
 *                   session_duration:
 *                     type: string
 *               tests:
 *                 type: object
 *                 properties:
 *                   type:
 *                     type: string
 *                   frequency:
 *                     type: string
 *               price:
 *                 type: number
 *                 example: 38250
 *               enrollment_status:
 *                 type: string
 *                 example: open
 *               category:
 *                 type: string
 *               class:
 *                 type: integer
 *               duration:
 *                 type: string
 *               subjects:
 *                 type: array
 *                 items:
 *                   type: string
 *               languages:
 *                 type: array
 *                 items:
 *                   type: string
 *               mrp:
 *                 type: number
 *               video_lectures_available:
 *                 type: string
 *               course_offerings:
 *                 type: array
 *                 items:
 *                   type: string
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
 *               course_slug:
 *                 type: string
 *               academic_session:
 *                 type: string
 *               course_type:
 *                 type: string
 *               target_year:
 *                 type: integer
 *               discount_percent:
 *                 type: number
 *               schedule:
 *                 type: object
 *                 properties:
 *                   days:
 *                     type: string
 *                   time:
 *                     type: string
 *                   session_duration:
 *                     type: string
 *               tests:
 *                 type: object
 *                 properties:
 *                   type:
 *                     type: string
 *                   frequency:
 *                     type: string
 *               price:
 *                 type: number
 *               enrollment_status:
 *                 type: string
 *               category:
 *                 type: string
 *               class:
 *                 type: integer
 *               duration:
 *                 type: string
 *               subjects:
 *                 type: array
 *                 items:
 *                   type: string
 *               languages:
 *                 type: array
 *                 items:
 *                   type: string
 *               mrp:
 *                 type: number
 *               video_lectures_available:
 *                 type: string
 *               course_offerings:
 *                 type: array
 *                 items:
 *                   type: string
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
