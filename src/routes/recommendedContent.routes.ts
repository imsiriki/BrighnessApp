import { Router } from "express";
import { recommendedContentController } from "../controllers/recommendedContent.controller";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Recommended Content
 *   description: More For You content management
 */

/**
 * @swagger
 * /recommended-content:
 *   get:
 *     summary: List recommended content
 *     tags: [Recommended Content]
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
 *         description: Recommended content list and pagination metadata
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RecommendedContentListResponse' }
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
 *     summary: Create recommended content
 *     tags: [Recommended Content]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/RecommendedContentInput' }
 *     responses:
 *       201:
 *         description: Recommended content created
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RecommendedContentMutationResponse' }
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
 * /recommended-content/{id}:
 *   put:
 *     summary: Update recommended content
 *     tags: [Recommended Content]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/RecommendedContentUpdate' }
 *     responses:
 *       200:
 *         description: Recommended content updated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RecommendedContentMutationResponse' }
 *       400:
 *         description: Invalid ID, empty body, unknown field, or invalid value
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *       404:
 *         description: Recommended content not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *   delete:
 *     summary: Delete recommended content
 *     tags: [Recommended Content]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     responses:
 *       200:
 *         description: Recommended content deleted
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnDeleteResponse' }
 *       400:
 *         description: Invalid ID
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *       404:
 *         description: Recommended content not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/LearnErrorResponse' }
 */
router.get("/", recommendedContentController.list);
router.post("/", recommendedContentController.create);
router.put("/:id", recommendedContentController.update);
router.delete("/:id", recommendedContentController.remove);

export default router;
