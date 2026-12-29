import { Router } from "express";
import { trendingSchoolController } from "../controllers/trendingSchool.controller";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Trending Schools
 *   description: Trending in Nearby Schools content management
 */

/**
 * @swagger
 * /trending-schools:
 *   get:
 *     summary: List trending school content
 *     tags: [Trending Schools]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: page_size
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 10 }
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
 *   post:
 *     summary: Create trending school content
 *     tags: [Trending Schools]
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
 * /trending-schools/{id}:
 *   put:
 *     summary: Update trending school content
 *     tags: [Trending Schools]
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
 *     tags: [Trending Schools]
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
router.get("/", trendingSchoolController.list);
router.post("/", trendingSchoolController.create);
router.put("/:id", trendingSchoolController.update);
router.delete("/:id", trendingSchoolController.remove);

export default router;
