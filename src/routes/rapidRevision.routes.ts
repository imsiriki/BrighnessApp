import { Router } from "express";
import { rapidRevisionController } from "../controllers/rapidRevision.controller";
import { requireNotesAdmin } from "../middleware/adminAuth.middleware";

export const mobileRapidRevisionRouter = Router();
export const adminRapidRevisionRouter = Router();

/**
 * @swagger
 * /mobile/rapid-revision/subjects:
 *   get:
 *     summary: Get Rapid Revision subjects
 *     description: Returns active subjects in display order for mobile category filters.
 *     tags: [Rapid Revision - Mobile APIs]
 *     responses:
 *       200:
 *         description: Active subjects
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionSubjectListResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 * /mobile/rapid-revision/videos:
 *   get:
 *     summary: List Rapid Revision videos
 *     description: Returns active videos, with optional subject, keyword, and pagination filters. Both video_url and video_image_url are returned for playback and thumbnails.
 *     tags: [Rapid Revision - Mobile APIs]
 *     parameters:
 *       - in: query
 *         name: subject_id
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *       - in: query
 *         name: keyword
 *         description: Case-insensitive match against title, description, keywords, or subject name
 *         schema: { type: string }
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: page_size
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 10 }
 *     responses:
 *       200:
 *         description: Videos with pagination metadata
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionVideoListResponse' }
 *       400:
 *         description: Invalid filter or pagination parameter
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 * /mobile/rapid-revision/videos/{id}:
 *   get:
 *     summary: Get Rapid Revision video details
 *     description: Returns playback, thumbnail, chapter, subject, duration, and optional instructor details for an active video.
 *     tags: [Rapid Revision - Mobile APIs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     responses:
 *       200:
 *         description: Video details
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionVideoDetailResponse' }
 *       400:
 *         description: Invalid video ID
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       404:
 *         description: Video not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 * /mobile/rapid-revision/featured:
 *   get:
 *     summary: Get featured Rapid Revision videos
 *     description: Returns active featured videos whose subject is also active.
 *     tags: [Rapid Revision - Mobile APIs]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: page_size
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 10 }
 *     responses:
 *       200:
 *         description: Featured videos with pagination metadata
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionVideoListResponse' }
 *       400:
 *         description: Invalid pagination parameter
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 * /mobile/rapid-revision/search:
 *   get:
 *     summary: Search Rapid Revision videos
 *     description: Searches active video chapter titles, descriptions, keywords, and subject names.
 *     tags: [Rapid Revision - Mobile APIs]
 *     parameters:
 *       - in: query
 *         name: keyword
 *         required: true
 *         schema: { type: string, minLength: 1 }
 *         example: Electricity
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: page_size
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 10 }
 *     responses:
 *       200:
 *         description: Search results with pagination metadata
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionVideoListResponse' }
 *       400:
 *         description: Missing keyword or invalid pagination parameter
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 * /mobile/rapid-revision/subjects/{id}/videos:
 *   get:
 *     summary: List videos by subject
 *     description: Returns active videos belonging to the requested active subject.
 *     tags: [Rapid Revision - Mobile APIs]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1, default: 1 }
 *       - in: query
 *         name: page_size
 *         schema: { type: integer, minimum: 1, maximum: 100, default: 10 }
 *     responses:
 *       200:
 *         description: Subject videos with pagination metadata
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionVideoListResponse' }
 *       400:
 *         description: Invalid subject ID or pagination parameter
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       404:
 *         description: Subject not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 * /admin/rapid-revision/subjects:
 *   post:
 *     summary: Create Rapid Revision subject
 *     description: Creates a subject for categorizing revision videos.
 *     tags: [Rapid Revision - Admin APIs]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/RapidRevisionSubjectInput' }
 *           example: { name: Physics, icon: physics.svg, display_order: 1, status: active }
 *     responses:
 *       201:
 *         description: Subject created
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionMutationResponse' }
 *       400:
 *         description: Invalid subject fields
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 * /admin/rapid-revision/subjects/{id}:
 *   put:
 *     summary: Update Rapid Revision subject
 *     tags: [Rapid Revision - Admin APIs]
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
 *           schema: { $ref: '#/components/schemas/RapidRevisionSubjectUpdate' }
 *     responses:
 *       200:
 *         description: Subject updated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionMutationResponse' }
 *       400:
 *         description: Invalid ID or subject fields
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       404:
 *         description: Subject not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *   delete:
 *     summary: Deactivate Rapid Revision subject
 *     description: Soft-deactivates the subject; associated content remains stored but is hidden from mobile APIs.
 *     tags: [Rapid Revision - Admin APIs]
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
 *             schema: { $ref: '#/components/schemas/RapidRevisionMutationResponse' }
 *       400:
 *         description: Invalid subject ID
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       404:
 *         description: Subject not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 * /admin/rapid-revision/videos:
 *   post:
 *     summary: Create Rapid Revision video
 *     description: Creates a video linked to an active subject. Supply separate HTTP(S) video_url and video_image_url values.
 *     tags: [Rapid Revision - Admin APIs]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/RapidRevisionVideoInput' }
 *           example: { subject_id: '6650ab12cd34ef5678901234', chapter_title: 'The Human Eye and the Colourful World', description: 'Chapter revision', video_url: 'https://example.com/videos/eye.mp4', video_image_url: 'https://example.com/images/eye.jpg', duration: 33, teacher_name: 'Expert Teacher', is_featured: true, display_order: 1, status: active }
 *     responses:
 *       201:
 *         description: Video created
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionMutationResponse' }
 *       400:
 *         description: Invalid video fields or URL
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       404:
 *         description: Active subject not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 * /admin/rapid-revision/videos/{id}:
 *   put:
 *     summary: Update Rapid Revision video
 *     description: Updates video metadata, playback URL, thumbnail URL, or status.
 *     tags: [Rapid Revision - Admin APIs]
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
 *           schema: { $ref: '#/components/schemas/RapidRevisionVideoUpdate' }
 *     responses:
 *       200:
 *         description: Video updated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionMutationResponse' }
 *       400:
 *         description: Invalid ID, video fields, or URL
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       404:
 *         description: Video or active subject not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *   delete:
 *     summary: Deactivate Rapid Revision video
 *     description: Soft-deactivates the video and removes its active featured entry.
 *     tags: [Rapid Revision - Admin APIs]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     responses:
 *       200:
 *         description: Video deactivated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionMutationResponse' }
 *       400:
 *         description: Invalid video ID
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       404:
 *         description: Video not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 * /admin/rapid-revision/featured:
 *   post:
 *     summary: Feature a Rapid Revision video
 *     description: Adds one active video to featured videos; a video may have only one active featured entry.
 *     tags: [Rapid Revision - Admin APIs]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema: { $ref: '#/components/schemas/RapidRevisionFeaturedInput' }
 *           example: { video_id: '6650ab12cd34ef5678901235', display_order: 1, status: active }
 *     responses:
 *       201:
 *         description: Featured video created
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionMutationResponse' }
 *       400:
 *         description: Invalid featured video fields
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       404:
 *         description: Active video not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       409:
 *         description: Video is already featured
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 * /admin/rapid-revision/featured/{id}:
 *   put:
 *     summary: Update featured video configuration
 *     tags: [Rapid Revision - Admin APIs]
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
 *           schema: { $ref: '#/components/schemas/RapidRevisionFeaturedUpdate' }
 *     responses:
 *       200:
 *         description: Featured configuration updated
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionMutationResponse' }
 *       400:
 *         description: Invalid ID or featured fields
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       404:
 *         description: Featured entry or active video not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       409:
 *         description: Video is already featured
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *   delete:
 *     summary: Remove featured video
 *     description: Soft-deactivates the featured entry without deleting the video.
 *     tags: [Rapid Revision - Admin APIs]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, pattern: '^[a-fA-F0-9]{24}$' }
 *     responses:
 *       200:
 *         description: Featured entry removed
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionMutationResponse' }
 *       400:
 *         description: Invalid featured entry ID
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       401:
 *         description: Authentication required or invalid
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       403:
 *         description: Admin authorization required
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       404:
 *         description: Featured entry not found
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 *       500:
 *         description: Database or server error
 *         content:
 *           application/json:
 *             schema: { $ref: '#/components/schemas/RapidRevisionErrorResponse' }
 */
