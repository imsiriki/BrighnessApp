import { Router } from "express";
import { trendingSchoolController } from "../controllers/trendingSchool.controller";
import { requireLearnAdmin } from "../middleware/adminAuth.middleware";

export const mobileTrendingSchoolRouter = Router();
export const adminTrendingSchoolRouter = Router();

/**
 * @swagger
 * /mobile/trending-schools:
 *   get:
 *     summary: List trending school content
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
 *         description: Content list and pagination metadata
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/TrendingSchoolListResponse' }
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
 * /admin/trending-schools:
 *   post:
 *     summary: Create trending school content
 *     tags: [Learn - Admin APIs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/TrendingSchoolInput' }
 *     responses:
 *       201:
 *         description: Content created
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/TrendingSchoolMutationResponse' }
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
 * /admin/trending-schools/{id}:
 *   put:
 *     summary: Update trending school content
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
 *           schema: { $ref: '#/components/schemas/TrendingSchoolUpdate' }
 *     responses:
 *       200:
 *         description: Content updated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/TrendingSchoolMutationResponse' }
 *       400:
 *         description: Invalid ID, empty body, unknown field, or invalid value
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *       404:
 *         description: Content not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *   delete:
 *     summary: Delete trending school content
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
 *         description: Content deleted
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnDeleteResponse' }
 *       400:
 *         description: Invalid ID
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *       404:
 *         description: Content not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 */
mobileTrendingSchoolRouter.get("/", trendingSchoolController.list);
adminTrendingSchoolRouter.post("/", requireLearnAdmin, trendingSchoolController.create);
adminTrendingSchoolRouter.put("/:id", requireLearnAdmin, trendingSchoolController.update);
adminTrendingSchoolRouter.delete("/:id", requireLearnAdmin, trendingSchoolController.remove);

export default mobileTrendingSchoolRouter;
