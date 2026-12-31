import { Document, ObjectId } from "mongodb";
import { connectToMongoDB } from "../config/db";
import { FeaturedNoteInput, NoteChapterInput, NoteSubjectInput } from "../models/notes.model";

const PAGE_SIZE_MAX = 100;

function serialize<T extends Document>(record: T) {
    const { _id, ...fields } = record;
    return { id: _id.toString(), ...fields };
}

function pageResult<T>(
    data: T[],
    page: number,
    pageSize: number,
    total: number
) {
    return {
        data,
        pagination: {
            page,
            page_size: pageSize,
            total,
            total_pages: Math.ceil(total / pageSize)
        }
    };
}

function escapedSearch(value: string) {
    return new RegExp(value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
}

export const notesService = {
    async listSubjects() {
        const db = await connectToMongoDB();
        const records = await db.collection("note_subjects")
            .find({ status: "active" })
            .sort({ display_order: 1, _id: 1 })
            .toArray();
        return records.map(serialize);
    },

    async listChapters(options: {
        page: number;
        pageSize: number;
        subjectId?: string;
        search?: string;
    }) {
        const db = await connectToMongoDB();
        const activeSubjects = await db.collection("note_subjects")
            .find({ status: "active" }, { projection: { _id: 1 } })
            .toArray();
        const visibleSubjectIds = activeSubjects.map(subject => subject._id);
        const filter: Document = {
            status: "active",
            subject_id: { $in: visibleSubjectIds }
        };
        if (options.subjectId) {
            const subjectIsActive = visibleSubjectIds.some(subjectId =>
                subjectId.equals(new ObjectId(options.subjectId))
            );
            if (!subjectIsActive) return pageResult([], options.page, options.pageSize, 0);
            filter.subject_id = new ObjectId(options.subjectId);
        }
        if (options.search) filter.chapter_title = escapedSearch(options.search);

        const skip = (options.page - 1) * options.pageSize;
        const [chapters, total] = await Promise.all([
            db.collection("note_chapters").find(filter)
                .sort({ display_order: 1, _id: 1 })
                .skip(skip)
                .limit(options.pageSize)
                .toArray(),
            db.collection("note_chapters").countDocuments(filter)
        ]);
        return pageResult(await this.withSubjects(chapters, false), options.page, options.pageSize, total);
    },

    async getChapter(id: string) {
        const db = await connectToMongoDB();
        const chapter = await db.collection("note_chapters").findOne({
            _id: new ObjectId(id),
            status: "active"
        });
        if (!chapter) return null;
        const subject = await db.collection("note_subjects").findOne({
            _id: chapter.subject_id,
            status: "active"
        });
        if (!subject) return null;
        return this.formatChapter(chapter, subject, true);
    },

    async listFeatured(page: number, pageSize: number) {
        const db = await connectToMongoDB();
        const activeSubjectIds = (await db.collection("note_subjects")
            .find({ status: "active" }, { projection: { _id: 1 } })
            .toArray()).map(subject => subject._id);
        const activeChapterIds = (await db.collection("note_chapters")
            .find(
                { status: "active", subject_id: { $in: activeSubjectIds } },
                { projection: { _id: 1 } }
            ).toArray()).map(chapter => chapter._id);
        const filter = { status: "active", chapter_id: { $in: activeChapterIds } };
        const skip = (page - 1) * pageSize;
        const [featured, total] = await Promise.all([
            db.collection("featured_notes").find(filter)
                .sort({ display_order: 1, _id: 1 })
                .skip(skip).limit(pageSize).toArray(),
            db.collection("featured_notes").countDocuments(filter)
        ]);
        const chapterIds = featured.map(item => item.chapter_id);
        const chapters = await db.collection("note_chapters")
            .find({ _id: { $in: chapterIds } }).toArray();
        const byId = new Map(chapters.map(chapter => [chapter._id.toString(), chapter]));
        const subjectRecords = await db.collection("note_subjects")
            .find({ _id: { $in: chapters.map(chapter => chapter.subject_id) } }).toArray();
        const subjects = new Map(subjectRecords.map(subject => [subject._id.toString(), subject]));
        const data = featured.flatMap(item => {
            const chapter = byId.get(item.chapter_id.toString());
            const subject = chapter && subjects.get(chapter.subject_id.toString());
            return chapter && subject
                ? [{ featured_id: item._id.toString(), ...this.formatChapter(chapter, subject, false) }]
                : [];
        });
        return pageResult(data, page, pageSize, total);
    },

    async relatedChapters(id: string, limit: number) {
        const db = await connectToMongoDB();
        const chapter = await db.collection("note_chapters").findOne({
            _id: new ObjectId(id),
            status: "active"
        });
        if (!chapter) return null;
        const subject = await db.collection("note_subjects").findOne({
            _id: chapter.subject_id,
            status: "active"
        });
        if (!subject) return null;
        const records = await db.collection("note_chapters").find({
            _id: { $ne: chapter._id },
            subject_id: chapter.subject_id,
            status: "active"
        }).sort({ display_order: 1, _id: 1 }).limit(limit).toArray();
        return this.withSubjects(records, false);
    },

    async createSubject(input: NoteSubjectInput) {
        const db = await connectToMongoDB();
        const now = new Date();
        const record = { ...input, created_at: now, updated_at: now };
        const result = await db.collection("note_subjects").insertOne(record);
        return { id: result.insertedId.toString(), ...record };
    },

    async updateSubject(id: string, input: Partial<NoteSubjectInput>) {
        const db = await connectToMongoDB();
        const result = await db.collection("note_subjects").updateOne(
            { _id: new ObjectId(id) },
            { $set: { ...input, updated_at: new Date() } }
        );
        if (!result.matchedCount) return null;
        const record = await db.collection("note_subjects").findOne({ _id: new ObjectId(id) });
        return record ? serialize(record) : null;
    },

    async deactivateSubject(id: string) {
        return this.updateSubject(id, { status: "inactive" });
    },

    async createChapter(input: NoteChapterInput) {
        const db = await connectToMongoDB();
        const subject = await db.collection("note_subjects").findOne({
            _id: new ObjectId(input.subject_id),
            status: "active"
        });
        if (!subject) return { error: "subject_not_found" as const };
        const { subject_id, ...fields } = input;
        const now = new Date();
        const record = {
            ...fields,
            subject_id: new ObjectId(subject_id),
            is_featured: false,
            created_at: now,
            updated_at: now
        };
        const result = await db.collection("note_chapters").insertOne(record);
        return { data: { id: result.insertedId.toString(), ...record, subject_id } };
    },

    async updateChapter(id: string, input: Partial<NoteChapterInput>) {
        const db = await connectToMongoDB();
        if (input.subject_id) {
            const subject = await db.collection("note_subjects").findOne({
                _id: new ObjectId(input.subject_id),
                status: "active"
            });
            if (!subject) return { error: "subject_not_found" as const };
        }
        const { subject_id, ...fields } = input;
        const now = new Date();
        const updates: Document = { ...fields, updated_at: now };
        if (input.status === "inactive") updates.is_featured = false;
        if (subject_id) updates.subject_id = new ObjectId(subject_id);
        const result = await db.collection("note_chapters").updateOne(
            { _id: new ObjectId(id) },
            { $set: updates }
        );
        if (!result.matchedCount) return { data: null };
        const record = await db.collection("note_chapters").findOne({ _id: new ObjectId(id) });
        if (!record) return { data: null };
        if (input.status === "inactive") {
            await db.collection("featured_notes").updateMany(
                { chapter_id: new ObjectId(id), status: "active" },
                { $set: { status: "inactive", updated_at: now } }
            );
        }
        const subject = await db.collection("note_subjects").findOne({ _id: record.subject_id });
        return { data: subject ? this.formatChapter(record, subject, true) : serialize(record) };
    },

    async deactivateChapter(id: string) {
        const db = await connectToMongoDB();
        const now = new Date();
        const result = await db.collection("note_chapters").updateOne(
            { _id: new ObjectId(id) },
            { $set: { status: "inactive", is_featured: false, updated_at: now } }
        );
        if (!result.matchedCount) return false;
        await db.collection("featured_notes").updateMany(
            { chapter_id: new ObjectId(id), status: "active" },
            { $set: { status: "inactive", updated_at: now } }
        );
        return true;
    },

    async createFeatured(input: FeaturedNoteInput) {
        const db = await connectToMongoDB();
        const chapter = await db.collection("note_chapters").findOne({
            _id: new ObjectId(input.chapter_id),
            status: "active"
        });
        if (!chapter) return { error: "chapter_not_found" as const };
        const subject = await db.collection("note_subjects").findOne({
            _id: chapter.subject_id,
            status: "active"
        });
        if (!subject) return { error: "chapter_not_found" as const };
        const now = new Date();
        const { chapter_id, ...fields } = input;
        const record = {
            ...fields,
            chapter_id: new ObjectId(chapter_id),
            created_at: now,
            updated_at: now
        };
        const result = await db.collection("featured_notes").insertOne(record);
        if (input.status === "active") {
            await db.collection("note_chapters").updateOne(
                { _id: chapter._id },
                { $set: { is_featured: true, updated_at: now } }
            );
        }
        return { data: { id: result.insertedId.toString(), ...record, chapter_id } };
    },

    async updateFeatured(id: string, input: Partial<FeaturedNoteInput>) {
        const db = await connectToMongoDB();
        const previous = await db.collection("featured_notes").findOne({ _id: new ObjectId(id) });
        if (!previous) return { data: null };
        if (input.chapter_id || input.status === "active") {
            const chapter = await db.collection("note_chapters").findOne({
                _id: input.chapter_id ? new ObjectId(input.chapter_id) : previous.chapter_id,
                status: "active"
            });
            if (!chapter || !await db.collection("note_subjects").findOne({
                _id: chapter.subject_id,
                status: "active"
            })) return { error: "chapter_not_found" as const };
        }
        const { chapter_id, ...fields } = input;
        const updates: Document = { ...fields, updated_at: new Date() };
        if (chapter_id) updates.chapter_id = new ObjectId(chapter_id);
        await db.collection("featured_notes").updateOne(
            { _id: new ObjectId(id) },
            { $set: updates }
        );
        const updated = await db.collection("featured_notes").findOne({ _id: new ObjectId(id) });
        const now = new Date();
        if (chapter_id && !previous.chapter_id.equals(new ObjectId(chapter_id))) {
            await db.collection("note_chapters").updateOne(
                { _id: previous.chapter_id },
                { $set: { is_featured: false, updated_at: now } }
            );
        }
        const active = updated?.status === "active";
        const activeChapterId = updated?.chapter_id;
        if (activeChapterId) {
            await db.collection("note_chapters").updateOne(
                { _id: activeChapterId },
                { $set: { is_featured: active, updated_at: now } }
            );
        }
        return {
            data: updated
                ? { ...serialize(updated), chapter_id: updated.chapter_id.toString() }
                : null
        };
    },

    async deactivateFeatured(id: string) {
        const db = await connectToMongoDB();
        const result = await db.collection("featured_notes").updateOne(
            { _id: new ObjectId(id) },
            { $set: { status: "inactive", updated_at: new Date() } }
        );
        if (!result.matchedCount) return false;
        const featured = await db.collection("featured_notes").findOne({ _id: new ObjectId(id) });
        if (featured) {
            const remaining = await db.collection("featured_notes").countDocuments({
                chapter_id: featured.chapter_id,
                status: "active"
            });
            if (!remaining) {
                await db.collection("note_chapters").updateOne(
                    { _id: featured.chapter_id },
                    { $set: { is_featured: false, updated_at: new Date() } }
                );
            }
        }
        return true;
    },

    async withSubjects(chapters: Document[], includeContent: boolean) {
        const db = await connectToMongoDB();
        const subjects = await db.collection("note_subjects").find({
            _id: { $in: chapters.map(chapter => chapter.subject_id) },
            status: "active"
        }).toArray();
        const byId = new Map(subjects.map(subject => [subject._id.toString(), subject]));
        return chapters.flatMap(chapter => {
            const subject = byId.get(chapter.subject_id.toString());
            return subject ? [this.formatChapter(chapter, subject, includeContent)] : [];
        });
    },

    formatChapter(chapter: Document, subject: Document, includeContent: boolean) {
        const record = serialize(chapter);
        if (!includeContent) delete record.content;
        return {
            ...record,
            subject_id: chapter.subject_id.toString(),
            subject: {
                id: subject._id.toString(),
                name: subject.name,
                icon: subject.icon
            }
        };
    },

    pageSizeMax: PAGE_SIZE_MAX
};
