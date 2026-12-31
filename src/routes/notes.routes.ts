import { Router } from "express";
import { notesController } from "../controllers/notes.controller";
import { requireNotesAdmin } from "../middleware/adminAuth.middleware";

export const mobileNotesRouter = Router();
export const adminNotesRouter = Router();

/**
 * @swagger
 * /mobile/notes/subjects:
 *   get:
 *     summary: Get Notes subjects
 *     description: Returns active Notes subjects ordered for the mobile subject filters.
 *     tags: [Notes - Mobile APIs]
 *     responses:
 *       200:
 *         description: Active Notes subjects
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesSubjectListResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 * /mobile/notes/chapters:
 *   get:
 *     summary: List chapter notes
 *     description: Lists active chapter notes, optionally filtered by subject or a title search.
 *     tags: [Notes - Mobile APIs]
 *     parameters:
 *       - in: query
 *         name: subject_id
 *         description: Filter by Notes subject MongoDB ObjectId
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *         example: 6650ab12cd34ef5678901234
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: page_size
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 10 }
 *       - in: query
 *         name: search
 *         description: Case-insensitive chapter title search
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Chapter notes and pagination metadata
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesChapterListResponse' }
 *       400:
 *         description: Invalid subject ID or pagination parameters
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 * /mobile/notes/chapters/{id}:
 *   get:
 *     summary: Get complete chapter notes
 *     description: Returns the note content, marks, reading time, and related subject for one active chapter.
 *     tags: [Notes - Mobile APIs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     responses:
 *       200:
 *         description: Chapter note details including full content
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesChapterDetailResponse' }
 *       400:
 *         description: Invalid chapter ID
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       404:
 *         description: Chapter note not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 * /mobile/notes/featured:
 *   get:
 *     summary: Get featured chapter notes
 *     description: Lists active featured notes whose chapter and subject are also active.
 *     tags: [Notes - Mobile APIs]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: page_size
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 10 }
 *     responses:
 *       200:
 *         description: Featured notes and pagination metadata
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesFeaturedListResponse' }
 *       400:
 *         description: Invalid pagination parameters
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 * /mobile/notes/search:
 *   get:
 *     summary: Search chapter notes
 *     description: Searches active chapter titles by a required keyword.
 *     tags: [Notes - Mobile APIs]
 *     parameters:
 *       - in: query
 *         name: q
 *         required: true
 *         schema: { type: string, minLength: 1 }
 *         example: reflection
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: page_size
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 10 }
 *     responses:
 *       200:
 *         description: Matching chapter notes and pagination metadata
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesChapterListResponse' }
 *       400:
 *         description: Missing keyword or invalid pagination parameters
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 * /mobile/notes/chapters/{id}/related:
 *   get:
 *     summary: Get related chapter notes
 *     description: Returns other active notes from the same subject.
 *     tags: [Notes - Mobile APIs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 20, default: 5 }
 *     responses:
 *       200:
 *         description: Related chapter notes
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesRelatedListResponse' }
 *       400:
 *         description: Invalid chapter ID or limit
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       404:
 *         description: Chapter note not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 * /admin/notes/subjects:
 *   post:
 *     summary: Create a Notes subject
 *     description: Creates a subject used to categorize mobile chapter notes.
 *     tags: [Notes - Admin APIs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/NoteSubjectInput' }
 *           example: { name: Physics, icon: physics.svg, display_order: 1, status: active }
 *     responses:
 *       201:
 *         description: Subject created
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesMutationResponse' }
 *       400:
 *         description: Invalid subject fields
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 * /admin/notes/subjects/{id}:
 *   put:
 *     summary: Update a Notes subject
 *     tags: [Notes - Admin APIs]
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
 *           schema: { $ref: '#/components/schemas/NoteSubjectUpdate' }
 *           example: { name: Maths, display_order: 2 }
 *     responses:
 *       200:
 *         description: Subject updated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesMutationResponse' }
 *       400:
 *         description: Invalid ID or subject fields
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       404:
 *         description: Subject not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *   delete:
 *     summary: Deactivate a Notes subject
 *     description: Soft-deactivates the subject to preserve chapter references and history.
 *     tags: [Notes - Admin APIs]
 *     security:
 *       - bearerAuth: []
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
 *             schema: { $ref: '#/components/schemas/NotesMutationResponse' }
 *       400:
 *         description: Invalid subject ID
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       404:
 *         description: Subject not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 * /admin/notes/chapters:
 *   post:
 *     summary: Create chapter notes
 *     description: Creates a chapter note linked to an active Notes subject.
 *     tags: [Notes - Admin APIs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/NoteChapterInput' }
 *           example: { subject_id: "6650ab12cd34ef5678901234", chapter_title: "Light: Reflection", description: "Revision notes", marks: 3, reading_time: 8, content: "Key ideas and examples", thumbnail: light.png, display_order: 1, status: active }
 *     responses:
 *       201:
 *         description: Chapter notes created
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesMutationResponse' }
 *       400:
 *         description: Invalid chapter fields
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       404:
 *         description: Active subject not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 * /admin/notes/chapters/{id}:
 *   put:
 *     summary: Update chapter notes
 *     tags: [Notes - Admin APIs]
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
 *           schema: { $ref: '#/components/schemas/NoteChapterUpdate' }
 *           example: { marks: 5, reading_time: 12, status: active }
 *     responses:
 *       200:
 *         description: Chapter notes updated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesMutationResponse' }
 *       400:
 *         description: Invalid ID or chapter fields
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       404:
 *         description: Chapter note or active subject not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *   delete:
 *     summary: Deactivate chapter notes
 *     description: Soft-deactivates the chapter and removes its active featured entries.
 *     tags: [Notes - Admin APIs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     responses:
 *       200:
 *         description: Chapter notes deactivated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesMutationResponse' }
 *       400:
 *         description: Invalid chapter ID
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       404:
 *         description: Chapter note not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 * /admin/notes/featured:
 *   post:
 *     summary: Feature a chapter note
 *     description: Adds an active chapter to featured notes. A chapter can only be featured once at a time.
 *     tags: [Notes - Admin APIs]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/FeaturedNoteInput' }
 *           example: { chapter_id: 6650ab12cd34ef5678901234, display_order: 1, status: active }
 *     responses:
 *       201:
 *         description: Featured note created
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesMutationResponse' }
 *       400:
 *         description: Invalid featured note fields
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       404:
 *         description: Active chapter note not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       409:
 *         description: Chapter note is already featured
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 * /admin/notes/featured/{id}:
 *   put:
 *     summary: Update featured note configuration
 *     tags: [Notes - Admin APIs]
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
 *           schema: { $ref: '#/components/schemas/FeaturedNoteUpdate' }
 *           example: { display_order: 2, status: inactive }
 *     responses:
 *       200:
 *         description: Featured note updated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesMutationResponse' }
 *       400:
 *         description: Invalid ID or featured note fields
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       404:
 *         description: Featured note or active chapter not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       409:
 *         description: Chapter note is already featured
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *   delete:
 *     summary: Remove a featured chapter note
 *     description: Soft-deactivates this featured placement without deleting the chapter.
 *     tags: [Notes - Admin APIs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     responses:
 *       200:
 *         description: Featured placement removed
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesMutationResponse' }
 *       400:
 *         description: Invalid featured note ID
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       404:
 *         description: Featured note not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/NotesErrorResponse' }
 */
