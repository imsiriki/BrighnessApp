import { Router } from "express";
import { expertTeacherController } from "../controllers/expertTeacher.controller";
import { requireLearnAdmin } from "../middleware/adminAuth.middleware";

export const mobileExpertTeacherRouter = Router();
export const adminExpertTeacherRouter = Router();

/**
 * @swagger
 * /mobile/expert-teachers:
 *   get:
 *     summary: List expert teachers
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
 *         description: Teacher list and pagination metadata
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ExpertTeacherListResponse' }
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
 * /admin/expert-teachers:
 *   post:
 *     summary: Create an expert teacher
 *     tags: [Learn - Admin APIs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/ExpertTeacherInput' }
 *     responses:
 *       201:
 *         description: Teacher created
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ExpertTeacherMutationResponse' }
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
 * /admin/expert-teachers/{id}:
 *   put:
 *     summary: Update an expert teacher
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
 *           schema: { $ref: '#/components/schemas/ExpertTeacherUpdate' }
 *     responses:
 *       200:
 *         description: Teacher updated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/ExpertTeacherMutationResponse' }
 *       400:
 *         description: Invalid ID, empty body, unknown field, or invalid value
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *       404:
 *         description: Teacher not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *   delete:
 *     summary: Delete an expert teacher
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
 *         description: Teacher deleted
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnDeleteResponse' }
 *       400:
 *         description: Invalid ID
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *       404:
 *         description: Teacher not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 */
mobileExpertTeacherRouter.get("/", expertTeacherController.list);
adminExpertTeacherRouter.post("/", requireLearnAdmin, expertTeacherController.create);
adminExpertTeacherRouter.put("/:id", requireLearnAdmin, expertTeacherController.update);
adminExpertTeacherRouter.delete("/:id", requireLearnAdmin, expertTeacherController.remove);

export default mobileExpertTeacherRouter;
