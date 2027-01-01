import { Router } from "express";
import { pyqController } from "../controllers/pyq.controller";
import { requireNotesAdmin } from "../middleware/adminAuth.middleware";

export const mobilePyqRouter = Router();
export const adminPyqRouter = Router();

/**
 * @swagger
 * /mobile/pyqs/subjects:
 *   get:
 *     summary: Get active PYQ subjects
 *     description: Returns active subjects and their mobile display order.
 *     tags: [PYQs - Mobile APIs]
 *     responses:
 *       200:
 *         description: Active subject list
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqSubjectListResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 * /mobile/pyqs/chapters:
 *   get:
 *     summary: List PYQ chapters
 *     description: Returns active chapters with marks, dynamically counted active questions, and exam-favorite topics.
 *     tags: [PYQs - Mobile APIs]
 *     parameters:
 *       - in: query
 *         name: subject_id
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *       - in: query
 *         name: keyword
 *         description: Searches chapter title, description, subject name, and favorite topics
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: page_size
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 10 }
 *     responses:
 *       200:
 *         description: Chapters and pagination metadata
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqChapterListResponse' }
 *       400:
 *         description: Invalid filter or pagination parameter
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 * /mobile/pyqs/chapters/{id}:
 *   get:
 *     summary: Get PYQ chapter details
 *     description: Returns an active chapter, its subject, total marks, active question count, and favorite topics.
 *     tags: [PYQs - Mobile APIs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     responses:
 *       200:
 *         description: Chapter details
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqChapterDetailResponse' }
 *       400:
 *         description: Invalid chapter ID
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       404:
 *         description: Chapter not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 * /mobile/pyqs/chapters/{id}/questions:
 *   get:
 *     summary: List questions for a PYQ chapter
 *     description: Returns active questions with answers and explanations, filtered by exam year, exam type, marks, or question type.
 *     tags: [PYQs - Mobile APIs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *       - in: query
 *         name: year
 *         schema: { type: integer, minimum: 1900, maximum: 2100 }
 *       - in: query
 *         name: exam_type
 *         schema: { type: string }
 *       - in: query
 *         name: marks
 *         schema: { type: integer, minimum: 1 }
 *       - in: query
 *         name: question_type
 *         schema: { type: string, example: short_answer }
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: page_size
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 10 }
 *     responses:
 *       200:
 *         description: Filtered questions and pagination metadata
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqQuestionListResponse' }
 *       400:
 *         description: Invalid chapter ID, filter, or pagination parameter
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       404:
 *         description: Active chapter not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 * /mobile/pyqs/questions/{id}:
 *   get:
 *     summary: Get one PYQ question
 *     description: Returns question content, answer, explanation, exam metadata, and chapter and subject context.
 *     tags: [PYQs - Mobile APIs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     responses:
 *       200:
 *         description: Question details
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqQuestionDetailResponse' }
 *       400:
 *         description: Invalid question ID
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       404:
 *         description: Question not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 * /mobile/pyqs/featured:
 *   get:
 *     summary: List featured PYQs
 *     description: Returns active featured questions whose chapter and subject are also active.
 *     tags: [PYQs - Mobile APIs]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: page_size
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 10 }
 *     responses:
 *       200:
 *         description: Featured questions and pagination metadata
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqFeaturedListResponse' }
 *       400:
 *         description: Invalid pagination parameter
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 * /mobile/pyqs/search:
 *   get:
 *     summary: Search PYQ chapters and questions
 *     description: Searches active chapter titles, descriptions, subject names, favorite topics, question text, exam types, and options.
 *     tags: [PYQs - Mobile APIs]
 *     parameters:
 *       - in: query
 *         name: keyword
 *         required: true
 *         schema: { type: string, minLength: 1 }
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: page_size
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 10 }
 *     responses:
 *       200:
 *         description: Chapter and question matches with separate pagination metadata
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqSearchResponse' }
 *       400:
 *         description: Missing keyword or invalid pagination parameter
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 * /mobile/pyqs/years:
 *   get:
 *     summary: Get available PYQ years
 *     description: Returns years with active questions and the dynamic minimum and maximum year range.
 *     tags: [PYQs - Mobile APIs]
 *     responses:
 *       200:
 *         description: Available exam years
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqYearsResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 * /admin/pyqs/subjects:
 *   post:
 *     summary: Create PYQ subject
 *     tags: [PYQs - Admin APIs]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/PyqSubjectInput' }
 *     responses:
 *       201:
 *         description: Subject created
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqMutationResponse' }
 *       400:
 *         description: Invalid subject fields
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 * /admin/pyqs/subjects/{id}:
 *   put:
 *     summary: Update PYQ subject
 *     tags: [PYQs - Admin APIs]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/PyqSubjectUpdate' }
 *     responses:
 *       200:
 *         description: Subject updated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqMutationResponse' }
 *       400:
 *         description: Invalid subject ID or fields
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       404:
 *         description: Subject not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *   delete:
 *     summary: Deactivate PYQ subject
 *     description: Soft-deactivates the subject without deleting its chapters and questions.
 *     tags: [PYQs - Admin APIs]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     responses:
 *       200:
 *         description: Subject deactivated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqMutationResponse' }
 *       400:
 *         description: Invalid subject ID
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       404:
 *         description: Subject not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 * /admin/pyqs/chapters:
 *   post:
 *     summary: Create PYQ chapter
 *     description: Creates a chapter under an active subject. Optional favorite topics are stored as managed topic records.
 *     tags: [PYQs - Admin APIs]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/PyqChapterInput' }
 *     responses:
 *       201:
 *         description: Chapter created
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqMutationResponse' }
 *       400:
 *         description: Invalid chapter fields
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       404:
 *         description: Active subject not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 * /admin/pyqs/chapters/{id}:
 *   put:
 *     summary: Update PYQ chapter
 *     tags: [PYQs - Admin APIs]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/PyqChapterUpdate' }
 *     responses:
 *       200:
 *         description: Chapter updated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqMutationResponse' }
 *       400:
 *         description: Invalid chapter ID or fields
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       404:
 *         description: Chapter or active subject not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *   delete:
 *     summary: Deactivate PYQ chapter
 *     description: Soft-deactivates the chapter; its questions are hidden from mobile APIs.
 *     tags: [PYQs - Admin APIs]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     responses:
 *       200:
 *         description: Chapter deactivated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqMutationResponse' }
 *       400:
 *         description: Invalid chapter ID
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       404:
 *         description: Chapter not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 * /admin/pyqs/questions:
 *   post:
 *     summary: Create PYQ questions in a batch
 *     description: Creates one or more questions for the active subject and chapter in the request, rejecting duplicate active questions for the same year and exam.
 *     tags: [PYQs - Admin APIs]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/PyqQuestionBatchInput' }
 *     responses:
 *       201:
 *         description: Questions created
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqQuestionBatchResponse' }
 *       400:
 *         description: Invalid question fields
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       404:
 *         description: Active subject or matching chapter not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       409:
 *         description: Duplicate question detected
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 * /admin/pyqs/questions/{id}:
 *   put:
 *     summary: Update PYQ question
 *     tags: [PYQs - Admin APIs]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/PyqQuestionUpdate' }
 *     responses:
 *       200:
 *         description: Question updated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqQuestionDetailResponse' }
 *       400:
 *         description: Invalid question ID or fields
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       404:
 *         description: Question or active subject or chapter not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       409:
 *         description: Duplicate question detected
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *   delete:
 *     summary: Deactivate PYQ question
 *     description: Soft-deactivates the question and its active featured entry.
 *     tags: [PYQs - Admin APIs]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     responses:
 *       200:
 *         description: Question deactivated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqMutationResponse' }
 *       400:
 *         description: Invalid question ID
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       404:
 *         description: Question not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 * /admin/pyqs/exam-favorites:
 *   post:
 *     summary: Create exam-favorite topic
 *     tags: [PYQs - Admin APIs]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/PyqExamFavoriteInput' }
 *     responses:
 *       201:
 *         description: Favorite topic created
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqMutationResponse' }
 *       400:
 *         description: Invalid favorite topic fields
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       404:
 *         description: Active chapter not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       409:
 *         description: Favorite topic already exists for the chapter
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 * /admin/pyqs/exam-favorites/{id}:
 *   put:
 *     summary: Update exam-favorite topic
 *     tags: [PYQs - Admin APIs]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/PyqExamFavoriteUpdate' }
 *     responses:
 *       200:
 *         description: Favorite topic updated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqMutationResponse' }
 *       400:
 *         description: Invalid favorite ID or fields
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       404:
 *         description: Favorite topic or active chapter not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       409:
 *         description: Favorite topic already exists for the chapter
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *   delete:
 *     summary: Remove exam-favorite topic
 *     description: Soft-deactivates a favorite topic so it no longer appears on mobile.
 *     tags: [PYQs - Admin APIs]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     responses:
 *       200:
 *         description: Favorite topic removed
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqMutationResponse' }
 *       400:
 *         description: Invalid favorite ID
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       404:
 *         description: Favorite topic not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 * /admin/pyqs/featured:
 *   post:
 *     summary: Feature a PYQ question
 *     tags: [PYQs - Admin APIs]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/PyqFeaturedInput' }
 *     responses:
 *       201:
 *         description: Featured question created
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqMutationResponse' }
 *       400:
 *         description: Invalid featured question fields
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       404:
 *         description: Active question not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       409:
 *         description: Question is already featured
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 * /admin/pyqs/featured/{id}:
 *   put:
 *     summary: Update featured PYQ
 *     tags: [PYQs - Admin APIs]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/PyqFeaturedUpdate' }
 *     responses:
 *       200:
 *         description: Featured question updated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqMutationResponse' }
 *       400:
 *         description: Invalid featured record ID or fields
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       404:
 *         description: Featured record or active question not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       409:
 *         description: Question is already featured
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *   delete:
 *     summary: Remove featured PYQ
 *     description: Soft-deactivates the featured record without deleting the question.
 *     tags: [PYQs - Admin APIs]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     responses:
 *       200:
 *         description: Featured record removed
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqMutationResponse' }
 *       400:
 *         description: Invalid featured record ID
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       404:
 *         description: Featured record not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/PyqErrorResponse' }
 */