mobileNotesRouter.get("/subjects", notesController.listSubjects);
mobileNotesRouter.get("/chapters", notesController.listChapters);
mobileNotesRouter.get("/chapters/:id/related", notesController.related);
mobileNotesRouter.get("/chapters/:id", notesController.getChapter);
mobileNotesRouter.get("/featured", notesController.listFeatured);
mobileNotesRouter.get("/search", notesController.search);

adminNotesRouter.post("/subjects", requireNotesAdmin, notesController.createSubject);
adminNotesRouter.put("/subjects/:id", requireNotesAdmin, notesController.updateSubject);
adminNotesRouter.delete("/subjects/:id", requireNotesAdmin, notesController.deleteSubject);
adminNotesRouter.post("/chapters", requireNotesAdmin, notesController.createChapter);
adminNotesRouter.put("/chapters/:id", requireNotesAdmin, notesController.updateChapter);
adminNotesRouter.delete("/chapters/:id", requireNotesAdmin, notesController.deleteChapter);
adminNotesRouter.post("/featured", requireNotesAdmin, notesController.createFeatured);
adminNotesRouter.put("/featured/:id", requireNotesAdmin, notesController.updateFeatured);
adminNotesRouter.delete("/featured/:id", requireNotesAdmin, notesController.deleteFeatured);