mobileRapidRevisionRouter.get("/subjects", rapidRevisionController.listSubjects);
mobileRapidRevisionRouter.get("/videos", rapidRevisionController.listVideos);
mobileRapidRevisionRouter.get("/videos/:id", rapidRevisionController.getVideo);
mobileRapidRevisionRouter.get("/featured", rapidRevisionController.listFeatured);
mobileRapidRevisionRouter.get("/search", rapidRevisionController.search);
mobileRapidRevisionRouter.get("/subjects/:id/videos", rapidRevisionController.listSubjectVideos);

adminRapidRevisionRouter.post("/subjects", requireNotesAdmin, rapidRevisionController.createSubject);
adminRapidRevisionRouter.put("/subjects/:id", requireNotesAdmin, rapidRevisionController.updateSubject);
adminRapidRevisionRouter.delete("/subjects/:id", requireNotesAdmin, rapidRevisionController.deleteSubject);
adminRapidRevisionRouter.post("/videos", requireNotesAdmin, rapidRevisionController.createVideo);
adminRapidRevisionRouter.put("/videos/:id", requireNotesAdmin, rapidRevisionController.updateVideo);
adminRapidRevisionRouter.delete("/videos/:id", requireNotesAdmin, rapidRevisionController.deleteVideo);
adminRapidRevisionRouter.post("/featured", requireNotesAdmin, rapidRevisionController.createFeatured);
adminRapidRevisionRouter.put("/featured/:id", requireNotesAdmin, rapidRevisionController.updateFeatured);
adminRapidRevisionRouter.delete("/featured/:id", requireNotesAdmin, rapidRevisionController.deleteFeatured);