mobilePyqRouter.get("/subjects", pyqController.listSubjects);
mobilePyqRouter.get("/chapters", pyqController.listChapters);
mobilePyqRouter.get("/chapters/:id", pyqController.getChapter);
mobilePyqRouter.get("/chapters/:id/questions", pyqController.listChapterQuestions);
mobilePyqRouter.get("/questions/:id", pyqController.getQuestion);
mobilePyqRouter.get("/featured", pyqController.listFeatured);
mobilePyqRouter.get("/search", pyqController.search);
mobilePyqRouter.get("/years", pyqController.listYears);

adminPyqRouter.post("/subjects", requireNotesAdmin, pyqController.createSubject);
adminPyqRouter.put("/subjects/:id", requireNotesAdmin, pyqController.updateSubject);
adminPyqRouter.delete("/subjects/:id", requireNotesAdmin, pyqController.deleteSubject);
adminPyqRouter.post("/chapters", requireNotesAdmin, pyqController.createChapter);
adminPyqRouter.put("/chapters/:id", requireNotesAdmin, pyqController.updateChapter);
adminPyqRouter.delete("/chapters/:id", requireNotesAdmin, pyqController.deleteChapter);
adminPyqRouter.post("/questions", requireNotesAdmin, pyqController.createQuestions);
adminPyqRouter.put("/questions/:id", requireNotesAdmin, pyqController.updateQuestion);
adminPyqRouter.delete("/questions/:id", requireNotesAdmin, pyqController.deleteQuestion);
adminPyqRouter.post("/exam-favorites", requireNotesAdmin, pyqController.createFavorite);
adminPyqRouter.put("/exam-favorites/:id", requireNotesAdmin, pyqController.updateFavorite);
adminPyqRouter.delete("/exam-favorites/:id", requireNotesAdmin, pyqController.deleteFavorite);
adminPyqRouter.post("/featured", requireNotesAdmin, pyqController.createFeatured);
adminPyqRouter.put("/featured/:id", requireNotesAdmin, pyqController.updateFeatured);
adminPyqRouter.delete("/featured/:id", requireNotesAdmin, pyqController.deleteFeatured);
