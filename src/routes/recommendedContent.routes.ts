import { Router } from "express";
import { recommendedContentController } from "../controllers/recommendedContent.controller";
import { requireLearnAdmin } from "../middleware/adminAuth.middleware";

export const mobileRecommendedContentRouter = Router();
export const adminRecommendedContentRouter = Router();

/**
 * @swagger
 * /mobile/recommended-content:
 *   get:
 *     summary: List recommended content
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
 * /admin/recommended-content:
 *   post:
 *     summary: Create recommended content
 *     tags: [Learn - Admin APIs]
 *     security:
 *       - bearerAuth: []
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
 * /admin/recommended-content/{id}:
 *   put:
 *     summary: Update recommended content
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
mobileRecommendedContentRouter.get("/", recommendedContentController.list);
adminRecommendedContentRouter.post("/", requireLearnAdmin, recommendedContentController.create);
adminRecommendedContentRouter.put("/:id", requireLearnAdmin, recommendedContentController.update);
adminRecommendedContentRouter.delete("/:id", requireLearnAdmin, recommendedContentController.remove);

export default mobileRecommendedContentRouter;
