import { Router } from "express";
import { teacherLessonController } from "../controllers/teacherLesson.controller";
import { requireLearnAdmin } from "../middleware/adminAuth.middleware";

export const mobileTeacherLessonRouter = Router();
export const adminTeacherLessonRouter = Router();

/**
 * @swagger
 * /mobile/teacher-lessons:
 *   get:
 *     summary: List teacher lessons
 *     tags: [Learn - Mobile APIs]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: page_size
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 10 }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *       - in: query
 *         name: sort
 *         description: Field name, prefix with - for descending
 *         schema: { type: string, example: -display_order }
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [active, inactive] }
 *     responses:
 *       200:
 *         description: Lesson list and pagination metadata
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/TeacherLessonListResponse' }
 *       400:
 *         description: Invalid pagination or status filter
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 * /admin/teacher-lessons:
 *   post:
 *     summary: Create a teacher lesson
 *     tags: [Learn - Admin APIs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/TeacherLessonInput' }
 *     responses:
 *       201:
 *         description: Lesson created
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/TeacherLessonMutationResponse' }
 *       400:
 *         description: Required fields or values are invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 * /admin/teacher-lessons/{id}:
 *   put:
 *     summary: Update a teacher lesson
 *     tags: [Learn - Admin APIs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/TeacherLessonUpdate' }
 *     responses:
 *       200:
 *         description: Lesson updated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/TeacherLessonMutationResponse' }
 *       400:
 *         description: Invalid ID, empty body, unknown field, or invalid value
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *       404:
 *         description: Lesson not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *   delete:
 *     summary: Delete a teacher lesson
 *     tags: [Learn - Admin APIs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     responses:
 *       200:
 *         description: Lesson deleted
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnDeleteResponse' }
 *       400:
 *         description: Invalid ID
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *       404:
 *         description: Lesson not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 */
mobileTeacherLessonRouter.get("/", teacherLessonController.list);
adminTeacherLessonRouter.post("/", requireLearnAdmin, teacherLessonController.create);
adminTeacherLessonRouter.put("/:id", requireLearnAdmin, teacherLessonController.update);
adminTeacherLessonRouter.delete("/:id", requireLearnAdmin, teacherLessonController.remove);

export default mobileTeacherLessonRouter;
